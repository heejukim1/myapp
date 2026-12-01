import React from 'react';
import {
  GraduationCap,
  Home,
  Map,
  MessageSquare,
  PlusSquare,
  User,
} from 'lucide-react';
import type { AppTab, UserProfile } from '../types/market';

interface NavigationChromeProps {
  activeTab: AppTab;
  unreadChatCount: number;
  userProfile: UserProfile;
  onSelectTab: (tab: AppTab) => void;
}

const NAV_ITEMS: {
  key: AppTab;
  label: string;
  Icon: React.ComponentType<{ className?: string }>;
}[] = [
  { key: 'home', label: '홈', Icon: Home },
  { key: 'map', label: '캠퍼스맵', Icon: Map },
  { key: 'enroll', label: '물품등록', Icon: PlusSquare },
  { key: 'chat', label: '채팅', Icon: MessageSquare },
  { key: 'my', label: '마이', Icon: User },
];

export const BottomTabBar: React.FC<NavigationChromeProps> = ({
  activeTab,
  unreadChatCount,
  onSelectTab,
}) => {
  return (
    <nav
      aria-label="하단 메인 메뉴"
      className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E6EAF3] pb-safe"
    >
      <div className="grid grid-cols-5 h-16 max-w-lg mx-auto">
        {NAV_ITEMS.map(({ key, label, Icon }) => {
          const isActive = activeTab === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => onSelectTab(key)}
              className={`relative flex flex-col items-center justify-center gap-1 min-h-[44px] transition-colors ${
                isActive ? 'text-[#4438DA]' : 'text-[#5B6478] hover:text-[#141824]'
              }`}
            >
              <div className="relative">
                <Icon className={`w-5.5 h-5.5 ${isActive ? 'stroke-[2.4]' : 'stroke-[1.9]'}`} />
                {key === 'chat' && unreadChatCount > 0 && (
                  <span className="absolute -top-1.5 -right-2.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#D83B19] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {unreadChatCount}
                  </span>
                )}
              </div>
              <span className={`text-[11px] leading-none ${isActive ? 'font-bold' : 'font-medium'}`}>
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};

export const DesktopSidebar: React.FC<NavigationChromeProps> = ({
  activeTab,
  unreadChatCount,
  userProfile,
  onSelectTab,
}) => {
  return (
    <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 lg:left-0 bg-white border-r border-[#E6EAF3] z-40">
      <div className="px-6 py-5 border-b border-[#EFF1F7]">
        <button
          type="button"
          onClick={() => onSelectTab('home')}
          className="text-left block w-full"
        >
          <span className="text-lg font-extrabold tracking-tight text-[#141824] block">
            인하공전 마켓
          </span>
          <span className="text-xs font-semibold text-[#4438DA] mt-0.5 block">
            InhaTC Campus Market
          </span>
        </button>
      </div>

      <nav className="flex-1 p-4 space-y-1.5" aria-label="데스크톱 사이드바 내비게이션">
        {NAV_ITEMS.map(({ key, label, Icon }) => {
          const isActive = activeTab === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => onSelectTab(key)}
              className={`w-full min-h-[46px] px-4 rounded-2xl flex items-center justify-between text-sm transition-colors ${
                isActive
                  ? 'bg-[#EEF0FD] text-[#4438DA] font-bold'
                  : 'text-[#424A5C] hover:bg-[#F5F7FC] font-medium'
              }`}
            >
              <span className="flex items-center gap-3">
                <Icon className="w-5 h-5" />
                <span>{label}</span>
              </span>
              {key === 'chat' && unreadChatCount > 0 && (
                <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-[#D83B19] text-white text-[11px] font-bold flex items-center justify-center tabular-nums">
                  {unreadChatCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-[#EFF1F7]">
        <button
          type="button"
          onClick={() => onSelectTab('my')}
          className="w-full text-left p-3 rounded-2xl bg-[#F7F8FD] border border-[#E4E8F5] hover:border-[#B6BDF5] transition-colors"
        >
          <div className="flex items-center gap-2 text-xs font-bold text-[#4438DA]">
            <GraduationCap className="w-4 h-4 shrink-0" />
            <span className="truncate">
              {userProfile.department} {userProfile.admissionYear}
            </span>
          </div>
          <p className="text-xs text-[#5B6478] mt-1 tabular-nums">
            {userProfile.maskedName} · 매너학점 {userProfile.mannerGpa.toFixed(2)} ({userProfile.mannerGrade})
          </p>
        </button>
      </div>
    </aside>
  );
};
