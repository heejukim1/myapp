import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Award,
  Check,
  ChevronLeft,
  ChevronRight,
  Heart,
  MapPin,
  MoreVertical,
  Share2,
  Shield,
  Video,
} from 'lucide-react';
import { CAMPUS_SAFE_ZONES } from '../data/seedData';
import type { Listing } from '../types/market';
import { ListingVisual } from './ListingVisual';

interface ProductDetailViewProps {
  listing: Listing;
  isWished: boolean;
  onBack: () => void;
  onToggleWish: (listingId: string) => void;
  onStartChat: (listing: Listing, selectedZoneName: string) => void;
  onReserveEscrow: (listingId: string, selectedZoneName: string) => void;
}

export const ProductDetailView: React.FC<ProductDetailViewProps> = ({
  listing,
  isWished,
  onBack,
  onToggleWish,
  onStartChat,
  onReserveEscrow,
}) => {
  const safeZones = useMemo(() => CAMPUS_SAFE_ZONES.slice(0, 4), []);
  const initialZone =
    safeZones.find((z) => z.id === listing.safeZoneId)?.id ?? safeZones[0].id;
  const [selectedZoneId, setSelectedZoneId] = useState(initialZone);
  const [slideIndex, setSlideIndex] = useState(0);
  const [shareToast, setShareToast] = useState<string | null>(null);
  const [moreOpen, setMoreOpen] = useState(false);
  const [escrowModalOpen, setEscrowModalOpen] = useState(false);
  const [escrowDone, setEscrowDone] = useState(false);

  const selectedZone =
    safeZones.find((z) => z.id === selectedZoneId) ?? safeZones[0];

  // Build 4 preview slides for realistic carousel matching "1/4" indicator
  const totalSlides = Math.max(listing.images.length, 4);

  const handleShare = async () => {
    const shareText = `[인하공전 마켓] ${listing.title} - ${
      listing.isFreeShare ? '무료 나눔' : `₩${listing.price.toLocaleString('ko-KR')}`
    }`;
    try {
      await navigator.clipboard?.writeText(shareText);
    } catch {
      // ignore clipboard restrictions
    }
    setShareToast('상품 링크가 복사되었습니다.');
    setTimeout(() => setShareToast(null), 2200);
  };

  return (
    <div className="min-h-screen bg-[#F6F7FB] pb-28 lg:pb-12">
      {/* Desktop Header Bar */}
      <div className="hidden lg:flex max-w-6xl mx-auto px-6 pt-6 pb-4 items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#5B6478] hover:text-[#141824] min-h-[40px] px-3 rounded-xl hover:bg-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>목록으로 돌아가기</span>
        </button>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#141824] bg-white border border-[#E5E8F0] px-3.5 py-2 rounded-xl hover:bg-[#F8F9FD]"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>공유</span>
          </button>
        </div>
      </div>

      <div className="max-w-6xl mx-auto lg:px-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Image Gallery + Seller + Description */}
        <div className="lg:col-span-7 space-y-4">
          {/* Top Image Carousel */}
          <div className="relative aspect-[4/3] sm:aspect-[16/11] bg-[#E9ECF4] lg:rounded-3xl overflow-hidden">
            {/* Mobile Floating Controls */}
            <div className="lg:hidden absolute top-3 left-3 right-3 z-20 flex items-center justify-between">
              <button
                type="button"
                onClick={onBack}
                aria-label="뒤로가기"
                className="w-10 h-10 rounded-full bg-[#141824]/45 backdrop-blur-xs text-white flex items-center justify-center"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div className="flex items-center gap-2 relative">
                <button
                  type="button"
                  onClick={handleShare}
                  aria-label="공유하기"
                  className="w-10 h-10 rounded-full bg-[#141824]/45 backdrop-blur-xs text-white flex items-center justify-center"
                >
                  <Share2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setMoreOpen((p) => !p)}
                  aria-label="더보기"
                  className="w-10 h-10 rounded-full bg-[#141824]/45 backdrop-blur-xs text-white flex items-center justify-center"
                >
                  <MoreVertical className="w-4 h-4" />
                </button>
                {moreOpen && (
                  <div className="absolute right-0 top-12 w-40 bg-white rounded-2xl shadow-xl border border-[#E5E8F0] py-1.5 text-xs text-[#141824]">
                    <button
                      type="button"
                      onClick={() => {
                        setMoreOpen(false);
                        setShareToast('관심 목록 상태가 업데이트되었습니다.');
                        setTimeout(() => setShareToast(null), 2000);
                      }}
                      className="w-full text-left px-4 py-2.5 hover:bg-[#F5F7FC]"
                    >
                      새로고침
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMoreOpen(false);
                        setShareToast('인하공전 학생자치 안전팀에 신고가 접수되었습니다.');
                        setTimeout(() => setShareToast(null), 2200);
                      }}
                      className="w-full text-left px-4 py-2.5 text-[#D83B19] hover:bg-[#FFF5F2]"
                    >
                      게시물 신고하기
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Active Slide */}
            <div className="w-full h-full relative">
              <ListingVisual
                image={listing.images[slideIndex % Math.max(listing.images.length, 1)]}
                visualType={listing.visualType}
                title={listing.title}
                className="w-full h-full"
              />
              {slideIndex > 0 && listing.images.length <= 1 && (
                <div className="absolute inset-0 bg-[#141824]/15 backdrop-blur-[1px] flex items-end p-5">
                  <div className="bg-white/95 rounded-xl px-3.5 py-2 text-xs font-semibold text-[#141824] shadow-sm">
                    상세 컷 #{slideIndex + 1} · {listing.subCategory} 실물 상태 확인
                  </div>
                </div>
              )}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/35 to-transparent" />
            </div>

            {/* Slide Prev/Next Controls */}
            <button
              type="button"
              onClick={() => setSlideIndex((prev) => (prev - 1 + totalSlides) % totalSlides)}
              aria-label="이전 사진"
              className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/80 hover:bg-white text-[#141824] flex items-center justify-center shadow-sm transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setSlideIndex((prev) => (prev + 1) % totalSlides)}
              aria-label="다음 사진"
              className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/80 hover:bg-white text-[#141824] flex items-center justify-center shadow-sm transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            {/* 1/4 Indicator Pill */}
            <div className="absolute bottom-3 right-3 bg-[#141824]/75 text-white text-xs font-semibold px-3 py-1 rounded-full font-mono-num">
              {slideIndex + 1}/{totalSlides}
            </div>
          </div>

          <div className="px-4 lg:px-0 space-y-4">
            {/* Seller Card */}
            <div className="bg-white rounded-2xl border border-[#E6EAF3] p-4 flex items-center justify-between gap-3 shadow-xs">
              <div className="flex items-center gap-3 min-w-0">
                <div className="relative w-12 h-12 rounded-full bg-[#EEF0FD] border border-[#D4DAF7] flex items-center justify-center text-[#4438DA] font-extrabold text-sm shrink-0">
                  {listing.sellerDept.slice(0, 2)}
                  <span className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-[#4438DA] text-white flex items-center justify-center border-2 border-white">
                    <Check className="w-3 h-3 stroke-[3]" />
                  </span>
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#141824] truncate">
                    {listing.sellerDept} {listing.sellerYear} · 인증 완료
                  </p>
                  <p className="text-xs font-semibold text-[#4438DA] mt-0.5 tabular-nums">
                    매너학점 {listing.sellerGpa.toFixed(2)} / 4.5 ({listing.sellerGrade} 등급)
                  </p>
                </div>
              </div>
              <span className="shrink-0 inline-flex items-center gap-1 bg-[#EEF0FD] text-[#4438DA] text-xs font-bold px-3 py-1.5 rounded-full">
                <Award className="w-3.5 h-3.5" />
                {listing.sellerGrade}
              </span>
            </div>

            {/* Item Title, Price, Meta & Description */}
            <div className="bg-white rounded-2xl border border-[#E6EAF3] p-5 shadow-xs space-y-3">
              <div className="flex items-center justify-between text-xs text-[#5B6478]">
                <span>
                  {listing.categoryLabel} &gt; {listing.subCategory}
                </span>
                {listing.status !== '판매 중' && (
                  <span className="font-bold text-[#4438DA] bg-[#EEF0FD] px-2.5 py-0.5 rounded-full">
                    {listing.status}
                  </span>
                )}
              </div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-[#141824] leading-snug text-balance">
                {listing.title}
              </h1>
              <div className="flex flex-wrap items-baseline justify-between gap-2 pt-1">
                <span className="text-2xl sm:text-[26px] font-extrabold text-[#D83B19] font-mono-num">
                  {listing.isFreeShare
                    ? '무료 나눔'
                    : `₩${listing.price.toLocaleString('ko-KR')}`}
                </span>
                <span className="text-xs text-[#5B6478] tabular-nums">
                  {listing.timeAgo} · 조회 {listing.views} · 찜 {listing.wishes}
                </span>
              </div>
              {listing.negotiable && !listing.isFreeShare && (
                <p className="text-xs font-semibold text-[#4438DA]">
                  · 가격 제안 가능 · 공강 시간 캠퍼스 직거래
                </p>
              )}
              <div className="pt-3 border-t border-[#EFF1F7] text-sm text-[#353C4E] leading-relaxed whitespace-pre-line">
                {listing.description}
              </div>
              {listing.isbn && (
                <div className="pt-2 text-xs text-[#5B6478] font-mono-num">
                  ISBN-13: {listing.isbn}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Campus Safe Zone Selector & Escrow CTA */}
        <div className="lg:col-span-5 px-4 lg:px-0 space-y-4 lg:sticky lg:top-6">
          {/* Campus Safe Trade Zone Card */}
          <div className="bg-white rounded-2xl border border-[#E6EAF3] p-4 sm:p-5 shadow-xs space-y-3.5">
            <div className="flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-[#D83B19]" />
              <h2 className="text-sm sm:text-base font-bold text-[#141824]">
                캠퍼스 안심 거래존 선택 (학우 94% 선호)
              </h2>
            </div>

            {/* Interactive Mini Campus Map Preview */}
            <div className="relative h-32 rounded-2xl bg-[#EEF2FA] border border-[#E0E6F5] overflow-hidden flex items-center justify-center">
              {/* Subtle campus grid lines */}
              <svg
                viewBox="0 0 360 130"
                className="absolute inset-0 w-full h-full opacity-55"
                aria-hidden="true"
              >
                <path d="M 0 65 L 360 65 M 180 0 L 180 130" stroke="#D5DDF0" strokeWidth="1.5" strokeDasharray="4 4" />
                <rect x="40" y="24" width="66" height="34" rx="6" fill="#E0E6F5" />
                <rect x="245" y="22" width="76" height="38" rx="6" fill="#E0E6F5" />
                <rect x="135" y="78" width="90" height="32" rx="6" fill="#E0E6F5" />
              </svg>
              <div className="relative z-10 inline-flex items-center gap-1.5 bg-[#4438DA] text-white text-xs font-bold px-4 py-2 rounded-full shadow-md">
                <MapPin className="w-3.5 h-3.5" />
                <span>{selectedZone.shortName}</span>
              </div>
              <span className="absolute bottom-2 right-3 text-[10px] font-medium text-[#5B6478]">
                {selectedZone.description}
              </span>
            </div>

            {/* Radio Options */}
            <div className="space-y-2">
              {safeZones.map((zone) => {
                const isSelected = zone.id === selectedZoneId;
                return (
                  <button
                    key={zone.id}
                    type="button"
                    onClick={() => setSelectedZoneId(zone.id)}
                    className={`w-full min-h-[48px] px-3.5 py-2.5 rounded-xl border flex items-center justify-between gap-3 text-left transition-all ${
                      isSelected
                        ? 'border-[#4438DA] bg-[#F7F8FE] text-[#4438DA]'
                        : 'border-[#E5E8F0] bg-white text-[#141824] hover:border-[#C2CAF0]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`w-4.5 h-4.5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                          isSelected ? 'border-[#4438DA]' : 'border-[#B6BFCE]'
                        }`}
                      >
                        {isSelected && (
                          <span className="w-2.5 h-2.5 rounded-full bg-[#4438DA]" />
                        )}
                      </span>
                      <span
                        className={`text-xs sm:text-sm truncate ${
                          isSelected ? 'font-bold' : 'font-medium'
                        }`}
                      >
                        {zone.name}
                      </span>
                    </div>
                    {zone.id === 'student-hall' ? (
                      <Video
                        className={`w-4 h-4 shrink-0 ${
                          isSelected ? 'text-[#4438DA]' : 'text-[#768096]'
                        }`}
                      />
                    ) : (
                      <MapPin
                        className={`w-4 h-4 shrink-0 ${
                          isSelected ? 'text-[#4438DA]' : 'text-[#768096]'
                        }`}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Escrow Protection Banner */}
          <div className="bg-[#EEF0FB] border border-[#DCE1F6] rounded-xl px-4 py-2.5 flex items-center justify-center gap-2 text-xs font-semibold text-[#3B4257]">
            <Shield className="w-4 h-4 text-[#D83B19] shrink-0" />
            <span>물품을 직접 확인 후 인수할 때까지 대금이 안전하게 보호됩니다</span>
          </div>

          {/* Desktop Action Bar */}
          <div className="hidden lg:flex items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => onToggleWish(listing.id)}
              aria-label="찜하기"
              className="w-12 h-12 rounded-xl border border-[#DCE1EE] bg-white hover:bg-[#F7F8FC] flex items-center justify-center shrink-0 transition-colors"
            >
              <Heart
                className={`w-5 h-5 ${
                  isWished ? 'text-[#D83B19] fill-[#D83B19]' : 'text-[#5B6478]'
                }`}
              />
            </button>
            <button
              type="button"
              onClick={() => onStartChat(listing, selectedZone.name)}
              className="flex-1 min-h-[48px] rounded-xl bg-[#EEF0FD] hover:bg-[#E1E5FA] text-[#4438DA] font-bold text-sm transition-colors"
            >
              공강 시간 조율 채팅
            </button>
            <button
              type="button"
              onClick={() => {
                setEscrowDone(false);
                setEscrowModalOpen(true);
              }}
              className="flex-1 min-h-[48px] rounded-xl bg-[#D83B19] hover:bg-[#C03112] text-white font-bold text-sm shadow-md shadow-[#D83B19]/20 transition-colors"
            >
              안심 예약/결제하기
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Sticky Bottom Bar */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E5E8F0] px-4 py-3 pb-safe">
        <div className="max-w-lg mx-auto flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => onToggleWish(listing.id)}
            aria-label="찜하기"
            className="w-12 h-12 rounded-xl border border-[#DCE1EE] bg-white flex items-center justify-center shrink-0"
          >
            <Heart
              className={`w-5 h-5 ${
                isWished ? 'text-[#D83B19] fill-[#D83B19]' : 'text-[#5B6478]'
              }`}
            />
          </button>
          <button
            type="button"
            onClick={() => onStartChat(listing, selectedZone.name)}
            className="flex-1 min-h-[48px] rounded-xl bg-[#EEF0FD] text-[#4438DA] font-bold text-xs sm:text-sm"
          >
            공강 시간 조율 채팅
          </button>
          <button
            type="button"
            onClick={() => {
              setEscrowDone(false);
              setEscrowModalOpen(true);
            }}
            className="flex-1 min-h-[48px] rounded-xl bg-[#D83B19] text-white font-bold text-xs sm:text-sm shadow-sm"
          >
            안심 예약/결제하기
          </button>
        </div>
      </div>

      {/* Share / Toast Feedback */}
      {shareToast && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 bg-[#141824] text-white text-xs font-semibold px-4 py-2.5 rounded-full shadow-lg">
          {shareToast}
        </div>
      )}

      {/* Escrow Reservation Modal */}
      {escrowModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl space-y-4">
            {!escrowDone ? (
              <>
                <div className="flex items-center gap-2 text-[#4438DA]">
                  <Shield className="w-5 h-5" />
                  <h3 className="text-base font-bold text-[#141824]">
                    인하공전 안심 에스크로 예약
                  </h3>
                </div>
                <div className="rounded-2xl bg-[#F6F7FB] border border-[#E5E8F0] p-4 space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-[#5B6478]">거래 물품</span>
                    <span className="font-bold text-[#141824] truncate max-w-[200px]">
                      {listing.title}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#5B6478]">결제 보호 금액</span>
                    <span className="font-extrabold text-[#D83B19] font-mono-num">
                      {listing.isFreeShare
                        ? '₩0 (무료 나눔)'
                        : `₩${listing.price.toLocaleString('ko-KR')}`}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#5B6478]">선택 안심 거래존</span>
                    <span className="font-semibold text-[#4438DA]">
                      {selectedZone.shortName}
                    </span>
                  </div>
                </div>
                <p className="text-xs text-[#5B6478] leading-relaxed">
                  직거래 현장에서 물품 상태를 확인한 후 <strong>인수 확정</strong>을 누르기 전까지 대금이 안전하게 보관됩니다.
                </p>
                <div className="flex gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setEscrowModalOpen(false)}
                    className="flex-1 min-h-[46px] rounded-xl border border-[#DCE1EE] text-sm font-semibold text-[#5B6478]"
                  >
                    취소
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onReserveEscrow(listing.id, selectedZone.name);
                      setEscrowDone(true);
                    }}
                    className="flex-1 min-h-[46px] rounded-xl bg-[#D83B19] text-white text-sm font-bold"
                  >
                    예약 확정하기
                  </button>
                </div>
              </>
            ) : (
              <div className="text-center py-3 space-y-3">
                <div className="w-12 h-12 rounded-full bg-[#EEF0FD] text-[#4438DA] flex items-center justify-center mx-auto">
                  <Check className="w-6 h-6 stroke-[2.5]" />
                </div>
                <h3 className="text-lg font-extrabold text-[#141824]">
                  안심 거래 예약이 완료되었습니다!
                </h3>
                <p className="text-xs text-[#5B6478] leading-relaxed">
                  판매자({listing.sellerBadge})와의 공강 시간 직거래 채팅방에서 만날 시간을 바로 확정해 보세요.
                </p>
                <div className="flex gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setEscrowModalOpen(false)}
                    className="flex-1 min-h-[46px] rounded-xl border border-[#DCE1EE] text-sm font-semibold text-[#5B6478]"
                  >
                    닫기
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEscrowModalOpen(false);
                      onStartChat(listing, selectedZone.name);
                    }}
                    className="flex-1 min-h-[46px] rounded-xl bg-[#4438DA] text-white text-sm font-bold"
                  >
                    채팅으로 시간 정하기
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
