import React, { useState } from 'react';
import { BookOpen, Compass, Laptop, Package, Refrigerator, Shirt, Wrench } from 'lucide-react';
import type { Listing } from '../types/market';

interface ListingVisualProps {
  image?: string;
  visualType?: Listing['visualType'];
  title: string;
  className?: string;
}

export const ListingVisual: React.FC<ListingVisualProps> = ({
  image,
  visualType,
  title,
  className = 'w-full h-full',
}) => {
  const [imgError, setImgError] = useState(false);

  if (image && !imgError) {
    return (
      <img
        src={image}
        alt={title}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className={`${className} object-cover`}
      />
    );
  }

  // Fallback styled visual container per Zero-Broken-Image Policy
  const renderIcon = () => {
    switch (visualType) {
      case 'fridge':
        return <Refrigerator className="w-8 h-8 text-[#4438DA]" strokeWidth={1.75} />;
      case 'mechbook':
      case 'textbook':
        return <BookOpen className="w-8 h-8 text-[#4438DA]" strokeWidth={1.75} />;
      case 'ipad':
        return <Laptop className="w-8 h-8 text-[#4438DA]" strokeWidth={1.75} />;
      case 'uniform':
        return <Shirt className="w-8 h-8 text-[#4438DA]" strokeWidth={1.75} />;
      case 'drafting':
        return <Compass className="w-8 h-8 text-[#4438DA]" strokeWidth={1.75} />;
      case 'wrench':
        return <Wrench className="w-8 h-8 text-[#D83B19]" strokeWidth={1.75} />;
      default:
        return <Package className="w-8 h-8 text-[#4438DA]" strokeWidth={1.75} />;
    }
  };

  return (
    <div
      className={`${className} flex flex-col items-center justify-center bg-gradient-to-br from-[#EEF0FB] via-[#F4F6FC] to-[#E6EAF8] p-3 text-center`}
      aria-label={title}
    >
      <div className="w-14 h-14 rounded-2xl bg-white/90 shadow-xs border border-[#E0E4F3] flex items-center justify-center mb-1.5">
        {renderIcon()}
      </div>
      <span className="text-[11px] font-medium text-[#5B6478] line-clamp-1 max-w-[90%]">
        {title}
      </span>
    </div>
  );
};
