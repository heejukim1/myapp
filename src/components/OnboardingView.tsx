import React, { useRef, useState } from 'react';
import {
  Camera,
  Check,
  ChevronDown,
  Lock,
  MailCheck,
  ShieldCheck,
  Sparkles,
  Upload,
} from 'lucide-react';
import { ADMISSION_YEARS, DEPARTMENTS } from '../data/seedData';
import type { UserProfile } from '../types/market';

interface OnboardingViewProps {
  initialProfile: UserProfile;
  onComplete: (profile: UserProfile) => void;
}

export const OnboardingView: React.FC<OnboardingViewProps> = ({
  initialProfile,
  onComplete,
}) => {
  const [authTab, setAuthTab] = useState<'webmail' | 'ocr'>('webmail');
  const [studentId, setStudentId] = useState('202445012');
  const [otpDigits, setOtpDigits] = useState(['4', '8', '2', '9', '1', '5']);
  const [otpSentMessage, setOtpSentMessage] = useState<string | null>(null);
  const [selectedDept, setSelectedDept] = useState('기계공학과');
  const [selectedYear, setSelectedYear] = useState('24학번');
  const [showDeptMenu, setShowDeptMenu] = useState(false);
  const [showYearMenu, setShowYearMenu] = useState(false);
  const [ocrStatus, setOcrStatus] = useState<'idle' | 'scanning' | 'done'>('idle');
  const [ocrFileName, setOcrFileName] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const otpInputsRef = useRef<Array<HTMLInputElement | null>>([]);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const quickDepts = ['항공운항과', '기계공학과', '컴퓨터정보과'];

  const handleSendOtp = () => {
    const cleanId = studentId.trim() || '202445012';
    setStudentId(cleanId);
    setOtpDigits(['4', '8', '2', '9', '1', '5']);
    setOtpSentMessage(`${cleanId}@itc.ac.kr 로 인증번호 [482915]가 발송되었습니다.`);
  };

  const handleOtpChange = (idx: number, val: string) => {
    const digit = val.replace(/\D/g, '').slice(-1);
    const next = [...otpDigits];
    next[idx] = digit;
    setOtpDigits(next);
    if (digit && idx < 5) {
      otpInputsRef.current[idx + 1]?.focus();
    }
  };

  const handleOcrUpload = (file?: File) => {
    setOcrFileName(file ? file.name : 'inha_mobile_student_id.png');
    setOcrStatus('scanning');
    setTimeout(() => {
      setOcrStatus('done');
      setStudentId('202241028');
      setSelectedDept('항공정비과');
      setSelectedYear('22학번');
    }, 650);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const deptObj = DEPARTMENTS.find((d) => d.name === selectedDept) ?? DEPARTMENTS[1];
    const cleanId = studentId.trim() || '202445012';
    const nextProfile: UserProfile = {
      ...initialProfile,
      studentId: cleanId,
      email: `${cleanId}@itc.ac.kr`,
      department: deptObj.name,
      shortDept: deptObj.short,
      admissionYear: selectedYear,
      verifiedMethod: authTab,
    };
    await onComplete(nextProfile);
    setSubmitting(false);
  };

  return (
    <div className="min-h-screen bg-[#F6F7FB] text-[#141824] flex flex-col justify-center py-6 px-4 sm:px-6 lg:px-10">
      <div className="max-w-5xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-stretch">
        {/* Left Column: Campus Monument Illustration & Brand Pitch */}
        <div className="lg:col-span-5 flex flex-col justify-between">
          <div>
            <div className="relative rounded-2xl overflow-hidden bg-white border border-[#E5E8F0] shadow-xs">
              {/* Top-left InhaTC Badge */}
              <div className="absolute top-3 left-3 z-10 inline-flex items-center gap-1.5 bg-white/95 backdrop-blur-xs border border-[#DCE1F2] text-[#4438DA] text-xs font-semibold px-3 py-1.5 rounded-full shadow-xs">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>인하공전 재학생 전용</span>
              </div>

              {/* Crisp Custom Vector Illustration of InhaTC Fighter Jet Campus Monument */}
              <svg
                viewBox="0 0 600 320"
                className="w-full h-44 sm:h-52 lg:h-64 block"
                role="img"
                aria-label="인하공업전문대학 캠퍼스 비행기 조형물과 가을 교정 일러스트"
              >
                <defs>
                  <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#DCEEFB" />
                    <stop offset="100%" stopColor="#F5F8FD" />
                  </linearGradient>
                  <linearGradient id="jetBody" x1="0" y1="0" x2="1" y2="0.4">
                    <stop offset="0%" stopColor="#93ADD2" />
                    <stop offset="55%" stopColor="#6D8CB8" />
                    <stop offset="100%" stopColor="#4A648C" />
                  </linearGradient>
                </defs>
                <rect width="600" height="320" fill="url(#skyGrad)" />
                {/* Soft clouds */}
                <ellipse cx="140" cy="68" rx="70" ry="20" fill="#FFFFFF" opacity="0.7" />
                <ellipse cx="470" cy="52" rx="85" ry="22" fill="#FFFFFF" opacity="0.75" />

                {/* Distant campus buildings */}
                <rect x="38" y="155" width="96" height="90" rx="4" fill="#E1E7F4" />
                <rect x="458" y="148" width="110" height="96" rx="4" fill="#DCE3F2" />
                <rect x="472" y="164" width="22" height="16" rx="2" fill="#FFFFFF" opacity="0.65" />
                <rect x="502" y="164" width="22" height="16" rx="2" fill="#FFFFFF" opacity="0.65" />
                <rect x="532" y="164" width="22" height="16" rx="2" fill="#FFFFFF" opacity="0.65" />

                {/* Autumn trees left & right */}
                <circle cx="88" cy="175" r="46" fill="#E68A5C" />
                <circle cx="122" cy="152" r="38" fill="#F2AE52" />
                <circle cx="56" cy="198" r="34" fill="#D96B43" />
                <rect x="85" y="205" width="7" height="45" fill="#7D5C4D" />

                <circle cx="508" cy="168" r="48" fill="#F2B84B" />
                <circle cx="545" cy="195" r="36" fill="#E37C4E" />
                <circle cx="476" cy="198" r="30" fill="#E59B43" />
                <rect x="505" y="205" width="8" height="48" fill="#7D5C4D" />

                {/* Campus stone walkway */}
                <path d="M 0 245 Q 300 228 600 245 L 600 320 L 0 320 Z" fill="#EFEAE2" />
                <path d="M 215 320 Q 260 270 300 245 Q 345 270 405 320 Z" fill="#F8F4EE" />

                {/* Angled Plinth & Base */}
                <polygon points="274,234 328,234 366,132 340,124" fill="#B8C0CF" />
                <polygon points="274,234 300,234 348,128 340,124" fill="#CBD2DF" />
                <rect x="218" y="226" width="164" height="32" rx="4" fill="#DCE1EC" stroke="#B7C0D1" strokeWidth="1.5" />
                <text
                  x="300"
                  y="246"
                  textAnchor="middle"
                  fill="#4A556B"
                  fontSize="10.5"
                  fontWeight="700"
                  letterSpacing="0.8"
                >
                  INHA TECHNICAL COLLEGE · 1958
                </text>

                {/* Iconic Fighter Jet Monument */}
                <g transform="translate(300,118) rotate(-20)">
                  {/* Tail fin */}
                  <polygon points="-98,-6 -116,-44 -76,-10" fill="#5D78A3" />
                  {/* Fuselage */}
                  <path d="M -110,0 L 60,-10 L 122,4 L 62,15 L -102,12 Z" fill="url(#jetBody)" />
                  {/* Canopy */}
                  <path d="M 18,-10 Q 48,-24 72,-8 Z" fill="#3B4F73" />
                  <path d="M 28,-11 Q 48,-19 64,-9 Z" fill="#8CC4F2" opacity="0.7" />
                  {/* Wing */}
                  <polygon points="-32,4 22,2 44,32 -54,24" fill="#7D9BC7" />
                  {/* Exhaust */}
                  <rect x="-116" y="1" width="12" height="10" rx="2" fill="#3A4559" />
                  {/* Stripe */}
                  <line x1="-65" y1="3" x2="75" y2="1" stroke="#D83B19" strokeWidth="2.5" />
                </g>

                {/* Walking student silhouette */}
                <circle cx="436" cy="218" r="6" fill="#4A5A7A" />
                <path d="M 436 225 L 430 248 M 436 225 L 444 248 M 436 227 L 427 238 M 436 227 L 445 237" stroke="#4A5A7A" strokeWidth="3.5" strokeLinecap="round" />
              </svg>
            </div>

            <div className="mt-5 px-1">
              <h1 className="text-[26px] sm:text-3xl font-extrabold tracking-tight text-[#141824] leading-tight text-balance">
                인하인만 모인 안심 거래, 인하공전 마켓
              </h1>
              <p className="mt-2 text-sm sm:text-base text-[#5B6478] leading-relaxed">
                외부인 0% 보증. 100% <span className="font-semibold text-[#4438DA]">@itc.ac.kr</span>
                <br />
                재학생 인증 캠퍼스 플랫폼
              </p>
            </div>
          </div>

          <div className="hidden lg:grid grid-cols-3 gap-3 mt-6 pt-5 border-t border-[#E5E8F0]">
            <div>
              <p className="text-xs text-[#5B6478]">교내 안심존</p>
              <p className="text-sm font-bold text-[#141824] mt-0.5">CCTV 5개 구역</p>
            </div>
            <div>
              <p className="text-xs text-[#5B6478]">공강 직거래</p>
              <p className="text-sm font-bold text-[#141824] mt-0.5">시간표 자동 매칭</p>
            </div>
            <div>
              <p className="text-xs text-[#5B6478]">전공 교재</p>
              <p className="text-sm font-bold text-[#141824] mt-0.5">ISBN 즉시 등록</p>
            </div>
          </div>
        </div>

        {/* Right Column: Verification Card & Primary CTA */}
        <form onSubmit={handleSubmit} className="lg:col-span-7 flex flex-col justify-between">
          <div className="bg-white rounded-3xl border border-[#E5E8F0] shadow-xs p-5 sm:p-7">
            {/* Verification Method Tabs */}
            <div className="grid grid-cols-2 border-b border-[#E5E8F0] -mx-1 mb-5">
              <button
                type="button"
                onClick={() => setAuthTab('webmail')}
                className={`min-h-[44px] pb-3 text-sm font-semibold transition-colors border-b-2 whitespace-nowrap ${
                  authTab === 'webmail'
                    ? 'border-[#4438DA] text-[#4438DA]'
                    : 'border-transparent text-[#5B6478] hover:text-[#141824]'
                }`}
              >
                웹메일 인증 (@itc.ac.kr)
              </button>
              <button
                type="button"
                onClick={() => setAuthTab('ocr')}
                className={`min-h-[44px] pb-3 text-sm font-semibold transition-colors border-b-2 whitespace-nowrap ${
                  authTab === 'ocr'
                    ? 'border-[#4438DA] text-[#4438DA]'
                    : 'border-transparent text-[#5B6478] hover:text-[#141824]'
                }`}
              >
                모바일 학생증 OCR 업로드
              </button>
            </div>

            {authTab === 'webmail' ? (
              <div className="space-y-5">
                {/* School Webmail Input */}
                <div>
                  <label
                    htmlFor="student-id-input"
                    className="block text-sm font-semibold text-[#141824] mb-2"
                  >
                    학교 웹메일 인증
                  </label>
                  <div className="flex items-center justify-between border border-[#DCE1EE] rounded-2xl px-4 py-2.5 focus-within:border-[#4438DA] focus-within:ring-2 focus-within:ring-[#4438DA]/15 bg-white transition-all">
                    <input
                      id="student-id-input"
                      type="text"
                      value={studentId}
                      onChange={(e) => setStudentId(e.target.value.replace(/[^a-zA-Z0-9._-]/g, ''))}
                      placeholder="학번 또는 웹메일 아이디"
                      className="w-full text-base font-medium text-[#141824] font-mono-num focus:outline-none bg-transparent"
                    />
                    <span className="shrink-0 ml-2 bg-[#EEF0FD] text-[#4438DA] font-semibold text-xs px-3 py-1.5 rounded-lg">
                      @itc.ac.kr
                    </span>
                  </div>
                </div>

                {/* 6-digit OTP */}
                <div>
                  <div className="flex items-center justify-between mb-2.5">
                    <span className="text-sm font-semibold text-[#141824]">인증번호 6자리</span>
                    <button
                      type="button"
                      onClick={handleSendOtp}
                      className="min-h-[36px] px-3.5 py-1.5 rounded-lg bg-[#4438DA] hover:bg-[#372CB8] text-white text-xs font-semibold transition-colors active:scale-[0.98]"
                    >
                      인증번호 발송
                    </button>
                  </div>
                  <div className="grid grid-cols-6 gap-2 sm:gap-3">
                    {otpDigits.map((digit, idx) => (
                      <input
                        key={idx}
                        ref={(el) => {
                          otpInputsRef.current[idx] = el;
                        }}
                        type="text"
                        inputMode="numeric"
                        maxLength={1}
                        value={digit}
                        onChange={(e) => handleOtpChange(idx, e.target.value)}
                        aria-label={`인증번호 ${idx + 1}번째 자리`}
                        className="h-12 sm:h-13 text-center text-lg font-bold font-mono-num text-[#141824] border-2 border-[#7E76EA] rounded-xl focus:border-[#4438DA] focus:outline-none bg-white"
                      />
                    ))}
                  </div>
                  {otpSentMessage && (
                    <p className="mt-2 text-xs text-[#4438DA] flex items-center gap-1.5">
                      <MailCheck className="w-3.5 h-3.5 shrink-0" />
                      <span>{otpSentMessage}</span>
                    </p>
                  )}
                </div>
              </div>
            ) : (
              /* Mobile Student ID OCR Tab */
              <div className="space-y-4">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleOcrUpload(e.target.files?.[0])}
                />
                <div className="rounded-2xl border-2 border-dashed border-[#C9D1EA] bg-[#F8F9FD] p-5 text-center">
                  <div className="w-12 h-12 rounded-2xl bg-[#EEF0FD] text-[#4438DA] flex items-center justify-center mx-auto mb-3">
                    {ocrStatus === 'scanning' ? (
                      <Sparkles className="w-6 h-6 animate-pulse" />
                    ) : (
                      <Camera className="w-6 h-6" />
                    )}
                  </div>
                  <p className="text-sm font-semibold text-[#141824]">
                    {ocrStatus === 'done'
                      ? '모바일 학생증 학적 인식 완료!'
                      : ocrStatus === 'scanning'
                        ? '학번 및 학과 정보 OCR 인식 중...'
                        : '인하공전 모바일 학생증 캡처 이미지를 올려주세요'}
                  </p>
                  <p className="text-xs text-[#5B6478] mt-1">
                    {ocrFileName
                      ? `파일: ${ocrFileName} · 학번 ${studentId} (${selectedDept})`
                      : '헤이영 캠퍼스 / 인하공전 스마트캠퍼스 학생증 지원'}
                  </p>
                  <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#4438DA] text-white text-xs font-semibold hover:bg-[#372CB8] transition-colors"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      이미지 업로드
                    </button>
                    <button
                      type="button"
                      onClick={() => handleOcrUpload()}
                      className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-[#DCE1EE] text-[#141824] text-xs font-semibold hover:bg-[#F3F5FA] transition-colors"
                    >
                      샘플 학생증 10초 테스트
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Department & Admission Year Chips */}
            <div className="mt-6 pt-5 border-t border-[#EFF1F7]">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-semibold text-[#141824]">학과 · 학번 선택</span>
                <span className="text-xs text-[#5B6478]">프로필 배지 표시</span>
              </div>

              <div className="flex flex-wrap items-center gap-2 relative">
                {quickDepts.map((dept) => {
                  const isActive = selectedDept === dept;
                  return (
                    <button
                      key={dept}
                      type="button"
                      onClick={() => setSelectedDept(dept)}
                      className={`min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-medium border transition-colors ${
                        isActive
                          ? 'bg-[#EEF0FD] border-[#B6BDF5] text-[#4438DA] font-semibold'
                          : 'bg-white border-[#E0E4EE] text-[#424A5C] hover:border-[#B6BDF5]'
                      }`}
                    >
                      <span>{dept}</span>
                      {isActive ? (
                        <Check className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5 opacity-60" />
                      )}
                    </button>
                  );
                })}

                {/* More Departments Dropdown */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => {
                      setShowDeptMenu((p) => !p);
                      setShowYearMenu(false);
                    }}
                    className={`min-h-[38px] inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-medium border transition-colors ${
                      !quickDepts.includes(selectedDept)
                        ? 'bg-[#EEF0FD] border-[#B6BDF5] text-[#4438DA] font-semibold'
                        : 'bg-white border-[#E0E4EE] text-[#424A5C] hover:border-[#B6BDF5]'
                    }`}
                  >
                    <span>
                      {!quickDepts.includes(selectedDept) ? selectedDept : '다른 학과'}
                    </span>
                    <ChevronDown className="w-3.5 h-3.5" />
                  </button>
                  {showDeptMenu && (
                    <div className="absolute left-0 top-11 z-20 w-44 bg-white border border-[#E2E6F0] rounded-2xl shadow-lg py-1.5 max-h-56 overflow-y-auto">
                      {DEPARTMENTS.map((d) => (
                        <button
                          key={d.name}
                          type="button"
                          onClick={() => {
                            setSelectedDept(d.name);
                            setShowDeptMenu(false);
                          }}
                          className={`w-full text-left px-3.5 py-2 text-xs font-medium hover:bg-[#F4F6FC] ${
                            selectedDept === d.name
                              ? 'text-[#4438DA] font-semibold bg-[#EEF0FD]/50'
                              : 'text-[#141824]'
                          }`}
                        >
                          {d.name}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Year Selector */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => {
                      setShowYearMenu((p) => !p);
                      setShowDeptMenu(false);
                    }}
                    className="min-h-[38px] inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-semibold bg-[#EEF0FD] border border-[#B6BDF5] text-[#4438DA]"
                  >
                    <span>{selectedYear}</span>
                    <ChevronDown className="w-3.5 h-3.5" />
                  </button>
                  {showYearMenu && (
                    <div className="absolute right-0 top-11 z-20 w-28 bg-white border border-[#E2E6F0] rounded-2xl shadow-lg py-1.5">
                      {ADMISSION_YEARS.map((yr) => (
                        <button
                          key={yr}
                          type="button"
                          onClick={() => {
                            setSelectedYear(yr);
                            setShowYearMenu(false);
                          }}
                          className={`w-full text-left px-3.5 py-2 text-xs font-medium hover:bg-[#F4F6FC] ${
                            selectedYear === yr
                              ? 'text-[#4438DA] font-semibold bg-[#EEF0FD]/50'
                              : 'text-[#141824]'
                          }`}
                        >
                          {yr}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {authTab === 'webmail' && (
                <button
                  type="button"
                  onClick={() => setAuthTab('ocr')}
                  className="mt-5 text-left text-xs text-[#5B6478] hover:text-[#4438DA] transition-colors leading-relaxed"
                >
                  웹메일 비밀번호를 잊으셨나요? 모바일 학생증으로 10초 만에 인증하기 &gt;
                </button>
              )}
            </div>
          </div>

          <div className="mt-5">
            <button
              type="submit"
              disabled={submitting}
              className="w-full min-h-[52px] rounded-2xl bg-[#D83B19] hover:bg-[#C03112] active:scale-[0.99] text-white font-bold text-base shadow-md shadow-[#D83B19]/20 transition-all"
            >
              {submitting ? '인하인 인증 확인 중...' : '인하인 인증 완료하고 둘러보기'}
            </button>
            <p className="mt-3 text-center text-xs text-[#5B6478] flex items-center justify-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-[#A08448]" />
              <span>개인정보는 학번/학과 확인 즉시 암호화 파기됩니다</span>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
};
