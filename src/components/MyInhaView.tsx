import React, { useMemo, useState } from 'react';
import { GraduationCap, LogOut, Settings, X } from 'lucide-react';
import { DEPARTMENTS } from '../data/seedData';
import type { Listing, TradeReview, UserProfile } from '../types/market';
import { ListingVisual } from './ListingVisual';

interface MyInhaViewProps {
  profile: UserProfile;
  listings: Listing[];
  reviews: TradeReview[];
  onOpenDetail: (listingId: string) => void;
  onUpdateProfile: (profile: UserProfile) => void;
  onResetOnboarding: () => void;
}

type MyTab = 'selling' | 'completed' | 'reviews';

export const MyInhaView: React.FC<MyInhaViewProps> = ({
  profile,
  listings,
  reviews,
  onOpenDetail,
  onUpdateProfile,
  onResetOnboarding,
}) => {
  const [activeTab, setActiveTab] = useState<MyTab>('selling');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [editBio, setEditBio] = useState(profile.bio);
  const [editDept, setEditDept] = useState(profile.department);

  const mySellingItems = useMemo(() => {
    const mine = listings.filter((l) => l.sellerId === profile.id);
    return mine.length > 0 ? mine : listings.slice(6, 8);
  }, [listings, profile.id]);

  const completedItems = useMemo(() => {
    const done = listings.filter((l) => l.status === '거래완료');
    return done.length > 0 ? done : listings.slice(6, 7);
  }, [listings]);

  // Circular A+ progress ring math
  const radius = 26;
  const circumference = 2 * Math.PI * radius;
  const progressRatio = Math.min(profile.mannerGpa / 4.5, 1);
  const strokeDashoffset = circumference * (1 - progressRatio);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const deptObj = DEPARTMENTS.find((d) => d.name === editDept) ?? DEPARTMENTS[3];
    onUpdateProfile({
      ...profile,
      bio: editBio.trim() || profile.bio,
      department: deptObj.name,
      shortDept: deptObj.short,
    });
    setSettingsOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#F6F7FB] pb-24 lg:pb-12">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#E8ECF4]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <h1 className="text-lg font-extrabold text-[#141824]">프로필 및 신뢰도</h1>
          <button
            type="button"
            onClick={() => {
              setEditBio(profile.bio);
              setEditDept(profile.department);
              setSettingsOpen(true);
            }}
            aria-label="프로필 설정"
            className="min-w-[44px] min-h-[44px] -mr-2 flex items-center justify-center rounded-xl text-[#141824] hover:bg-[#F2F4FA]"
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-5 space-y-5">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left Column: Profile Card + Manner Grade Report */}
          <div className="lg:col-span-6 space-y-4">
            {/* Profile Card */}
            <div className="bg-white rounded-3xl border border-[#E6EAF3] p-5 shadow-xs space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-[#F5F7FE] border-2 border-[#C7CFF7] flex items-center justify-center text-[#4438DA] font-extrabold text-xl shrink-0">
                  {profile.maskedName.slice(0, 1)}
                </div>
                <div className="min-w-0">
                  <h2 className="text-xl font-extrabold text-[#141824]">
                    {profile.maskedName}
                  </h2>
                  <div className="mt-1.5 inline-flex items-center gap-1.5 bg-[#EEF0FD] border border-[#CFD5FA] text-[#4438DA] text-xs font-bold px-3 py-1 rounded-full">
                    <span>
                      인하공업전문대학 {profile.department} {profile.admissionYear} 인증됨
                    </span>
                    <GraduationCap className="w-3.5 h-3.5 shrink-0" />
                  </div>
                </div>
              </div>
              <p className="text-sm text-[#4B5568] leading-relaxed">{profile.bio}</p>
            </div>

            {/* Campus Trade Grade Report */}
            <div className="bg-white rounded-3xl border border-[#E6EAF3] p-5 shadow-xs space-y-4">
              <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#EFF1F7]">
                <div>
                  <p className="text-xs font-bold text-[#4438DA]">캠퍼스 거래 성적표</p>
                  <div className="mt-1 flex items-baseline gap-1.5">
                    <span className="text-2xl font-extrabold text-[#141824] tabular-nums">
                      매너학점 {profile.mannerGpa.toFixed(2)}
                    </span>
                    <span className="text-xs font-semibold text-[#5B6478] tabular-nums">
                      / 4.5 ({profile.mannerGrade} 등급)
                    </span>
                  </div>
                </div>

                {/* Circular Grade Ring */}
                <div className="relative w-16 h-16 shrink-0 flex items-center justify-center">
                  <svg className="w-16 h-16 -rotate-90" viewBox="0 0 64 64">
                    <circle
                      cx="32"
                      cy="32"
                      r={radius}
                      fill="none"
                      stroke="#E9ECF6"
                      strokeWidth="5"
                    />
                    <circle
                      cx="32"
                      cy="32"
                      r={radius}
                      fill="none"
                      stroke="#4438DA"
                      strokeWidth="5"
                      strokeLinecap="round"
                      strokeDasharray={circumference}
                      strokeDashoffset={strokeDashoffset}
                    />
                  </svg>
                  <span className="absolute text-sm font-extrabold text-[#4438DA]">
                    {profile.mannerGrade}
                  </span>
                </div>
              </div>

              {/* Metric Bars */}
              <div className="space-y-3.5">
                <div>
                  <div className="text-xs font-semibold text-[#141824] mb-1.5 tabular-nums">
                    시간 약속 준수율: {profile.punctualityRate}% (지각/노쇼 0회)
                  </div>
                  <div className="h-2.5 rounded-full bg-[#EDF0F7] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#4438DA]"
                      style={{ width: `${profile.punctualityRate}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="text-xs font-semibold text-[#141824] mb-1.5 tabular-nums">
                    응답 속도: {profile.responseSpeedText} (상위 {profile.responseTopPercent}%)
                  </div>
                  <div className="h-2.5 rounded-full bg-[#EDF0F7] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#4438DA]"
                      style={{ width: `${100 - profile.responseTopPercent}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="text-xs font-semibold text-[#141824] mb-1.5 tabular-nums">
                    물품 상태 일치도: {profile.conditionMatchRate}%
                  </div>
                  <div className="h-2.5 rounded-full bg-[#EDF0F7] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#D83B19]"
                      style={{ width: `${profile.conditionMatchRate}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Praise Keywords + Tabbed Activity List */}
          <div className="lg:col-span-6 space-y-5">
            {/* Praise Keywords */}
            <section>
              <h3 className="text-base font-extrabold text-[#141824] mb-3">
                학우들이 남긴 칭찬 키워드
              </h3>
              <div className="flex flex-col items-start gap-2.5">
                {profile.praiseTags.map((tag) => (
                  <div
                    key={tag.id}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs sm:text-sm font-semibold border shadow-2xs ${
                      tag.highlighted
                        ? 'bg-[#EEF0FD] border-[#B6BDF5] text-[#4438DA]'
                        : 'bg-white border-[#E4E8F2] text-[#141824]'
                    }`}
                  >
                    {!tag.highlighted && <span>{tag.emoji}</span>}
                    <span>{tag.label}</span>
                    <span className="tabular-nums">({tag.count})</span>
                  </div>
                ))}
              </div>
            </section>

            {/* Activity Tabs */}
            <section>
              <div className="grid grid-cols-3 border-b border-[#E5E8F0]">
                <button
                  type="button"
                  onClick={() => setActiveTab('selling')}
                  className={`min-h-[44px] py-2.5 text-xs sm:text-sm font-bold border-b-2 transition-colors tabular-nums ${
                    activeTab === 'selling'
                      ? 'border-[#4438DA] text-[#4438DA]'
                      : 'border-transparent text-[#5B6478]'
                  }`}
                >
                  판매 물품 {mySellingItems.length}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('completed')}
                  className={`min-h-[44px] py-2.5 text-xs sm:text-sm font-bold border-b-2 transition-colors tabular-nums ${
                    activeTab === 'completed'
                      ? 'border-[#4438DA] text-[#4438DA]'
                      : 'border-transparent text-[#5B6478]'
                  }`}
                >
                  거래 완료 {17 + completedItems.length}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('reviews')}
                  className={`min-h-[44px] py-2.5 text-xs sm:text-sm font-bold border-b-2 transition-colors tabular-nums ${
                    activeTab === 'reviews'
                      ? 'border-[#4438DA] text-[#4438DA]'
                      : 'border-transparent text-[#5B6478]'
                  }`}
                >
                  받은 후기 {21 + reviews.length}
                </button>
              </div>

              <div className="pt-4 space-y-3">
                {activeTab === 'selling' &&
                  mySellingItems.map((item) => (
                    <div
                      key={item.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => onOpenDetail(item.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') onOpenDetail(item.id);
                      }}
                      className="bg-white rounded-2xl border border-[#E6EAF3] p-3.5 shadow-xs flex items-center justify-between gap-3 cursor-pointer hover:border-[#B6BDF5] transition-colors"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div className="w-16 h-16 rounded-xl overflow-hidden bg-[#EFF2F9] shrink-0">
                          <ListingVisual
                            image={item.images[0]}
                            visualType={item.visualType}
                            title={item.title}
                          />
                        </div>
                        <div className="min-w-0">
                          <h4 className="text-sm font-bold text-[#141824] truncate">
                            {item.title}
                          </h4>
                          <p className="mt-1 text-base font-extrabold text-[#141824] font-mono-num">
                            {item.isFreeShare
                              ? '무료 나눔'
                              : `₩${item.price.toLocaleString('ko-KR')}`}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`shrink-0 text-xs font-bold px-3 py-1.5 rounded-full ${
                          item.status === '거래완료'
                            ? 'bg-[#EEF1F7] text-[#4B5568]'
                            : 'bg-[#EEF0FD] text-[#4438DA]'
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>
                  ))}

                {activeTab === 'completed' &&
                  completedItems.map((item) => (
                    <div
                      key={item.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => onOpenDetail(item.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') onOpenDetail(item.id);
                      }}
                      className="bg-white rounded-2xl border border-[#E6EAF3] p-3.5 shadow-xs flex items-center justify-between gap-3 cursor-pointer hover:border-[#B6BDF5]"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div className="w-16 h-16 rounded-xl overflow-hidden bg-[#EFF2F9] shrink-0">
                          <ListingVisual
                            image={item.images[0]}
                            visualType={item.visualType}
                            title={item.title}
                          />
                        </div>
                        <div className="min-w-0">
                          <h4 className="text-sm font-bold text-[#141824] truncate">
                            {item.title}
                          </h4>
                          <p className="mt-1 text-base font-extrabold text-[#141824] font-mono-num">
                            ₩{item.price.toLocaleString('ko-KR')}
                          </p>
                        </div>
                      </div>
                      <span className="shrink-0 bg-[#EEF1F7] text-[#4B5568] text-xs font-bold px-3 py-1.5 rounded-full">
                        거래완료
                      </span>
                    </div>
                  ))}

                {activeTab === 'reviews' &&
                  reviews.map((rev) => (
                    <div
                      key={rev.id}
                      className="bg-white rounded-2xl border border-[#E6EAF3] p-4 shadow-xs space-y-2"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-[#4438DA]">
                          {rev.reviewerLabel}
                        </span>
                        <span className="text-[#5B6478]">{rev.createdAt}</span>
                      </div>
                      <p className="text-xs font-semibold text-[#5B6478]">
                        거래 물품: {rev.itemTitle} · {rev.rating}
                      </p>
                      <p className="text-sm text-[#141824] leading-relaxed">
                        {rev.comment}
                      </p>
                    </div>
                  ))}
              </div>
            </section>
          </div>
        </div>
      </div>

      {/* Settings / Profile Edit Modal */}
      {settingsOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <form
            onSubmit={handleSaveProfile}
            className="bg-white w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl p-5 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#141824]">
                계정 및 프로필 설정
              </h3>
              <button
                type="button"
                onClick={() => setSettingsOpen(false)}
                className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl hover:bg-[#F2F4FA]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#5B6478] mb-1.5">
                인증 학과 변경
              </label>
              <select
                value={editDept}
                onChange={(e) => setEditDept(e.target.value)}
                className="w-full border border-[#DCE1EE] rounded-xl px-3.5 py-2.5 text-sm font-medium bg-white"
              >
                {DEPARTMENTS.map((d) => (
                  <option key={d.name} value={d.name}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#5B6478] mb-1.5">
                한 줄 소개
              </label>
              <textarea
                rows={3}
                value={editBio}
                onChange={(e) => setEditBio(e.target.value)}
                className="w-full border border-[#DCE1EE] rounded-xl px-3.5 py-2.5 text-sm resize-none"
              />
            </div>

            <button
              type="submit"
              className="w-full min-h-[46px] rounded-xl bg-[#4438DA] text-white text-sm font-bold"
            >
              변경사항 저장
            </button>

            <button
              type="button"
              onClick={() => {
                setSettingsOpen(false);
                onResetOnboarding();
              }}
              className="w-full min-h-[44px] rounded-xl border border-[#F5C5B7] text-[#D83B19] text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-[#FFF5F2]"
            >
              <LogOut className="w-4 h-4" />
              <span>@itc.ac.kr 재학생 인증 화면으로 돌아가기</span>
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
