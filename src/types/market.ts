export type AppTab = 'home' | 'map' | 'enroll' | 'chat' | 'my';

export type CategoryKey =
  | 'all'
  | 'textbook'
  | 'equipment'
  | 'living'
  | 'uniform'
  | 'free';

export type ListingStatus = '판매 중' | '거래 예약 중' | '거래완료';

export interface SafeZone {
  id: string;
  name: string;
  shortName: string;
  description: string;
  hasCctv: boolean;
  preferenceRate: number;
  xPercent: number;
  yPercent: number;
  buildingCode: string;
  hours: string;
}

export interface UserProfile {
  id: string;
  studentId: string;
  email: string;
  maskedName: string;
  department: string;
  shortDept: string;
  admissionYear: string;
  bio: string;
  mannerGpa: number;
  mannerGrade: 'A+' | 'A0' | 'B+';
  punctualityRate: number;
  responseSpeedText: string;
  responseTopPercent: number;
  conditionMatchRate: number;
  verifiedMethod: 'webmail' | 'ocr';
  praiseTags: {
    id: string;
    emoji: string;
    label: string;
    count: number;
    highlighted?: boolean;
  }[];
}

export interface Listing {
  id: string;
  title: string;
  category: Exclude<CategoryKey, 'all'>;
  categoryLabel: string;
  subCategory: string;
  price: number;
  isFreeShare: boolean;
  negotiable: boolean;
  description: string;
  images: string[];
  visualType?: 'textbook' | 'ipad' | 'uniform' | 'drafting' | 'wrench' | 'fridge' | 'mechbook';
  sellerId: string;
  sellerBadge: string;
  sellerDept: string;
  sellerYear: string;
  sellerGpa: number;
  sellerGrade: string;
  location: string;
  preferredLocations: string[];
  safeZoneId: string;
  timeAgo: string;
  views: number;
  wishes: number;
  isUrgent?: boolean;
  urgentBadgeText?: string;
  status: ListingStatus;
  isbn?: string;
  createdAt: string;
}

export interface FreeSlot {
  id: string;
  dayLabel: string;
  periodLabel: string;
  timeRange: string;
  remainingText: string;
  recommendedZone: string;
}

export interface ChatMessage {
  id: string;
  roomId: string;
  sender: 'me' | 'other' | 'system';
  text: string;
  timestamp: string;
  imageUrl?: string;
}

export interface TradeAppointment {
  id: string;
  slotLabel: string;
  dateTimeLabel: string;
  location: string;
  calendarAdded: boolean;
  confirmedAt: string;
}

export interface ChatRoom {
  id: string;
  listingId: string;
  listingTitle: string;
  listingPrice: number;
  listingImage: string;
  listingVisualType?: Listing['visualType'];
  listingStatus: ListingStatus;
  partnerName: string;
  partnerDept: string;
  partnerYear: string;
  partnerGrade: string;
  unreadCount: number;
  matchingSlots: FreeSlot[];
  selectedSlotId: string;
  appointment: TradeAppointment | null;
  messages: ChatMessage[];
}

export interface TradeReview {
  id: string;
  reviewerLabel: string;
  itemTitle: string;
  rating: string;
  comment: string;
  tags: string[];
  createdAt: string;
}

export interface CampusNotification {
  id: string;
  title: string;
  body: string;
  timeAgo: string;
  unread: boolean;
  targetTab?: AppTab;
  listingId?: string;
}
