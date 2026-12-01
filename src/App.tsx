import { useEffect, useMemo, useState } from 'react';
import { CampusMapView } from './components/CampusMapView';
import { ChatView } from './components/ChatView';
import { EnrollItemView } from './components/EnrollItemView';
import { HomeMarketplaceView } from './components/HomeMarketplaceView';
import { MyInhaView } from './components/MyInhaView';
import { BottomTabBar, DesktopSidebar } from './components/NavigationChrome';
import { OnboardingView } from './components/OnboardingView';
import { ProductDetailView } from './components/ProductDetailView';
import {
  DEFAULT_USER_PROFILE,
  SEED_CHAT_ROOMS,
  SEED_LISTINGS,
  SEED_NOTIFICATIONS,
  SEED_REVIEWS,
} from './data/seedData';
import {
  confirmAppointmentWithSync,
  createListingWithSync,
  fetchListingsWithFallback,
  getOnboardingComplete,
  loadChatRooms,
  loadLocalProfile,
  loadWishes,
  resetAllLocalData,
  saveChatRooms,
  saveListingsLocal,
  saveLocalProfile,
  saveWishes,
  sendMessageWithSync,
  setOnboardingComplete,
  supabase,
  syncStudentVerification,
} from './lib/supabase';
import type {
  AppTab,
  CampusNotification,
  ChatMessage,
  ChatRoom,
  Listing,
  TradeAppointment,
  UserProfile,
} from './types/market';

export function App() {
  const [onboarded, setOnboarded] = useState<boolean>(() => getOnboardingComplete());
  const [userProfile, setUserProfile] = useState<UserProfile>(() =>
    loadLocalProfile(DEFAULT_USER_PROFILE)
  );
  const [listings, setListings] = useState<Listing[]>(SEED_LISTINGS);
  const [wishes, setWishes] = useState<string[]>(() =>
    loadWishes(['item-mech-design-4', 'item-ipad-air-5'])
  );
  const [chatRooms, setChatRooms] = useState<ChatRoom[]>(() =>
    loadChatRooms(SEED_CHAT_ROOMS)
  );
  const [notifications, setNotifications] =
    useState<CampusNotification[]>(SEED_NOTIFICATIONS);

  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [selectedListingId, setSelectedListingId] = useState<string | null>(null);
  const [activeChatRoomId, setActiveChatRoomId] = useState<string>(
    SEED_CHAT_ROOMS[0].id
  );
  const [selectedZoneFilter, setSelectedZoneFilter] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2600);
  };

  // Load initial listings from Supabase (with automatic local fallback) & subscribe to realtime updates
  useEffect(() => {
    let active = true;
    fetchListingsWithFallback(SEED_LISTINGS).then(({ listings: loaded }) => {
      if (active) {
        setListings(loaded);
      }
    });

    const channel = supabase
      .channel('inhatc-market-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'listings' },
        () => {
          fetchListingsWithFallback(SEED_LISTINGS).then(({ listings: loaded }) => {
            if (active) setListings(loaded);
          });
        }
      )
      .subscribe();

    return () => {
      active = false;
      supabase.removeChannel(channel);
    };
  }, []);

  const unreadChatCount = useMemo(
    () => chatRooms.reduce((sum, room) => sum + room.unreadCount, 0),
    [chatRooms]
  );

  const selectedListing = useMemo(
    () => listings.find((item) => item.id === selectedListingId) ?? null,
    [listings, selectedListingId]
  );

  const handleOnboardingComplete = async (profile: UserProfile) => {
    setUserProfile(profile);
    await syncStudentVerification(profile);
    setOnboarded(true);
    setActiveTab('home');
    showToast(`${profile.department} ${profile.admissionYear} 인증이 완료되었습니다.`);
  };

  const handleToggleWish = (listingId: string) => {
    const alreadyWished = wishes.includes(listingId);
    const nextWishes = alreadyWished
      ? wishes.filter((id) => id !== listingId)
      : [...wishes, listingId];
    setWishes(nextWishes);
    saveWishes(nextWishes);

    const updatedListings = listings.map((item) =>
      item.id === listingId
        ? {
            ...item,
            wishes: Math.max(0, item.wishes + (alreadyWished ? -1 : 1)),
          }
        : item
    );
    setListings(updatedListings);
    saveListingsLocal(updatedListings);
  };

  const handleOpenDetail = (listingId: string) => {
    const updated = listings.map((item) =>
      item.id === listingId ? { ...item, views: item.views + 1 } : item
    );
    setListings(updated);
    saveListingsLocal(updated);
    setSelectedListingId(listingId);
  };

  const handleCreateListing = async (newListing: Listing) => {
    const { listings: updated } = await createListingWithSync(newListing, listings);
    setListings(updated);
    setSelectedListingId(null);
    setActiveTab('home');
    showToast('캠퍼스 마켓에 물품이 등록되었습니다!');
  };

  const handleStartChat = (listing: Listing, selectedZoneName: string) => {
    const existing = chatRooms.find((r) => r.listingId === listing.id);
    if (existing) {
      const updatedRooms = chatRooms.map((r) =>
        r.id === existing.id ? { ...r, unreadCount: 0 } : r
      );
      setChatRooms(updatedRooms);
      saveChatRooms(updatedRooms);
      setActiveChatRoomId(existing.id);
      setSelectedListingId(null);
      setActiveTab('chat');
      return;
    }

    const newRoom: ChatRoom = {
      id: `chat-${listing.id}`,
      listingId: listing.id,
      listingTitle: listing.title,
      listingPrice: listing.price,
      listingImage: listing.images[0] ?? '',
      listingVisualType: listing.visualType,
      listingStatus: listing.status,
      partnerName: listing.sellerBadge.split(' ')[0] + ' 학우',
      partnerDept: listing.sellerDept,
      partnerYear: listing.sellerYear,
      partnerGrade: listing.sellerGrade,
      unreadCount: 0,
      matchingSlots: [
        {
          id: `slot-${Date.now()}-1`,
          dayLabel: '오늘(화)',
          periodLabel: '3교시',
          timeRange: '12:15 ~ 12:50',
          remainingText: '공강 35분 남음!',
          recommendedZone: selectedZoneName,
        },
        {
          id: `slot-${Date.now()}-2`,
          dayLabel: '내일(수)',
          periodLabel: '5교시',
          timeRange: '14:00 ~ 14:50',
          remainingText: '양측 공강 일치',
          recommendedZone: selectedZoneName,
        },
      ],
      selectedSlotId: `slot-${Date.now()}-1`,
      appointment: null,
      messages: [
        {
          id: `msg-init-${Date.now()}`,
          roomId: `chat-${listing.id}`,
          sender: 'other',
          text: `안녕하세요 학우님! [${listing.title}] 관심 가져주셔서 감사해요. ${selectedZoneName}에서 공강 시간에 바로 거래 가능합니다.`,
          timestamp: new Date().toLocaleTimeString('ko-KR', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: false,
          }),
        },
      ],
    };

    const nextRooms = [newRoom, ...chatRooms];
    setChatRooms(nextRooms);
    saveChatRooms(nextRooms);
    setActiveChatRoomId(newRoom.id);
    setSelectedListingId(null);
    setActiveTab('chat');
  };

  const handleReserveEscrow = (listingId: string, selectedZoneName: string) => {
    const updatedListings = listings.map((item) =>
      item.id === listingId ? { ...item, status: '거래 예약 중' as const } : item
    );
    setListings(updatedListings);
    saveListingsLocal(updatedListings);

    const updatedRooms = chatRooms.map((r) =>
      r.listingId === listingId
        ? { ...r, listingStatus: '거래 예약 중' as const }
        : r
    );
    setChatRooms(updatedRooms);
    saveChatRooms(updatedRooms);
    showToast(`${selectedZoneName} 안심 에스크로 예약이 완료되었습니다.`);
  };

  const handleSendMessage = async (
    roomId: string,
    text: string,
    imageUrl?: string
  ) => {
    const nowTime = new Date().toLocaleTimeString('ko-KR', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
    const newMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      roomId,
      sender: 'me',
      text,
      timestamp: nowTime,
      imageUrl,
    };

    const updated = await sendMessageWithSync(roomId, newMsg, chatRooms);
    setChatRooms(updated);

    // Responsive campus partner reply simulation for interactive testing
    setTimeout(() => {
      const replyTime = new Date().toLocaleTimeString('ko-KR', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      });
      const replyMsg: ChatMessage = {
        id: `msg-reply-${Date.now()}`,
        roomId,
        sender: 'other',
        text: '확인했습니다 학우님! 공강 시간에 맞춰서 안심존에서 뵙겠습니다.',
        timestamp: replyTime,
      };
      setChatRooms((current) => {
        const next = current.map((room) =>
          room.id === roomId
            ? { ...room, messages: [...room.messages, replyMsg] }
            : room
        );
        saveChatRooms(next);
        return next;
      });
    }, 800);
  };

  const handleSelectSlot = (roomId: string, slotId: string) => {
    const updated = chatRooms.map((r) =>
      r.id === roomId ? { ...r, selectedSlotId: slotId } : r
    );
    setChatRooms(updated);
    saveChatRooms(updated);
  };

  const handleConfirmAppointment = async (
    roomId: string,
    appointment: TradeAppointment
  ) => {
    const updated = await confirmAppointmentWithSync(
      roomId,
      appointment,
      chatRooms
    );
    setChatRooms(updated);

    const targetRoom = updated.find((r) => r.id === roomId);
    if (targetRoom) {
      const nextListings = listings.map((l) =>
        l.id === targetRoom.listingId
          ? { ...l, status: '거래 예약 중' as const }
          : l
      );
      setListings(nextListings);
      saveListingsLocal(nextListings);
    }
    showToast(`직거래 약속이 확정되어 캘린더에 추가되었습니다!`);
  };

  const handleUpdateProfile = (nextProfile: UserProfile) => {
    setUserProfile(nextProfile);
    saveLocalProfile(nextProfile);
    showToast('프로필 정보가 저장되었습니다.');
  };

  const handleResetOnboarding = () => {
    setOnboardingComplete(false);
    setOnboarded(false);
  };

  if (!onboarded) {
    return (
      <OnboardingView
        initialProfile={userProfile}
        onComplete={handleOnboardingComplete}
      />
    );
  }

  const showChrome = !selectedListing && activeTab !== 'enroll';

  return (
    <div className="min-h-screen bg-[#F6F7FB] text-[#141824]">
      {showChrome && (
        <DesktopSidebar
          activeTab={activeTab}
          unreadChatCount={unreadChatCount}
          userProfile={userProfile}
          onSelectTab={(tab) => {
            setSelectedListingId(null);
            setActiveTab(tab);
          }}
        />
      )}

      <main className={showChrome ? 'lg:pl-64' : ''}>
        {selectedListing ? (
          <ProductDetailView
            listing={selectedListing}
            isWished={wishes.includes(selectedListing.id)}
            onBack={() => setSelectedListingId(null)}
            onToggleWish={handleToggleWish}
            onStartChat={handleStartChat}
            onReserveEscrow={handleReserveEscrow}
          />
        ) : activeTab === 'home' ? (
          <HomeMarketplaceView
            listings={listings}
            wishes={wishes}
            notifications={notifications}
            userProfile={userProfile}
            selectedZoneFilter={selectedZoneFilter}
            onSelectZoneFilter={setSelectedZoneFilter}
            onToggleWish={handleToggleWish}
            onOpenDetail={handleOpenDetail}
            onOpenEnroll={() => setActiveTab('enroll')}
            onNavigateTab={(tab) => setActiveTab(tab)}
            onMarkNotificationsRead={() =>
              setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })))
            }
          />
        ) : activeTab === 'map' ? (
          <CampusMapView
            listings={listings}
            onOpenDetail={handleOpenDetail}
            onFilterByZone={(zoneShort) => {
              setSelectedZoneFilter(zoneShort);
              setActiveTab('home');
            }}
          />
        ) : activeTab === 'enroll' ? (
          <EnrollItemView
            userProfile={userProfile}
            onCancel={() => setActiveTab('home')}
            onSubmitListing={handleCreateListing}
          />
        ) : activeTab === 'chat' ? (
          <ChatView
            rooms={chatRooms}
            activeRoomId={activeChatRoomId}
            onSelectRoom={(id) => {
              setActiveChatRoomId(id);
              setChatRooms((prev) => {
                const next = prev.map((r) =>
                  r.id === id ? { ...r, unreadCount: 0 } : r
                );
                saveChatRooms(next);
                return next;
              });
            }}
            onBackToHome={() => setActiveTab('home')}
            onOpenListing={handleOpenDetail}
            onSendMessage={handleSendMessage}
            onSelectSlot={handleSelectSlot}
            onConfirmAppointment={handleConfirmAppointment}
          />
        ) : (
          <MyInhaView
            profile={userProfile}
            listings={listings}
            reviews={SEED_REVIEWS}
            onOpenDetail={handleOpenDetail}
            onUpdateProfile={handleUpdateProfile}
            onResetOnboarding={() => {
              resetAllLocalData();
              handleResetOnboarding();
            }}
          />
        )}
      </main>

      {showChrome && (
        <BottomTabBar
          activeTab={activeTab}
          unreadChatCount={unreadChatCount}
          userProfile={userProfile}
          onSelectTab={(tab) => {
            setSelectedListingId(null);
            setActiveTab(tab);
          }}
        />
      )}

      {toastMessage && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-[#141824] text-white text-xs font-semibold px-4 py-2.5 rounded-full shadow-xl whitespace-nowrap">
          {toastMessage}
        </div>
      )}
    </div>
  );
}

export default App;
