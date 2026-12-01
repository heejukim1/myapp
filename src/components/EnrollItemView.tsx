import React, { useRef, useState } from 'react';
import {
  Camera,
  Check,
  ChevronDown,
  Gift,
  Lightbulb,
  QrCode,
  X,
} from 'lucide-react';
import { ISBN_BOOK_PRESETS } from '../data/seedData';
import type { CategoryKey, Listing, UserProfile } from '../types/market';

interface EnrollItemViewProps {
  userProfile: UserProfile;
  onCancel: () => void;
  onSubmitListing: (listing: Listing) => Promise<void>;
}

const CATEGORY_OPTIONS: { key: Exclude<CategoryKey, 'all'>; label: string }[] = [
  { key: 'equipment', label: '🛠️ 실습 기자재/장비' },
  { key: 'textbook', label: '📚 전공서적' },
  { key: 'uniform', label: '✈️ 항공·실습복' },
  { key: 'living', label: '🏠 자취·원룸' },
  { key: 'free', label: '🎁 무료 나눔' },
];

const PREFERRED_ZONES = [
  '학생회관 로비',
  '7호관 종합실습관 앞',
  '도서관 라운지',
  '인하대 후문',
  '3호관 로비',
];

const SAMPLE_PHOTOS = [
  {
    label: '전공 교재',
    url: '/src/assets/images/item_textbook_mech_1796096196166.jpg',
  },
  {
    label: '실습 장비',
    url: '/src/assets/images/item_torque_wrench_1796096198198.jpg',
  },
  {
    label: '제도 도구',
    url: '/src/assets/images/item_drafting_board_1796096198020.jpg',
  },
];

export const EnrollItemView: React.FC<EnrollItemViewProps> = ({
  userProfile,
  onCancel,
  onSubmitListing,
}) => {
  const [photos, setPhotos] = useState<string[]>([
    '/src/assets/images/item_torque_wrench_1796096198198.jpg',
    '/src/assets/images/item_drafting_board_1796096198020.jpg',
  ]);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<Exclude<CategoryKey, 'all'>>('equipment');
  const [priceInput, setPriceInput] = useState('');
  const [negotiable, setNegotiable] = useState(true);
  const [isFreeShare, setIsFreeShare] = useState(false);
  const [description, setDescription] = useState('');
  const [selectedZones, setSelectedZones] = useState<string[]>([
    '학생회관 로비',
    '7호관 종합실습관 앞',
  ]);
  const [isbnModalOpen, setIsbnModalOpen] = useState(false);
  const [isbnCode, setIsbnCode] = useState('9791158394127');
  const [loadedIsbn, setLoadedIsbn] = useState<string | undefined>(undefined);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handlePhotoUpload = (files: FileList | null) => {
    if (!files) return;
    Array.from(files)
      .slice(0, Math.max(0, 10 - photos.length))
      .forEach((file) => {
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === 'string') {
            setPhotos((prev) => [...prev.slice(0, 9), reader.result as string]);
          }
        };
        reader.readAsDataURL(file);
      });
  };

  const toggleZone = (zone: string) => {
    setSelectedZones((prev) =>
      prev.includes(zone)
        ? prev.length > 1
          ? prev.filter((z) => z !== zone)
          : prev
        : [...prev, zone]
    );
  };

  const applyIsbnPreset = (preset: (typeof ISBN_BOOK_PRESETS)[number]) => {
    setTitle(preset.title);
    setCategory(preset.category);
    setPriceInput(String(preset.price));
    setIsFreeShare(false);
    setDescription(preset.description);
    setLoadedIsbn(preset.isbn);
    if (!photos.includes('/src/assets/images/item_textbook_mech_1796096196166.jpg')) {
      setPhotos((prev) => [
        '/src/assets/images/item_textbook_mech_1796096196166.jpg',
        ...prev,
      ]);
    }
    setIsbnModalOpen(false);
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!title.trim()) {
      setErrorMsg('글 제목을 입력해 주세요.');
      return;
    }
    const parsedPrice = isFreeShare
      ? 0
      : Number(priceInput.replace(/[^0-9]/g, '')) || 0;
    if (!isFreeShare && parsedPrice <= 0) {
      setErrorMsg('판매 가격을 입력하거나 후배를 위한 무료 나눔을 선택해 주세요.');
      return;
    }

    setErrorMsg(null);
    setSubmitting(true);

    const categoryObj =
      CATEGORY_OPTIONS.find((c) => c.key === (isFreeShare ? 'free' : category)) ??
      CATEGORY_OPTIONS[0];
    const primaryLocation = selectedZones[0] ?? '학생회관 로비';

    const newListing: Listing = {
      id: `item-${Date.now()}`,
      title: title.trim(),
      category: isFreeShare ? 'free' : category,
      categoryLabel: categoryObj.label.replace(/^[^\w가-힣]+\s*/, ''),
      subCategory: userProfile.department,
      price: parsedPrice,
      isFreeShare,
      negotiable: isFreeShare ? false : negotiable,
      description:
        description.trim() ||
        `${userProfile.department} ${userProfile.admissionYear} 학우가 등록한 물품입니다.`,
      images: photos,
      visualType:
        category === 'textbook'
          ? 'textbook'
          : category === 'uniform'
            ? 'uniform'
            : category === 'living'
              ? 'fridge'
              : 'wrench',
      sellerId: userProfile.id,
      sellerBadge: `${userProfile.shortDept} ${userProfile.admissionYear}`,
      sellerDept: userProfile.department,
      sellerYear: userProfile.admissionYear,
      sellerGpa: userProfile.mannerGpa,
      sellerGrade: userProfile.mannerGrade,
      location: primaryLocation,
      preferredLocations: selectedZones,
      safeZoneId: primaryLocation.includes('7호관')
        ? 'hall-7'
        : primaryLocation.includes('도서관')
          ? 'library-bench'
          : primaryLocation.includes('후문')
            ? 'back-gate'
            : 'student-hall',
      timeAgo: '방금 전',
      views: 1,
      wishes: 0,
      status: '판매 중',
      isbn: loadedIsbn,
      createdAt: new Date().toISOString(),
    };

    await onSubmitListing(newListing);
    setSubmitting(false);
  };

  return (
    <div className="min-h-screen bg-[#F6F7FB] pb-24 lg:pb-12">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#E8ECF4]">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <button
            type="button"
            onClick={onCancel}
            aria-label="닫기"
            className="min-w-[44px] min-h-[44px] -ml-2 flex items-center justify-center rounded-xl text-[#141824] hover:bg-[#F2F4FA]"
          >
            <X className="w-5 h-5" />
          </button>
          <h1 className="text-base font-bold text-[#141824]">중고 물품 등록</h1>
          <button
            type="button"
            disabled={submitting}
            onClick={() => handleSubmit()}
            className="min-h-[40px] px-3 rounded-xl text-sm font-bold text-[#D83B19] hover:bg-[#FFF3EF] transition-colors whitespace-nowrap"
          >
            {submitting ? '등록 중...' : '등록 완료'}
          </button>
        </div>
      </header>

      <form
        onSubmit={handleSubmit}
        className="max-w-3xl mx-auto px-4 sm:px-6 pt-5 space-y-4"
      >
        {/* Photo Picker Row */}
        <div className="space-y-3">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(e) => handlePhotoUpload(e.target.files)}
          />
          <div className="flex items-center gap-3 overflow-x-auto no-scrollbar pb-1">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-22 h-22 shrink-0 rounded-2xl border-2 border-dashed border-[#D3D9E8] bg-white hover:border-[#4438DA] flex flex-col items-center justify-center text-[#5B6478] transition-colors"
            >
              <Camera className="w-6 h-6 mb-1" />
              <span className="text-[11px] font-semibold">사진 추가</span>
              <span className="text-[10px] font-mono-num">({photos.length}/10)</span>
            </button>

            {photos.map((photo, idx) => (
              <div
                key={idx}
                className="relative w-22 h-22 shrink-0 rounded-2xl border border-[#E2E6F2] bg-white overflow-visible"
              >
                <img
                  src={photo}
                  alt={`등록 상품 이미지 ${idx + 1}`}
                  className="w-full h-full object-cover rounded-2xl"
                />
                <button
                  type="button"
                  onClick={() => setPhotos((prev) => prev.filter((_, i) => i !== idx))}
                  aria-label="사진 삭제"
                  className="absolute -top-1.5 -right-1.5 w-6 h-6 rounded-full bg-[#D83B19] text-white flex items-center justify-center shadow-sm"
                >
                  <X className="w-3.5 h-3.5 stroke-[2.5]" />
                </button>
              </div>
            ))}
          </div>

          {/* Quick sample photo add */}
          <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[#5B6478]">
            <span>샘플 사진 추가:</span>
            {SAMPLE_PHOTOS.map((s) => (
              <button
                key={s.label}
                type="button"
                onClick={() => {
                  if (photos.length < 10 && !photos.includes(s.url)) {
                    setPhotos((p) => [...p, s.url]);
                  }
                }}
                className="px-2.5 py-1 rounded-lg bg-white border border-[#E2E6F2] hover:border-[#4438DA] text-[#141824] font-medium"
              >
                + {s.label}
              </button>
            ))}
          </div>
        </div>

        {/* Photography Tip Banner */}
        <div className="rounded-2xl bg-[#ECEEFF] border border-[#D7DCFA] px-4 py-3 flex items-start gap-2.5 text-xs font-semibold text-[#4438DA] leading-relaxed">
          <Lightbulb className="w-4 h-4 text-[#F59E0B] shrink-0 mt-0.5" />
          <span>
            실습복 오염 부위나 교재 필기 상태를 찍어주시면 거래 성공률 2배 상승!
          </span>
        </div>

        {errorMsg && (
          <div className="rounded-xl bg-[#FCEEE9] border border-[#F5C5B7] px-4 py-2.5 text-xs font-semibold text-[#D83B19]">
            {errorMsg}
          </div>
        )}

        {/* Main Form Card */}
        <div className="bg-white rounded-3xl border border-[#E6EAF3] p-5 sm:p-6 shadow-xs space-y-5">
          {/* ISBN Barcode Auto-fill Button */}
          <button
            type="button"
            onClick={() => setIsbnModalOpen(true)}
            className="w-full min-h-[48px] rounded-2xl bg-[#EEF0FD] hover:bg-[#E3E7FC] border border-[#CFD5FA] text-[#4438DA] font-bold text-sm flex items-center justify-center gap-2 transition-colors"
          >
            <QrCode className="w-4 h-4" />
            <span>📷 교재 ISBN 바코드 자동 완성</span>
          </button>

          {/* Title */}
          <div>
            <label
              htmlFor="enroll-title"
              className="block text-sm font-bold text-[#141824] mb-2"
            >
              글 제목
            </label>
            <input
              id="enroll-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="글 제목 (예: 실내건축과 1학년 기초제도 실습도구 일체)"
              className="w-full border border-[#DCE1EE] rounded-2xl px-4 py-3 text-sm text-[#141824] focus:border-[#4438DA] focus:outline-none"
            />
          </div>

          {/* Category */}
          <div>
            <label
              htmlFor="enroll-category"
              className="block text-sm font-bold text-[#141824] mb-2"
            >
              카테고리
            </label>
            <div className="relative">
              <select
                id="enroll-category"
                value={isFreeShare ? 'free' : category}
                onChange={(e) => {
                  const val = e.target.value as Exclude<CategoryKey, 'all'>;
                  setCategory(val);
                  setIsFreeShare(val === 'free');
                }}
                className="w-full appearance-none border border-[#DCE1EE] rounded-2xl px-4 py-3 text-sm font-medium text-[#141824] bg-white focus:border-[#4438DA] focus:outline-none pr-10"
              >
                {CATEGORY_OPTIONS.map((opt) => (
                  <option key={opt.key} value={opt.key}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-[#5B6478] absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          {/* Price + Negotiable Toggle */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="flex-1 flex items-center border border-[#DCE1EE] rounded-2xl px-4 py-2.5 focus-within:border-[#4438DA] bg-white">
              <span className="font-bold text-[#141824] mr-2">₩</span>
              <input
                type="text"
                inputMode="numeric"
                disabled={isFreeShare}
                value={isFreeShare ? '0 (무료 나눔)' : priceInput}
                onChange={(e) => setPriceInput(e.target.value.replace(/[^0-9]/g, ''))}
                placeholder="판매 가격 입력"
                className="w-full text-sm font-semibold font-mono-num text-[#141824] focus:outline-none bg-transparent disabled:text-[#5B6478]"
              />
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-3 px-1">
              <button
                type="button"
                role="switch"
                aria-checked={negotiable}
                disabled={isFreeShare}
                onClick={() => setNegotiable((p) => !p)}
                className={`w-13 h-7 rounded-full p-1 transition-colors flex items-center ${
                  negotiable && !isFreeShare
                    ? 'bg-[#4438DA] justify-end'
                    : 'bg-[#CBD2E1] justify-start'
                }`}
              >
                <span className="w-5 h-5 rounded-full bg-white shadow-xs" />
              </button>
              <span className="text-sm font-bold text-[#141824] whitespace-nowrap">
                가격 제안 받기
              </span>
            </div>
          </div>

          {/* Free Share for Juniors Toggle */}
          <div className="rounded-2xl bg-[#FCEEE9]/80 border border-[#F6D5C9] px-4 py-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm font-bold text-[#B83214]">
              <Gift className="w-4 h-4 shrink-0" />
              <span>후배를 위한 무료 나눔</span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={isFreeShare}
              onClick={() => setIsFreeShare((p) => !p)}
              className={`w-13 h-7 rounded-full p-1 transition-colors flex items-center ${
                isFreeShare ? 'bg-[#D83B19] justify-end' : 'bg-[#D8DFEC] justify-start'
              }`}
            >
              <span className="w-5 h-5 rounded-full bg-white shadow-xs" />
            </button>
          </div>

          {/* Description */}
          <div>
            <label
              htmlFor="enroll-desc"
              className="block text-sm font-bold text-[#141824] mb-2"
            >
              자세한 설명
            </label>
            <textarea
              id="enroll-desc"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="인하인 학우에게 물품 상태와 수업 활용 팁을 공유해 주세요 (예: 항공정비과 2학기 실습 때 필수 사용했던 공구입니다)"
              className="w-full border border-[#DCE1EE] rounded-2xl px-4 py-3 text-sm text-[#141824] leading-relaxed focus:border-[#4438DA] focus:outline-none resize-none"
            />
          </div>
        </div>

        {/* Preferred Campus Direct Trade Spots */}
        <div className="bg-white rounded-3xl border border-[#E6EAF3] p-5 sm:p-6 shadow-xs space-y-3">
          <h2 className="text-sm sm:text-base font-bold text-[#141824]">
            선호하는 캠퍼스 직거래 장소 (다중 선택 가능)
          </h2>
          <div className="flex flex-wrap gap-2">
            {PREFERRED_ZONES.map((zone) => {
              const selected = selectedZones.includes(zone);
              return (
                <button
                  key={zone}
                  type="button"
                  onClick={() => toggleZone(zone)}
                  className={`min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs sm:text-sm font-semibold border transition-colors ${
                    selected
                      ? 'bg-[#EEF0FD] border-[#B6BDF5] text-[#4438DA]'
                      : 'bg-white border-[#E0E4EE] text-[#353C4E] hover:border-[#B6BDF5]'
                  }`}
                >
                  {selected && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                  <span>{zone}</span>
                </button>
              );
            })}
          </div>
        </div>
      </form>

      {/* ISBN Auto-fill Modal */}
      {isbnModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#141824]">
                교재 ISBN 바코드 자동 완성
              </h3>
              <button
                type="button"
                onClick={() => setIsbnModalOpen(false)}
                className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl hover:bg-[#F2F4FA]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={isbnCode}
                onChange={(e) => setIsbnCode(e.target.value)}
                placeholder="ISBN 13자리 입력"
                className="flex-1 border border-[#DCE1EE] rounded-xl px-3.5 py-2.5 text-sm font-mono-num"
              />
              <button
                type="button"
                onClick={() => {
                  const found =
                    ISBN_BOOK_PRESETS.find((b) => b.isbn === isbnCode.trim()) ??
                    ISBN_BOOK_PRESETS[0];
                  applyIsbnPreset(found);
                }}
                className="px-4 py-2.5 rounded-xl bg-[#4438DA] text-white text-xs font-bold shrink-0"
              >
                조회 적용
              </button>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-[#5B6478]">
                인하공전 주요 전공서적 빠른 선택
              </p>
              {ISBN_BOOK_PRESETS.map((book) => (
                <button
                  key={book.isbn}
                  type="button"
                  onClick={() => applyIsbnPreset(book)}
                  className="w-full text-left p-3 rounded-2xl border border-[#E5E8F0] hover:border-[#4438DA] hover:bg-[#F7F8FE] transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#141824] truncate">
                      {book.title}
                    </span>
                    <span className="text-xs font-extrabold text-[#D83B19] font-mono-num shrink-0">
                      ₩{book.price.toLocaleString('ko-KR')}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#5B6478] font-mono-num mt-0.5">
                    ISBN {book.isbn}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
