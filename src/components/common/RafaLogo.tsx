import React from 'react';

export const RAFA_LOGO_IMAGE_URL = 'https://i.postimg.cc/QdKNw0wR/Chat-GPT-Image-24-08-2026-14-33-12.png';

export interface RafaLogoProps {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'splash';
  showText?: boolean;
  className?: string;
  imgClassName?: string;
  alt?: string;
}

export const RafaLogo: React.FC<RafaLogoProps> = ({
  size = 'md',
  showText = true,
  className = '',
  imgClassName = '',
  alt = 'Rafa Drops — Dropping Quality'
}) => {
  const sizeStyles = {
    xs: { img: 'h-8 w-8', text: 'text-xs', subtext: 'text-[8px]' },
    sm: { img: 'h-11 w-11', text: 'text-sm', subtext: 'text-[9px]' },
    md: { img: 'h-14 w-14', text: 'text-lg sm:text-xl', subtext: 'text-[10px]' },
    lg: { img: 'h-20 w-20 sm:h-24 sm:w-24', text: 'text-xl sm:text-2xl', subtext: 'text-xs' },
    xl: { img: 'h-32 w-32 sm:h-36 sm:w-36', text: 'text-2xl sm:text-3xl', subtext: 'text-xs' },
    '2xl': { img: 'h-48 w-48 sm:h-56 sm:w-56', text: 'text-3xl sm:text-4xl', subtext: 'text-sm' },
    splash: { img: 'w-64 sm:w-80 md:w-96 h-auto max-h-[380px]', text: 'text-3xl sm:text-5xl', subtext: 'text-sm' }
  };

  const current = sizeStyles[size] || sizeStyles.md;

  return (
    <div className={`inline-flex items-center gap-3 select-none bg-transparent ${className}`}>
      {/* Official Transparent Logo Image */}
      <div className="relative shrink-0 flex items-center justify-center bg-transparent">
        <img
          src={RAFA_LOGO_IMAGE_URL}
          alt={alt}
          referrerPolicy="no-referrer"
          className={`object-contain bg-transparent transition-all duration-300 drop-shadow-[0_0_20px_rgba(212,175,55,0.45)] ${current.img} ${imgClassName}`}
          loading="eager"
        />
      </div>

      {/* Optional Brand Wordmark */}
      {showText && size !== 'splash' && (
        <div className="flex flex-col">
          <div className="flex items-center gap-1.5 leading-none">
            <span className={`font-['Cinzel',serif] font-black tracking-[0.2em] text-[#E5E5E5] drop-shadow-sm ${current.text}`}>
              RAFA
            </span>
            <span className={`font-['Outfit',sans-serif] font-black tracking-[0.25em] gold-text-gradient drop-shadow-[0_0_12px_rgba(212,175,55,0.5)] ${current.text}`}>
              DROPS
            </span>
          </div>
          <span className={`font-bold tracking-[0.3em] text-[#D4AF37] uppercase mt-1 opacity-90 ${current.subtext}`}>
            DROPPING QUALITY
          </span>
        </div>
      )}
    </div>
  );
};
