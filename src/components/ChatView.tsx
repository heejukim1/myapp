import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Award,
  CalendarCheck,
  Camera,
  ChevronDown,
  ChevronRight,
  Clock,
  MapPin,
  MoreHorizontal,
  Phone,
  Plus,
  Send,
  X,
} from 'lucide-react';
import type { ChatRoom, TradeAppointment } from '../types/market';
import { ListingVisual } from './ListingVisual';

interface ChatViewProps {
  rooms: ChatRoom[];
  activeRoomId: string;
  onSelectRoom: (roomId: string) => void;
  onBackToHome: () => void;
  onOpenListing: (listingId: string) => void;
  onSendMessage: (roomId: string, text: string, imageUrl?: string) => void;
  onSelectSlot: (roomId: string, slotId: string) => void;
  onConfirmAppointment: (roomId: string, appointment: TradeAppointment) => void;
}

const QUICK_REPLIES = [
  '지금 약속 장소로 출발합니다!',
  '조금 전 도착했어요. 1층 로비에 있습니다.',
  '공강 시간 맞춰서 직거래 가능할까요?',
  '실습 끝나고 바로 전달드릴게요!',
];

export const ChatView: React.FC<ChatViewProps> = ({
  rooms,
  activeRoomId,
  onSelectRoom,
  onBackToHome,
  onOpenListing,
  onSendMessage,
  onSelectSlot,
  onConfirmAppointment,
}) => {
  const [mobileShowList, setMobileShowList] = useState(false);
  const [inputText, setInputText] = useState('');
  const [slotDropdownOpen, setSlotDropdownOpen] = useState(false);
  const [quickReplyOpen, setQuickReplyOpen] = useState(false);
  const [callModalOpen, setCallModalOpen] = useState(false);
  const [calendarModalOpen, setCalendarModalOpen] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const imageInputRef = useRef<HTMLInputElement | null>(null);

  const activeRoom = rooms.find((r) => r.id === activeRoomId) ?? rooms[0];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeRoom?.messages.length, activeRoom?.id]);

  if (!activeRoom) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center">
        <p className="text-base font-bold text-[#141824]">진행 중인 캠퍼스 채팅이 없어요</p>
        <button
          type="button"
          onClick={onBackToHome}
          className="mt-4 px-5 py-2.5 rounded-xl bg-[#4438DA] text-white text-sm font-bold"
        >
          마켓 둘러보기
        </button>
      </div>
    );
  }

  const selectedSlot =
    activeRoom.matchingSlots.find((s) => s.id === activeRoom.selectedSlotId) ??
    activeRoom.matchingSlots[0];

  const handleSend = (e?: React.FormEvent) => {
    e?.preventDefault();
    const trimmed = inputText.trim();
    if (!trimmed) return;
    onSendMessage(activeRoom.id, trimmed);
    setInputText('');
  };

  const handleImagePick = (files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onSendMessage(activeRoom.id, '실물 사진 공유드립니다.', reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleConfirmSchedule = () => {
    if (!selectedSlot) return;
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const shortDay = selectedSlot.dayLabel.includes('화')
      ? '화요일'
      : selectedSlot.dayLabel.includes('수')
        ? '수요일'
        : selectedSlot.dayLabel;
    const startTime = selectedSlot.timeRange.split('~')[0].trim();
    const shortZone = selectedSlot.recommendedZone.includes('종합실습관')
      ? '종합실습관'
      : selectedSlot.recommendedZone.includes('학생회관')
        ? '학생회관 로비'
        : '도서관 앞';

    const appt: TradeAppointment = {
      id: `appt-${Date.now()}`,
      slotLabel: `${selectedSlot.dayLabel} ${selectedSlot.periodLabel} ${selectedSlot.timeRange}`,
      dateTimeLabel: `${shortDay} ${startTime} ${shortZone}`,
      location: selectedSlot.recommendedZone,
      calendarAdded: true,
      confirmedAt: `${hh}:${mm}`,
    };
    onConfirmAppointment(activeRoom.id, appt);
  };

  return (
    <div className="h-[calc(100vh-64px)] lg:h-screen flex bg-[#F6F7FB]">
      {/* Desktop Left Room List Sidebar (or Mobile List Mode) */}
      <aside
        className={`${
          mobileShowList ? 'flex w-full' : 'hidden lg:flex lg:w-80 xl:w-96'
        } flex-col bg-white border-r border-[#E6EAF3] shrink-0`}
      >
        <div className="h-14 px-4 border-b border-[#E8ECF4] flex items-center justify-between">
          <h2 className="text-base font-extrabold text-[#141824]">캠퍼스 거래 채팅</h2>
          <span className="text-xs font-semibold text-[#4438DA] bg-[#EEF0FD] px-2.5 py-1 rounded-full tabular-nums">
            {rooms.length}건
          </span>
        </div>
        <div className="flex-1 overflow-y-auto divide-y divide-[#F1F3F8]">
          {rooms.map((room) => {
            const isSelected = room.id === activeRoom.id;
            const lastMsg = room.messages[room.messages.length - 1];
            return (
              <button
                key={room.id}
                type="button"
                onClick={() => {
                  onSelectRoom(room.id);
                  setMobileShowList(false);
                }}
                className={`w-full text-left p-4 flex items-start gap-3 transition-colors ${
                  isSelected ? 'bg-[#F4F5FD]' : 'hover:bg-[#FAFBFD]'
                }`}
              >
                <div className="w-12 h-12 rounded-xl overflow-hidden bg-[#EEF2FA] shrink-0">
                  <ListingVisual
                    image={room.listingImage}
                    visualType={room.listingVisualType}
                    title={room.listingTitle}
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-[#141824] truncate">
                      {room.partnerName} ({room.partnerDept})
                    </span>
                    <span className="text-[11px] text-[#5B6478] shrink-0 tabular-nums">
                      {lastMsg?.timestamp ?? ''}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-[#4438DA] truncate mt-0.5">
                    {room.listingTitle}
                  </p>
                  <div className="flex items-center justify-between gap-2 mt-1">
                    <p className="text-xs text-[#5B6478] truncate">
                      {lastMsg?.text ?? '대화를 시작해 보세요'}
                    </p>
                    {room.unreadCount > 0 && (
                      <span className="w-5 h-5 rounded-full bg-[#D83B19] text-white text-[10px] font-bold flex items-center justify-center shrink-0 tabular-nums">
                        {room.unreadCount}
                      </span>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </aside>

      {/* Main Active Chat Area */}
      <section
        className={`${
          mobileShowList ? 'hidden lg:flex' : 'flex'
        } flex-1 flex-col min-w-0 bg-[#F4F6FB]`}
      >
        {/* Chat Header */}
        <header className="bg-white border-b border-[#E8ECF4] px-3 sm:px-5 h-14 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-1.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileShowList(true)}
              aria-label="채팅 목록"
              className="lg:hidden min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl text-[#141824] hover:bg-[#F2F4FA]"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="text-sm sm:text-base font-extrabold text-[#141824] truncate">
              {activeRoom.partnerName} ({activeRoom.partnerDept} {activeRoom.partnerYear})
            </h1>
            <span className="shrink-0 inline-flex items-center gap-0.5 bg-[#EEF0FD] text-[#4438DA] text-[11px] font-bold px-2 py-0.5 rounded-full">
              <Award className="w-3 h-3" />
              {activeRoom.partnerGrade}
            </span>
          </div>

          <div className="flex items-center gap-0.5 shrink-0">
            <button
              type="button"
              onClick={() => setCallModalOpen(true)}
              aria-label="안심번호 통화"
              className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl text-[#141824] hover:bg-[#F2F4FA]"
            >
              <Phone className="w-4.5 h-4.5" />
            </button>
            <button
              type="button"
              onClick={() => setMobileShowList((p) => !p)}
              aria-label="채팅방 목록 전환"
              className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl text-[#141824] hover:bg-[#F2F4FA]"
            >
              <MoreHorizontal className="w-5 h-5" />
            </button>
          </div>
        </header>

        {/* Pinned Item Summary Bar */}
        <div
          role="button"
          tabIndex={0}
          onClick={() => onOpenListing(activeRoom.listingId)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') onOpenListing(activeRoom.listingId);
          }}
          className="bg-white border-b border-[#E8ECF4] px-4 sm:px-5 py-3 flex items-center justify-between gap-3 cursor-pointer hover:bg-[#FAFBFD] shrink-0"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-xl overflow-hidden bg-[#EFF2F9] border border-[#E5E8F0] shrink-0">
              <ListingVisual
                image={activeRoom.listingImage}
                visualType={activeRoom.listingVisualType}
                title={activeRoom.listingTitle}
              />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold text-[#141824] truncate">
                {activeRoom.listingTitle}
              </p>
              <p className="text-sm font-extrabold text-[#141824] font-mono-num">
                {activeRoom.listingPrice === 0
                  ? '무료 나눔'
                  : `₩${activeRoom.listingPrice.toLocaleString('ko-KR')}`}
              </p>
            </div>
          </div>
          <span className="shrink-0 bg-[#EEF0FD] text-[#4438DA] text-xs font-bold px-3 py-1.5 rounded-full">
            {activeRoom.listingStatus}
          </span>
        </div>

        {/* Scrollable Chat Stream */}
        <div className="flex-1 overflow-y-auto px-3.5 sm:px-6 py-4 space-y-4">
          {/* Free-Period Direct Trade Scheduler Card */}
          <div className="bg-white rounded-3xl border border-[#E4E8F2] p-4 shadow-xs space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#141824]">
                <Clock className="w-4 h-4 text-[#5B6478]" />
                <span>공강 시간 직거래 스케줄러 (양측 시간표 일치 슬롯)</span>
              </div>
            </div>

            {/* Slot Selector Button */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setSlotDropdownOpen((p) => !p)}
                className="w-full min-h-[44px] rounded-xl bg-[#4438DA] hover:bg-[#382DC4] text-white font-bold text-xs sm:text-sm px-4 py-2.5 flex items-center justify-between gap-2 transition-colors"
              >
                <span className="truncate">
                  {selectedSlot
                    ? `${selectedSlot.dayLabel} ${selectedSlot.periodLabel} ${selectedSlot.timeRange} (${selectedSlot.remainingText})`
                    : '공강 시간 슬롯 선택'}
                </span>
                <ChevronDown className="w-4 h-4 shrink-0" />
              </button>

              {slotDropdownOpen && (
                <div className="absolute left-0 right-0 top-12 z-20 bg-white rounded-2xl border border-[#E2E6F0] shadow-xl py-1.5">
                  {activeRoom.matchingSlots.map((slot) => (
                    <button
                      key={slot.id}
                      type="button"
                      onClick={() => {
                        onSelectSlot(activeRoom.id, slot.id);
                        setSlotDropdownOpen(false);
                      }}
                      className={`w-full text-left px-4 py-2.5 text-xs hover:bg-[#F5F7FC] ${
                        slot.id === selectedSlot?.id
                          ? 'text-[#4438DA] font-bold bg-[#EEF0FD]/50'
                          : 'text-[#141824]'
                      }`}
                    >
                      <div>
                        {slot.dayLabel} {slot.periodLabel} {slot.timeRange} ({slot.remainingText})
                      </div>
                      <div className="text-[11px] text-[#5B6478] mt-0.5">
                        추천 장소: {slot.recommendedZone}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center justify-between gap-3 pt-0.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#141824] min-w-0">
                <MapPin className="w-3.5 h-3.5 text-[#D83B19] shrink-0" />
                <span className="truncate">{selectedSlot?.recommendedZone}</span>
              </div>
              <button
                type="button"
                onClick={handleConfirmSchedule}
                className="shrink-0 min-h-[38px] px-4 py-2 rounded-xl bg-[#D83B19] hover:bg-[#C03112] active:scale-[0.98] text-white text-xs font-bold transition-all"
              >
                약속 확정하기
              </button>
            </div>
          </div>

          {/* Safety Pill */}
          <div className="flex justify-center">
            <div className="bg-[#ECEFF5] text-[#5B6478] text-[11px] font-medium text-center px-4 py-2 rounded-2xl max-w-sm leading-snug">
              안전한 거래를 위해 인하공전 캠퍼스 안심구역에서 만남을 권장합니다.
            </div>
          </div>

          {/* Chat Bubbles */}
          <div className="space-y-3">
            {activeRoom.messages.map((msg) => {
              if (msg.sender === 'system') {
                return (
                  <div key={msg.id} className="flex justify-center">
                    <span className="bg-[#ECEFF5] text-[#5B6478] text-[11px] font-medium px-3.5 py-1.5 rounded-full">
                      {msg.text}
                    </span>
                  </div>
                );
              }
              const isMe = msg.sender === 'me';
              return (
                <div
                  key={msg.id}
                  className={`flex items-end gap-2 ${isMe ? 'justify-end' : 'justify-start'}`}
                >
                  {isMe && (
                    <span className="text-[11px] text-[#5B6478] font-mono-num shrink-0 mb-1">
                      {msg.timestamp}
                    </span>
                  )}

                  <div
                    className={`max-w-[76%] sm:max-w-md rounded-2xl px-4 py-3 text-xs sm:text-sm leading-relaxed shadow-xs ${
                      isMe
                        ? 'bg-[#4438DA] text-white rounded-br-sm'
                        : 'bg-white text-[#141824] border border-[#E6EAF3] rounded-bl-sm'
                    }`}
                  >
                    {msg.imageUrl && (
                      <img
                        src={msg.imageUrl}
                        alt="전송된 사진"
                        className="rounded-xl mb-2 max-h-48 object-cover"
                      />
                    )}
                    <p>{msg.text}</p>
                  </div>

                  {!isMe && (
                    <span className="text-[11px] text-[#5B6478] font-mono-num shrink-0 mb-1">
                      {msg.timestamp}
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          {/* Confirmed Appointment Card */}
          {activeRoom.appointment && (
            <button
              type="button"
              onClick={() => setCalendarModalOpen(true)}
              className="w-full text-left bg-white rounded-2xl border border-[#E2E6F2] p-3.5 shadow-xs flex items-center justify-between gap-3 hover:border-[#B6BDF5] transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-full bg-[#EEF0FD] text-[#4438DA] flex items-center justify-center shrink-0">
                  <CalendarCheck className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs sm:text-sm font-bold text-[#141824] truncate">
                    거래 약속 완료 카드: {activeRoom.appointment.dateTimeLabel}
                  </p>
                  <p className="text-xs font-semibold text-[#4438DA] mt-0.5">
                    {activeRoom.appointment.calendarAdded ? '캘린더에 추가됨' : '일정 확인하기'}
                  </p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#4438DA] shrink-0" />
            </button>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Quick Reply Drawer */}
        {quickReplyOpen && (
          <div className="bg-white border-t border-[#E8ECF4] px-4 py-2.5 flex items-center gap-2 overflow-x-auto no-scrollbar shrink-0">
            {QUICK_REPLIES.map((qr) => (
              <button
                key={qr}
                type="button"
                onClick={() => {
                  onSendMessage(activeRoom.id, qr);
                  setQuickReplyOpen(false);
                }}
                className="px-3 py-1.5 rounded-full bg-[#EEF0FD] text-[#4438DA] text-xs font-semibold whitespace-nowrap shrink-0 hover:bg-[#E1E5FA]"
              >
                {qr}
              </button>
            ))}
          </div>
        )}

        {/* Chat Input Bar */}
        <form
          onSubmit={handleSend}
          className="bg-white border-t border-[#E8ECF4] px-3 sm:px-5 py-2.5 flex items-center gap-2 shrink-0"
        >
          <input
            ref={imageInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => handleImagePick(e.target.files)}
          />
          <button
            type="button"
            onClick={() => setQuickReplyOpen((p) => !p)}
            aria-label="빠른 문구 열기"
            className={`min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl transition-colors ${
              quickReplyOpen
                ? 'bg-[#EEF0FD] text-[#4438DA]'
                : 'text-[#5B6478] hover:bg-[#F2F4FA]'
            }`}
          >
            <Plus className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => imageInputRef.current?.click()}
            aria-label="사진 보내기"
            className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl text-[#5B6478] hover:bg-[#F2F4FA]"
          >
            <Camera className="w-5 h-5" />
          </button>

          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="메시지 보내기..."
            className="flex-1 min-h-[42px] bg-[#F2F4F9] rounded-full px-4 text-sm text-[#141824] focus:outline-none focus:ring-2 focus:ring-[#4438DA]/20"
          />

          <button
            type="submit"
            aria-label="메시지 전송"
            className="w-10 h-10 rounded-full bg-[#4438DA] hover:bg-[#372CB8] text-white flex items-center justify-center shrink-0 transition-colors"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </section>

      {/* Safe Call Modal */}
      {callModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-sm rounded-3xl p-5 shadow-2xl space-y-4 text-center">
            <div className="w-12 h-12 rounded-full bg-[#EEF0FD] text-[#4438DA] flex items-center justify-center mx-auto">
              <Phone className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#141824]">
                캠퍼스 안심번호 연결
              </h3>
              <p className="text-xs text-[#5B6478] mt-1">
                실제 전화번호 노출 없이 0507 안심번호로 연결됩니다.
              </p>
              <p className="mt-3 text-lg font-extrabold font-mono-num text-[#4438DA]">
                0507-1420-8832
              </p>
            </div>
            <button
              type="button"
              onClick={() => setCallModalOpen(false)}
              className="w-full min-h-[44px] rounded-xl bg-[#141824] text-white text-sm font-bold"
            >
              확인
            </button>
          </div>
        </div>
      )}

      {/* Calendar Detail Modal */}
      {calendarModalOpen && activeRoom.appointment && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-sm rounded-3xl p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#141824]">
                직거래 캘린더 일정
              </h3>
              <button
                type="button"
                onClick={() => setCalendarModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-[#F2F4FA]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="rounded-2xl bg-[#F6F7FB] border border-[#E5E8F0] p-4 space-y-2 text-xs">
              <p className="font-bold text-[#4438DA]">
                {activeRoom.appointment.slotLabel}
              </p>
              <p className="text-[#141824] font-semibold">
                📍 {activeRoom.appointment.location}
              </p>
              <p className="text-[#5B6478]">
                물품: {activeRoom.listingTitle} ({activeRoom.partnerName} 학우)
              </p>
            </div>
            <button
              type="button"
              onClick={() => setCalendarModalOpen(false)}
              className="w-full min-h-[44px] rounded-xl bg-[#4438DA] text-white text-sm font-bold"
            >
              공강 알림 유지하기
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
