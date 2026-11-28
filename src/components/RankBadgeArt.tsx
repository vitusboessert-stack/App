import { useId } from 'react';
import type { RankDef, RankShieldShape } from '../types/arcana';

export type RankEmblemSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

const SIZE_CLASSES: Record<RankEmblemSize, string> = {
  xs: 'h-7 w-7',
  sm: 'h-9 w-9',
  md: 'h-13 w-13',
  lg: 'h-20 w-20',
  xl: 'h-44 w-44 sm:h-48 sm:w-48',
};

interface ShieldPaths {
  outer: string;
  inner: string;
  leftFacet: string;
  rightFacet: string;
  extras?: string[];
}

function getShieldPaths(shape: RankShieldShape): ShieldPaths {
  switch (shape) {
    case 'classic':
      return {
        outer: 'M60 14 L96 26 L94 64 C93 84 77 100 60 109 C43 100 27 84 26 64 L24 26 Z',
        inner: 'M60 23 L87 32 L85 63 C84 79 72 91 60 98 C48 91 36 79 35 63 L33 32 Z',
        leftFacet: 'M60 14 L24 26 L26 64 C27 84 43 100 60 109 L60 98 C48 91 36 79 35 63 L33 32 L60 23 Z',
        rightFacet: 'M60 14 L96 26 L94 64 C93 84 77 100 60 109 L60 98 C72 91 84 79 85 63 L87 32 L60 23 Z',
      };
    case 'notched':
      return {
        outer: 'M48 14 L60 10 L72 14 L97 25 L99 36 L94 42 L93 66 C91 85 76 101 60 110 C44 101 29 85 27 66 L26 42 L21 36 L23 25 Z',
        inner: 'M60 21 L88 31 L86 64 C84 79 73 91 60 98 C47 91 36 79 34 64 L32 31 Z',
        leftFacet: 'M60 10 L48 14 L23 25 L21 36 L26 42 L27 66 C29 85 44 101 60 110 L60 98 C47 91 36 79 34 64 L32 31 L60 21 Z',
        rightFacet: 'M60 10 L72 14 L97 25 L99 36 L94 42 L93 66 C91 85 76 101 60 110 L60 98 C73 91 84 79 86 64 L88 31 L60 21 Z',
      };
    case 'faceted':
      return {
        outer: 'M45 14 L60 10 L75 14 L96 27 L98 46 L94 68 L78 96 L60 110 L42 96 L26 68 L22 46 L24 27 Z',
        inner: 'M60 21 L88 32 L89 48 L85 66 L73 88 L60 98 L47 88 L35 66 L31 48 L32 32 Z',
        leftFacet: 'M60 10 L45 14 L24 27 L22 46 L26 68 L42 96 L60 110 L60 98 L47 88 L35 66 L31 48 L32 32 L60 21 Z',
        rightFacet: 'M60 10 L75 14 L96 27 L98 46 L94 68 L78 96 L60 110 L60 98 L73 88 L85 66 L89 48 L88 32 L60 21 Z',
      };
    case 'winged':
      return {
        outer: 'M46 15 L60 10 L74 15 L93 24 L106 18 L100 38 L105 48 L95 54 L92 72 L76 97 L60 110 L44 97 L28 72 L25 54 L15 48 L20 38 L14 18 L27 24 Z',
        inner: 'M60 21 L86 31 L85 66 L72 89 L60 98 L48 89 L35 66 L34 31 Z',
        leftFacet: 'M60 10 L46 15 L27 24 L14 18 L20 38 L15 48 L25 54 L28 72 L44 97 L60 110 L60 98 L48 89 L35 66 L34 31 L60 21 Z',
        rightFacet: 'M60 10 L74 15 L93 24 L106 18 L100 38 L105 48 L95 54 L92 72 L76 97 L60 110 L60 98 L72 89 L85 66 L86 31 L60 21 Z',
      };
    case 'crowned':
      return {
        outer: 'M42 20 L48 8 L60 15 L72 8 L78 20 L97 26 L98 45 L93 70 L76 97 L60 111 L44 97 L27 70 L22 45 L23 26 Z',
        inner: 'M60 23 L87 33 L85 67 L72 89 L60 98 L48 89 L35 67 L33 33 Z',
        leftFacet: 'M60 15 L48 8 L42 20 L23 26 L22 45 L27 70 L44 97 L60 111 L60 98 L48 89 L35 67 L33 33 L60 23 Z',
        rightFacet: 'M60 15 L72 8 L78 20 L97 26 L98 45 L93 70 L76 97 L60 111 L60 98 L72 89 L85 67 L87 33 L60 23 Z',
      };
    case 'spired':
      return {
        outer: 'M60 6 L68 18 L84 14 L88 26 L104 26 L98 46 L102 62 L90 78 L75 100 L60 113 L45 100 L30 78 L18 62 L22 46 L16 26 L32 26 L36 14 L52 18 Z',
        inner: 'M60 21 L86 33 L86 66 L72 89 L60 99 L48 89 L34 66 L34 33 Z',
        leftFacet: 'M60 6 L52 18 L36 14 L32 26 L16 26 L22 46 L18 62 L30 78 L45 100 L60 113 L60 99 L48 89 L34 66 L34 33 L60 21 Z',
        rightFacet: 'M60 6 L68 18 L84 14 L88 26 L104 26 L98 46 L102 62 L90 78 L75 100 L60 113 L60 99 L72 89 L86 66 L86 33 L60 21 Z',
      };
    case 'imperial':
      return {
        outer: 'M60 7 L70 16 L86 11 L91 25 L108 24 L102 44 L108 56 L96 68 L91 84 L74 103 L60 113 L46 103 L29 84 L24 68 L12 56 L18 44 L12 24 L29 25 L34 11 L50 16 Z',
        inner: 'M60 22 L87 32 L87 65 L73 89 L60 99 L47 89 L33 65 L33 32 Z',
        leftFacet: 'M60 7 L50 16 L34 11 L29 25 L12 24 L18 44 L12 56 L24 68 L29 84 L46 103 L60 113 L60 99 L47 89 L33 65 L33 32 L60 22 Z',
        rightFacet: 'M60 7 L70 16 L86 11 L91 25 L108 24 L102 44 L108 56 L96 68 L91 84 L74 103 L60 113 L60 99 L73 89 L87 65 L87 32 L60 22 Z',
      };
    case 'cosmic':
      return {
        outer: 'M60 5 L67 16 L84 9 L90 23 L110 18 L103 40 L112 54 L99 66 L94 84 L76 103 L60 115 L44 103 L26 84 L21 66 L8 54 L17 40 L10 18 L30 23 L36 9 L53 16 Z',
        inner: 'M60 21 L88 32 L87 66 L73 90 L60 100 L47 90 L33 66 L32 32 Z',
        leftFacet: 'M60 5 L53 16 L36 9 L30 23 L10 18 L17 40 L8 54 L21 66 L26 84 L44 103 L60 115 L60 100 L47 90 L33 66 L32 32 L60 21 Z',
        rightFacet: 'M60 5 L67 16 L84 9 L90 23 L110 18 L103 40 L112 54 L99 66 L94 84 L76 103 L60 115 L60 100 L73 90 L87 66 L88 32 L60 21 Z',
      };
  }
}

const SHARD_SLOTS: { d: string; glowDot?: [number, number] }[] = [
  { d: 'M14 48 L20 44 L22 52 L17 57 L12 53 Z', glowDot: [17, 51] },
  { d: 'M101 44 L108 48 L107 56 L101 58 L98 51 Z', glowDot: [103, 51] },
  { d: 'M24 13 L33 9 L36 16 L28 20 Z', glowDot: [30, 14] },
  { d: 'M87 9 L96 13 L92 20 L84 16 Z', glowDot: [90, 14] },
  { d: 'M16 74 L23 72 L24 81 L18 83 L14 78 Z' },
  { d: 'M97 72 L104 74 L106 79 L101 84 L96 80 Z' },
  { d: 'M8 31 L15 28 L17 35 L11 38 Z' },
  { d: 'M105 28 L112 31 L109 38 L103 35 Z' },
  { d: 'M36 102 L43 105 L40 111 L33 108 Z' },
  { d: 'M77 105 L84 102 L87 108 L80 111 Z' },
];

export function RankEmblem({
  rank,
  size = 'md',
  animated = false,
  locked = false,
  className = '',
}: {
  rank: RankDef;
  size?: RankEmblemSize;
  animated?: boolean;
  locked?: boolean;
  className?: string;
}) {
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9_-]/g, '');
  const shield = getShieldPaths(rank.shape);
  const shards = SHARD_SLOTS.slice(0, Math.min(rank.shardCount, SHARD_SLOTS.length));
  const showDetail = size === 'md' || size === 'lg' || size === 'xl';

  return (
    <div
      className={`relative inline-flex shrink-0 items-center justify-center select-none ${SIZE_CLASSES[size]} ${
        animated ? 'animate-rank-float' : ''
      } ${locked ? 'opacity-45 grayscale-[0.55]' : ''} ${className}`}
    >
      {/* Ambient Radial Aura */}
      {(size === 'lg' || size === 'xl') && !locked && (
        <div
          className="pointer-events-none absolute inset-1 rounded-full blur-2xl"
          style={{
            background: `radial-gradient(circle, ${rank.coreHex}44 0%, ${rank.accentHex}18 48%, transparent 74%)`,
          }}
          aria-hidden="true"
        />
      )}

      <svg
        viewBox="0 0 120 120"
        fill="none"
        className="relative h-full w-full drop-shadow-[0_10px_22px_rgba(0,0,0,0.65)]"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`rfL-${uid}`} x1="18" y1="12" x2="62" y2="112" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={rank.frameLight} />
            <stop offset="55%" stopColor={rank.frameDark} />
            <stop offset="100%" stopColor="#1b1d24" />
          </linearGradient>
          <linearGradient id={`rfR-${uid}`} x1="102" y1="12" x2="58" y2="112" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={rank.frameDark} />
            <stop offset="65%" stopColor="#262831" />
            <stop offset="100%" stopColor="#121318" />
          </linearGradient>
          <radialGradient id={`rBg-${uid}`} cx="50%" cy="48%" r="54%">
            <stop offset="0%" stopColor={rank.coreHex} stopOpacity="0.48" />
            <stop offset="45%" stopColor={rank.innerBg} stopOpacity="0.98" />
            <stop offset="100%" stopColor="#090a0e" stopOpacity="1" />
          </radialGradient>
          <radialGradient id={`rGlow-${uid}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={rank.coreBright} stopOpacity="0.98" />
            <stop offset="45%" stopColor={rank.coreHex} stopOpacity="0.72" />
            <stop offset="100%" stopColor={rank.coreHex} stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`rCore-${uid}`} x1="42" y1="34" x2="78" y2="82" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={rank.coreBright} />
            <stop offset="52%" stopColor={rank.accentHex} />
            <stop offset="100%" stopColor={rank.coreHex} />
          </linearGradient>
        </defs>

        {/* Cosmic Outer Halo for Top Ranks */}
        {(rank.core === 'eternal' || rank.core === 'aurora') && (
          <ellipse
            cx="60"
            cy="58"
            rx="49"
            ry="44"
            stroke={rank.accentHex}
            strokeOpacity="0.32"
            strokeWidth="1.2"
            strokeDasharray="5 4"
          />
        )}

        {/* Orbiting Stone / Crystal Shards */}
        {shards.map((shard, idx) => (
          <g key={idx}>
            <path
              d={shard.d}
              fill={idx % 2 === 0 ? rank.frameLight : rank.frameDark}
              stroke="#0c0d12"
              strokeWidth="1"
              strokeLinejoin="round"
            />
            {shard.glowDot && showDetail && (
              <circle cx={shard.glowDot[0]} cy={shard.glowDot[1]} r="1.4" fill={rank.coreBright} fillOpacity="0.75" />
            )}
          </g>
        ))}

        {/* Shield Outer Shadow Silhouette */}
        <path d={shield.outer} fill="#0b0c10" stroke="#08090c" strokeWidth="2.2" strokeLinejoin="round" />

        {/* 3D Left & Right Beveled Rim */}
        <path d={shield.leftFacet} fill={`url(#rfL-${uid})`} strokeLinejoin="round" />
        <path d={shield.rightFacet} fill={`url(#rfR-${uid})`} strokeLinejoin="round" />

        {/* Metallic Specular Edge Highlight */}
        <path
          d={shield.outer}
          stroke={rank.frameLight}
          strokeOpacity="0.45"
          strokeWidth="1"
          strokeLinejoin="round"
        />

        {/* Shield Rim Notch / Chisel Lines for Textured Stone Look */}
        {showDetail && (
          <g stroke="#0e1015" strokeWidth="1.1" strokeOpacity="0.65">
            <path d="M29 31 L34 34" />
            <path d="M91 31 L86 34" />
            <path d="M28 71 L35 67" />
            <path d="M92 71 L85 67" />
          </g>
        )}

        {/* Inner Shield Field */}
        <path
          d={shield.inner}
          fill={`url(#rBg-${uid})`}
          stroke={rank.coreHex}
          strokeOpacity="0.72"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />

        {/* Subtle Inner Rim Highlight */}
        <path
          d={shield.inner}
          stroke={rank.coreBright}
          strokeOpacity="0.28"
          strokeWidth="0.6"
          strokeLinejoin="round"
        />

        {/* Ambient Inner Core Glow */}
        <circle cx="60" cy="57" r="22" fill={`url(#rGlow-${uid})`} />

        {/* Fractured Energy Cracks radiating from Core */}
        <g
          stroke={rank.coreBright}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeOpacity={showDetail ? 0.85 : 0.7}
        >
          <path d="M60 57 L47 46 L42 38" strokeWidth="1.3" />
          <path d="M60 57 L74 47 L80 39" strokeWidth="1.2" />
          <path d="M60 57 L44 58 L37 63" strokeWidth="1.15" />
          <path d="M60 57 L76 59 L82 65" strokeWidth="1.15" />
          <path d="M60 57 L52 74 L48 84" strokeWidth="1.25" />
          <path d="M60 57 L68 74 L73 83" strokeWidth="1.2" />
          {showDetail && (
            <>
              <path d="M47 46 L41 48" strokeWidth="0.9" stroke={rank.accentHex} />
              <path d="M74 47 L79 50" strokeWidth="0.9" stroke={rank.accentHex} />
              <path d="M52 74 L45 73" strokeWidth="0.9" stroke={rank.accentHex} />
              <path d="M68 74 L75 74" strokeWidth="0.9" stroke={rank.accentHex} />
            </>
          )}
        </g>

        {/* Bespoke Rank Core Motif */}
        {renderRankCore(rank, `url(#rCore-${uid})`, showDetail)}
      </svg>
    </div>
  );
}

function renderRankCore(rank: RankDef, coreFill: string, showDetail: boolean) {
  switch (rank.core) {
    case 'ember':
      return (
        <g>
          <path d="M60 43 L70 57 L60 72 L50 57 Z" fill={coreFill} stroke={rank.coreBright} strokeWidth="1" />
          <path d="M60 43 L60 72 L50 57 Z" fill="#ffffff" fillOpacity="0.22" />
        </g>
      );
    case 'rune':
      return (
        <g>
          <path d="M60 39 L73 57 L60 76 L47 57 Z" fill={coreFill} stroke={rank.coreBright} strokeWidth="1.1" />
          <path d="M60 43 L60 72 M52 54 L68 60" stroke="#1f140a" strokeWidth="1.6" strokeLinecap="round" />
        </g>
      );
    case 'spark':
      return (
        <g>
          <path
            d="M60 38 L65 52 L78 57 L65 62 L60 77 L55 62 L42 57 L55 52 Z"
            fill={coreFill}
            stroke={rank.coreBright}
            strokeWidth="1"
          />
          <circle cx="60" cy="57" r="4" fill={rank.coreBright} />
        </g>
      );
    case 'fissure':
      return (
        <g>
          <path d="M60 37 L74 53 L68 74 L52 74 L46 53 Z" fill={coreFill} stroke={rank.coreBright} strokeWidth="1.1" />
          <path d="M60 37 L57 55 L64 60 L59 74" stroke="#0b2416" strokeWidth="1.5" strokeLinecap="round" />
        </g>
      );
    case 'crystal':
      // Direct homage to the glowing fractured cobalt crystal shield
      return (
        <g>
          <path d="M60 37 L74 56 L60 78 L46 56 Z" fill={coreFill} stroke={rank.coreBright} strokeWidth="1.2" />
          <path d="M60 37 L60 78 L46 56 Z" fill="#ffffff" fillOpacity="0.25" />
          {showDetail && (
            <>
              <path d="M46 56 L74 56" stroke={rank.coreBright} strokeWidth="0.9" strokeOpacity="0.8" />
              <path d="M53 47 L60 56 L66 66" stroke={rank.coreBright} strokeWidth="0.9" strokeOpacity="0.7" />
            </>
          )}
        </g>
      );
    case 'orb':
      return (
        <g>
          <ellipse cx="60" cy="57" rx="18" ry="8" transform="rotate(-24 60 57)" stroke={rank.coreBright} strokeWidth="1.3" strokeOpacity="0.75" />
          <circle cx="60" cy="57" r="11.5" fill={coreFill} stroke={rank.coreBright} strokeWidth="1.2" />
          <ellipse cx="56" cy="53" rx="3.5" ry="2.2" transform="rotate(-25 56 53)" fill="#ffffff" fillOpacity="0.65" />
        </g>
      );
    case 'star':
      return (
        <g>
          <path
            d="M60 36 L65 49 L78 49 L68 58 L73 72 L60 65 L47 72 L52 58 L42 49 L55 49 Z"
            fill={coreFill}
            stroke={rank.coreBright}
            strokeWidth="1.1"
          />
          <circle cx="60" cy="57" r="4.5" fill={rank.coreBright} />
        </g>
      );
    case 'prism':
      return (
        <g>
          <path d="M60 36 L75 48 L75 66 L60 78 L45 66 L45 48 Z" fill={coreFill} stroke={rank.coreBright} strokeWidth="1.2" />
          <path d="M60 36 L60 78 L45 66 L45 48 Z" fill="#ffffff" fillOpacity="0.24" />
          <path d="M60 44 L67 57 L60 70 L53 57 Z" fill={rank.coreBright} fillOpacity="0.85" />
        </g>
      );
    case 'solar':
      return (
        <g>
          <path
            d="M60 35 L64 46 L76 41 L71 53 L82 57 L71 61 L76 73 L64 68 L60 79 L56 68 L44 73 L49 61 L38 57 L49 53 L44 41 L56 46 Z"
            fill={coreFill}
            stroke={rank.coreBright}
            strokeWidth="1"
          />
          <circle cx="60" cy="57" r="7.5" fill={rank.coreBright} />
        </g>
      );
    case 'nova':
      return (
        <g>
          <path
            d="M60 34 L64 50 L80 44 L68 57 L80 70 L64 64 L60 80 L56 64 L40 70 L52 57 L40 44 L56 50 Z"
            fill={coreFill}
            stroke={rank.coreBright}
            strokeWidth="1.1"
          />
          <path d="M60 47 L67 57 L60 67 L53 57 Z" fill="#ffffff" />
        </g>
      );
    case 'hourglass':
      return (
        <g>
          <path d="M48 40 L72 40 L61 56 L72 74 L48 74 L59 56 Z" fill={coreFill} stroke={rank.coreBright} strokeWidth="1.2" strokeLinejoin="round" />
          <path d="M46 40 L74 40 M46 74 L74 74" stroke={rank.coreBright} strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="60" cy="57" r="2.6" fill="#ffffff" />
        </g>
      );
    case 'crown':
      return (
        <g>
          <path d="M60 36 L75 56 L60 78 L45 56 Z" fill={coreFill} fillOpacity="0.45" stroke={rank.coreBright} strokeWidth="1" />
          <path
            d="M44 63 L46 47 L54 55 L60 43 L66 55 L74 47 L76 63 Z"
            fill={coreFill}
            stroke={rank.coreBright}
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
        </g>
      );
    case 'aurora':
      return (
        <g>
          <path d="M51 39 L58 46 L58 70 L51 76 L45 68 L45 46 Z" fill={coreFill} stroke={rank.coreBright} strokeWidth="1" />
          <path d="M69 39 L75 46 L75 68 L69 76 L62 70 L62 46 Z" fill={coreFill} stroke={rank.coreBright} strokeWidth="1" />
          <path d="M60 35 L65 57 L60 80 L55 57 Z" fill={rank.coreBright} />
        </g>
      );
    case 'eternal':
      return (
        <g>
          <circle cx="60" cy="57" r="17" stroke={rank.coreBright} strokeOpacity="0.65" strokeWidth="1.1" />
          <ellipse cx="60" cy="57" rx="21" ry="8" transform="rotate(28 60 57)" stroke={rank.accentHex} strokeWidth="1.2" />
          <ellipse cx="60" cy="57" rx="21" ry="8" transform="rotate(-28 60 57)" stroke={rank.coreBright} strokeWidth="1.2" />
          <path d="M60 36 L68 57 L60 78 L52 57 Z" fill={coreFill} stroke="#ffffff" strokeWidth="1.2" />
          <circle cx="60" cy="57" r="4.5" fill="#ffffff" />
        </g>
      );
  }
}
