import { useMemo, useState, type FormEvent } from 'react';
import {
  Award,
  BookOpen,
  Check,
  Coins,
  Crown,
  Dumbbell,
  Eye,
  Flame,
  Heart,
  Leaf,
  Lock,
  ScrollText,
  Shield,
  Sparkles,
  Sword,
  Target,
  TrendingDown,
  TrendingUp,
  Wind,
  Zap,
} from 'lucide-react';
import {
  DOMAIN_META,
  LIFE_DOMAINS,
  SKILL_TREE_NODES,
  WEEKLY_BOSSES,
  type HeroSave,
  type LifeDomain,
} from '../types/arcana';
import {
  computeAnalytics,
  DOMAIN_XP_PER_LEVEL,
  getMerlinWeeklyInsight,
  getWeeklyReviewSummary,
  inferDomain,
  isSunday,
  today,
} from '../engine/game';
import { MerlinAvatar } from './PixelSprite';
import { buildHeroSpriteLayers } from '../sprites/heroSprite';
import { mixHex } from '../sprites/PixelGrid';
import { RewardIcon, RewardList, RewardValue } from './RewardIcons';

const DOMAIN_ICONS: Record<LifeDomain, typeof BookOpen> = {
  Knowledge: BookOpen,
  Strength: Dumbbell,
  Discipline: Target,
  Mindfulness: Leaf,
};

const NODE_ICONS: Record<string, typeof Sparkles> = {
  'know-1': Sparkles,
  'know-2': Zap,
  'know-3': ScrollText,
  'str-1': Dumbbell,
  'str-2': Sword,
  'str-3': Flame,
  'disc-1': Coins,
  'disc-2': Shield,
  'disc-3': Crown,
  'mind-1': Wind,
  'mind-2': Eye,
  'mind-3': Heart,
};

function SvgTalentGlyph({
  nodeId,
  x,
  y,
  color,
}: {
  nodeId: string;
  x: number;
  y: number;
  color: string;
}) {
  if (nodeId === 'know-1') {
    return (
      <path
        d={`M ${x} ${y - 6} L ${x + 1.8} ${y - 1.8} L ${x + 6} ${y} L ${x + 1.8} ${y + 1.8} L ${x} ${y + 6} L ${x - 1.8} ${y + 1.8} L ${x - 6} ${y} L ${x - 1.8} ${y - 1.8} Z`}
        fill={color}
      />
    );
  }
  if (nodeId === 'know-2') {
    return (
      <path
        d={`M ${x + 1} ${y - 6} L ${x - 4} ${y + 1} L ${x} ${y + 1} L ${x - 1} ${y + 6} L ${x + 4} ${y - 1} L ${x} ${y - 1} Z`}
        fill={color}
      />
    );
  }
  if (nodeId === 'know-3') {
    return (
      <g fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d={`M ${x - 6} ${y - 4} Q ${x - 3} ${y - 5} ${x} ${y - 3} Q ${x + 3} ${y - 5} ${x + 6} ${y - 4} V ${y + 4} Q ${x + 3} ${y + 2} ${x} ${y + 4} Q ${x - 3} ${y + 2} ${x - 6} ${y + 4} Z`} />
        <line x1={x} y1={y - 3} x2={x} y2={y + 4} />
      </g>
    );
  }
  if (nodeId === 'str-1') {
    return (
      <g fill={color}>
        <rect x={x - 6} y={y - 3} width={2.5} height={6} rx={0.8} />
        <rect x={x + 3.5} y={y - 3} width={2.5} height={6} rx={0.8} />
        <rect x={x - 3.5} y={y - 1} width={7} height={2} />
      </g>
    );
  }
  if (nodeId === 'str-2') {
    return (
      <g stroke={color} strokeWidth="1.7" strokeLinecap="round">
        <line x1={x - 5} y1={y + 5} x2={x + 5} y2={y - 5} />
        <line x1={x - 4} y1={y + 1} x2={x - 1} y2={y + 4} />
      </g>
    );
  }
  if (nodeId === 'str-3') {
    return (
      <path
        d={`M ${x} ${y - 6} C ${x + 4} ${y - 2} ${x + 5} ${y + 2} ${x + 2} ${y + 5} C ${x + 1} ${y + 6} ${x - 2} ${y + 6} ${x - 3} ${y + 4} C ${x - 5} ${y + 2} ${x - 4} ${y - 2} ${x} ${y - 6} Z`}
        fill={color}
      />
    );
  }
  if (nodeId === 'disc-1') {
    return (
      <g>
        <circle cx={x} cy={y} r="5" fill="none" stroke={color} strokeWidth="1.7" />
        <line x1={x} y1={y - 2.5} x2={x} y2={y + 2.5} stroke={color} strokeWidth="1.5" strokeLinecap="round" />
      </g>
    );
  }
  if (nodeId === 'disc-2') {
    return (
      <path
        d={`M ${x} ${y - 5.5} L ${x + 5} ${y - 3.5} V ${y + 0.5} C ${x + 5} ${y + 3.5} ${x + 2.5} ${y + 5.2} ${x} ${y + 6} C ${x - 2.5} ${y + 5.2} ${x - 5} ${y + 3.5} ${x - 5} ${y + 0.5} V ${y - 3.5} Z`}
        fill="none"
        stroke={color}
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    );
  }
  if (nodeId === 'disc-3') {
    return (
      <path
        d={`M ${x - 5.5} ${y + 3.5} L ${x - 5.5} ${y - 2} L ${x - 2.5} ${y + 0.5} L ${x} ${y - 4.5} L ${x + 2.5} ${y + 0.5} L ${x + 5.5} ${y - 2} L ${x + 5.5} ${y + 3.5} Z`}
        fill={color}
      />
    );
  }
  if (nodeId === 'mind-1') {
    return (
      <path
        d={`M ${x - 4} ${y + 4} C ${x - 4} ${y - 2} ${x + 1} ${y - 5} ${x + 5} ${y - 5} C ${x + 5} ${y - 1} ${x + 2} ${y + 4} ${x - 4} ${y + 4} Z`}
        fill="none"
        stroke={color}
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    );
  }
  if (nodeId === 'mind-2') {
    return (
      <g>
        <path
          d={`M ${x - 6} ${y} Q ${x} ${y - 5} ${x + 6} ${y} Q ${x} ${y + 5} ${x - 6} ${y} Z`}
          fill="none"
          stroke={color}
          strokeWidth="1.5"
        />
        <circle cx={x} cy={y} r="2" fill={color} />
      </g>
    );
  }
  return (
    <path
      d={`M ${x} ${y + 5} C ${x - 5.5} ${y + 1.5} ${x - 6} ${y - 3.5} ${x - 2.8} ${y - 4.5} C ${x - 1} ${y - 5} ${x} ${y - 3.2} ${x} ${y - 3.2} C ${x} ${y - 3.2} ${x + 1} ${y - 5} ${x + 2.8} ${y - 4.5} C ${x + 6} ${y - 3.5} ${x + 5.5} ${y + 1.5} ${x} ${y + 5} Z`}
      fill={color}
    />
  );
}

export function SkillTreeSection({
  save,
  onUnlockNode,
}: {
  save: HeroSave;
  onUnlockNode: (nodeId: string) => void;
}) {
  const unlockedSet = new Set(save.skillTree.unlockedNodes);
  const [selectedId, setSelectedId] = useState<string>(() => {
    const firstUnlockable = SKILL_TREE_NODES.find(
      (n) => !unlockedSet.has(n.id) && (!n.requires || unlockedSet.has(n.requires))
    );
    return firstUnlockable?.id || SKILL_TREE_NODES[0].id;
  });

  const heroLayers = useMemo(
    () =>
      buildHeroSpriteLayers({
        avatar: save.avatar,
        className: save.className,
        equipped: save.equipped,
        costume: save.costume,
        costumeMode: save.costumeMode,
        activeCosmetics: save.activeCosmetics,
        showGear: true,
        includeBackground: false,
      }),
    [save.avatar, save.className, save.equipped, save.costume, save.costumeMode, save.activeCosmetics]
  );

  const selectedNode = SKILL_TREE_NODES.find((n) => n.id === selectedId) || SKILL_TREE_NODES[0];
  const selectedUnlocked = unlockedSet.has(selectedNode.id);
  const selectedReqMet = !selectedNode.requires || unlockedSet.has(selectedNode.requires);
  const selectedCanAfford = save.skillTree.skillPoints >= selectedNode.cost;
  const selectedMeta = DOMAIN_META[selectedNode.domain];
  const SelectedIcon = NODE_ICONS[selectedNode.id] || Sparkles;

  const center = { x: 200, y: 140 };
  const nodeCoords: Record<string, { x: number; y: number }> = {
    'know-1': { x: 142, y: 108 },
    'know-2': { x: 96, y: 74 },
    'know-3': { x: 52, y: 44 },
    'str-1': { x: 258, y: 108 },
    'str-2': { x: 304, y: 74 },
    'str-3': { x: 348, y: 44 },
    'disc-1': { x: 142, y: 172 },
    'disc-2': { x: 96, y: 206 },
    'disc-3': { x: 52, y: 236 },
    'mind-1': { x: 258, y: 172 },
    'mind-2': { x: 304, y: 206 },
    'mind-3': { x: 348, y: 236 },
  };

  // Creative curved Bezier path builder between parent & child nodes
  const buildConstellationPath = (
    p1: { x: number; y: number },
    p2: { x: number; y: number },
    domain: LifeDomain
  ) => {
    const mx = (p1.x + p2.x) / 2;
    const my = (p1.y + p2.y) / 2;
    const bend = domain === 'Knowledge' || domain === 'Mindfulness' ? -10 : 10;
    return `M ${p1.x} ${p1.y} Q ${mx} ${my + bend} ${p2.x} ${p2.y}`;
  };

  return (
    <div className="space-y-4">
      {/* Creative Constellation Skill Tree Canvas with Hero Avatar Core */}
      <div className="rounded-2xl border border-white/[0.07] bg-[#18181b] p-3">
        <svg
          viewBox="0 0 400 280"
          className="h-auto w-full select-none rounded-xl bg-[#111114]"
          aria-label="ARCANA Interactive Skill Tree"
        >
          <defs>
            <clipPath id="skill-hero-clip">
              <circle cx="200" cy="140" r="25" />
            </clipPath>
            <radialGradient id="skill-core-glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="rgba(255,255,255,0.10)" />
              <stop offset="70%" stopColor="rgba(255,255,255,0.02)" />
              <stop offset="100%" stopColor="rgba(255,255,255,0)" />
            </radialGradient>
          </defs>

          {/* Subtle Constellation Halo & Orbital Rings */}
          <circle cx="200" cy="140" r="122" fill="url(#skill-core-glow)" />
          <circle cx="200" cy="140" r="62" fill="none" stroke="#222227" strokeWidth="1" />
          <circle
            cx="200"
            cy="140"
            r="102"
            fill="none"
            stroke="#1e1e23"
            strokeWidth="1"
            strokeDasharray="2 6"
          />
          <circle cx="200" cy="140" r="142" fill="none" stroke="#18181c" strokeWidth="1" />

          {/* Tiny Ambient Starlight Dots */}
          {[
            [42, 114], [358, 114], [42, 166], [358, 166], [200, 32], [200, 248],
            [128, 36], [272, 36], [128, 244], [272, 244],
          ].map(([sx, sy], i) => (
            <circle key={i} cx={sx} cy={sy} r={i % 2 === 0 ? 1.2 : 0.9} fill="#3f3f48" />
          ))}

          {/* Safe-Margin Corner Domain Labels */}
          <text x="16" y="20" fill="#60a5fa" fontSize="8.5" fontWeight="700" letterSpacing="0.06em">
            KNOWLEDGE
          </text>
          <text x="384" y="20" textAnchor="end" fill="#f87171" fontSize="8.5" fontWeight="700" letterSpacing="0.06em">
            STRENGTH
          </text>
          <text x="16" y="266" fill="#fbbf24" fontSize="8.5" fontWeight="700" letterSpacing="0.06em">
            DISCIPLINE
          </text>
          <text x="384" y="266" textAnchor="end" fill="#30d158" fontSize="8.5" fontWeight="700" letterSpacing="0.06em">
            MINDFULNESS
          </text>

          {/* Curved Constellation Branch Connections */}
          {SKILL_TREE_NODES.map((node) => {
            const p1 = node.requires ? nodeCoords[node.requires] : center;
            const p2 = nodeCoords[node.id];
            const isUnlocked = unlockedSet.has(node.id);
            const canUnlockNow =
              !isUnlocked &&
              (!node.requires || unlockedSet.has(node.requires)) &&
              save.skillTree.skillPoints >= node.cost;
            const dColor = DOMAIN_META[node.domain].color;
            const pathD = buildConstellationPath(p1, p2, node.domain);

            return (
              <g key={`edge-${node.id}`}>
                {isUnlocked && (
                  <path
                    d={pathD}
                    fill="none"
                    stroke={dColor}
                    strokeWidth={5}
                    opacity={0.18}
                    strokeLinecap="round"
                  />
                )}
                <path
                  d={pathD}
                  fill="none"
                  stroke={isUnlocked ? dColor : canUnlockNow ? '#9898a6' : '#2a2a30'}
                  strokeWidth={isUnlocked ? 2.2 : 1.5}
                  strokeDasharray={isUnlocked ? 'none' : '3.5 3.5'}
                  strokeLinecap="round"
                  opacity={isUnlocked ? 0.95 : canUnlockNow ? 0.85 : 0.7}
                />
              </g>
            );
          })}

          {/* Central Hero Avatar Medallion (Replaces Star) */}
          <g>
            <circle cx="200" cy="140" r="29" fill="none" stroke="#2c2c33" strokeWidth="1" strokeDasharray="3 3" />
            <circle cx="200" cy="140" r="26" fill="#232329" stroke="#63636e" strokeWidth="1.8" />
            <g clipPath="url(#skill-hero-clip)" className="pixel-svg">
              <g transform="translate(176, 114) scale(1)">
                <g dangerouslySetInnerHTML={{ __html: heroLayers.charRects }} />
                {heroLayers.wispRects && (
                  <g dangerouslySetInnerHTML={{ __html: heroLayers.wispRects }} />
                )}
              </g>
            </g>
            {/* Subtle SP Counter Tag Anchored Below Avatar */}
            <rect
              x="182"
              y="162"
              width="36"
              height="12"
              rx="6"
              fill="#18181b"
              stroke="rgba(255,255,255,0.16)"
              strokeWidth="1"
            />
            <g transform="translate(200, 168)">
              <text
                x="-4.5"
                y="2.5"
                textAnchor="middle"
                fill="#f5f5f7"
                fontSize="7"
                fontWeight="700"
              >
                {save.skillTree.skillPoints}
              </text>
              <polygon
                points="4,-3.8 7.5,-0.5 6,4.2 2,4.2 0.5,-0.5"
                fill="#5eead4"
                stroke="#3b0764"
                strokeWidth="0.6"
              />
            </g>
          </g>

          {/* Icon Talent Nodes */}
          {SKILL_TREE_NODES.map((node) => {
            const pos = nodeCoords[node.id];
            const isUnlocked = unlockedSet.has(node.id);
            const reqMet = !node.requires || unlockedSet.has(node.requires);
            const ready = !isUnlocked && reqMet && save.skillTree.skillPoints >= node.cost;
            const isSelected = selectedId === node.id;
            const dColor = DOMAIN_META[node.domain].color;
            const glyphColor = isUnlocked ? '#111114' : reqMet ? dColor : '#5c5c66';

            return (
              <g
                key={node.id}
                onClick={() => setSelectedId(node.id)}
                className="cursor-pointer"
              >
                {isUnlocked && (
                  <rect
                    x={pos.x - 16}
                    y={pos.y - 16}
                    width="32"
                    height="32"
                    rx="10"
                    fill={dColor}
                    opacity="0.18"
                  />
                )}
                {isSelected && (
                  <rect
                    x={pos.x - 18}
                    y={pos.y - 18}
                    width="36"
                    height="36"
                    rx="11"
                    fill="none"
                    stroke="#f5f5f7"
                    strokeWidth="1.6"
                  />
                )}
                <rect
                  x={pos.x - 14}
                  y={pos.y - 14}
                  width="28"
                  height="28"
                  rx="8.5"
                  fill={isUnlocked ? dColor : reqMet ? '#1d1d22' : '#141418'}
                  stroke={isUnlocked ? '#ffffff' : ready ? dColor : reqMet ? dColor : '#2c2c33'}
                  strokeWidth={ready ? '1.8' : '1.4'}
                />
                <SvgTalentGlyph nodeId={node.id} x={pos.x} y={pos.y} color={glyphColor} />

                {/* Corner Check or Tier Number */}
                <circle
                  cx={pos.x + 12}
                  cy={pos.y - 12}
                  r="5.5"
                  fill={isUnlocked ? '#30d158' : '#1b1b20'}
                  stroke={isUnlocked ? '#111114' : '#35353d'}
                  strokeWidth="1"
                />
                <text
                  x={pos.x + 12}
                  y={pos.y - 9.5}
                  textAnchor="middle"
                  fill={isUnlocked ? '#111114' : '#a1a1aa'}
                  fontSize="6.5"
                  fontWeight="800"
                >
                  {isUnlocked ? '✓' : node.tier}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Minimalist Selected Talent Inspector */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.06] bg-[#202024] px-3.5 py-2.5">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <div
              className="grid h-9 w-9 shrink-0 place-items-center rounded-xl"
              style={{ backgroundColor: `${selectedMeta.color}1e`, color: selectedMeta.color }}
            >
              <SelectedIcon className="h-4.5 w-4.5" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-[#f5f5f7]">
                {selectedNode.name}{' '}
                <span className="font-mono-num text-[11px] font-medium text-[#8e8e93]">
                  · Tier {selectedNode.tier}
                </span>
              </p>
              <p className="truncate text-xs text-[#8e8e93]">{selectedNode.effect}</p>
            </div>
          </div>

          {selectedUnlocked ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#192f22] px-3 py-1.5 text-xs font-semibold text-[#30d158]">
              <Check className="h-3.5 w-3.5" />
              Active
            </span>
          ) : !selectedReqMet ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#2a2a30] px-3 py-1.5 text-xs font-medium text-[#8e8e93]">
              <Lock className="h-3.5 w-3.5" />
              Tier {selectedNode.tier - 1}
            </span>
          ) : (
            <button
              type="button"
              disabled={!selectedCanAfford}
              onClick={() => onUnlockNode(selectedNode.id)}
              className="font-mono-num min-h-[36px] shrink-0 rounded-full bg-[#f5f5f7] px-4 py-1.5 text-xs font-semibold text-[#111114] transition hover:bg-white disabled:bg-[#2c2c32] disabled:text-[#6e6e76]"
            >
              Unlock · <RewardValue kind="sp" value={selectedNode.cost} iconClassName="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Minimalist 4-Domain Talent Grid */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {LIFE_DOMAINS.map((domain) => {
          const meta = DOMAIN_META[domain];
          const DomainIcon = DOMAIN_ICONS[domain];
          const lvl = save.skillTree.domainLevel[domain] || 1;
          const xp = save.skillTree.domainXp[domain] || 0;
          const pct = Math.min(100, (xp / DOMAIN_XP_PER_LEVEL) * 100);
          const nodes = SKILL_TREE_NODES.filter((n) => n.domain === domain).sort(
            (a, b) => a.tier - b.tier
          );

          return (
            <div key={domain} className="rounded-2xl border border-white/[0.07] bg-[#18181b] p-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div
                    className="grid h-8 w-8 shrink-0 place-items-center rounded-xl"
                    style={{ backgroundColor: `${meta.color}1c`, color: meta.color }}
                  >
                    <DomainIcon className="h-4 w-4" />
                  </div>
                  <h3 className="text-sm font-semibold text-[#f5f5f7]">{domain}</h3>
                </div>
                <span className="font-mono-num text-xs font-medium text-[#8e8e93]">
                  Lv. {lvl} · {xp}/{DOMAIN_XP_PER_LEVEL}
                </span>
              </div>

              <div className="my-3 h-1.5 w-full overflow-hidden rounded-full bg-[#111114]">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{ width: `${pct}%`, backgroundColor: meta.color }}
                />
              </div>

              <div className="space-y-1.5">
                {nodes.map((node) => {
                  const NodeIcon = NODE_ICONS[node.id] || Sparkles;
                  const isUnlocked = unlockedSet.has(node.id);
                  const reqMet = !node.requires || unlockedSet.has(node.requires);
                  const canAfford = save.skillTree.skillPoints >= node.cost;
                  return (
                    <div
                      key={node.id}
                      onClick={() => setSelectedId(node.id)}
                      className={`flex cursor-pointer items-center justify-between gap-2.5 rounded-xl px-2.5 py-2 transition-colors ${
                        isUnlocked
                          ? 'bg-[#17261e]'
                          : selectedId === node.id
                            ? 'bg-[#26262b]'
                            : 'bg-[#202024] hover:bg-[#25252a]'
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <div
                          className="grid h-7 w-7 shrink-0 place-items-center rounded-lg"
                          style={{
                            backgroundColor: isUnlocked ? `${meta.color}24` : '#141418',
                            color: isUnlocked || reqMet ? meta.color : '#5c5c66',
                          }}
                        >
                          <NodeIcon className="h-3.5 w-3.5" />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-[#f5f5f7]">{node.name}</p>
                          <p className="truncate text-[11px] text-[#8e8e93]">{node.effect}</p>
                        </div>
                      </div>

                      {isUnlocked ? (
                        <Check className="h-4 w-4 shrink-0 text-[#30d158]" />
                      ) : !reqMet ? (
                        <Lock className="h-3.5 w-3.5 shrink-0 text-[#5c5c66]" />
                      ) : (
                        <button
                          type="button"
                          disabled={!canAfford}
                          onClick={(e) => {
                            e.stopPropagation();
                            onUnlockNode(node.id);
                          }}
                          className="font-mono-num shrink-0 rounded-full bg-[#f5f5f7] px-2.5 py-1 text-[11px] font-semibold text-[#111114] hover:bg-white disabled:bg-[#2a2a30] disabled:text-[#636369]"
                        >
                          <RewardValue kind="sp" value={node.cost} iconClassName="h-3 w-3" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

const SHORT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function toLocalIso(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function buildHeatmapMatrix(weeksCount = 20): {
  columns: { dates: string[]; monthLabel: string | null }[];
  todayStr: string;
} {
  const todayStr = today();
  const now = new Date();
  now.setHours(12, 0, 0, 0);
  // Monday-first index: Mon=0 .. Sun=6
  const dayOfWeek = (now.getDay() + 6) % 7;
  const currentMonday = new Date(now);
  currentMonday.setDate(now.getDate() - dayOfWeek);

  const startMonday = new Date(currentMonday);
  startMonday.setDate(currentMonday.getDate() - (weeksCount - 1) * 7);

  const columns: { dates: string[]; monthLabel: string | null }[] = [];
  let lastLabeledCol = -3;
  let prevMonth = -1;

  for (let w = 0; w < weeksCount; w++) {
    const colDates: string[] = [];
    let labelMonth: number | null = null;
    for (let r = 0; r < 7; r++) {
      const cell = new Date(startMonday);
      cell.setDate(startMonday.getDate() + w * 7 + r);
      colDates.push(toLocalIso(cell));
      if (cell.getDate() === 1) {
        labelMonth = cell.getMonth();
      }
    }
    const firstDate = new Date(startMonday);
    firstDate.setDate(startMonday.getDate() + w * 7);
    const firstMonth = firstDate.getMonth();
    if (w === 0) {
      labelMonth = firstMonth;
    } else if (labelMonth === null && firstMonth !== prevMonth) {
      labelMonth = firstMonth;
    }
    prevMonth = firstMonth;

    let monthLabel: string | null = null;
    if (labelMonth !== null && w - lastLabeledCol >= 2) {
      monthLabel = SHORT_MONTHS[labelMonth];
      lastLabeledCol = w;
    }
    columns.push({ dates: colDates, monthLabel });
  }

  return { columns, todayStr };
}

export function AnalyticsSection({ save }: { save: HeroSave }) {
  const [period, setPeriod] = useState<'week' | 'month'>('week');
  const report = computeAnalytics(save, period);
  const { columns, todayStr } = useMemo(() => buildHeatmapMatrix(20), []);

  return (
    <div className="space-y-4">
      {/* Period Switch */}
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs text-[#8e8e93]">Consistency, XP gains, and per-habit heatmaps.</p>
        <div className="flex items-center gap-1 rounded-full border border-white/[0.07] bg-[#18181b] p-1">
          {(['week', 'month'] as const).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPeriod(p)}
              className={`min-h-[32px] rounded-full px-3.5 py-1 text-xs font-semibold transition-colors ${
                period === p
                  ? 'bg-[#f5f5f7] text-[#111114]'
                  : 'text-[#8e8e93] hover:text-[#f5f5f7]'
              }`}
            >
              {p === 'week' ? '7 Days' : '30 Days'}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-white/[0.07] bg-[#18181b] p-4">
          <p className="text-xs text-[#8e8e93]">
            {save.language === 'de' ? 'Erfolgsquote' : 'Success Rate'}
          </p>
          <p
            className="font-mono-num mt-1 text-2xl font-bold"
            style={{
              color:
                report.successRate >= 75
                  ? '#30d158'
                  : report.successRate >= 45
                    ? '#eab949'
                    : '#ff453a',
            }}
          >
            {report.successRate}%
          </p>
          <p className="font-mono-num mt-0.5 text-[10px] text-[#71717a]">
            {save.language === 'de'
              ? `${report.goodDone}/${report.goodDue} Gut · ${report.badSlips} Schlecht`
              : `${report.goodDone}/${report.goodDue} Good · ${report.badSlips} Slips`}
          </p>
        </div>
        <div className="rounded-2xl border border-white/[0.07] bg-[#18181b] p-4">
          <p className="text-xs text-[#8e8e93]">XP Earned</p>
          <p className="font-mono-num mt-1 text-2xl font-bold text-[#60a5fa]">
            +{report.xpEarned}
          </p>
        </div>
        <div className="rounded-2xl border border-white/[0.07] bg-[#18181b] p-4">
          <p className="text-xs text-[#8e8e93]">Tasks Completed</p>
          <p className="font-mono-num mt-1 text-2xl font-bold text-[#eab949]">
            {report.totalCompleted}
          </p>
        </div>
        <div className="rounded-2xl border border-white/[0.07] bg-[#18181b] p-4">
          <p className="text-xs text-[#8e8e93]">HP Lost</p>
          <p className="font-mono-num mt-1 text-2xl font-bold text-[#ff453a]">
            {report.hpLost}
          </p>
        </div>
      </div>

      {/* Per-Habit Consistency Heatmaps */}
      <div className="space-y-3">
        {save.habits.length > 0 ? (
          save.habits.map((habit) => {
            const domain = habit.domain || inferDomain(habit.title);
            const meta = DOMAIN_META[domain];
            const DomainIcon = DOMAIN_ICONS[domain];
            const isBad = habit.kind === 'bad';
            const accent = isBad ? '#ff453a' : meta.color;
            const doneSet = new Set(habit.doneDates);
            const slipSet = new Set(habit.slips);
            const emptyTint = mixHex('#1e1e24', accent, 0.13);
            const cardBg = mixHex('#16161a', accent, 0.04);

            return (
              <div
                key={habit.id}
                style={{ backgroundColor: cardBg }}
                className="rounded-[24px] border border-white/[0.08] p-4 sm:p-5"
              >
                {/* Card Header: Domain Icon + Habit Title */}
                <div className="mb-3.5 flex items-center gap-3">
                  <div
                    className="grid h-9 w-9 shrink-0 place-items-center rounded-xl"
                    style={{ backgroundColor: `${accent}20`, color: accent }}
                  >
                    <DomainIcon className="h-4.5 w-4.5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate text-[15px] font-semibold text-[#f5f5f7]">
                      {habit.title}
                    </h3>
                    <p className="font-mono-num text-[11px] text-[#8e8e93]">
                      {isBad
                        ? `${habit.slips.length} slips · Avoid`
                        : `Streak ${habit.streak}d · ${habit.doneDates.length} check-offs`}
                    </p>
                  </div>
                </div>

                {/* Multi-Month Contribution Heatmap Matrix */}
                <div className="flex gap-2">
                  {/* Weekday Labels Column (aligned with rows 0..6, showing Tue/Thu/Sat) */}
                  <div className="flex shrink-0 flex-col pt-5">
                    <div className="grid flex-1 grid-rows-7 gap-[3px] text-[10px] leading-none text-[#8e8e93]">
                      <span />
                      <span className="flex items-center">Tue</span>
                      <span />
                      <span className="flex items-center">Thu</span>
                      <span />
                      <span className="flex items-center">Sat</span>
                      <span />
                    </div>
                  </div>

                  {/* 20-Week Grid */}
                  <div className="min-w-0 flex-1">
                    {/* Month Labels Row */}
                    <div className="mb-1.5 grid grid-cols-20 gap-[3px]">
                      {columns.map((col, idx) => (
                        <div key={idx} className="relative h-3.5">
                          {col.monthLabel && (
                            <span className="absolute top-0 left-0 whitespace-nowrap text-[10px] font-medium text-[#8e8e93]">
                              {col.monthLabel}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>

                    {/* 20 Columns × 7 Rows */}
                    <div className="grid grid-cols-20 gap-[3px]">
                      {columns.map((col, colIdx) => (
                        <div key={colIdx} className="grid grid-rows-7 gap-[3px]">
                          {col.dates.map((dateStr) => {
                            const isFuture = dateStr > todayStr;
                            const isToday = dateStr === todayStr;
                            if (isFuture) {
                              return <div key={dateStr} className="aspect-square rounded-[3px] opacity-0" />;
                            }
                            let cellColor = emptyTint;
                            let stateLabel = 'Missed';
                            if (isBad) {
                              if (slipSet.has(dateStr)) {
                                cellColor = '#ff453a';
                                stateLabel = 'Slip';
                              } else if (dateStr >= habit.createdDate) {
                                cellColor = mixHex('#1e1e24', '#30d158', 0.4);
                                stateLabel = 'Clean';
                              }
                            } else if (doneSet.has(dateStr)) {
                              cellColor = accent;
                              stateLabel = 'Done';
                            }

                            return (
                              <div
                                key={dateStr}
                                title={`${dateStr}: ${stateLabel}`}
                                style={{ backgroundColor: cellColor }}
                                className={`aspect-square rounded-[3px] transition-colors ${
                                  isToday ? 'ring-[1.5px] ring-white' : ''
                                }`}
                              />
                            );
                          })}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <div className="rounded-2xl border border-dashed border-white/[0.08] bg-[#18181b] p-6 text-center text-xs text-[#8e8e93]">
            Create a habit first to see its multi-month consistency heatmap here.
          </div>
        )}
      </div>

      {/* Strongest & Weakest Habits */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-white/[0.07] bg-[#18181b] p-4">
          <div className="mb-3 flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-[#30d158]" />
            <h3 className="text-sm font-semibold text-[#f5f5f7]">Strongest Habits</h3>
          </div>
          {report.strongestHabits.length > 0 ? (
            <div className="space-y-2">
              {report.strongestHabits.map((h) => (
                <div key={h.id} className="flex items-center justify-between rounded-xl bg-[#202024] px-3 py-2.5 text-xs">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-[#f5f5f7]">{h.title}</p>
                    <p className="text-[#8e8e93]">Streak: {h.streak} days</p>
                  </div>
                  <span className="font-mono-num shrink-0 font-bold text-[#30d158]">{h.rate}%</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[#8e8e93]">Add habits to start tracking strengths.</p>
          )}
        </div>

        <div className="rounded-2xl border border-white/[0.07] bg-[#18181b] p-4">
          <div className="mb-3 flex items-center gap-2">
            <TrendingDown className="h-4 w-4 text-[#fb923c]" />
            <h3 className="text-sm font-semibold text-[#f5f5f7]">
              {save.language === 'de' ? 'Braucht Aufmerksamkeit' : 'Needs Attention'}
            </h3>
          </div>
          {report.weakestHabits.length > 0 ? (
            <div className="space-y-2">
              {report.weakestHabits.map((h) => (
                <div key={h.id} className="flex items-center justify-between rounded-xl bg-[#202024] px-3 py-2.5 text-xs">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-[#f5f5f7]">{h.title}</p>
                    <p className="font-mono-num text-[#8e8e93]">
                      {h.kind === 'good'
                        ? save.language === 'de'
                          ? `Verpasst: ${h.slips}`
                          : `Missed: ${h.slips}`
                        : save.language === 'de'
                          ? `Ausrutscher: ${h.slips}`
                          : `Slips: ${h.slips}`}
                    </p>
                  </div>
                  <span className="font-mono-num shrink-0 font-bold text-[#fb923c]">{h.rate}%</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[#8e8e93]">
              {save.habits.length > 0
                ? save.language === 'de'
                  ? 'Alle Gewohnheiten bei 100 % — nichts braucht Aufmerksamkeit!'
                  : 'All scheduled habits are at 100% — nothing needs attention!'
                : save.language === 'de'
                  ? 'Noch keine Gewohnheitsdaten.'
                  : 'No habit data yet.'}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export function WeeklyReviewSection({
  save,
  onEvaluateBoss,
  onSaveReview,
}: {
  save: HeroSave;
  onEvaluateBoss: () => void;
  onSaveReview: (goals: string[]) => void;
}) {
  const de = save.language === 'de';
  const summary = getWeeklyReviewSummary(save);
  const merlinInsight = getMerlinWeeklyInsight(save, save.language || 'en');
  const sundayEditable = isSunday();
  const [g1, setG1] = useState(summary.currentGoals[0] || '');
  const [g2, setG2] = useState(summary.currentGoals[1] || '');
  const [g3, setG3] = useState(summary.currentGoals[2] || '');

  const bossTemplate = WEEKLY_BOSSES[save.weeklyBoss.bossIndex % WEEKLY_BOSSES.length];

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!sundayEditable) return;
    onSaveReview([g1, g2, g3]);
  };

  return (
    <div className="space-y-4">
      {/* Merlin's Data-Driven Weekly Insight */}
      <div className="flex items-start gap-3.5 rounded-2xl border border-[#9b7bf0]/30 bg-[#1a1822] p-4 sm:p-5">
        <div className="grid h-16 w-12 shrink-0 place-items-center rounded-xl border border-white/[0.08] bg-[#111114] p-1">
          <MerlinAvatar speaking includeBackground={false} classNameWrapper="h-14 w-10" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="text-xs font-semibold text-[#c4b5fd]">
              {de ? 'Merlins Wochen-Analyse' : "Merlin's Weekly Insight"}
            </p>
            {merlinInsight.hasData && merlinInsight.weakestDayName && (
              <span className="font-mono-num text-[11px] font-semibold text-[#eab949]">
                {merlinInsight.weakestDayName} · {merlinInsight.weakestDayRate}%
              </span>
            )}
          </div>
          <p className="mt-1 text-sm font-semibold text-[#f5f5f7]">{merlinInsight.headline}</p>
          <p className="mt-1 text-xs leading-relaxed text-[#d4d4d8]">{merlinInsight.analysis}</p>
          <p className="mt-2 border-t border-white/[0.07] pt-2 text-xs leading-relaxed text-[#a1a1aa]">
            {merlinInsight.actionTip}
          </p>
        </div>
      </div>
      <div className="rounded-2xl border border-white/[0.07] bg-[#18181b] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs font-medium text-[#8e8e93]">
              {de ? `Sonntags-Rückblick · ${summary.weekKey}` : `Sunday Reflection · ${summary.weekKey}`}
            </p>
            <h2 className="text-xl font-bold text-[#f5f5f7]">
              {de ? 'Wochenrückblick' : 'Weekly Review'}
            </h2>
          </div>
          {summary.alreadyReviewed && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#30d158]">
              <Award className="h-4 w-4" />
              {de ? 'Diese Woche bewertet' : 'Reviewed This Week'}
            </span>
          )}
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl bg-[#202024] p-3">
            <p className="text-[11px] text-[#8e8e93]">{de ? 'Quests erledigt' : 'Quests Done'}</p>
            <p className="font-mono-num mt-1 text-xl font-bold text-[#eab949]">{summary.questsDone}</p>
          </div>
          <div className="rounded-xl bg-[#202024] p-3">
            <p className="text-[11px] text-[#8e8e93]">{de ? 'Erfolgsquote' : 'Success Rate'}</p>
            <p
              className="font-mono-num mt-1 text-xl font-bold"
              style={{
                color:
                  summary.successRate >= 75
                    ? '#30d158'
                    : summary.successRate >= 45
                      ? '#eab949'
                      : '#ff453a',
              }}
            >
              {summary.successRate}%
            </p>
            <p className="font-mono-num mt-0.5 text-[10px] text-[#71717a]">
              {de
                ? `${summary.goodDone}/${summary.goodDue} Gut · ${summary.badSlips} Schlecht`
                : `${summary.goodDone}/${summary.goodDue} Good · ${summary.badSlips} Bad`}
            </p>
          </div>
          <div className="rounded-xl bg-[#202024] p-3">
            <p className="text-[11px] text-[#8e8e93]">{de ? 'HP verloren' : 'HP Lost'}</p>
            <p className="font-mono-num mt-1 text-xl font-bold text-[#ff453a]">{summary.hpLost}</p>
          </div>
          <div className="rounded-xl bg-[#202024] p-3">
            <p className="text-[11px] text-[#8e8e93]">{de ? 'Boss-Schaden' : 'Boss DMG'}</p>
            <p className="font-mono-num mt-1 text-xl font-bold text-[#fb923c]">
              <RewardValue kind="dmg" value={summary.bossDmg} iconClassName="h-4 w-4" />
            </p>
          </div>
        </div>

        {summary.bossNeedsEvaluation && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#fb923c]/30 bg-[#231d19] p-3.5">
            <div className="flex items-center gap-2.5 text-xs">
              <Flame className="h-4 w-4 shrink-0 text-[#fb923c]" />
              <span className="text-[#ffe8d6]">
                <strong>{bossTemplate.name}</strong> {de ? 'ist bereit für die Wochenauswertung!' : 'is ready for weekly evaluation!'}
              </span>
            </div>
            <button
              type="button"
              onClick={onEvaluateBoss}
              className="min-h-[38px] rounded-full bg-[#fb923c] px-4 py-1.5 text-xs font-semibold text-[#1a0d05] hover:bg-[#fda85c]"
            >
              {de ? 'Boss-Belohnung abholen' : 'Claim Boss Reward'}
            </button>
          </div>
        )}
      </div>

      {/* Top 3 Next-Week Goals (Editable strictly on Sundays) */}
      <form onSubmit={handleSubmit} className="space-y-3.5 rounded-2xl border border-white/[0.07] bg-[#18181b] p-5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h3 className="text-base font-semibold text-[#f5f5f7]">
              {de ? 'Top 3 Ziele für die nächste Woche' : 'Top 3 Goals for Next Week'}
            </h3>
            <p className="mt-0.5 flex flex-wrap items-center gap-1 text-xs text-[#8e8e93]">
              {sundayEditable ? (
                <>
                  <span>
                    {de ? 'Lege deine 3 wichtigsten Ziele fest (' : 'Set your 3 highest priorities ('}
                  </span>
                  <RewardList
                    iconClassName="h-3.5 w-3.5"
                    items={[
                      { kind: 'xp', value: '+35' },
                      { kind: 'gold', value: '+25' },
                    ]}
                  />
                  <span>{de ? ' am Sonntag).' : ' on Sunday).'}</span>
                </>
              ) : de ? (
                'Diese Ziele gelten für die aktuelle Woche und können nur sonntags geändert werden.'
              ) : (
                'Goals are locked Monday–Saturday and can only be edited on Sundays for next week.'
              )}
            </p>
          </div>
          {!sundayEditable && (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8e8e93]">
              <Lock className="h-3.5 w-3.5" />
              {de ? 'Nur sonntags bearbeitbar' : 'Sunday Only'}
            </span>
          )}
        </div>

        <div className="space-y-2.5">
          <input
            type="text"
            maxLength={80}
            disabled={!sundayEditable}
            value={g1}
            onChange={(e) => setG1(e.target.value)}
            placeholder={de ? '1. Hauptziel...' : '1. Primary goal...'}
            className="min-h-[44px] w-full rounded-xl border border-white/[0.08] bg-[#111114] px-3.5 py-2 text-base text-[#f5f5f7] focus:border-white/30 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm"
          />
          <input
            type="text"
            maxLength={80}
            disabled={!sundayEditable}
            value={g2}
            onChange={(e) => setG2(e.target.value)}
            placeholder={de ? '2. Gewohnheits- oder Projektziel...' : '2. Secondary habit or project goal...'}
            className="min-h-[44px] w-full rounded-xl border border-white/[0.08] bg-[#111114] px-3.5 py-2 text-base text-[#f5f5f7] focus:border-white/30 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm"
          />
          <input
            type="text"
            maxLength={80}
            disabled={!sundayEditable}
            value={g3}
            onChange={(e) => setG3(e.target.value)}
            placeholder={de ? '3. Gesundheits- oder Achtsamkeitsziel...' : '3. Health or mindfulness goal...'}
            className="min-h-[44px] w-full rounded-xl border border-white/[0.08] bg-[#111114] px-3.5 py-2 text-base text-[#f5f5f7] focus:border-white/30 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm"
          />
        </div>

        {sundayEditable ? (
          <button
            type="submit"
            className="min-h-[44px] w-full rounded-full bg-[#f5f5f7] px-5 py-2.5 text-sm font-semibold text-[#111114] hover:bg-white"
          >
            {summary.alreadyReviewed ? (
              de ? (
                'Wochenziele aktualisieren'
              ) : (
                'Update Weekly Goals'
              )
            ) : (
              <span className="inline-flex items-center justify-center gap-1.5">
                <span>{de ? 'Wochenrückblick abschließen' : 'Complete Weekly Review'}</span>
                <span className="opacity-85">
                  (
                  <RewardList
                    iconClassName="h-3.5 w-3.5"
                    items={[
                      { kind: 'xp', value: '+35' },
                      { kind: 'gold', value: '+25' },
                    ]}
                  />
                  )
                </span>
              </span>
            )}
          </button>
        ) : (
          <div className="flex items-center gap-2 rounded-xl border border-white/[0.06] bg-[#111114] px-3.5 py-2.5 text-xs text-[#8e8e93]">
            <Lock className="h-3.5 w-3.5 shrink-0" />
            <span>
              {de
                ? 'Wochenziele können immer nur am Sonntag für die kommende Woche festgelegt werden.'
                : 'Weekly goals can only be set or edited on Sundays for the upcoming week.'}
            </span>
          </div>
        )}
      </form>
    </div>
  );
}
