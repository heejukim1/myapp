import React, { useMemo, useState } from 'react';
import {
  Bell,
  ChevronDown,
  Flame,
  Heart,
  MapPin,
  Plus,
  Search,
  SlidersHorizontal,
  X,
  Zap,
} from 'lucide-react';
import { CAMPUS_SAFE_ZONES } from '../data/seedData';
import type {
  AppTab,
  CampusNotification,
  CategoryKey,
  Listing,
  UserProfile,
} from '../types/market';
import { ListingVisual } from './ListingVisual';

interface HomeMarketplaceViewProps {
  listings: Listing[];
  wishes: string[];
  notifications: CampusNotification[];
  userProfile: UserProfile;
  selectedZoneFilter: string | null;
  onSelectZoneFilter: (zoneName: string | null) => void;
  onToggleWish: (listingId: string) => void;
  onOpenDetail: (listingId: string) => void;
  onOpenEnroll: () => void;
  onNavigateTab: (tab: AppTab) => void;
  onMarkNotificationsRead: () => void;
}

const CATEGORIES: { key: CategoryKey; label: string }[] = [
  { key: 'all', label: '전체' },
  { key: 'textbook', label: '📚 전공서적' },
  { key: 'equipment', label: '🛠️ 실습장비·노트북' },
  { key: 'living', label: '🏠 자취·원룸' },
  { key: 'uniform', label: '✈️ 항공·실습복' },
  { key: 'free', label: '🎁 무료나눔' },
];

export const HomeMarketplaceView: React.FC<HomeMarketplaceViewProps> = ({
  listings,
  wishes,
  notifications,
  userProfile,
  selectedZoneFilter,
  onSelectZoneFilter,
  onToggleWish,
  onOpenDetail,
  onOpenEnroll,
  onNavigateTab,
  onMarkNotificationsRead,
}) => {
  const [activeCategory, setActiveCategory] = useState<CategoryKey>('all');
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [scopeOpen, setScopeOpen] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [onlyMyDept, setOnlyMyDept] = useState(false);
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [onlyFreeShare, setOnlyFreeShare] = useState(false);

  const unreadNotifs = notifications.filter((n) => n.unread).length;

  const urgentItem = useMemo(
    () => listings.find((item) => item.isUrgent) ?? listings[1] ?? listings[0],
    [listings]
  );

  const filteredListings = useMemo(() => {
    return listings.filter((item) => {
      if (activeCategory === 'free') {
        if (!item.isFreeShare && item.category !== 'free') return false;
      } else if (activeCategory !== 'all') {
        if (item.category !== activeCategory) return false;
      }

      if (selectedZoneFilter) {
        const matchesZone =
          item.location.includes(selectedZoneFilter) ||
          item.preferredLocations.some((l) => l.includes(selectedZoneFilter));
        if (!matchesZone) return false;
      }

      if (onlyMyDept && item.sellerDept !== userProfile.department) return false;
      if (onlyAvailable && item.status === '거래완료') return false;
      if (onlyFreeShare && !item.isFreeShare) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const hit =
          item.title.toLowerCase().includes(q) ||
          item.sellerDept.toLowerCase().includes(q) ||
          item.location.toLowerCase().includes(q) ||
          item.categoryLabel.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [
    listings,
    activeCategory,
    selectedZoneFilter,
    onlyMyDept,
    onlyAvailable,
    onlyFreeShare,
    searchQuery,
    userProfile.department,
  ]);

  const gridItems = useMemo(() => {
    // Keep the urgent featured item highlighted above when viewing 'all' without search
    if (
      activeCategory === 'all' &&
      !searchQuery.trim() &&
      !selectedZoneFilter &&
      urgentItem
    ) {
      return filteredListings.filter((i) => i.id !== urgentItem.id);
    }
    return filteredListings;
  }, [filteredListings, activeCategory, searchQuery, selectedZoneFilter, urgentItem]);

  return (
    <div className="pb-24 lg:pb-10">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#E8ECF4]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          {/* Campus Selector */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setScopeOpen((prev) => !prev)}
              className="min-h-[40px] flex items-center gap-1.5 text-lg font-bold text-[#141824] tracking-tight whitespace-nowrap"
            >
              <span>
                {selectedZoneFilter
                  ? `인하공전 · ${selectedZoneFilter}`
                  : onlyMyDept
                    ? `인하공전 · ${userProfile.department}`
                    : '인하공전 캠퍼스 전체'}
              </span>
              <ChevronDown className="w-4 h-4 text-[#141824]" />
            </button>

            {scopeOpen && (
              <div className="absolute left-0 top-12 z-40 w-60 bg-white rounded-2xl border border-[#E2E6F0] shadow-xl py-2">
                <button
                  type="button"
                  onClick={() => {
                    onSelectZoneFilter(null);
                    setOnlyMyDept(false);
                    setScopeOpen(false);
                  }}
                  className={`w-full text-left px-4 py-2.5 text-sm font-medium hover:bg-[#F4F6FC] ${
                    !selectedZoneFilter && !onlyMyDept
                      ? 'text-[#4438DA] font-bold bg-[#EEF0FD]/60'
                      : 'text-[#141824]'
                  }`}
                >
                  인하공전 캠퍼스 전체
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onSelectZoneFilter(null);
                    setOnlyMyDept(true);
                    setScopeOpen(false);
                  }}
                  className={`w-full text-left px-4 py-2.5 text-sm font-medium hover:bg-[#F4F6FC] ${
                    onlyMyDept ? 'text-[#4438DA] font-bold bg-[#EEF0FD]/60' : 'text-[#141824]'
                  }`}
                >
                  내 학과만 보기 ({userProfile.department})
                </button>
                <div className="my-1 border-t border-[#EFF1F7]" />
                <p className="px-4 py-1 text-[11px] font-semibold text-[#5B6478]">
                  캠퍼스 안심존별 보기
                </p>
                {CAMPUS_SAFE_ZONES.map((z) => (
                  <button
                    key={z.id}
                    type="button"
                    onClick={() => {
                      onSelectZoneFilter(z.shortName);
                      setOnlyMyDept(false);
                      setScopeOpen(false);
                    }}
                    className={`w-full text-left px-4 py-2 text-xs font-medium hover:bg-[#F4F6FC] ${
                      selectedZoneFilter === z.shortName
                        ? 'text-[#4438DA] font-bold bg-[#EEF0FD]/60'
                        : 'text-[#141824]'
                    }`}
                  >
                    {z.shortName}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Action Icons */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setSearchOpen((prev) => !prev)}
              aria-label="상품 검색"
              className={`min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl transition-colors ${
                searchOpen
                  ? 'bg-[#EEF0FD] text-[#4438DA]'
                  : 'text-[#141824] hover:bg-[#F2F4FA]'
              }`}
            >
              <Search className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => setFilterOpen(true)}
              aria-label="필터 설정"
              className={`min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl transition-colors ${
                onlyAvailable || onlyFreeShare || onlyMyDept
                  ? 'bg-[#EEF0FD] text-[#4438DA]'
                  : 'text-[#141824] hover:bg-[#F2F4FA]'
              }`}
            >
              <SlidersHorizontal className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => {
                setNotifOpen(true);
                onMarkNotificationsRead();
              }}
              aria-label="알림 열기"
              className="relative min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-[#141824] hover:bg-[#F2F4FA] transition-colors"
            >
              <Bell className="w-5 h-5" />
              {unreadNotifs > 0 && (
                <span className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-[#D83B19]" />
              )}
            </button>
          </div>
        </div>

        {/* Collapsible Search Input */}
        {searchOpen && (
          <div className="max-w-6xl mx-auto px-4 sm:px-6 pb-3">
            <div className="flex items-center gap-2 bg-[#F4F6FB] border border-[#DCE1EE] rounded-xl px-3.5 py-2">
              <Search className="w-4 h-4 text-[#5B6478] shrink-0" />
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="전공서적, 실습장비, 학과명, 건물명으로 검색..."
                className="w-full text-sm bg-transparent text-[#141824] focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="text-[#5B6478] hover:text-[#141824] p-1"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        )}
      </header>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-4 space-y-5">
        {/* Campus Live Pulse Banner */}
        <button
          type="button"
          onClick={() => onNavigateTab('map')}
          className="w-full text-left rounded-2xl bg-gradient-to-r from-[#342CB0] to-[#4F44E5] text-white px-4 py-3.5 shadow-sm flex items-center gap-3 hover:brightness-105 transition-all"
        >
          <span className="w-5 h-5 rounded-full bg-[#22C55E] ring-4 ring-[#4F44E5]/40 shrink-0" />
          <p className="text-xs sm:text-sm font-medium leading-snug">
            <Flame className="w-4 h-4 text-[#FF8A4C] inline mr-1 -mt-0.5" />
            현재 <strong className="font-bold tabular-nums">2,480명</strong>의 인하공전 학우가 안전 거래 중! 방금 <strong className="font-bold">7호관</strong>에서 실습복 거래 완료
          </p>
        </button>

        {/* Category Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {CATEGORIES.map((cat) => {
            const active = activeCategory === cat.key;
            return (
              <button
                key={cat.key}
                type="button"
                onClick={() => setActiveCategory(cat.key)}
                className={`min-h-[38px] px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 border transition-colors ${
                  active
                    ? 'bg-[#4438DA] border-[#4438DA] text-white shadow-xs'
                    : 'bg-white border-[#E4E8F2] text-[#353C4E] hover:border-[#B6BDF5]'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Active Zone Chip if filtered */}
        {selectedZoneFilter && (
          <div className="flex items-center justify-between bg-[#EEF0FD] border border-[#C6CCF6] rounded-xl px-3.5 py-2 text-xs text-[#4438DA]">
            <span className="font-semibold">
              📍 {selectedZoneFilter} 직거래 가능 물품만 보고 있어요
            </span>
            <button
              type="button"
              onClick={() => onSelectZoneFilter(null)}
              className="font-bold underline"
            >
              전체 보기
            </button>
          </div>
        )}

        {/* Featured Urgent Section (shown on default All view) */}
        {activeCategory === 'all' && !searchQuery.trim() && !selectedZoneFilter && urgentItem && (
          <section>
            <div className="flex items-center gap-1.5 mb-2.5">
              <Zap className="w-4 h-4 text-[#F59E0B] fill-[#F59E0B]" />
              <h2 className="text-[15px] sm:text-base font-bold text-[#141824]">
                우리 학과 이번 주 마감 임박 실습템
              </h2>
            </div>

            <div
              role="button"
              tabIndex={0}
              onClick={() => onOpenDetail(urgentItem.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') onOpenDetail(urgentItem.id);
              }}
              className="bg-white rounded-2xl border border-[#E6EAF3] p-3.5 sm:p-4 flex items-center gap-4 shadow-xs hover:border-[#B6BDF5] transition-all cursor-pointer"
            >
              <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-xl overflow-hidden bg-[#EFF2F9] shrink-0">
                <ListingVisual
                  image={urgentItem.images[0]}
                  visualType={urgentItem.visualType}
                  title={urgentItem.title}
                />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 mb-1.5">
                  <span className="inline-block bg-[#FCEEE9] text-[#D83B19] text-[11px] font-bold px-2.5 py-0.5 rounded-full">
                    {urgentItem.urgentBadgeText || '실습주간 D-2'}
                  </span>
                  <span className="text-xs text-[#5B6478] tabular-nums">
                    학우 {urgentItem.wishes}명이 찜함
                  </span>
                </div>
                <h3 className="text-sm sm:text-base font-bold text-[#141824] truncate">
                  {urgentItem.title}
                </h3>
                <p className="mt-1 text-base sm:text-lg font-extrabold text-[#D83B19] font-mono-num">
                  {urgentItem.isFreeShare
                    ? '무료 나눔'
                    : `₩${urgentItem.price.toLocaleString('ko-KR')}`}
                </p>
              </div>
            </div>
          </section>
        )}

        {/* Product Grid */}
        <section>
          {gridItems.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[#E6EAF3] py-14 px-6 text-center">
              <p className="text-base font-bold text-[#141824]">
                조건에 맞는 캠퍼스 물품이 아직 없어요
              </p>
              <p className="text-sm text-[#5B6478] mt-1">
                검색어나 카테고리 필터를 초기화하거나 첫 물품을 등록해 보세요.
              </p>
              <div className="mt-4 flex justify-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setActiveCategory('all');
                    setSearchQuery('');
                    onSelectZoneFilter(null);
                    setOnlyMyDept(false);
                    setOnlyAvailable(false);
                    setOnlyFreeShare(false);
                  }}
                  className="min-h-[40px] px-4 py-2 rounded-xl border border-[#DCE1EE] text-xs font-semibold text-[#141824]"
                >
                  필터 초기화
                </button>
                <button
                  type="button"
                  onClick={onOpenEnroll}
                  className="min-h-[40px] px-4 py-2 rounded-xl bg-[#D83B19] text-white text-xs font-semibold"
                >
                  + 물품 등록하기
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
              {gridItems.map((item) => {
                const wished = wishes.includes(item.id);
                return (
                  <article
                    key={item.id}
                    className="bg-white rounded-2xl border border-[#E6EAF3] overflow-hidden shadow-xs hover:border-[#B6BDF5] transition-all flex flex-col justify-between group"
                  >
                    <div
                      role="button"
                      tabIndex={0}
                      onClick={() => onOpenDetail(item.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') onOpenDetail(item.id);
                      }}
                      className="cursor-pointer flex-1 flex flex-col"
                    >
                      {/* Thumbnail with Department/Year Pill */}
                      <div className="relative aspect-[4/3] bg-[#EFF2F9] overflow-hidden">
                        <ListingVisual
                          image={item.images[0]}
                          visualType={item.visualType}
                          title={item.title}
                          className="w-full h-full group-hover:scale-[1.03] transition-transform duration-200"
                        />
                        <span className="absolute top-2.5 left-2.5 bg-white/95 backdrop-blur-xs text-[#4438DA] text-[11px] font-bold px-2.5 py-1 rounded-full shadow-xs border border-[#E5E8F5]">
                          {item.sellerBadge}
                        </span>
                        {item.status !== '판매 중' && (
                          <span className="absolute bottom-2 right-2 bg-[#141824]/80 text-white text-[10px] font-semibold px-2 py-0.5 rounded-md">
                            {item.status}
                          </span>
                        )}
                      </div>

                      {/* Card Body */}
                      <div className="p-3 sm:p-3.5 flex-1 flex flex-col justify-between">
                        <div>
                          <h3 className="text-[13px] sm:text-sm font-semibold text-[#141824] leading-snug line-clamp-2">
                            {item.title}
                          </h3>
                          <p className="mt-1.5 text-[15px] sm:text-base font-extrabold text-[#141824] font-mono-num">
                            {item.isFreeShare ? (
                              <span className="text-[#D83B19]">무료 나눔</span>
                            ) : (
                              `₩${item.price.toLocaleString('ko-KR')}`
                            )}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Footer Location + Wish */}
                    <div className="px-3 sm:px-3.5 pb-3 flex items-center justify-between text-[11px] text-[#5B6478]">
                      <span className="flex items-center gap-1 truncate max-w-[70%]">
                        <MapPin className="w-3 h-3 text-[#D83B19] shrink-0" />
                        <span className="truncate">{item.location}</span>
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleWish(item.id);
                        }}
                        aria-label="찜하기"
                        className="inline-flex items-center gap-1 min-h-[28px] px-1.5 rounded-lg hover:bg-[#F5F7FC] transition-colors tabular-nums"
                      >
                        <Heart
                          className={`w-3.5 h-3.5 ${
                            wished ? 'text-[#D83B19] fill-[#D83B19]' : 'text-[#768096]'
                          }`}
                        />
                        <span className={wished ? 'text-[#D83B19] font-semibold' : ''}>
                          {item.wishes}
                        </span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Floating "+ 글쓰기" Button */}
      <button
        type="button"
        onClick={onOpenEnroll}
        className="fixed right-4 bottom-20 lg:right-8 lg:bottom-8 z-30 min-h-[48px] px-5 py-3 rounded-full bg-[#D83B19] hover:bg-[#C03112] active:scale-[0.97] text-white font-bold text-sm shadow-lg shadow-[#D83B19]/30 inline-flex items-center gap-1.5 transition-all"
      >
        <Plus className="w-4 h-4 stroke-[2.5]" />
        <span>글쓰기</span>
      </button>

      {/* Filter Modal */}
      {filterOpen && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#141824]">캠퍼스 맞춤 필터</h3>
              <button
                type="button"
                onClick={() => setFilterOpen(false)}
                className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl hover:bg-[#F2F4FA]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-3">
              <label className="flex items-center justify-between p-3.5 rounded-2xl border border-[#E5E8F0] cursor-pointer">
                <span className="text-sm font-semibold">
                  우리 학과({userProfile.department}) 매물만 보기
                </span>
                <input
                  type="checkbox"
                  checked={onlyMyDept}
                  onChange={(e) => setOnlyMyDept(e.target.checked)}
                  className="w-5 h-5 accent-[#4438DA]"
                />
              </label>
              <label className="flex items-center justify-between p-3.5 rounded-2xl border border-[#E5E8F0] cursor-pointer">
                <span className="text-sm font-semibold">거래 완료 물품 숨기기</span>
                <input
                  type="checkbox"
                  checked={onlyAvailable}
                  onChange={(e) => setOnlyAvailable(e.target.checked)}
                  className="w-5 h-5 accent-[#4438DA]"
                />
              </label>
              <label className="flex items-center justify-between p-3.5 rounded-2xl border border-[#E5E8F0] cursor-pointer">
                <span className="text-sm font-semibold">후배를 위한 무료 나눔만 보기</span>
                <input
                  type="checkbox"
                  checked={onlyFreeShare}
                  onChange={(e) => setOnlyFreeShare(e.target.checked)}
                  className="w-5 h-5 accent-[#4438DA]"
                />
              </label>
            </div>
            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setOnlyMyDept(false);
                  setOnlyAvailable(false);
                  setOnlyFreeShare(false);
                  onSelectZoneFilter(null);
                }}
                className="flex-1 min-h-[46px] rounded-xl border border-[#DCE1EE] text-sm font-semibold text-[#5B6478]"
              >
                초기화
              </button>
              <button
                type="button"
                onClick={() => setFilterOpen(false)}
                className="flex-1 min-h-[46px] rounded-xl bg-[#4438DA] text-white text-sm font-bold"
              >
                적용하기
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Notifications Drawer */}
      {notifOpen && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl p-5 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-[#141824]">캠퍼스 거래 알림</h3>
              <button
                type="button"
                onClick={() => setNotifOpen(false)}
                className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl hover:bg-[#F2F4FA]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-2.5 max-h-80 overflow-y-auto">
              {notifications.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => {
                    setNotifOpen(false);
                    if (n.listingId) {
                      onOpenDetail(n.listingId);
                    } else if (n.targetTab) {
                      onNavigateTab(n.targetTab);
                    }
                  }}
                  className="w-full text-left p-3.5 rounded-2xl border border-[#E5E8F0] hover:border-[#B6BDF5] bg-[#FAFBFD] transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#4438DA]">{n.title}</span>
                    <span className="text-[11px] text-[#5B6478]">{n.timeAgo}</span>
                  </div>
                  <p className="mt-1 text-xs text-[#141824] leading-relaxed">{n.body}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
