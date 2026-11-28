import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Clock,
  Compass,
  Flame,
  PackageOpen,
  Play,
  ShieldAlert,
  Sparkles,
  Swords,
  Trophy,
  X,
} from 'lucide-react';
import {
  DOMAIN_META,
  type ClassName,
  type HeroSave,
  type LifeDomain,
} from '../types/arcana';
import {
  getBossMechanicInfo,
  getCurrentBossDef,
  getHomeBonuses,
  getRankBonuses,
  getSkillTreeBonuses,
  isHabitDue,
  today,
} from '../engine/game';
import { getDomainLabel } from '../i18n/translations';
import { buildHeroSpriteLayers } from '../sprites/heroSprite';

export interface FocusClaimResult {
  xp: number;
  gold: number;
  domainXp: number;
  roomsCleared: number;
  bossDmg: number;
  bonusTreats: number;
  questCompleted: boolean;
  leveledUp: boolean;
}

interface FocusDungeonViewProps {
  save: HeroSave;
  nowMs: number;
  lastResult: FocusClaimResult | null;
  onStartFocus: (
    durationMin: number,
    questRefType: 'habit' | 'todo' | 'free',
    questRefId: string,
    questTitle: string,
    domain: LifeDomain
  ) => void;
  onCompleteFocus: () => void;
  onCancelFocus: () => void;
  onDismissResult: () => void;
}

const DURATION_OPTIONS = [15, 25, 35, 50, 90] as const;

/** Exact baseline of stone floor tiles in the 420x162 SVG stage. */
const FLOOR_Y = 116;
/** Combat exchange period (ms). */
const COMBAT_CYCLE_MS = 2500;

interface ManualStrike {
  id: number;
  startedAt: number;
  dmg: number;
  crit: boolean;
}

interface DyingRoomFlash {
  roomIdx: number;
  kind: number;
  startedAt: number;
}

function formatClock(totalSec: number): string {
  const clamped = Math.max(0, Math.floor(totalSec));
  const m = Math.floor(clamped / 60);
  const s = clamped % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function getMonsterName(kind: number, de: boolean): string {
  const v = kind % 4;
  if (v === 0) return de ? 'Höhlenschleim' : 'Cave Slime';
  if (v === 1) return de ? 'Gruft-Skelett' : 'Crypt Skeleton';
  if (v === 2) return de ? 'Schattenfledermaus' : 'Shadow Bat';
  return de ? 'Obsidian-Wächter' : 'Obsidian Sentinel';
}

function PixelDungeonMonster({
  kind,
  x,
  floorY,
  defeated,
  recoilT,
  attackWindup,
  lungeX,
  bobY,
  hpRatio,
  showHp,
}: {
  kind: number;
  x: number;
  floorY: number;
  defeated: boolean;
  /** 0 when resting, >0..1 during hit recoil */
  recoilT: number;
  attackWindup: boolean;
  lungeX: number;
  bobY: number;
  hpRatio: number;
  showHp: boolean;
}) {
  if (defeated) {
    return (
      <g transform={`translate(${x}, ${floorY - 6})`} opacity="0.6">
        <rect x="4" y="3" width="12" height="3" fill="#52525b" />
        <rect x="6" y="1" width="8" height="2" fill="#71717a" />
        <rect x="3" y="4" width="2" height="2" fill="#3f3f46" />
        <rect x="15" y="4" width="2" height="2" fill="#3f3f46" />
      </g>
    );
  }

  const variant = kind % 4;
  const topY = variant === 0 ? floorY - 15 : variant === 2 ? floorY - 24 : floorY - 21;
  const knockX = recoilT > 0 ? Math.round(Math.sin(recoilT * Math.PI) * 5) : 0;
  const tiltDeg = recoilT > 0 ? Math.round(Math.sin(recoilT * Math.PI) * 9) : attackWindup ? -4 : 0;
  const drawX = Math.round(x + lungeX + knockX);
  const drawY = Math.round(topY + bobY);

  return (
    <g>
      {/* Monster HP bar (shown in active combat room) */}
      {showHp && (
        <g transform={`translate(${drawX - 4}, ${drawY - 9})`}>
          <rect x="0" y="0" width="28" height="4" fill="#09090d" stroke="#3f3f46" strokeWidth="0.7" />
          <rect
            x="1"
            y="1"
            width={Math.max(1, Math.round(26 * Math.max(0, Math.min(1, hpRatio))))}
            height="2"
            fill={hpRatio > 0.45 ? '#ef4444' : '#f97316'}
          />
        </g>
      )}

      {/* Ground shadow on floorY */}
      <rect x={drawX + 3} y={floorY - 1} width="14" height="2" fill="#0b0912" opacity="0.65" />

      <g transform={`translate(${drawX + 10}, ${floorY}) rotate(${tiltDeg}) translate(${-(drawX + 10)}, ${-floorY})`}>
        {variant === 0 && (
          // Emerald Cave Slime (15px tall -> bottom = floorY)
          <g transform={`translate(${drawX}, ${drawY})`}>
            <rect x="3" y="3" width="14" height="10" fill="#16a34a" />
            <rect x="5" y="1" width="10" height="3" fill="#22c55e" />
            <rect x="2" y="7" width="16" height="8" fill="#15803d" />
            <rect x="6" y="6" width="2" height="3" fill={attackWindup ? '#ef4444' : '#090d16'} />
            <rect x="12" y="6" width="2" height="3" fill={attackWindup ? '#ef4444' : '#090d16'} />
            <rect x="5" y="4" width="3" height="1" fill="#dcfce7" />
            <rect x="8" y="10" width="4" height="1" fill="#090d16" />
          </g>
        )}

        {variant === 1 && (
          // Crypt Skeleton (21px tall -> bottom = floorY)
          <g transform={`translate(${drawX}, ${drawY})`}>
            <rect x="5" y="0" width="10" height="8" fill="#e2e8f0" />
            <rect x="7" y="3" width="2" height="2" fill={attackWindup ? '#ef4444' : '#0f172a'} />
            <rect x="11" y="3" width="2" height="2" fill={attackWindup ? '#ef4444' : '#0f172a'} />
            <rect x="6" y="8" width="8" height="7" fill="#94a3b8" />
            <rect x="8" y="9" width="4" height="5" fill="#1e293b" />
            <rect x="6" y="15" width="3" height="6" fill="#cbd5e1" />
            <rect x="11" y="15" width="3" height="6" fill="#cbd5e1" />
            <rect x="1" y="6" width="2" height="10" fill="#fca5a5" />
            <rect x="0" y="5" width="4" height="3" fill="#fecaca" />
          </g>
        )}

        {variant === 2 && (
          // Shadow Bat (hovering above floorY)
          <g transform={`translate(${drawX}, ${drawY})`}>
            <rect x="0" y="3" width="5" height="6" fill="#581c87" />
            <rect x="15" y="3" width="5" height="6" fill="#581c87" />
            <rect x="6" y="2" width="8" height="10" fill="#7e22ce" />
            <rect x="7" y="5" width="2" height="2" fill={attackWindup ? '#fde047' : '#f87171'} />
            <rect x="11" y="5" width="2" height="2" fill={attackWindup ? '#fde047' : '#f87171'} />
            <rect x="8" y="9" width="4" height="2" fill="#e9d5ff" />
            <rect x="6" y="0" width="2" height="2" fill="#581c87" />
            <rect x="12" y="0" width="2" height="2" fill="#581c87" />
          </g>
        )}

        {variant === 3 && (
          // Obsidian Sentinel (21px tall -> bottom = floorY)
          <g transform={`translate(${drawX}, ${drawY})`}>
            <rect x="5" y="0" width="10" height="7" fill="#3f3f46" />
            <rect x="7" y="3" width="2" height="2" fill={attackWindup ? '#fef08a' : '#fb923c'} />
            <rect x="11" y="3" width="2" height="2" fill={attackWindup ? '#fef08a' : '#fb923c'} />
            <rect x="4" y="7" width="12" height="9" fill="#27272a" />
            <rect x="7" y="9" width="6" height="4" fill={attackWindup ? '#facc15' : '#ea580c'} />
            <rect x="5" y="16" width="4" height="5" fill="#52525b" />
            <rect x="11" y="16" width="4" height="5" fill="#52525b" />
            <rect x="1" y="7" width="3" height="8" fill="#52525b" />
          </g>
        )}
      </g>
    </g>
  );
}

/** Articulated weapon held in hero's front hand so the hero actively swings/casts/draws. */
function PixelHeroWeapon({
  heroClass,
  weaponId,
  handX,
  handY,
  attacking,
  attackPhase,
}: {
  heroClass: ClassName;
  weaponId?: string;
  handX: number;
  handY: number;
  attacking: boolean;
  /** 0..1 across attack cycle */
  attackPhase: number;
}) {
  // Compute swing / cast / draw angle in degrees around hero hand pivot
  let angleDeg = 18;
  let thrustX = 0;

  if (heroClass === 'Knight') {
    if (attacking) {
      if (attackPhase < 0.28) {
        // Raise sword behind head
        const p = attackPhase / 0.28;
        angleDeg = 18 - p * 82; // -> -64deg
      } else if (attackPhase < 0.62) {
        // Fast downward cleave
        const p = (attackPhase - 0.28) / 0.34;
        angleDeg = -64 + p * 144; // -> +80deg
        thrustX = Math.round(Math.sin(p * Math.PI) * 3);
      } else {
        // Follow-through settle
        const p = (attackPhase - 0.62) / 0.38;
        angleDeg = 80 - p * 62;
      }
    }
    const isGold = weaponId === 'sunsteel-greatsword' || weaponId === 'moonblade';
    const bladeMain = isGold ? '#e2e8f0' : weaponId === 'ember-blade' ? '#fb923c' : '#cbd5e1';
    const bladeEdge = isGold ? '#ffffff' : weaponId === 'ember-blade' ? '#fef08a' : '#f1f5f9';
    const guardColor = isGold ? '#eab308' : '#94a3b8';

    return (
      <g transform={`translate(${handX + thrustX}, ${handY}) rotate(${angleDeg})`}>
        {/* Hilt & Pommel */}
        <rect x="-1" y="-1" width="2" height="5" fill="#78350f" />
        <rect x="-4" y="-3" width="8" height="2" fill={guardColor} />
        {/* Blade pointing up/right before rotation */}
        <rect x="-1.5" y="-21" width="3" height="18" fill={bladeMain} stroke="#0f172a" strokeWidth="0.6" />
        <rect x="-0.5" y="-20" width="1.5" height="16" fill={bladeEdge} />
        <polygon points="-1.5,-21 0,-25 1.5,-21" fill={bladeEdge} />
      </g>
    );
  }

  if (heroClass === 'Mage' || heroClass === 'Healer') {
    const isHealer = heroClass === 'Healer';
    const isCastFlare = attacking && attackPhase >= 0.16 && attackPhase <= 0.65;
    if (attacking) {
      if (attackPhase < 0.26) {
        angleDeg = 8 - (attackPhase / 0.26) * 24; // tilt back -16deg
      } else if (attackPhase < 0.65) {
        const p = (attackPhase - 0.26) / 0.39;
        angleDeg = -16 + Math.min(1, p * 1.4) * 52; // thrust wand forward to +36deg
        thrustX = Math.round(Math.min(1, p * 1.5) * 3);
      } else {
        const p = (attackPhase - 0.65) / 0.35;
        angleDeg = 36 - p * 28;
      }
    } else {
      angleDeg = 8;
    }

    const orbOuter = isHealer ? '#10b981' : weaponId === 'ember-rod' ? '#ea580c' : '#7c3aed';
    const orbCore = isHealer ? '#fef08a' : weaponId === 'ember-rod' ? '#fde047' : '#38bdf8';

    return (
      <g transform={`translate(${handX + thrustX}, ${handY}) rotate(${angleDeg})`}>
        {/* Staff / Wand Shaft */}
        <rect x="-1" y="-18" width="2.2" height="25" fill="#78350f" stroke="#18121f" strokeWidth="0.6" />
        <rect x="-2" y="-18" width="4" height="2" fill="#eab308" />
        {/* Crystal Wand Orb at Tip */}
        <rect x="-3" y="-24" width="6" height="6" fill={orbOuter} stroke="#14111c" strokeWidth="0.6" />
        <rect x="-1.5" y="-22.5" width="3" height="3" fill={orbCore} />
        <rect x="-1" y="-22" width="1" height="1" fill="#ffffff" />
        {/* Casting Sigil Flare at Wand Tip */}
        {isCastFlare && (
          <g transform="translate(0, -21)">
            <circle cx="0" cy="0" r="6" fill={orbCore} opacity="0.35" />
            <rect x="-6" y="-0.6" width="12" height="1.2" fill="#ffffff" opacity="0.85" />
            <rect x="-0.6" y="-6" width="1.2" height="12" fill={orbCore} opacity="0.9" />
          </g>
        )}
      </g>
    );
  }

  if (heroClass === 'Rogue') {
    if (attacking) {
      if (attackPhase < 0.24) {
        angleDeg = 25 - (attackPhase / 0.24) * 70;
      } else if (attackPhase < 0.6) {
        const p = (attackPhase - 0.24) / 0.36;
        angleDeg = -45 + p * 125;
        thrustX = Math.round(Math.sin(p * Math.PI) * 5);
      } else {
        const p = (attackPhase - 0.6) / 0.4;
        angleDeg = 80 - p * 55;
      }
    } else {
      angleDeg = 25;
    }

    return (
      <g transform={`translate(${handX + thrustX}, ${handY}) rotate(${angleDeg})`}>
        <rect x="-1" y="-1" width="2" height="4" fill="#be123c" />
        <rect x="-3" y="-2" width="6" height="1.5" fill="#475569" />
        <polygon points="-1.5,-2 0,-13 1.5,-2" fill="#e2e8f0" stroke="#0f172a" strokeWidth="0.6" />
        <rect x="-0.5" y="-10" width="1" height="7" fill="#c084fc" />
      </g>
    );
  }

  // Bowman: Longbow drawn & released
  const isDrawing = attacking && attackPhase < 0.34;
  const pullPx = isDrawing ? Math.round((attackPhase / 0.34) * 4) : 0;
  return (
    <g transform={`translate(${handX + 2}, ${handY - 4})`}>
      {/* Curved Bow Limbs */}
      <path
        d="M -1,-12 Q 7,-5 7,2 Q 7,9 -1,14"
        fill="none"
        stroke="#854d0e"
        strokeWidth="2.4"
      />
      <path
        d="M 0,-11 Q 6,-5 6,2 Q 6,8 0,13"
        fill="none"
        stroke="#eab308"
        strokeWidth="0.8"
      />
      {/* Bowstring flexing back when drawing */}
      <polyline
        points={`-1,-11 ${-1 - pullPx},2 -1,13`}
        fill="none"
        stroke="#e5e7eb"
        strokeWidth="0.9"
      />
      {/* Nocked Arrow while drawing */}
      {isDrawing && (
        <g transform={`translate(${-pullPx}, 2)`}>
          <rect x="-1" y="-0.6" width="11" height="1.2" fill="#fef08a" />
          <rect x="10" y="-1.5" width="2.5" height="3" fill="#e2e8f0" />
        </g>
      )}
    </g>
  );
}

/** Projectile + Boss-style Multi-Frame Class Impact Art (NO boring gray box flash!). */
function PixelClassAttackFx({
  heroClass,
  originX,
  originY,
  targetX,
  targetY,
  phase,
}: {
  heroClass: ClassName;
  originX: number;
  originY: number;
  targetX: number;
  targetY: number;
  /** 0..1 across attack animation */
  phase: number;
}) {
  const t = Math.max(0, Math.min(1, phase));

  // Projectile flight happens 0.25..0.58; Impact Frames happen 0.50..1.00!
  const travelT = Math.max(0, Math.min(1, (t - 0.25) / 0.33));
  const impactT = t >= 0.48 ? Math.min(1, (t - 0.48) / 0.52) : null;
  const px = Math.round(originX + (targetX - originX) * travelT);
  const py = Math.round(originY + (targetY - originY) * travelT);

  if (heroClass === 'Knight') {
    return (
      <g>
        {/* Fast Crescent Sword Slash Sweep matching Boss Battle energy */}
        {t >= 0.28 && t <= 0.72 && (
          <g
            transform={`translate(${targetX}, ${targetY}) scale(${0.85 + Math.sin(((t - 0.28) / 0.44) * Math.PI) * 0.28})`}
            opacity={t > 0.58 ? (0.72 - t) / 0.14 : 1}
          >
            <path
              d="M -16 14 L 16 -14 L 11 -16 L -12 8 Z"
              fill="#fde047"
              stroke="#ffffff"
              strokeWidth="1.2"
            />
            <path
              d="M -10 -10 L 12 10 L 14 7 L -7 -12 Z"
              fill="#f8fafc"
              opacity="0.8"
            />
          </g>
        )}
        {/* Impact Frame Burst & Shockwave */}
        {impactT !== null && (
          <g opacity={Math.max(0, 1 - impactT)}>
            <circle
              cx={targetX}
              cy={targetY}
              r={4 + impactT * 14}
              fill="none"
              stroke="#fde047"
              strokeWidth={impactT < 0.35 ? '2' : '1'}
            />
            {impactT < 0.32 && (
              <path
                d={`M ${targetX - 14} ${targetY - 14} L ${targetX + 14} ${targetY + 14} M ${targetX + 14} ${targetY - 14} L ${targetX - 14} ${targetY + 14}`}
                stroke="#ffffff"
                strokeWidth="2"
              />
            )}
            <rect x={targetX + Math.round(impactT * 12)} y={targetY - 8 - Math.round(impactT * 6)} width="3" height="3" fill="#fde047" />
            <rect x={targetX + Math.round(impactT * 14)} y={targetY + 4 + Math.round(impactT * 5)} width="2.5" height="2.5" fill="#ffffff" />
            <rect x={targetX - 4 - Math.round(impactT * 8)} y={targetY - 10 - Math.round(impactT * 5)} width="2" height="2" fill="#fb923c" />
          </g>
        )}
      </g>
    );
  }

  if (heroClass === 'Mage') {
    return (
      <g>
        {/* Wand Tip Arcane Beam + Comet Bolt during flight */}
        {t >= 0.25 && t <= 0.62 && (
          <g>
            <line
              x1={originX}
              y1={originY}
              x2={px}
              y2={py}
              stroke="#a855f7"
              strokeWidth="2.6"
              opacity="0.55"
            />
            <line
              x1={originX}
              y1={originY}
              x2={px}
              y2={py}
              stroke="#67e8f9"
              strokeWidth="1.2"
              opacity="0.9"
            />
            <rect x={px - 4} y={py - 4} width="8" height="8" fill="#7c3aed" />
            <rect x={px - 3} y={py - 3} width="6" height="6" fill="#38bdf8" />
            <rect x={px - 1} y={py - 1} width="3" height="3" fill="#ffffff" />
          </g>
        )}

        {/* Crisp Arcane Shatter Impact Frames */}
        {impactT !== null && (
          <g opacity={Math.max(0, 1 - impactT)}>
            {/* Frame 1 high-contrast rune starburst */}
            {impactT < 0.35 && (
              <g transform={`translate(${targetX}, ${targetY})`}>
                <polygon
                  points="0,-16 3,-4 15,-6 5,1 12,12 1,5 -6,15 -3,3 -15,-2 -3,-4"
                  fill="#38bdf8"
                  stroke="#090d16"
                  strokeWidth="1"
                />
                <polygon points="0,-10 2,-2 10,0 2,2 0,10 -2,2 -10,0 -2,-2" fill="#ffffff" />
              </g>
            )}
            <circle
              cx={targetX}
              cy={targetY}
              r={5 + impactT * 15}
              fill="none"
              stroke="#c084fc"
              strokeWidth="1.8"
            />
            <rect x={targetX - Math.round(impactT * 13)} y={targetY - Math.round(impactT * 11)} width="3" height="3" fill="#38bdf8" />
            <rect x={targetX + Math.round(impactT * 13)} y={targetY - Math.round(impactT * 9)} width="3" height="3" fill="#e879f9" />
            <rect x={targetX + Math.round(impactT * 10)} y={targetY + Math.round(impactT * 9)} width="2.5" height="2.5" fill="#67e8f9" />
          </g>
        )}
      </g>
    );
  }

  if (heroClass === 'Healer') {
    return (
      <g>
        {t >= 0.25 && t <= 0.62 && (
          <g>
            <line x1={originX} y1={originY} x2={px} y2={py} stroke="#fde047" strokeWidth="3.2" opacity="0.7" />
            <line x1={originX} y1={originY} x2={px} y2={py} stroke="#6ee7b7" strokeWidth="1.4" />
            <rect x={px - 2} y={py - 5} width="4" height="10" fill="#fef08a" />
            <rect x={px - 5} y={py - 2} width="10" height="4" fill="#34d399" />
          </g>
        )}
        {impactT !== null && (
          <g opacity={Math.max(0, 1 - impactT)}>
            {impactT < 0.35 && (
              <g transform={`translate(${targetX}, ${targetY})`}>
                <rect x="-14" y="-2" width="28" height="4" fill="#fef08a" stroke="#090d16" strokeWidth="0.6" />
                <rect x="-2" y="-14" width="4" height="28" fill="#34d399" stroke="#090d16" strokeWidth="0.6" />
                <rect x="-3" y="-3" width="6" height="6" fill="#ffffff" />
              </g>
            )}
            <circle cx={targetX} cy={targetY} r={5 + impactT * 14} fill="none" stroke="#fde047" strokeWidth="1.6" />
            <rect x={targetX - 8} y={targetY - 8 - Math.round(impactT * 10)} width="2.5" height="2.5" fill="#6ee7b7" />
            <rect x={targetX + 6} y={targetY - 6 - Math.round(impactT * 11)} width="2.5" height="2.5" fill="#fef08a" />
          </g>
        )}
      </g>
    );
  }

  if (heroClass === 'Rogue') {
    const px2 = Math.round(originX + (targetX - originX) * Math.min(1, Math.max(0, (t - 0.32) / 0.28)));
    return (
      <g>
        {t >= 0.25 && t <= 0.6 && (
          <g>
            <g transform={`translate(${px}, ${py - 3})`}>
              <rect x="-5" y="0" width="8" height="2" fill="#f8fafc" />
              <rect x="-7" y="-1" width="3" height="4" fill="#a855f7" />
              <rect x="3" y="0" width="3" height="2" fill="#f43f5e" />
            </g>
            {t >= 0.32 && (
              <g transform={`translate(${px2}, ${py + 3})`}>
                <rect x="-5" y="0" width="8" height="2" fill="#cbd5e1" />
                <rect x="-7" y="-1" width="3" height="4" fill="#f43f5e" />
                <rect x="3" y="0" width="3" height="2" fill="#ffffff" />
              </g>
            )}
          </g>
        )}
        {/* Twin Crimson X-Slash Impact Frames */}
        {impactT !== null && (
          <g opacity={Math.max(0, 1 - impactT)}>
            {impactT < 0.45 && (
              <g>
                <path
                  d={`M ${targetX - 14} ${targetY - 12} L ${targetX + 14} ${targetY + 12} L ${targetX + 11} ${targetY + 14} L ${targetX - 16} ${targetY - 9} Z`}
                  fill="#f43f5e"
                  stroke="#ffffff"
                  strokeWidth="0.9"
                />
                <path
                  d={`M ${targetX + 14} ${targetY - 12} L ${targetX - 14} ${targetY + 12} L ${targetX - 11} ${targetY + 14} L ${targetX + 16} ${targetY - 9} Z`}
                  fill="#c084fc"
                  stroke="#ffffff"
                  strokeWidth="0.9"
                />
              </g>
            )}
            <circle cx={targetX} cy={targetY} r={3 + impactT * 13} fill="none" stroke="#f43f5e" strokeWidth="1.5" />
            <rect x={targetX + Math.round(impactT * 11)} y={targetY - Math.round(impactT * 8)} width="2.5" height="2.5" fill="#fb7185" />
            <rect x={targetX - Math.round(impactT * 9)} y={targetY + Math.round(impactT * 7)} width="2.5" height="2.5" fill="#c084fc" />
          </g>
        )}
      </g>
    );
  }

  // Bowman: High-speed arrow + piercing wind-burst impact frames
  return (
    <g>
      {t >= 0.34 && t <= 0.62 && (
        <g transform={`translate(${px}, ${py})`}>
          <line x1="-14" y1="0" x2="2" y2="0" stroke="#86efac" strokeWidth="1.2" opacity="0.65" />
          <rect x="-10" y="-1" width="12" height="2" fill="#fef08a" />
          <rect x="-12" y="-2" width="3" height="1" fill="#4ade80" />
          <rect x="-12" y="1" width="3" height="1" fill="#4ade80" />
          <rect x="2" y="-2" width="3" height="4" fill="#e2e8f0" />
          <rect x="5" y="-1" width="2" height="2" fill="#ffffff" />
        </g>
      )}
      {impactT !== null && (
        <g opacity={Math.max(0, 1 - impactT)}>
          {impactT < 0.38 && (
            <g transform={`translate(${targetX}, ${targetY})`}>
              <polygon points="-4,-11 10,0 -4,11 -1,0" fill="#a3e635" stroke="#ffffff" strokeWidth="0.9" />
            </g>
          )}
          <circle cx={targetX} cy={targetY} r={3 + impactT * 12} fill="none" stroke="#a3e635" strokeWidth="1.6" />
          <rect x={targetX + Math.round(impactT * 14)} y={targetY - 2} width="3" height="2" fill="#fde047" />
          <rect x={targetX + Math.round(impactT * 10)} y={targetY - 7} width="2" height="2" fill="#86efac" />
          <rect x={targetX + Math.round(impactT * 10)} y={targetY + 5} width="2" height="2" fill="#86efac" />
        </g>
      )}
    </g>
  );
}

function PixelEnemyCounterFx({
  kind,
  originX,
  originY,
  targetX,
  targetY,
  phase,
}: {
  kind: number;
  originX: number;
  originY: number;
  targetX: number;
  targetY: number;
  phase: number;
}) {
  const t = Math.max(0, Math.min(1, phase));
  const px = Math.round(originX + (targetX - originX) * Math.min(1, t * 1.15));
  const arcLift = Math.sin(t * Math.PI) * -6;
  const py = Math.round(originY + (targetY - originY) * Math.min(1, t * 1.15) + arcLift);
  const v = kind % 4;

  const projectileColor =
    v === 0 ? '#4ade80' : v === 1 ? '#f87171' : v === 2 ? '#c084fc' : '#fb923c';

  return (
    <g>
      {v === 0 && (
        <g transform={`translate(${px}, ${py})`}>
          <rect x="-3" y="-3" width="6" height="6" fill="#22c55e" />
          <rect x="-1" y="-1" width="3" height="3" fill="#bbf7d0" />
        </g>
      )}
      {v === 1 && (
        <g transform={`translate(${px}, ${py})`}>
          <rect x="-4" y="-1" width="8" height="2" fill="#e2e8f0" />
          <rect x="-1" y="-4" width="2" height="8" fill="#f87171" />
        </g>
      )}
      {v === 2 && (
        <g transform={`translate(${px}, ${py})`}>
          <rect x="-2" y="-5" width="2" height="10" fill="#a855f7" />
          <rect x="-4" y="-3" width="2" height="6" fill="#e9d5ff" />
        </g>
      )}
      {v === 3 && (
        <g transform={`translate(${px}, ${py})`}>
          <rect x="-4" y="-3" width="7" height="6" fill="#ea580c" />
          <rect x="-2" y="-2" width="4" height="4" fill="#fde047" />
        </g>
      )}

      {/* Hero Ward Shield Block Sparks */}
      {t > 0.72 && (
        <g opacity={(1 - t) * 3.5}>
          <rect x={targetX - 2} y={targetY - 12} width="3" height="22" fill="#60a5fa" opacity="0.7" />
          <rect x={targetX - 3} y={targetY - 9} width="2" height="16" fill="#93c5fd" />
          <rect x={targetX + 2} y={targetY - 6} width="3" height="3" fill={projectileColor} />
          <rect x={targetX + 3} y={targetY + 2} width="2" height="2" fill="#fef08a" />
        </g>
      )}
    </g>
  );
}

function PixelDeathBurst({
  x,
  floorY,
  kind,
  progress,
}: {
  x: number;
  floorY: number;
  kind: number;
  progress: number;
}) {
  const color =
    kind % 4 === 0
      ? '#4ade80'
      : kind % 4 === 1
        ? '#e2e8f0'
        : kind % 4 === 2
          ? '#c084fc'
          : '#fb923c';
  const spread = progress * 18;
  const fade = Math.max(0, 1 - progress);
  const cx = x + 10;
  const cy = floorY - 12;

  return (
    <g opacity={fade}>
      <circle
        cx={cx}
        cy={cy}
        r={4 + progress * 16}
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        opacity={Math.max(0, 1 - progress * 1.4)}
      />
      <rect x={cx - spread} y={cy - spread * 0.8} width="3" height="3" fill={color} />
      <rect x={cx + spread} y={cy - spread * 0.7} width="3" height="3" fill={color} />
      <rect x={cx - spread * 0.6} y={cy - spread * 1.1} width="2" height="2" fill="#fde047" />
      <rect x={cx + spread * 0.7} y={cy - spread * 1.2} width="2" height="2" fill="#ffffff" />
      <rect x={cx - spread * 0.9} y={cy + spread * 0.3} width="2" height="2" fill={color} />
      <rect x={cx + spread * 0.9} y={cy + spread * 0.25} width="2" height="2" fill={color} />
      <text
        x={cx}
        y={Math.round(cy - 10 - progress * 16)}
        textAnchor="middle"
        fill="#fde047"
        fontSize="7.5"
        fontWeight="800"
      >
        +XP!
      </text>
    </g>
  );
}

function PixelDungeonChest({
  x,
  floorY,
  opened,
  chestAnimProgress,
  canClick,
  onClick,
}: {
  x: number;
  floorY: number;
  opened: boolean;
  chestAnimProgress: number | null;
  canClick: boolean;
  onClick?: () => void;
}) {
  const isShaking = chestAnimProgress !== null && chestAnimProgress < 0.42;
  const isBursting = chestAnimProgress !== null && chestAnimProgress >= 0.42;
  const lidOpen = opened || isBursting;
  const burstT = isBursting ? (chestAnimProgress! - 0.42) / 0.58 : 0;

  const shakeX = isShaking ? Math.round(Math.sin(chestAnimProgress! * 95) * 2.5) : 0;
  const shakeY = isShaking ? Math.round(Math.cos(chestAnimProgress! * 75) * 1.5) : 0;
  const y = floorY - 20 + shakeY;

  return (
    <g
      transform={`translate(${x + shakeX}, ${y})`}
      onClick={canClick ? onClick : undefined}
      style={{ cursor: canClick ? 'pointer' : 'default' }}
    >
      {(opened || isBursting) && (
        <g opacity={isBursting ? 0.85 : 0.35}>
          <polygon points="11,9 -6,-26 4,-26" fill="#fde047" opacity="0.28" />
          <polygon points="11,9 8,-28 15,-28" fill="#fef08a" opacity="0.34" />
          <polygon points="11,9 18,-26 28,-26" fill="#fde047" opacity="0.28" />
          <circle cx="11" cy="7" r={isBursting ? 18 : 13} fill="#fbbf24" opacity="0.22" />
        </g>
      )}

      {isBursting && (
        <g>
          <rect x={2 - Math.round(burstT * 10)} y={4 - Math.round(burstT * 24)} width="4" height="4" fill="#facc15" />
          <rect x={10} y={2 - Math.round(burstT * 30)} width="4" height="4" fill="#67e8f9" />
          <rect x={17 + Math.round(burstT * 10)} y={4 - Math.round(burstT * 22)} width="4" height="4" fill="#f43f5e" />
          <rect x={5 - Math.round(burstT * 6)} y={0 - Math.round(burstT * 16)} width="3" height="3" fill="#fef08a" />
          <rect x={14 + Math.round(burstT * 7)} y={1 - Math.round(burstT * 18)} width="3" height="3" fill="#fde047" />
        </g>
      )}

      {opened && !isBursting && (
        <>
          <rect x="4" y="-2" width="2" height="2" fill="#fef08a" />
          <rect x="16" y="-4" width="2" height="2" fill="#fde047" />
          <rect x="10" y="-7" width="2" height="2" fill="#67e8f9" />
        </>
      )}

      {canClick && chestAnimProgress === null && !opened && (
        <g>
          <rect x="9" y="-5" width="4" height="2" fill="#fde047" />
          <rect x="10" y="-6" width="2" height="4" fill="#ffffff" />
        </g>
      )}

      <rect x="1" y="19" width="20" height="2" fill="#0b0912" opacity="0.65" />
      <rect x="2" y="9" width="18" height="11" fill="#78350f" />
      <rect x="4" y="11" width="14" height="7" fill="#92400e" />
      <rect x="2" y="10" width="18" height="2" fill="#eab308" />

      {lidOpen ? (
        <>
          <rect x="2" y="1" width="18" height="5" fill="#b45309" />
          <rect x="2" y="1" width="18" height="2" fill="#facc15" />
          <rect x="4" y="6" width="14" height="4" fill="#fde047" />
          <rect x="7" y="6" width="8" height="2" fill="#fef9c3" />
        </>
      ) : (
        <>
          <rect x="2" y="5" width="18" height="6" fill="#92400e" />
          <rect x="2" y="5" width="18" height="2" fill="#facc15" />
        </>
      )}

      <rect x="9" y="9" width="4" height="5" fill="#fef08a" />
      <rect x="10" y="11" width="2" height="2" fill="#451a03" />
    </g>
  );
}

export function FocusDungeonView({
  save,
  nowMs,
  lastResult,
  onStartFocus,
  onCompleteFocus,
  onCancelFocus,
  onDismissResult,
}: FocusDungeonViewProps) {
  const lang = save.language || 'en';
  const de = lang === 'de';

  const [selectedDuration, setSelectedDuration] = useState<number>(25);
  const [selectedQuestKey, setSelectedQuestKey] = useState<string>('free');
  const [confirmAbandon, setConfirmAbandon] = useState(false);

  const [animNowMs, setAnimNowMs] = useState<number>(() => Date.now());
  const [manualStrikes, setManualStrikes] = useState<ManualStrike[]>([]);
  const [dyingFlashes, setDyingFlashes] = useState<DyingRoomFlash[]>([]);
  const [chestAnimStartMs, setChestAnimStartMs] = useState<number | null>(null);
  const strikeCounterRef = useRef(0);
  const prevRoomsClearedRef = useRef<number>(0);

  const active = save.focus.active;
  const activeBoss = getCurrentBossDef(save);
  const activeMech = getBossMechanicInfo(
    activeBoss.mechanic || 'none',
    activeBoss.mechanicDomain,
    lang
  );
  const hasFocusWeakness = activeBoss.mechanic === 'focus-ward';

  const openHabits = useMemo(
    () =>
      save.habits.filter(
        (h) => h.kind === 'good' && isHabitDue(h) && !h.doneDates.includes(today())
      ),
    [save.habits]
  );
  const openTodos = useMemo(
    () => save.todos.filter((td) => !td.done),
    [save.todos]
  );

  // Build hero WITHOUT static back-held weapon so we can animate their held weapon dynamically!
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
        hideWeapon: true,
      }),
    [save.avatar, save.className, save.equipped, save.costume, save.costumeMode, save.activeCosmetics]
  );

  const activeDuration = active ? active.durationMin : selectedDuration;
  const totalRooms = Math.max(3, Math.floor(activeDuration / 5));
  const totalSec = activeDuration * 60;
  const liveNow = active || chestAnimStartMs !== null ? Math.max(nowMs, animNowMs) : nowMs;
  const elapsedMs = active ? Math.min(totalSec * 1000, Math.max(0, liveNow - active.startedAt)) : 0;
  const elapsedSec = Math.floor(elapsedMs / 1000);
  const remainingSec = active ? Math.max(0, totalSec - elapsedSec) : totalSec;
  const isComplete = Boolean(active && remainingSec === 0);
  const roomsCleared = active ? Math.min(totalRooms, Math.floor(elapsedSec / 300)) : 0;
  const currentRoomIndex = active
    ? isComplete
      ? totalRooms - 1
      : Math.min(totalRooms - 1, roomsCleared)
    : 0;
  const secToNextRoom = active && !isComplete ? 300 - (elapsedSec % 300) : 0;
  const overallPct = active
    ? Math.min(100, Math.round((elapsedSec / Math.max(1, totalSec)) * 100))
    : 0;

  useEffect(() => {
    if (!active && chestAnimStartMs === null) return;
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const intervalMs = reduced ? 400 : 55;
    const id = window.setInterval(() => {
      const t = Date.now();
      setAnimNowMs(t);
      setManualStrikes((prev) => (prev.length ? prev.filter((s) => t - s.startedAt < 900) : prev));
      setDyingFlashes((prev) => (prev.length ? prev.filter((f) => t - f.startedAt < 1700) : prev));
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [active, chestAnimStartMs]);

  useEffect(() => {
    if (!active) {
      prevRoomsClearedRef.current = 0;
      setDyingFlashes([]);
      setManualStrikes([]);
      return;
    }
    if (roomsCleared > prevRoomsClearedRef.current) {
      const newlyCleared: DyingRoomFlash[] = [];
      for (let r = prevRoomsClearedRef.current; r < roomsCleared; r++) {
        newlyCleared.push({ roomIdx: r, kind: r, startedAt: Date.now() });
      }
      setDyingFlashes((prev) => [...prev, ...newlyCleared]);
    }
    prevRoomsClearedRef.current = roomsCleared;
  }, [active, roomsCleared]);

  useEffect(() => {
    if (chestAnimStartMs === null) return;
    const timer = window.setTimeout(() => {
      setChestAnimStartMs(null);
      onCompleteFocus();
    }, 950);
    return () => window.clearTimeout(timer);
  }, [chestAnimStartMs, onCompleteFocus]);

  const chestAnimProgress =
    chestAnimStartMs !== null ? Math.min(1, Math.max(0, (liveNow - chestAnimStartMs) / 950)) : null;

  const triggerManualStrike = () => {
    if (!active || isComplete) return;
    const t = Date.now();
    strikeCounterRef.current += 1;
    const crit = strikeCounterRef.current % 3 === 0;
    const baseDmg = 14 + (save.level % 6) * 2 + (strikeCounterRef.current % 7);
    const dmg = crit ? Math.round(baseDmg * 1.6) : baseDmg;
    setManualStrikes((prev) => [...prev.slice(-2), { id: strikeCounterRef.current, startedAt: t, dmg, crit }]);
    setAnimNowMs(t);
  };

  const triggerChestOpening = () => {
    if (!isComplete || chestAnimStartMs !== null) return;
    const t = Date.now();
    setAnimNowMs(t);
    setChestAnimStartMs(t);
  };

  const previewRewards = useMemo(() => {
    const skillB = getSkillTreeBonuses(save);
    const homeB = getHomeBonuses(save);
    const rankB = getRankBonuses(save);
    const dur = activeDuration;
    const rooms = Math.max(1, Math.floor(dur / 5));
    const baseXp = dur >= 90 ? 90 : dur >= 50 ? 45 : dur >= 25 ? 20 : Math.round(dur * 0.8);
    const baseGold =
      dur >= 90 ? 36 : dur >= 50 ? 18 : dur >= 25 ? 8 : Math.max(4, Math.round(dur * 0.35));
    const xp =
      Math.round(baseXp * skillB.focusXpMult * homeB.focusXpMult * rankB.focusXpMult) + rooms * 3;
    const gold = baseGold + rooms * 2 + (dur >= 50 ? 10 : dur >= 25 ? 4 : 1);
    const dmgBase = Math.max(5, Math.round(dur * 0.36));
    const dmg = hasFocusWeakness ? Math.round(dmgBase * 2.2) : dmgBase;
    const treats = dur >= 50 ? 2 : dur >= 25 ? 1 : 0;
    return { rooms, xp, gold, dmg, treats };
  }, [save, activeDuration, hasFocusWeakness]);

  const visibleSlots = Math.min(4, totalRooms);
  const windowStart = Math.max(
    0,
    Math.min(totalRooms - visibleSlots, currentRoomIndex - Math.floor(visibleSlots / 2))
  );
  const visibleRoomIndices = Array.from({ length: visibleSlots }, (_, idx) => windowStart + idx);
  const chamberWidth = 396 / visibleSlots;

  const isActiveRun = Boolean(active);
  const chamberElapsedMs = isActiveRun && !isComplete ? elapsedMs % 300000 : 0;
  const chamberProgress = isActiveRun
    ? isComplete
      ? 1
      : Math.min(1, chamberElapsedMs / 300000)
    : 0;
  const walkInProgress = isActiveRun && !isComplete ? Math.min(1, chamberElapsedMs / 3200) : 1;
  const isWalkingIntoRoom = isActiveRun && !isComplete && walkInProgress < 1;

  // Periodic combat exchange every 2.5s
  const combatPhase = isActiveRun && !isComplete && !isWalkingIntoRoom ? (elapsedMs % COMBAT_CYCLE_MS) / COMBAT_CYCLE_MS : 0;
  const combatCycleIndex = Math.floor(elapsedMs / COMBAT_CYCLE_MS);
  const autoDmg = 12 + (combatCycleIndex % 7) + Math.min(12, save.level);
  const autoCrit = combatCycleIndex % 4 === 2;

  const isHeroAttacking = isActiveRun && !isComplete && !isWalkingIntoRoom && combatPhase >= 0.08 && combatPhase <= 0.56;
  const heroAttackPhase = isHeroAttacking ? (combatPhase - 0.08) / 0.48 : 0;
  const autoRecoilT =
    isActiveRun && !isComplete && !isWalkingIntoRoom && combatPhase >= 0.31 && combatPhase <= 0.54
      ? (combatPhase - 0.31) / 0.23
      : 0;

  const isMonsterAttacking = isActiveRun && !isComplete && !isWalkingIntoRoom && combatPhase >= 0.60 && combatPhase <= 0.92;
  const enemyAttackPhase = isMonsterAttacking ? (combatPhase - 0.60) / 0.32 : 0;
  const isMonsterWindup = isActiveRun && !isComplete && !isWalkingIntoRoom && combatPhase >= 0.54 && combatPhase <= 0.72;

  const latestManualStrike = manualStrikes[manualStrikes.length - 1] || null;
  const manualActiveT = latestManualStrike ? Math.min(1, (liveNow - latestManualStrike.startedAt) / 680) : null;
  const manualRecoilT =
    manualActiveT !== null && manualActiveT >= 0.38 && manualActiveT <= 0.85
      ? (manualActiveT - 0.38) / 0.47
      : 0;

  const combinedRecoilT = Math.max(autoRecoilT, manualRecoilT);
  const combinedAttacking = isHeroAttacking || (manualActiveT !== null && manualActiveT < 0.85);
  const combinedAttackPhase = manualActiveT !== null && manualActiveT < 0.85 ? manualActiveT / 0.85 : heroAttackPhase;

  const handleBegin = () => {
    onDismissResult();
    setConfirmAbandon(false);
    setChestAnimStartMs(null);
    if (selectedQuestKey.startsWith('habit:')) {
      const id = selectedQuestKey.slice(6);
      const h = openHabits.find((x) => x.id === id);
      if (h) {
        onStartFocus(selectedDuration, 'habit', h.id, h.title, h.domain || 'Discipline');
        return;
      }
    }
    if (selectedQuestKey.startsWith('todo:')) {
      const id = selectedQuestKey.slice(5);
      const td = openTodos.find((x) => x.id === id);
      if (td) {
        onStartFocus(selectedDuration, 'todo', td.id, td.title, td.domain || 'Discipline');
        return;
      }
    }
    onStartFocus(
      selectedDuration,
      'free',
      '',
      de ? `Dungeon-Run (${selectedDuration}m)` : `Dungeon Delve (${selectedDuration}m)`,
      'Discipline'
    );
  };

  const lifetimeRooms = Math.floor((save.focus.totalMinutes || 0) / 5);
  const currentMonsterName = getMonsterName(currentRoomIndex, de);
  const activeWeaponId = save.costumeMode ? save.costume?.Weapon : save.equipped?.Weapon;

  return (
    <section className="space-y-5">
      {/* Section Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[#f5f5f7]">
            {de ? 'Fokus-Dungeon' : 'Focus Dungeon'}
          </h1>
          <p className="mt-0.5 text-xs text-[#8e8e93]">
            {de
              ? 'Alle 5 Minuten räumt dein Held eine Kammer · Am Ende wartet eine Schatztruhe'
              : 'Your hero clears 1 dungeon chamber every 5 minutes · Open the chest at completion'}
          </p>
        </div>

        <div className="font-mono-num flex items-center gap-3 text-xs text-[#a1a1aa]">
          <span>
            <strong className="text-[#f5f5f7]">{save.focus.sessionsCompleted}</strong> Runs
          </span>
          <span>·</span>
          <span>
            <strong className="text-[#f5f5f7]">{lifetimeRooms}</strong> {de ? 'Kammern' : 'Rooms'}
          </span>
          <span>·</span>
          <span>
            <strong className="text-[#f5f5f7]">{save.focus.totalMinutes}m</strong>
          </span>
        </div>
      </div>

      {/* Boss Focus-Ward Synergy Notice */}
      {hasFocusWeakness && (
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#60a5fa]/35 bg-[#131c2b] px-4 py-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <Flame className="h-4 w-4 shrink-0 text-[#60a5fa]" />
            <div className="min-w-0">
              <p className="text-xs font-bold text-[#93c5fd]">
                {activeBoss.name} · {activeMech.title} ({activeMech.shortHint})
              </p>
              <p className="truncate text-[11px] text-[#bfdbfe]/80">
                {de
                  ? 'Fokus-Dungeon-Runs fügen dem aktuellen Raid-Boss 2,2× Schaden zu!'
                  : 'Focus Dungeon runs deal 2.2× damage to the current Raid Boss!'}
              </p>
            </div>
          </div>
          <span className="font-mono-num shrink-0 text-xs font-bold text-[#93c5fd]">2.2× DMG</span>
        </div>
      )}

      {/* Claimed Treasure Chest Banner */}
      {lastResult && !active && (
        <div className="rounded-2xl border border-[#eab949]/40 bg-gradient-to-b from-[#272013] to-[#1a1711] p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[#eab949]/40 bg-[#eab949]/15 text-[#fde047]">
                <PackageOpen className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-[#fef08a]">
                  {de ? 'Schatztruhe geöffnet!' : 'Dungeon Treasure Chest Opened!'}
                </p>
                <p className="font-mono-num mt-1 text-xs font-semibold text-[#f5f5f7]">
                  {lastResult.roomsCleared} {de ? 'Kammern geräumt' : 'chambers cleared'} · +
                  {lastResult.xp} XP · +{lastResult.gold} Gold · +{lastResult.bossDmg} Boss DMG
                  {lastResult.bonusTreats > 0
                    ? ` · +${lastResult.bonusTreats} ${de ? 'Leckerli' : 'Treats'}`
                    : ''}
                </p>
                {lastResult.questCompleted && (
                  <p className="mt-1 text-[11px] font-semibold text-[#30d158]">
                    {de ? 'Verknüpfte Quest ebenfalls abgeschlossen ✓' : 'Linked quest also completed ✓'}
                  </p>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={onDismissResult}
              aria-label="Close"
              className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-[#a1a1aa] hover:bg-white/[0.06] hover:text-[#f5f5f7]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Pixel-Art Interactive Mini-Dungeon Stage */}
      <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#141418] p-4 sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs">
            <Compass className="h-4 w-4 text-[#a78bfa]" />
            <span className="font-semibold text-[#f5f5f7]">
              {active
                ? active.questTitle
                : de
                  ? `Vorschau · ${totalRooms} Kammern`
                  : `Preview · ${totalRooms} Chambers`}
            </span>
          </div>
          <span className="font-mono-num text-xs font-semibold text-[#d4d4d8]">
            {active
              ? `${roomsCleared} / ${totalRooms} ${de ? 'geräumt' : 'cleared'}`
              : `${selectedDuration} min · ${totalRooms}×5m`}
          </span>
        </div>

        {/* Crisp Pixel Dungeon Corridor SVG */}
        <div
          className="overflow-hidden rounded-xl border border-[#2e2a40] bg-[#0d0c14]"
          onClick={active && !isComplete ? triggerManualStrike : undefined}
        >
          <svg
            viewBox="0 0 420 162"
            className="pixel-svg h-auto w-full select-none"
            shapeRendering="crispEdges"
            aria-label="ARCANA Focus Mini-Dungeon"
          >
            {/* Dungeon Ceiling & Masonry Wall */}
            <rect x="0" y="0" width="420" height="162" fill="#12101c" />
            <rect x="0" y="0" width="420" height="18" fill="#1d1a2b" />
            <rect x="0" y="18" width="420" height="4" fill="#2d2942" />

            {/* Background Stone Bricks */}
            {[26, 46, 66, 86].map((by, row) =>
              [12, 54, 96, 138, 180, 222, 264, 306, 348, 390].map((bx) => (
                <rect
                  key={`db-${bx}-${by}`}
                  x={bx + (row % 2 === 0 ? 0 : 14)}
                  y={by}
                  width="26"
                  height="12"
                  fill="#181526"
                />
              ))
            )}

            {/* Stone Flagstone Floor starting cleanly at FLOOR_Y = 116 */}
            <rect x="0" y={FLOOR_Y} width="420" height="46" fill="#232030" />
            <rect x="0" y={FLOOR_Y} width="420" height="3" fill="#3a354d" />
            {[14, 62, 110, 158, 206, 254, 302, 350, 398].map((fx, fi) => (
              <rect
                key={`fl-${fi}`}
                x={fx}
                y={FLOOR_Y + 8 + (fi % 2) * 10}
                width="34"
                height="6"
                fill="#2c283d"
              />
            ))}

            {/* Visible Chambers */}
            {visibleRoomIndices.map((roomIdx, slotIdx) => {
              const rx = 12 + slotIdx * chamberWidth;
              const cx = Math.round(rx + chamberWidth / 2);
              const isCleared = active ? roomIdx < roomsCleared || isComplete : false;
              const isCurrent = active ? roomIdx === currentRoomIndex && !isComplete : roomIdx === 0;
              const isFinalVault = roomIdx === totalRooms - 1;
              const torchLit = isCleared || isCurrent || (isFinalVault && isComplete);

              const dyingFlash = dyingFlashes.find((f) => f.roomIdx === roomIdx);
              const dyingProgress = dyingFlash
                ? Math.min(1, (liveNow - dyingFlash.startedAt) / 1400)
                : null;

              const baseHeroX = Math.round(rx + 12);
              const battleHeroX = Math.round(cx - 34);
              const walkStepOffset = isWalkingIntoRoom
                ? Math.round(baseHeroX + (battleHeroX - baseHeroX) * walkInProgress)
                : battleHeroX;

              // Rogue dashes closer when attacking; melee Knight lunges forward
              const heroAttackLunge =
                isCurrent && combinedAttacking
                  ? save.className === 'Rogue'
                    ? Math.round(Math.sin(combinedAttackPhase * Math.PI) * 11)
                    : save.className === 'Knight'
                      ? Math.round(Math.sin(combinedAttackPhase * Math.PI) * 7)
                      : Math.round(Math.sin(combinedAttackPhase * Math.PI) * 3)
                  : 0;
              const heroWalkBob =
                active && !isComplete && isWalkingIntoRoom
                  ? Math.round(Math.abs(Math.sin(liveNow / 110)) * -3)
                  : active && !isComplete
                    ? Math.round(Math.sin(liveNow / 240) * -1)
                    : 0;

              const heroDrawX =
                isFinalVault && isComplete ? Math.round(cx - 36) : walkStepOffset + heroAttackLunge;
              const heroDrawY = FLOOR_Y - 43 + heroWalkBob;

              // Hand & weapon tip anchor on front side of hero facing right toward monster
              const heroHandX = heroDrawX + 24;
              const heroHandY = heroDrawY + 29;
              const spellOriginX =
                save.className === 'Mage' || save.className === 'Healer'
                  ? heroHandX + 10
                  : heroHandX + 4;
              const spellOriginY =
                save.className === 'Mage' || save.className === 'Healer'
                  ? heroHandY - 14
                  : heroHandY - 4;

              const monsterX = isCurrent || (!active && roomIdx === 0) ? Math.round(cx + 12) : Math.round(cx - 10);
              const monsterLunge =
                isCurrent && isMonsterAttacking ? Math.round(Math.sin(enemyAttackPhase * Math.PI) * -6) : 0;
              const monsterHoverBob =
                roomIdx % 4 === 2 && !isCleared
                  ? Math.round(Math.sin(liveNow / 180 + roomIdx) * 2)
                  : 0;

              const monsterCenterX = monsterX + 10;
              const monsterCenterY = FLOOR_Y - 11;

              return (
                <g key={roomIdx}>
                  {/* Stone Arch Pillar Separator */}
                  {slotIdx > 0 && (
                    <>
                      <rect x={rx - 3} y="22" width="6" height={FLOOR_Y - 22} fill="#282438" />
                      <rect x={rx - 1} y="22" width="2" height={FLOOR_Y - 22} fill="#38324d" />
                    </>
                  )}

                  {/* Active Chamber Subtle Spotlight */}
                  {(isCurrent || (isFinalVault && isComplete)) && (
                    <rect
                      x={rx + 2}
                      y="22"
                      width={chamberWidth - 4}
                      height={FLOOR_Y - 22}
                      fill={isFinalVault && isComplete ? '#facc15' : '#fb923c'}
                      opacity={isFinalVault && isComplete ? '0.09' : '0.06'}
                    />
                  )}

                  {/* Wall Torch */}
                  <rect x={cx - 1} y="34" width="2" height="10" fill="#5e3e2c" />
                  {torchLit ? (
                    <>
                      <circle cx={cx} cy="32" r="12" fill="#fb923c" opacity="0.16" />
                      <rect x={cx - 2} y="29" width="4" height="5" fill="#fb923c" />
                      <rect
                        x={cx - 1}
                        y={Math.round(30 + Math.sin(liveNow / 150 + roomIdx) * 0.6)}
                        width="2"
                        height="3"
                        fill="#fde047"
                      />
                    </>
                  ) : (
                    <rect x={cx - 2} y="32" width="4" height="2" fill="#3f3f46" />
                  )}

                  {/* Monster OR Final Vault Treasure Chest */}
                  {isFinalVault ? (
                    <PixelDungeonChest
                      x={Math.round(cx + (isComplete ? 4 : -10))}
                      floorY={FLOOR_Y}
                      opened={Boolean(lastResult && !active)}
                      chestAnimProgress={chestAnimProgress}
                      canClick={isComplete && chestAnimStartMs === null}
                      onClick={triggerChestOpening}
                    />
                  ) : (
                    <PixelDungeonMonster
                      kind={roomIdx}
                      x={monsterX}
                      floorY={FLOOR_Y}
                      defeated={isCleared}
                      recoilT={isCurrent ? combinedRecoilT : 0}
                      attackWindup={isCurrent && isMonsterWindup}
                      lungeX={monsterLunge}
                      bobY={monsterHoverBob}
                      hpRatio={isCurrent ? Math.max(0.05, 1 - chamberProgress) : 1}
                      showHp={Boolean(active && isCurrent)}
                    />
                  )}

                  {/* Monster Death Burst when room just got cleared */}
                  {dyingProgress !== null && (
                    <PixelDeathBurst
                      x={cx - 8}
                      floorY={FLOOR_Y}
                      kind={dyingFlash!.kind}
                      progress={dyingProgress}
                    />
                  )}

                  {/* Hero Sprite + Animated Equipped Weapon */}
                  {((active && roomIdx === currentRoomIndex) || (!active && roomIdx === 0)) && (
                    <g>
                      {/* Rogue Shadow-Step Afterimages during dash */}
                      {save.className === 'Rogue' && isCurrent && combinedAttacking && heroAttackLunge > 3 && (
                        <g
                          transform={`translate(${heroDrawX - 7}, ${heroDrawY}) scale(0.72)`}
                          opacity="0.28"
                        >
                          <g dangerouslySetInnerHTML={{ __html: heroLayers.charRects }} />
                        </g>
                      )}

                      {/* Floor Shadow */}
                      <rect
                        x={heroDrawX + 10}
                        y={FLOOR_Y - 1}
                        width="14"
                        height="2"
                        fill="#0b0912"
                        opacity="0.7"
                      />

                      {/* Boot Dust Puffs when walking into chamber */}
                      {isWalkingIntoRoom && (
                        <g opacity="0.65">
                          <rect x={heroDrawX + 4} y={FLOOR_Y - 3} width="2" height="2" fill="#9ca3af" />
                          <rect x={heroDrawX + 1} y={FLOOR_Y - 5} width="2" height="2" fill="#6b7280" />
                        </g>
                      )}

                      {/* Hero Body */}
                      <g transform={`translate(${heroDrawX}, ${heroDrawY}) scale(0.72)`}>
                        <g dangerouslySetInnerHTML={{ __html: heroLayers.charRects }} />
                        {heroLayers.wispRects && (
                          <g dangerouslySetInnerHTML={{ __html: heroLayers.wispRects }} />
                        )}
                      </g>

                      {/* Dynamic Weapon Swing / Wand Cast / Bow Draw */}
                      <PixelHeroWeapon
                        heroClass={save.className}
                        weaponId={activeWeaponId}
                        handX={heroHandX}
                        handY={heroHandY}
                        attacking={isCurrent && combinedAttacking}
                        attackPhase={combinedAttackPhase}
                      />
                    </g>
                  )}

                  {/* Active Chamber Class Attack + Boss-Style Impact Frames */}
                  {active && isCurrent && !isFinalVault && (
                    <>
                      {isHeroAttacking && (
                        <PixelClassAttackFx
                          heroClass={save.className}
                          originX={spellOriginX}
                          originY={spellOriginY}
                          targetX={monsterCenterX}
                          targetY={monsterCenterY}
                          phase={heroAttackPhase}
                        />
                      )}

                      {/* Tap-to-strike bonus spells */}
                      {manualStrikes.map((st) => {
                        const t = (liveNow - st.startedAt) / 680;
                        if (t < 0 || t > 1.15) return null;
                        return (
                          <g key={st.id}>
                            <PixelClassAttackFx
                              heroClass={save.className}
                              originX={spellOriginX}
                              originY={spellOriginY}
                              targetX={monsterCenterX}
                              targetY={monsterCenterY}
                              phase={Math.min(1, t)}
                            />
                            {t >= 0.48 && (
                              <text
                                x={monsterCenterX}
                                y={Math.round(FLOOR_Y - 30 - (t - 0.48) * 20)}
                                textAnchor="middle"
                                fill={st.crit ? '#fde047' : '#f87171'}
                                stroke="#09090d"
                                strokeWidth="1.4"
                                paintOrder="stroke"
                                fontSize={st.crit ? '8.5' : '7.5'}
                                fontWeight="800"
                                opacity={Math.max(0, 1 - (t - 0.48) * 1.4)}
                              >
                                {st.crit ? `CRIT -${st.dmg}` : `-${st.dmg}`}
                              </text>
                            )}
                          </g>
                        );
                      })}

                      {/* Automatic Damage Number Popup */}
                      {!isWalkingIntoRoom && combatPhase >= 0.32 && combatPhase <= 0.68 && (
                        <text
                          x={monsterCenterX}
                          y={Math.round(FLOOR_Y - 28 - (combatPhase - 0.32) * 44)}
                          textAnchor="middle"
                          fill={autoCrit ? '#fde047' : '#fca5a5'}
                          stroke="#09090d"
                          strokeWidth="1.4"
                          paintOrder="stroke"
                          fontSize={autoCrit ? '8' : '7'}
                          fontWeight="800"
                          opacity={Math.max(0, 1 - (combatPhase - 0.32) * 2.7)}
                        >
                          {autoCrit ? `CRIT -${autoDmg}` : `-${autoDmg}`}
                        </text>
                      )}

                      {/* Enemy Counterattack & Hero Shield Block */}
                      {isMonsterAttacking && (
                        <PixelEnemyCounterFx
                          kind={roomIdx}
                          originX={monsterX + monsterLunge + 2}
                          originY={FLOOR_Y - 12}
                          targetX={heroDrawX + 27}
                          targetY={FLOOR_Y - 18}
                          phase={enemyAttackPhase}
                        />
                      )}
                    </>
                  )}

                  {/* Final Vault Lock Animation */}
                  {active && isCurrent && isFinalVault && !isComplete && isHeroAttacking && (
                    <PixelClassAttackFx
                      heroClass={save.className}
                      originX={spellOriginX}
                      originY={spellOriginY}
                      targetX={cx}
                      targetY={FLOOR_Y - 11}
                      phase={heroAttackPhase}
                    />
                  )}

                  {/* Chamber Index & Status Plate */}
                  <rect
                    x={cx - 14}
                    y="130"
                    width="28"
                    height="16"
                    fill={isCleared ? '#152e20' : isCurrent ? '#2c2216' : '#181624'}
                    stroke={isCleared ? '#30d158' : isCurrent ? '#eab949' : '#322d45'}
                    strokeWidth="1"
                  />
                  <text
                    x={cx}
                    y="141"
                    textAnchor="middle"
                    fill={isCleared ? '#5ce09e' : isCurrent ? '#fde047' : '#8e8e93'}
                    fontSize="8.5"
                    fontWeight="700"
                  >
                    {isCleared ? '✓' : `#${roomIdx + 1}`}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Live Countdown & Room Progress Bar */}
        <div className="mt-4 flex flex-col items-center gap-3 sm:flex-row sm:justify-between">
          <div>
            <p className="font-mono-num text-4xl font-bold tracking-tight text-[#f5f5f7]">
              {formatClock(remainingSec)}
            </p>
            <p className="font-mono-num mt-0.5 text-xs text-[#8e8e93]">
              {!active
                ? de
                  ? `${totalRooms} Kammern · Truhe am Ziel`
                  : `${totalRooms} Chambers · Treasure Chest at goal`
                : isComplete
                  ? de
                    ? 'Dungeon abgeschlossen — klicke auf die Truhe oder den Button!'
                    : 'Dungeon cleared — tap the chest or button to open!'
                  : de
                    ? `Kammer ${currentRoomIndex + 1}/${totalRooms} (${currentMonsterName}) · Nächste in ${formatClock(secToNextRoom)}`
                    : `Chamber ${currentRoomIndex + 1}/${totalRooms} (${currentMonsterName}) · Next in ${formatClock(secToNextRoom)}`}
            </p>
          </div>

          {active && (
            <div className="w-full max-w-xs space-y-1.5">
              <div className="flex justify-between text-[11px] font-semibold text-[#a1a1aa]">
                <span>{de ? 'Dungeon-Fortschritt' : 'Dungeon Progress'}</span>
                <span className="font-mono-num text-[#f5f5f7]">{overallPct}%</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-[#111114]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#a78bfa] via-[#f5c249] to-[#30d158] transition-all duration-500"
                  style={{ width: `${overallPct}%` }}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Pre-Run Setup OR Active Run Action Panel */}
      {!active ? (
        <div className="space-y-4 rounded-2xl border border-white/[0.07] bg-[#18181b] p-4 sm:p-5">
          <div>
            <p className="mb-2 text-xs font-semibold text-[#d1d1d6]">
              {de ? 'Dungeon-Länge wählen (1 Kammer / 5 Min)' : 'Select Dungeon Length (1 room per 5 min)'}
            </p>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
              {DURATION_OPTIONS.map((min) => {
                const rooms = Math.floor(min / 5);
                const selected = selectedDuration === min;
                return (
                  <button
                    key={min}
                    type="button"
                    onClick={() => setSelectedDuration(min)}
                    className={`flex min-h-[52px] flex-col items-center justify-center rounded-xl border px-2 py-2 transition-colors ${
                      selected
                        ? 'border-[#f5f5f7] bg-[#f5f5f7] text-[#111113]'
                        : 'border-white/[0.08] bg-[#121216] text-[#f5f5f7] hover:bg-[#202026]'
                    }`}
                  >
                    <span className="font-mono-num text-sm font-bold">{min}m</span>
                    <span
                      className={`font-mono-num text-[10px] font-semibold ${
                        selected ? 'text-[#3f3f46]' : 'text-[#8e8e93]'
                      }`}
                    >
                      {rooms} {de ? 'Kammern' : 'Rooms'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label
              htmlFor="focus-quest-select"
              className="mb-1.5 block text-xs font-semibold text-[#d1d1d6]"
            >
              {de ? 'Quest verknüpfen (optional)' : 'Link a Quest (optional)'}
            </label>
            <select
              id="focus-quest-select"
              value={selectedQuestKey}
              onChange={(e) => setSelectedQuestKey(e.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-white/[0.09] bg-[#121216] px-3 py-2 text-xs font-medium text-[#f5f5f7] outline-none focus:border-[#a78bfa]"
            >
              <option value="free">
                {de ? 'Freier Dungeon-Run (kein Quest-Link)' : 'Free Dungeon Delve (no quest linked)'}
              </option>
              {openHabits.length > 0 && (
                <optgroup label={de ? 'Offene Gewohnheiten' : 'Due Habits'}>
                  {openHabits.map((h) => (
                    <option key={h.id} value={`habit:${h.id}`}>
                      {h.title} · {getDomainLabel(h.domain || 'Discipline', lang)}
                    </option>
                  ))}
                </optgroup>
              )}
              {openTodos.length > 0 && (
                <optgroup label={de ? 'Offene Aufgaben' : 'Open To-Dos'}>
                  {openTodos.map((td) => (
                    <option key={td.id} value={`todo:${td.id}`}>
                      {td.title} · {getDomainLabel(td.domain || 'Discipline', lang)}
                    </option>
                  ))}
                </optgroup>
              )}
            </select>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/[0.06] bg-[#121216] px-3.5 py-2.5 text-xs">
            <span className="flex items-center gap-1.5 text-[#a1a1aa]">
              <Trophy className="h-3.5 w-3.5 text-[#eab949]" />
              {de ? 'Truhen-Belohnung:' : 'Chest Reward:'}
            </span>
            <span className="font-mono-num font-semibold text-[#f5f5f7]">
              +{previewRewards.xp} XP · +{previewRewards.gold} Gold · +{previewRewards.dmg} DMG
              {previewRewards.treats > 0
                ? ` · +${previewRewards.treats} ${de ? 'Leckerli' : 'Treats'}`
                : ''}
            </span>
          </div>

          <button
            type="button"
            onClick={handleBegin}
            className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#f5f5f7] px-6 py-3 text-sm font-semibold text-[#111113] transition-colors hover:bg-white"
          >
            <Play className="h-4 w-4 fill-current" />
            {de
              ? `Dungeon betreten (${selectedDuration} Min · ${previewRewards.rooms} Kammern)`
              : `Enter Dungeon (${selectedDuration} min · ${previewRewards.rooms} rooms)`}
          </button>
        </div>
      ) : (
        <div className="space-y-3 rounded-2xl border border-white/[0.07] bg-[#18181b] p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="flex items-center gap-1.5 text-[#a1a1aa]">
              <Swords className="h-3.5 w-3.5 text-[#a78bfa]" />
              {de ? 'Ziel:' : 'Target:'}{' '}
              <strong className="text-[#f5f5f7]">{active.questTitle}</strong>
            </span>
            <span className="font-semibold" style={{ color: DOMAIN_META[active.domain].color }}>
              {getDomainLabel(active.domain, lang)}
            </span>
          </div>

          {isComplete ? (
            <button
              type="button"
              disabled={chestAnimStartMs !== null}
              onClick={triggerChestOpening}
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#eab949] to-[#f5c249] px-6 py-3 text-sm font-bold text-[#14110b] shadow-lg transition-transform hover:scale-[1.01] disabled:opacity-80"
            >
              <Sparkles className="h-4 w-4" />
              {chestAnimStartMs !== null
                ? de
                  ? 'Schatztruhe wird geöffnet...'
                  : 'Opening Treasure Chest...'
                : de
                  ? 'Schatztruhe öffnen & Belohnung sichern'
                  : 'Open Treasure Chest & Claim Rewards'}
            </button>
          ) : !confirmAbandon ? (
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <p className="text-xs text-[#8e8e93]">
                {de
                  ? 'Bleib fokussiert — Abbruch gewährt keine Truhe oder XP.'
                  : 'Stay focused — abandoning grants no chest or XP.'}
              </p>
              <button
                type="button"
                onClick={() => setConfirmAbandon(true)}
                className="min-h-[40px] shrink-0 whitespace-nowrap rounded-full border border-white/[0.1] bg-[#202026] px-4 py-2 text-xs font-semibold text-[#a1a1aa] transition-colors hover:text-[#ff6961]"
              >
                {de ? 'Run abbrechen' : 'Abandon Run'}
              </button>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#ff453a]/30 bg-[#261618] p-3">
              <span className="flex items-center gap-2 text-xs font-semibold text-[#fca5a5]">
                <ShieldAlert className="h-4 w-4 shrink-0" />
                {de ? 'Dungeon wirklich vorzeitig verlassen?' : 'Leave the dungeon without loot?'}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmAbandon(false)}
                  className="min-h-[36px] rounded-full border border-white/[0.1] bg-[#18181b] px-3.5 py-1.5 text-xs font-semibold text-[#f5f5f7]"
                >
                  {de ? 'Weiterkämpfen' : 'Keep Delving'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmAbandon(false);
                    onCancelFocus();
                  }}
                  className="min-h-[36px] rounded-full bg-[#ff453a] px-3.5 py-1.5 text-xs font-semibold text-white"
                >
                  {de ? 'Ja, abbrechen' : 'Yes, Abandon'}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Recent Dungeon Runs History */}
      {save.focus.history.length > 0 && (
        <div className="rounded-2xl border border-white/[0.07] bg-[#18181b] p-4 sm:p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[#f5f5f7]">
              {de ? 'Letzte Dungeon-Runs' : 'Recent Dungeon Runs'}
            </h2>
            <span className="font-mono-num text-[11px] text-[#8e8e93]">
              {save.focus.history.length} {de ? 'Einträge' : 'entries'}
            </span>
          </div>
          <div className="divide-y divide-white/[0.06]">
            {save.focus.history.slice(0, 6).map((entry) => {
              const rooms = Math.max(1, Math.floor(entry.minutes / 5));
              return (
                <div
                  key={entry.id}
                  className="flex items-center justify-between gap-3 py-2.5 text-xs first:pt-0 last:pb-0"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <Check className="h-3.5 w-3.5 shrink-0 text-[#30d158]" />
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-[#f5f5f7]">{entry.questTitle}</p>
                      <p className="text-[11px] text-[#8e8e93]">
                        {entry.date} · {getDomainLabel(entry.domain, lang)} · {rooms}{' '}
                        {de ? 'Kammern' : 'Rooms'}
                      </p>
                    </div>
                  </div>
                  <div className="font-mono-num shrink-0 text-right">
                    <span className="inline-flex items-center gap-1 font-semibold text-[#eab949]">
                      <Clock className="h-3 w-3 text-[#8e8e93]" />
                      {entry.minutes}m
                    </span>
                    <p className="text-[11px] text-[#30d158]">+{entry.xp} XP</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
