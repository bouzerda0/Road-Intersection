interface CountryFlagSvgProps {
  code: string;
  className?: string;
}

export function CountryFlagSvg({ code, className = 'w-7 h-5' }: CountryFlagSvgProps) {
  switch (code) {
    case 'US':
      return (
        <svg viewBox="0 0 28 20" className={`${className} rounded-[3px] shrink-0 border border-black/10 dark:border-white/10`} aria-hidden="true">
          <rect width="28" height="20" fill="#B22234" />
          <path d="M0 3.08H28M0 6.15H28M0 9.23H28M0 12.31H28M0 15.38H28M0 18.46H28" stroke="#FFFFFF" strokeWidth="1.54" />
          <rect width="12" height="10.77" fill="#3C3B6E" />
          <circle cx="3" cy="2.7" r="0.7" fill="#FFF" />
          <circle cx="6" cy="2.7" r="0.7" fill="#FFF" />
          <circle cx="9" cy="2.7" r="0.7" fill="#FFF" />
          <circle cx="4.5" cy="5.4" r="0.7" fill="#FFF" />
          <circle cx="7.5" cy="5.4" r="0.7" fill="#FFF" />
          <circle cx="3" cy="8.1" r="0.7" fill="#FFF" />
          <circle cx="6" cy="8.1" r="0.7" fill="#FFF" />
          <circle cx="9" cy="8.1" r="0.7" fill="#FFF" />
        </svg>
      );
    case 'MA':
      return (
        <svg viewBox="0 0 28 20" className={`${className} rounded-[3px] shrink-0 border border-black/10 dark:border-white/10`} aria-hidden="true">
          <rect width="28" height="20" fill="#C1272D" />
          <polygon
            points="14,5 15.4,9.2 19.8,9.2 16.2,11.8 17.6,16 14,13.4 10.4,16 11.8,11.8 8.2,9.2 12.6,9.2"
            fill="none"
            stroke="#006233"
            strokeWidth="1.35"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'GB':
      return (
        <svg viewBox="0 0 28 20" className={`${className} rounded-[3px] shrink-0 border border-black/10 dark:border-white/10`} aria-hidden="true">
          <rect width="28" height="20" fill="#012169" />
          <path d="M0 0L28 20M28 0L0 20" stroke="#FFFFFF" strokeWidth="3.8" />
          <path d="M0 0L28 20M28 0L0 20" stroke="#C8102E" strokeWidth="1.8" />
          <path d="M14 0V20M0 10H28" stroke="#FFFFFF" strokeWidth="5.4" />
          <path d="M14 0V20M0 10H28" stroke="#C8102E" strokeWidth="3" />
        </svg>
      );
    case 'JP':
      return (
        <svg viewBox="0 0 28 20" className={`${className} rounded-[3px] shrink-0 border border-slate-200 dark:border-white/15`} aria-hidden="true">
          <rect width="28" height="20" fill="#FFFFFF" />
          <circle cx="14" cy="10" r="5.5" fill="#BC002D" />
        </svg>
      );
    case 'DE':
      return (
        <svg viewBox="0 0 28 20" className={`${className} rounded-[3px] shrink-0 border border-black/10 dark:border-white/10`} aria-hidden="true">
          <rect width="28" height="6.67" y="0" fill="#111827" />
          <rect width="28" height="6.67" y="6.67" fill="#DD0000" />
          <rect width="28" height="6.67" y="13.33" fill="#FFCE00" />
        </svg>
      );
    case 'FR':
      return (
        <svg viewBox="0 0 28 20" className={`${className} rounded-[3px] shrink-0 border border-black/10 dark:border-white/10`} aria-hidden="true">
          <rect width="9.34" height="20" x="0" fill="#0055A4" />
          <rect width="9.34" height="20" x="9.33" fill="#FFFFFF" />
          <rect width="9.34" height="20" x="18.66" fill="#EF4135" />
        </svg>
      );
    case 'CA':
      return (
        <svg viewBox="0 0 28 20" className={`${className} rounded-[3px] shrink-0 border border-black/10 dark:border-white/10`} aria-hidden="true">
          <rect width="7" height="20" x="0" fill="#D80621" />
          <rect width="14" height="20" x="7" fill="#FFFFFF" />
          <rect width="7" height="20" x="21" fill="#D80621" />
          <path
            d="M14 4.5L15 7.4L17.4 6.6L16.3 9.4L18.4 10.2L17.8 11.4L18.4 12.6L15.4 12.2L15.8 14L14.5 13.7V16.2H13.5V13.7L12.2 14L12.6 12.2L9.6 12.6L10.2 11.4L9.6 10.2L11.7 9.4L10.6 6.6L13 7.4Z"
            fill="#D80621"
          />
        </svg>
      );
    case 'AU':
      return (
        <svg viewBox="0 0 28 20" className={`${className} rounded-[3px] shrink-0 border border-black/10 dark:border-white/10`} aria-hidden="true">
          <rect width="28" height="20" fill="#00008B" />
          <rect width="13" height="10" fill="#012169" />
          <path d="M0 0L13 10M13 0L0 10" stroke="#FFFFFF" strokeWidth="1.8" />
          <path d="M0 0L13 10M13 0L0 10" stroke="#C8102E" strokeWidth="0.9" />
          <path d="M6.5 0V10M0 5H13" stroke="#FFFFFF" strokeWidth="2.8" />
          <path d="M6.5 0V10M0 5H13" stroke="#C8102E" strokeWidth="1.5" />
          <circle cx="6.5" cy="14.5" r="1.5" fill="#FFFFFF" />
          <circle cx="20.5" cy="5.5" r="1" fill="#FFFFFF" />
          <circle cx="23.5" cy="9" r="0.9" fill="#FFFFFF" />
          <circle cx="20.5" cy="14" r="1" fill="#FFFFFF" />
          <circle cx="17.5" cy="9.5" r="0.9" fill="#FFFFFF" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 28 20" className={`${className} rounded-[3px] shrink-0 bg-slate-600`} aria-hidden="true">
          <text x="14" y="13" textAnchor="middle" fill="#FFF" fontSize="9" fontWeight="700">
            {code}
          </text>
        </svg>
      );
  }
}
