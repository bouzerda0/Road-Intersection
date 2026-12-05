import type { SignVariant } from '../data/countries';

interface CountrySignSvgProps {
  variant: SignVariant;
  className?: string;
}

export function CountrySignSvg({ variant, className = 'w-14 h-14' }: CountrySignSvgProps) {
  switch (variant) {
    case 'stop-en':
    case 'stop-fr':
      return (
        <svg viewBox="0 0 64 64" className={`${className} shrink-0`} aria-hidden="true">
          <polygon
            points="20,4 44,4 60,20 60,44 44,60 20,60 4,44 4,20"
            fill="#DC2626"
            stroke="#FFFFFF"
            strokeWidth="2.5"
          />
          {variant === 'stop-fr' ? (
            <>
              <text x="32" y="29" textAnchor="middle" fill="#FFFFFF" fontSize="11.5" fontWeight="800" fontFamily="sans-serif">
                STOP
              </text>
              <text x="32" y="42" textAnchor="middle" fill="#FFFFFF" fontSize="9.5" fontWeight="700" fontFamily="sans-serif">
                ARRÊT
              </text>
            </>
          ) : (
            <text x="32" y="36.5" textAnchor="middle" fill="#FFFFFF" fontSize="14.5" fontWeight="800" fontFamily="sans-serif">
              STOP
            </text>
          )}
        </svg>
      );

    case 'stop-jp':
      return (
        <svg viewBox="0 0 64 64" className={`${className} shrink-0`} aria-hidden="true">
          <polygon
            points="6,10 58,10 32,56"
            fill="#DC2626"
            stroke="#FFFFFF"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <text x="32" y="26" textAnchor="middle" fill="#FFFFFF" fontSize="10.5" fontWeight="800" fontFamily="sans-serif">
            止まれ
          </text>
          <text x="32" y="37" textAnchor="middle" fill="#FFFFFF" fontSize="7.5" fontWeight="700" fontFamily="sans-serif">
            STOP
          </text>
        </svg>
      );

    case 'yield-us':
      return (
        <svg viewBox="0 0 64 64" className={`${className} shrink-0`} aria-hidden="true">
          <polygon points="6,10 58,10 32,56" fill="#FFFFFF" stroke="#DC2626" strokeWidth="5" strokeLinejoin="round" />
          <text x="32" y="27" textAnchor="middle" fill="#DC2626" fontSize="9.5" fontWeight="800" fontFamily="sans-serif">
            YIELD
          </text>
        </svg>
      );

    case 'yield-eu':
    case 'yield-au':
      return (
        <svg viewBox="0 0 64 64" className={`${className} shrink-0`} aria-hidden="true">
          <polygon points="6,10 58,10 32,56" fill="#FFFFFF" stroke="#DC2626" strokeWidth="6" strokeLinejoin="round" />
          {variant === 'yield-au' && (
            <text x="32" y="26" textAnchor="middle" fill="#0F172A" fontSize="7.2" fontWeight="800" fontFamily="sans-serif">
              GIVE WAY
            </text>
          )}
        </svg>
      );

    case 'speed-mph-us':
      return (
        <svg viewBox="0 0 64 64" className={`${className} shrink-0`} aria-hidden="true">
          <rect x="12" y="4" width="40" height="56" rx="4" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2.5" />
          <text x="32" y="16" textAnchor="middle" fill="#0F172A" fontSize="7" fontWeight="800" fontFamily="sans-serif">
            SPEED
          </text>
          <text x="32" y="24" textAnchor="middle" fill="#0F172A" fontSize="7" fontWeight="800" fontFamily="sans-serif">
            LIMIT
          </text>
          <text x="32" y="49" textAnchor="middle" fill="#0F172A" fontSize="22" fontWeight="800" fontFamily="monospace">
            35
          </text>
        </svg>
      );

    case 'speed-mph-uk':
    case 'speed-kmh-eu':
    case 'speed-kmh-jp': {
      const value = variant === 'speed-mph-uk' ? '30' : variant === 'speed-kmh-jp' ? '40' : '50';
      return (
        <svg viewBox="0 0 64 64" className={`${className} shrink-0`} aria-hidden="true">
          <circle cx="32" cy="32" r="26" fill="#FFFFFF" stroke="#DC2626" strokeWidth="6" />
          <text x="32" y="39" textAnchor="middle" fill="#0F172A" fontSize="20" fontWeight="800" fontFamily="sans-serif">
            {value}
          </text>
        </svg>
      );
    }

    case 'roundabout-blue':
      return (
        <svg viewBox="0 0 64 64" className={`${className} shrink-0`} aria-hidden="true">
          <circle cx="32" cy="32" r="26" fill="#1D4ED8" stroke="#FFFFFF" strokeWidth="2" />
          <circle cx="32" cy="32" r="13" fill="none" stroke="#FFFFFF" strokeWidth="4" strokeDasharray="18 7" />
          <polygon points="32,12 39,19 32,23" fill="#FFFFFF" />
          <polygon points="50,36 41,42 40,34" fill="#FFFFFF" />
          <polygon points="15,38 22,29 24,37" fill="#FFFFFF" />
        </svg>
      );

    case 'roundabout-yellow':
      return (
        <svg viewBox="0 0 64 64" className={`${className} shrink-0`} aria-hidden="true">
          <polygon points="32,4 60,32 32,60 4,32" fill="#FACC15" stroke="#0F172A" strokeWidth="2.5" strokeLinejoin="round" />
          <circle cx="32" cy="32" r="10" fill="none" stroke="#0F172A" strokeWidth="3.5" strokeDasharray="14 6" />
          <polygon points="36,19 42,24 35,27" fill="#0F172A" />
        </svg>
      );

    case 'no-turn-red':
      return (
        <svg viewBox="0 0 64 64" className={`${className} shrink-0`} aria-hidden="true">
          <rect x="10" y="6" width="44" height="52" rx="4" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2.5" />
          <text x="32" y="20" textAnchor="middle" fill="#0F172A" fontSize="8" fontWeight="800" fontFamily="sans-serif">
            NO TURN
          </text>
          <text x="32" y="30" textAnchor="middle" fill="#0F172A" fontSize="8" fontWeight="800" fontFamily="sans-serif">
            ON RED
          </text>
          <circle cx="32" cy="43" r="8" fill="#DC2626" />
          <line x1="25" y1="50" x2="39" y2="36" stroke="#FFFFFF" strokeWidth="2.5" />
        </svg>
      );

    case 'autobahn-unrestricted':
      return (
        <svg viewBox="0 0 64 64" className={`${className} shrink-0`} aria-hidden="true">
          <circle cx="32" cy="32" r="26" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2.5" />
          <line x1="15" y1="49" x2="49" y2="15" stroke="#475569" strokeWidth="2.5" />
          <line x1="19" y1="53" x2="53" y2="19" stroke="#475569" strokeWidth="2.5" />
          <line x1="11" y1="45" x2="45" y2="11" stroke="#475569" strokeWidth="2.5" />
        </svg>
      );

    case 'priority-road':
      return (
        <svg viewBox="0 0 64 64" className={`${className} shrink-0`} aria-hidden="true">
          <polygon points="32,4 60,32 32,60 4,32" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2.5" strokeLinejoin="round" />
          <polygon points="32,14 50,32 32,50 14,32" fill="#FACC15" stroke="#0F172A" strokeWidth="1.5" strokeLinejoin="round" />
        </svg>
      );

    case 'pedestrian-jp':
    case 'pedestrian-eu':
    case 'pedestrian-us':
      return (
        <svg viewBox="0 0 64 64" className={`${className} shrink-0`} aria-hidden="true">
          <rect x="8" y="8" width="48" height="48" rx="4" fill="#1D4ED8" stroke="#FFFFFF" strokeWidth="2" />
          <polygon points="32,14 50,50 14,50" fill="#FFFFFF" />
          <circle cx="32" cy="28" r="3" fill="#0F172A" />
          <path d="M32 31V39M32 33L27 37M32 33L37 36M32 39L28 46M32 39L36 46" stroke="#0F172A" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );

    case 'hook-turn':
      return (
        <svg viewBox="0 0 64 64" className={`${className} shrink-0`} aria-hidden="true">
          <rect x="8" y="6" width="48" height="52" rx="4" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2.5" />
          <text x="32" y="16" textAnchor="middle" fill="#0F172A" fontSize="6.5" fontWeight="800" fontFamily="sans-serif">
            RIGHT TURN
          </text>
          <text x="32" y="23" textAnchor="middle" fill="#0F172A" fontSize="6.5" fontWeight="800" fontFamily="sans-serif">
            FROM LEFT ONLY
          </text>
          <path d="M22 48V34C22 30 25 28 29 28H40" fill="none" stroke="#0F172A" strokeWidth="3.5" strokeLinecap="round" />
          <polygon points="44,28 37,23 37,33" fill="#0F172A" />
        </svg>
      );
  }
}
