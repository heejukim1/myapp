import React, { useMemo, useState } from 'react';
import { Clock, MapPin, ShieldCheck, Video } from 'lucide-react';
import { CAMPUS_SAFE_ZONES } from '../data/seedData';
import type { Listing } from '../types/market';
import { ListingVisual } from './ListingVisual';

interface CampusMapViewProps {
  listings: Listing[];
  onOpenDetail: (listingId: string) => void;
  onFilterByZone: (zoneShortName: string) => void;
}

export const CampusMapView: React.FC<CampusMapViewProps> = ({
  listings,
  onOpenDetail,
  onFilterByZone,
}) => {
  const [selectedZoneId, setSelectedZoneId] = useState(CAMPUS_SAFE_ZONES[0].id);

  const selectedZone =
    CAMPUS_SAFE_ZONES.find((z) => z.id === selectedZoneId) ?? CAMPUS_SAFE_ZONES[0];

  const zoneListings = useMemo(() => {
    return listings.filter(
      (l) =>
        l.safeZoneId === selectedZone.id ||
        l.location.includes(selectedZone.shortName) ||
        l.preferredLocations.some((p) => p.includes(selectedZone.buildingCode))
    );
  }, [listings, selectedZone]);

  return (
    <div className="min-h-screen bg-[#F6F7FB] pb-24 lg:pb-12">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#E8ECF4]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <h1 className="text-lg font-extrabold text-[#141824]">
            인하공전 캠퍼스 안심 거래존 맵
          </h1>
          <span className="inline-flex items-center gap-1 text-xs font-bold text-[#4438DA] bg-[#EEF0FD] px-3 py-1 rounded-full">
            <ShieldCheck className="w-3.5 h-3.5" />
            CCTV 5개 구역
          </span>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Interactive Campus Vector Map */}
        <div className="lg:col-span-7 bg-white rounded-3xl border border-[#E6EAF3] p-4 shadow-xs">
          <div className="relative aspect-[16/11] rounded-2xl bg-[#EEF2FA] border border-[#DCE3F5] overflow-hidden">
            {/* Campus Map Stylized Buildings & Walkways */}
            <svg
              viewBox="0 0 600 410"
              className="w-full h-full block"
              aria-label="인하공업전문대학 캠퍼스 안심 거래존 지도"
            >
              <rect width="600" height="410" fill="#EFF3FB" />
              {/* Campus green spaces */}
              <ellipse cx="140" cy="110" rx="90" ry="50" fill="#DCEEE2" />
              <ellipse cx="470" cy="240" rx="85" ry="60" fill="#DCEEE2" />
              {/* Main campus roads */}
              <path
                d="M 40 210 Q 280 185 560 225"
                stroke="#FFFFFF"
                strokeWidth="18"
                fill="none"
                strokeLinecap="round"
              />
              <path
                d="M 290 40 L 290 365"
                stroke="#FFFFFF"
                strokeWidth="14"
                fill="none"
                strokeLinecap="round"
              />
              {/* Building Footprints */}
              <rect x="115" y="130" width="90" height="54" rx="8" fill="#D5DDF0" />
              <text x="160" y="161" textAnchor="middle" fill="#4C5875" fontSize="11" fontWeight="700">
                7호관 실습관
              </text>

              <rect x="242" y="182" width="102" height="58" rx="8" fill="#C9D3EE" />
              <text x="293" y="215" textAnchor="middle" fill="#3B4563" fontSize="11" fontWeight="700">
                학생회관
              </text>

              <rect x="382" y="102" width="108" height="62" rx="8" fill="#D5DDF0" />
              <text x="436" y="137" textAnchor="middle" fill="#4C5875" fontSize="11" fontWeight="700">
                정석학술정보관
              </text>

              <rect x="168" y="255" width="88" height="52" rx="8" fill="#D5DDF0" />
              <text x="212" y="285" textAnchor="middle" fill="#4C5875" fontSize="11" fontWeight="700">
                3호관
              </text>

              <rect x="405" y="292" width="128" height="46" rx="8" fill="#E3E6F2" />
              <text x="469" y="319" textAnchor="middle" fill="#4C5875" fontSize="11" fontWeight="700">
                인하대 후문 거리
              </text>
            </svg>

            {/* Interactive Zone Pins */}
            {CAMPUS_SAFE_ZONES.map((zone) => {
              const active = zone.id === selectedZone.id;
              const count = listings.filter(
                (l) =>
                  l.safeZoneId === zone.id ||
                  l.location.includes(zone.shortName)
              ).length;

              return (
                <button
                  key={zone.id}
                  type="button"
                  onClick={() => setSelectedZoneId(zone.id)}
                  style={{ left: `${zone.xPercent}%`, top: `${zone.yPercent}%` }}
                  className={`-translate-x-1/2 -translate-y-1/2 absolute z-10 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold shadow-md transition-all ${
                    active
                      ? 'bg-[#D83B19] text-white scale-105 ring-4 ring-[#D83B19]/20'
                      : 'bg-white text-[#141824] border border-[#CFD6EA] hover:border-[#4438DA]'
                  }`}
                >
                  <MapPin
                    className={`w-3.5 h-3.5 ${active ? 'text-white' : 'text-[#4438DA]'}`}
                  />
                  <span className="whitespace-nowrap">{zone.buildingCode}</span>
                  <span
                    className={`px-1.5 py-0.2 rounded-full text-[10px] tabular-nums ${
                      active ? 'bg-white/25 text-white' : 'bg-[#EEF0FD] text-[#4438DA]'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Zone Quick Chips */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pt-3">
            {CAMPUS_SAFE_ZONES.map((zone) => (
              <button
                key={zone.id}
                type="button"
                onClick={() => setSelectedZoneId(zone.id)}
                className={`px-3.5 py-2 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 border transition-colors ${
                  zone.id === selectedZone.id
                    ? 'bg-[#4438DA] border-[#4438DA] text-white'
                    : 'bg-[#F8F9FD] border-[#E4E8F2] text-[#353C4E]'
                }`}
              >
                {zone.shortName}
              </button>
            ))}
          </div>
        </div>

        {/* Right: Selected Zone Info + Listings at this Zone */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white rounded-3xl border border-[#E6EAF3] p-5 shadow-xs space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="text-xs font-bold text-[#4438DA]">
                  학우 {selectedZone.preferenceRate}% 선호 안심존
                </span>
                <h2 className="text-lg font-extrabold text-[#141824] mt-0.5">
                  {selectedZone.name}
                </h2>
              </div>
              {selectedZone.hasCctv && (
                <span className="shrink-0 inline-flex items-center gap-1 bg-[#EEF0FD] text-[#4438DA] text-[11px] font-bold px-2.5 py-1 rounded-full">
                  <Video className="w-3.5 h-3.5" />
                  CCTV
                </span>
              )}
            </div>
            <p className="text-xs sm:text-sm text-[#5B6478] leading-relaxed">
              {selectedZone.description}
            </p>
            <div className="flex items-center justify-between pt-2 border-t border-[#EFF1F7] text-xs text-[#5B6478]">
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                운영: {selectedZone.hours}
              </span>
              <button
                type="button"
                onClick={() => onFilterByZone(selectedZone.shortName)}
                className="font-bold text-[#D83B19] hover:underline"
              >
                홈에서 이 구역만 모아보기 &gt;
              </button>
            </div>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-sm font-bold text-[#141824] px-1">
              이 안심존 직거래 가능 물품 ({zoneListings.length})
            </h3>
            {zoneListings.map((item) => (
              <div
                key={item.id}
                role="button"
                tabIndex={0}
                onClick={() => onOpenDetail(item.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') onOpenDetail(item.id);
                }}
                className="bg-white rounded-2xl border border-[#E6EAF3] p-3 flex items-center gap-3.5 shadow-xs cursor-pointer hover:border-[#B6BDF5] transition-colors"
              >
                <div className="w-16 h-16 rounded-xl overflow-hidden bg-[#EFF2F9] shrink-0">
                  <ListingVisual
                    image={item.images[0]}
                    visualType={item.visualType}
                    title={item.title}
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <span className="text-[11px] font-bold text-[#4438DA]">
                    {item.sellerBadge}
                  </span>
                  <h4 className="text-sm font-bold text-[#141824] truncate">
                    {item.title}
                  </h4>
                  <p className="text-sm font-extrabold text-[#D83B19] font-mono-num mt-0.5">
                    {item.isFreeShare
                      ? '무료 나눔'
                      : `₩${item.price.toLocaleString('ko-KR')}`}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
