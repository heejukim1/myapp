import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type {
  ChatMessage,
  ChatRoom,
  Listing,
  TradeAppointment,
  UserProfile,
} from '../types/market';

const SUPABASE_URL = 'https://zqtvopaxacsuolwvetwn.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_NYRtjumLopVoXpOF7u3Ngg_ewigMlqA';

export const supabase: SupabaseClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
});

const STORAGE_KEYS = {
  profile: 'inhatc_market_profile_v1',
  listings: 'inhatc_market_listings_v1',
  wishes: 'inhatc_market_wishes_v1',
  chats: 'inhatc_market_chats_v1',
  onboarded: 'inhatc_market_onboarded_v1',
};

function readLocal<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeLocal<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

export function getOnboardingComplete(): boolean {
  return readLocal<boolean>(STORAGE_KEYS.onboarded, false);
}

export function setOnboardingComplete(done: boolean): void {
  writeLocal(STORAGE_KEYS.onboarded, done);
}

export async function ensureSupabaseSession(): Promise<void> {
  try {
    const { data } = await supabase.auth.getSession();
    if (!data.session) {
      await supabase.auth.signInAnonymously();
    }
  } catch {
    // Anonymous sign-in may be disabled on the project; local persistence still runs seamlessly.
  }
}

export async function syncStudentVerification(profile: UserProfile): Promise<{ syncedToSupabase: boolean }> {
  writeLocal(STORAGE_KEYS.profile, profile);
  setOnboardingComplete(true);

  try {
    await ensureSupabaseSession();
    const { error } = await supabase.from('profiles').upsert(
      {
        id: profile.id,
        student_id: profile.studentId,
        email: profile.email,
        masked_name: profile.maskedName,
        department: profile.department,
        admission_year: profile.admissionYear,
        manner_gpa: profile.mannerGpa,
        verified_method: profile.verifiedMethod,
      },
      { onConflict: 'id' }
    );
    return { syncedToSupabase: !error };
  } catch {
    return { syncedToSupabase: false };
  }
}

export function loadLocalProfile(fallback: UserProfile): UserProfile {
  return readLocal<UserProfile>(STORAGE_KEYS.profile, fallback);
}

export function saveLocalProfile(profile: UserProfile): void {
  writeLocal(STORAGE_KEYS.profile, profile);
}

export async function fetchListingsWithFallback(seedListings: Listing[]): Promise<{
  listings: Listing[];
  fromSupabase: boolean;
}> {
  const localCached = readLocal<Listing[] | null>(STORAGE_KEYS.listings, null);
  try {
    const { data, error } = await supabase
      .from('listings')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(50);

    if (!error && Array.isArray(data) && data.length > 0) {
      const mapped: Listing[] = data.map((row: Record<string, unknown>, index: number) => ({
        id: String(row.id ?? `sb-${index}`),
        title: String(row.title ?? '캠퍼스 거래 물품'),
        category: (row.category as Listing['category']) || 'textbook',
        categoryLabel: String(row.category_label ?? '전공서적'),
        subCategory: String(row.sub_category ?? '인하공전'),
        price: Number(row.price ?? 0),
        isFreeShare: Boolean(row.is_free_share ?? Number(row.price ?? 0) === 0),
        negotiable: Boolean(row.negotiable ?? true),
        description: String(row.description ?? ''),
        images: Array.isArray(row.images) ? (row.images as string[]) : [],
        visualType: (row.visual_type as Listing['visualType']) || 'textbook',
        sellerId: String(row.seller_id ?? 'seller-1'),
        sellerBadge: String(row.seller_badge ?? '인하공전 재학생'),
        sellerDept: String(row.seller_dept ?? '기계공학과'),
        sellerYear: String(row.seller_year ?? '22학번'),
        sellerGpa: Number(row.seller_gpa ?? 4.35),
        sellerGrade: String(row.seller_grade ?? 'A+'),
        location: String(row.location ?? '학생회관 1층 로비'),
        preferredLocations: Array.isArray(row.preferred_locations)
          ? (row.preferred_locations as string[])
          : ['학생회관 로비'],
        safeZoneId: String(row.safe_zone_id ?? 'student-hall'),
        timeAgo: '방금 전',
        views: Number(row.views ?? 12),
        wishes: Number(row.wishes ?? 3),
        isUrgent: Boolean(row.is_urgent ?? false),
        urgentBadgeText: row.urgent_badge_text ? String(row.urgent_badge_text) : undefined,
        status: (row.status as Listing['status']) || '판매 중',
        isbn: row.isbn ? String(row.isbn) : undefined,
        createdAt: String(row.created_at ?? new Date().toISOString()),
      }));
      const merged = [...mapped, ...(localCached ?? seedListings).filter((l) => !mapped.some((m) => m.id === l.id))];
      writeLocal(STORAGE_KEYS.listings, merged);
      return { listings: merged, fromSupabase: true };
    }
  } catch {
    // Fallback to local/seed data
  }

  const resolved = localCached && localCached.length > 0 ? localCached : seedListings;
  if (!localCached) {
    writeLocal(STORAGE_KEYS.listings, resolved);
  }
  return { listings: resolved, fromSupabase: false };
}

export async function createListingWithSync(listing: Listing, currentListings: Listing[]): Promise<{
  listings: Listing[];
  syncedToSupabase: boolean;
}> {
  const updated = [listing, ...currentListings];
  writeLocal(STORAGE_KEYS.listings, updated);

  try {
    await ensureSupabaseSession();
    const { error } = await supabase.from('listings').insert({
      id: listing.id,
      title: listing.title,
      category: listing.category,
      category_label: listing.categoryLabel,
      sub_category: listing.subCategory,
      price: listing.price,
      is_free_share: listing.isFreeShare,
      negotiable: listing.negotiable,
      description: listing.description,
      images: listing.images,
      seller_id: listing.sellerId,
      seller_badge: listing.sellerBadge,
      seller_dept: listing.sellerDept,
      seller_year: listing.sellerYear,
      seller_gpa: listing.sellerGpa,
      seller_grade: listing.sellerGrade,
      location: listing.location,
      preferred_locations: listing.preferredLocations,
      safe_zone_id: listing.safeZoneId,
      status: listing.status,
      isbn: listing.isbn ?? null,
    });
    return { listings: updated, syncedToSupabase: !error };
  } catch {
    return { listings: updated, syncedToSupabase: false };
  }
}

export function saveListingsLocal(listings: Listing[]): void {
  writeLocal(STORAGE_KEYS.listings, listings);
}

export function loadWishes(defaultWishes: string[]): string[] {
  return readLocal<string[]>(STORAGE_KEYS.wishes, defaultWishes);
}

export function saveWishes(wishes: string[]): void {
  writeLocal(STORAGE_KEYS.wishes, wishes);
}

export function loadChatRooms(seedRooms: ChatRoom[]): ChatRoom[] {
  return readLocal<ChatRoom[]>(STORAGE_KEYS.chats, seedRooms);
}

export function saveChatRooms(rooms: ChatRoom[]): void {
  writeLocal(STORAGE_KEYS.chats, rooms);
}

export async function sendMessageWithSync(
  roomId: string,
  message: ChatMessage,
  rooms: ChatRoom[]
): Promise<ChatRoom[]> {
  const updated = rooms.map((room) =>
    room.id === roomId
      ? { ...room, messages: [...room.messages, message], unreadCount: 0 }
      : room
  );
  saveChatRooms(updated);

  try {
    await supabase.from('chat_messages').insert({
      id: message.id,
      room_id: roomId,
      sender: message.sender,
      text: message.text,
      timestamp: message.timestamp,
      image_url: message.imageUrl ?? null,
    });
  } catch {
    // Local sync completes even if table doesn't exist yet
  }

  return updated;
}

export async function confirmAppointmentWithSync(
  roomId: string,
  appointment: TradeAppointment,
  rooms: ChatRoom[]
): Promise<ChatRoom[]> {
  const updated = rooms.map((room) =>
    room.id === roomId
      ? {
          ...room,
          appointment,
          listingStatus: '거래 예약 중' as const,
        }
      : room
  );
  saveChatRooms(updated);

  try {
    await supabase.from('appointments').upsert({
      id: appointment.id,
      room_id: roomId,
      slot_label: appointment.slotLabel,
      date_time_label: appointment.dateTimeLabel,
      location: appointment.location,
      calendar_added: appointment.calendarAdded,
      confirmed_at: appointment.confirmedAt,
    });
  } catch {
    // Local sync handles state cleanly
  }

  return updated;
}

export function resetAllLocalData(): void {
  Object.values(STORAGE_KEYS).forEach((k) => {
    try {
      window.localStorage.removeItem(k);
    } catch {
      // ignore
    }
  });
}
