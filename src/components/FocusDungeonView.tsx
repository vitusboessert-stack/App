import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Flame,
  PackageOpen,
  Pause,
  Play,
  ShieldAlert,
  SkipBack,
  SkipForward,
  Sparkles,
  X,
} from 'lucide-react';
import {
  DOMAIN_META,
  type AmbientSoundscapeId,
  type ClassName,
  type HeroSave,
  type LifeDomain,
} from '../types/arcana';
import {
  computeFocusPetLoot,
  getActivePet,
  getBossMechanicInfo,
  getClassSpecBonuses,
  getCurrentBossDef,
  getDungeonBiomeForRegion,
  getHomeBonuses,
  getRankBonuses,
  getSkillTreeBonuses,
  isHabitDue,
  today,
} from '../engine/game';
import { AMBIENT_SOUNDSCAPES, unlockAudio } from '../engine/sound';
import { getDomainLabel } from '../i18n/translations';
import { RewardList, RewardValue, type RewardChipItem } from './RewardIcons';
import { buildHeroSpriteLayers } from '../sprites/heroSprite';
import { buildPetSprite } from '../sprites/worldSprites';
import { SoundscapeCoverArt } from './RealmViews';

/** Unique Arcane Scrying Orb / Dungeon Compass Relic icon for Preview & Active Stage header. */
function PixelDungeonPreviewIcon({ accent }: { accent: string }) {
  return (
    <svg
      viewBox="0 0 18 18"
      className="pixel-svg h-5 w-5 shrink-0"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {/* Ornate Obsidian & Brass Relic Frame */}
      <rect x="6" y="1" width="6" height="2" fill="#eab949" />
      <rect x="6" y="15" width="6" height="2" fill="#eab949" />
      <rect x="1" y="6" width="2" height="6" fill="#eab949" />
      <rect x="15" y="6" width="2" height="6" fill="#eab949" />
      <rect x="3" y="3" width="12" height="12" fill="#181524" />
      <rect x="4" y="2" width="10" height="1" fill="#47425c" />
      <rect x="4" y="15" width="10" height="1" fill="#2e2a40" />
      <rect x="2" y="4" width="1" height="10" fill="#47425c" />
      <rect x="15" y="4" width="1" height="10" fill="#2e2a40" />
      {/* Dark Void Lens */}
      <rect x="4" y="4" width="10" height="10" fill="#0b0912" />
      {/* Faceted Scrying Crystal Core */}
      <rect x="5" y="5" width="8" height="8" fill={accent} opacity="0.28" />
      <rect x="6" y="6" width="6" height="6" fill={accent} opacity="0.72" />
      <rect x="7" y="5" width="4" height="8" fill={accent} />
      <rect x="5" y="7" width="8" height="4" fill={accent} />
      <rect x="7" y="7" width="4" height="4" fill="#e0f2fe" />
      <rect x="6" y="6" width="2" height="2" fill="#ffffff" />
      {/* Compass Sparks */}
      <rect x="8" y="0" width="2" height="1" fill="#fef08a" />
      <rect x="8" y="17" width="2" height="1" fill="#fef08a" />
    </svg>
  );
}

function PixelChestBadgeIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      className="pixel-svg h-4.5 w-4.5 shrink-0"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {/* Dark outline */}
      <rect x="1" y="3" width="14" height="11" fill="#18121b" />
      {/* Lid (warm brown wood) */}
      <rect x="2" y="4" width="12" height="4" fill="#9e6232" />
      <rect x="2" y="4" width="12" height="1" fill="#bd7b42" />
      {/* Body (rich walnut brown) */}
      <rect x="2" y="9" width="12" height="4" fill="#70401b" />
      <rect x="2" y="12" width="12" height="1" fill="#4f2b10" />
      {/* Gold vertical trim straps & lid rim */}
      <rect x="2" y="8" width="12" height="1" fill="#eab949" />
      <rect x="3" y="4" width="2" height="9" fill="#d9a134" />
      <rect x="11" y="4" width="2" height="9" fill="#d9a134" />
      <rect x="3" y="4" width="2" height="2" fill="#fde047" />
      <rect x="11" y="4" width="2" height="2" fill="#fde047" />
      {/* Center golden clasp & gleam */}
      <rect x="6" y="7" width="4" height="4" fill="#eab949" />
      <rect x="7" y="7" width="2" height="2" fill="#fef08a" />
      <rect x="7" y="9" width="2" height="1" fill="#854d0e" />
    </svg>
  );
}

export interface FocusClaimResult {
  xp: number;
  gold: number;
  domainXp: number;
  roomsCleared: number;
  bossDmg: number;
  bonusTreats: number;
  questCompleted: boolean;
  leveledUp: boolean;
  petBonusGold?: number;
  petBonusDmg?: number;
  petHealHp?: number;
  petName?: string;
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
    domain: LifeDomain,
    pomodoroMode?: boolean
  ) => void;
  onCompleteFocus: () => void;
  onCancelFocus: () => void;
  onDismissResult: () => void;
  ambientEnabled: boolean;
  ambientTrackId: AmbientSoundscapeId;
  onToggleAmbient: (enabled: boolean) => void;
  onSelectAmbientTrack: (trackId: AmbientSoundscapeId) => void;
}

const DURATION_OPTIONS = [15, 25, 35, 50, 90, 120] as const;
const POMODORO_OPTIONS = [30, 60, 90, 120] as const;

/** Exact baseline of stone floor tiles in the 420x162 SVG stage. */
const FLOOR_Y = 116;
/** Combat exchange period (ms) for crisp, fluid rhythm. */
const COMBAT_CYCLE_MS = 2200;

function easeOutCubic(t: number): number {
  const u = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - u, 3);
}

function easeInOutCubic(t: number): number {
  const u = Math.max(0, Math.min(1, t));
  return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
}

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

interface PetBonusPopup {
  id: number;
  startedAt: number;
  label: string;
  kind: 'gold' | 'dmg' | 'hp';
  color: string;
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
  const knockX = recoilT > 0 ? Math.sin(recoilT * Math.PI) * 5.5 : 0;
  const tiltDeg = recoilT > 0 ? Math.sin(recoilT * Math.PI) * 10 : attackWindup ? -5 : 0;
  const drawX = x + lungeX + knockX;
  const drawY = topY + bobY;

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
  idleSway = 0,
}: {
  heroClass: ClassName;
  weaponId?: string;
  handX: number;
  handY: number;
  attacking: boolean;
  /** 0..1 across attack cycle */
  attackPhase: number;
  idleSway?: number;
}) {
  // Smooth eased swing / cast / draw angles around hero hand pivot
  let angleDeg = 18 + idleSway;
  let thrustX = 0;

  if (heroClass === 'Knight') {
    if (attacking) {
      if (attackPhase < 0.28) {
        const p = easeOutCubic(attackPhase / 0.28);
        angleDeg = 18 - p * 86; // raise smoothly -> -68deg
      } else if (attackPhase < 0.60) {
        const p = easeInOutCubic((attackPhase - 0.28) / 0.32);
        angleDeg = -68 + p * 152; // brisk cleave -> +84deg
        thrustX = Math.sin(p * Math.PI) * 3.8;
      } else {
        const p = easeOutCubic((attackPhase - 0.60) / 0.40);
        angleDeg = 84 - p * 66;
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
    const isCastFlare = attacking && attackPhase >= 0.16 && attackPhase <= 0.66;
    if (attacking) {
      if (attackPhase < 0.26) {
        angleDeg = 8 - easeOutCubic(attackPhase / 0.26) * 26; // tilt back -18deg
      } else if (attackPhase < 0.64) {
        const p = easeInOutCubic((attackPhase - 0.26) / 0.38);
        angleDeg = -18 + p * 56; // thrust wand forward -> +38deg
        thrustX = Math.sin(p * Math.PI * 0.6) * 3.5;
      } else {
        const p = easeOutCubic((attackPhase - 0.64) / 0.36);
        angleDeg = 38 - p * 30;
      }
    } else {
      angleDeg = 8 + idleSway * 0.7;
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
        angleDeg = 25 - easeOutCubic(attackPhase / 0.24) * 74;
      } else if (attackPhase < 0.60) {
        const p = easeInOutCubic((attackPhase - 0.24) / 0.36);
        angleDeg = -49 + p * 132;
        thrustX = Math.sin(p * Math.PI) * 5.5;
      } else {
        const p = easeOutCubic((attackPhase - 0.60) / 0.40);
        angleDeg = 83 - p * 58;
      }
    } else {
      angleDeg = 25 + idleSway;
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

  // Bowman: Smooth elastic Longbow draw & release
  const isDrawing = attacking && attackPhase < 0.36;
  const pullPx = isDrawing ? easeOutCubic(attackPhase / 0.36) * 4.5 : 0;
  return (
    <g transform={`translate(${handX + 2}, ${handY - 4}) rotate(${idleSway * 0.35})`}>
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

  // Projectile flight happens 0.25..0.58; Impact Frames happen 0.48..1.00
  const travelT = easeOutCubic((t - 0.25) / 0.33);
  const impactT = t >= 0.48 ? Math.min(1, (t - 0.48) / 0.52) : null;
  const px = originX + (targetX - originX) * travelT;
  const py = originY + (targetY - originY) * travelT;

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
  const flightT = easeOutCubic(Math.min(1, t * 1.15));
  const px = originX + (targetX - originX) * flightT;
  const arcLift = Math.sin(t * Math.PI) * -6;
  const py = originY + (targetY - originY) * flightT + arcLift;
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
      <g transform={`translate(${cx}, ${Math.round(cy - 14 - progress * 16)})`}>
        <text
          x="-4"
          y="3"
          textAnchor="middle"
          fill="#fde047"
          fontSize="7.5"
          fontWeight="800"
        >
          +
        </text>
        <path
          d="M3 -4.5 L4.6 -1.4 L7.7 0 L4.6 1.4 L3 4.5 L1.4 1.4 L-1.7 0 L1.4 -1.4 Z"
          fill="#fde047"
          stroke="#78460b"
          strokeWidth="0.6"
        />
      </g>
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

function PixelDungeonCampfire({
  x,
  floorY,
  liveNow,
}: {
  x: number;
  floorY: number;
  liveNow: number;
}) {
  const flicker = Math.sin(liveNow / 110);
  const sparkY = Math.round(((liveNow / 95) % 14));
  const sparkY2 = Math.round((((liveNow + 520) / 115) % 12));

  return (
    <g transform={`translate(${x}, ${floorY - 22})`}>
      {/* Warm firelight aura */}
      <circle cx="10" cy="14" r={16 + flicker * 1.5} fill="#f97316" opacity="0.18" />
      <circle cx="10" cy="15" r="9" fill="#facc15" opacity="0.16" />

      {/* Ground shadow & stone ring */}
      <rect x="1" y="20" width="18" height="2" fill="#0b0912" opacity="0.65" />
      <rect x="2" y="18" width="4" height="3" fill="#52525b" />
      <rect x="8" y="19" width="4" height="2" fill="#71717a" />
      <rect x="14" y="18" width="4" height="3" fill="#52525b" />

      {/* Crossed charred logs */}
      <rect x="3" y="16" width="14" height="3" fill="#78350f" />
      <rect x="5" y="15" width="10" height="3" fill="#92400e" />
      <rect x="8" y="17" width="4" height="2" fill="#ea580c" />

      {/* Animated Pixel Flames */}
      <rect x="5" y={10 + (flicker > 0 ? 1 : 0)} width="10" height="6" fill="#ea580c" />
      <rect x="6" y={7 + (flicker < 0 ? 1 : 0)} width="8" height="7" fill="#f97316" />
      <rect x="8" y={4 + Math.round(flicker)} width="4" height="8" fill="#facc15" />
      <rect x="9" y={8 + (flicker > 0.3 ? -1 : 0)} width="2" height="5" fill="#fef9c3" />

      {/* Rising Embers */}
      <rect x={6 + Math.round(flicker * 1.5)} y={8 - sparkY} width="2" height="2" fill="#fde047" opacity={Math.max(0, 1 - sparkY / 14)} />
      <rect x={12 - Math.round(flicker)} y={9 - sparkY2} width="2" height="2" fill="#fb923c" opacity={Math.max(0, 1 - sparkY2 / 12)} />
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
  ambientEnabled,
  ambientTrackId,
  onToggleAmbient,
  onSelectAmbientTrack,
}: FocusDungeonViewProps) {
  const lang = save.language || 'en';
  const de = lang === 'de';
  const ambientIdx = Math.max(
    0,
    AMBIENT_SOUNDSCAPES.findIndex((t) => t.id === ambientTrackId)
  );
  const ambientTrack = AMBIENT_SOUNDSCAPES[ambientIdx] || AMBIENT_SOUNDSCAPES[0];
  const stepAmbientTrack = (delta: number) => {
    unlockAudio();
    const nextIdx =
      (ambientIdx + delta + AMBIENT_SOUNDSCAPES.length) % AMBIENT_SOUNDSCAPES.length;
    onSelectAmbientTrack(AMBIENT_SOUNDSCAPES[nextIdx].id);
  };

  const [selectedDuration, setSelectedDuration] = useState<number>(25);
  const [pomodoroSetup, setPomodoroSetup] = useState<boolean>(false);
  const [selectedQuestKey, setSelectedQuestKey] = useState<string>('free');
  const [confirmAbandon, setConfirmAbandon] = useState(false);

  const [animNowMs, setAnimNowMs] = useState<number>(() => Date.now());
  const [manualStrikes, setManualStrikes] = useState<ManualStrike[]>([]);
  const [dyingFlashes, setDyingFlashes] = useState<DyingRoomFlash[]>([]);
  const [petBonusPopups, setPetBonusPopups] = useState<PetBonusPopup[]>([]);
  const [chestAnimStartMs, setChestAnimStartMs] = useState<number | null>(null);
  const strikeCounterRef = useRef(0);
  const prevRoomsClearedRef = useRef<number>(0);

  const active = save.focus.active;
  const activePet = getActivePet(save);
  const activeBoss = getCurrentBossDef(save);
  const dungeonBiome = useMemo(
    () => getDungeonBiomeForRegion(save.world?.currentRegionId, lang),
    [save.world?.currentRegionId, lang]
  );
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

  const petSpriteData = useMemo(
    () =>
      activePet
        ? buildPetSprite({
            sprite: activePet.sprite,
            color: activePet.color,
            level: activePet.level,
          })
        : null,
    [activePet]
  );

  const isPomodoro = active ? Boolean(active.pomodoroMode) : pomodoroSetup;
  const activeDuration = active ? active.durationMin : selectedDuration;
  const totalRooms = isPomodoro
    ? Math.max(5, Math.round((activeDuration / 30) * 5))
    : Math.max(3, Math.floor(activeDuration / 5));
  const totalSec = activeDuration * 60;
  const liveNow = active || chestAnimStartMs !== null ? Math.max(nowMs, animNowMs) : nowMs;
  const elapsedMs = active ? Math.min(totalSec * 1000, Math.max(0, liveNow - active.startedAt)) : 0;
  const elapsedSec = Math.floor(elapsedMs / 1000);
  const remainingSec = active ? Math.max(0, totalSec - elapsedSec) : totalSec;
  const isComplete = Boolean(active && remainingSec === 0);

  const completedPomCycles = Math.floor(elapsedSec / 1800);
  const cycleElapsedSec = elapsedSec % 1800;
  const isCampfireRest = Boolean(active && isPomodoro && !isComplete && cycleElapsedSec >= 1500);
  const roomsInCurrentCycle = isCampfireRest ? 5 : Math.min(5, Math.floor(cycleElapsedSec / 300));
  const roomsCleared = active
    ? isComplete
      ? totalRooms
      : isPomodoro
        ? Math.min(totalRooms, completedPomCycles * 5 + roomsInCurrentCycle)
        : Math.min(totalRooms, Math.floor(elapsedSec / 300))
    : 0;
  const currentRoomIndex = active
    ? isComplete
      ? totalRooms - 1
      : isCampfireRest
        ? Math.max(0, roomsCleared - 1)
        : Math.min(totalRooms - 1, roomsCleared)
    : 0;
  const secToNextRoom =
    active && !isComplete
      ? isCampfireRest
        ? 1800 - cycleElapsedSec
        : isPomodoro
          ? 300 - (cycleElapsedSec % 300)
          : 300 - (elapsedSec % 300)
      : 0;
  const overallPct = active
    ? Math.min(100, Math.round((elapsedSec / Math.max(1, totalSec)) * 100))
    : 0;

  useEffect(() => {
    if (!active && chestAnimStartMs === null) return;
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      const id = window.setInterval(() => {
        const t = Date.now();
        setAnimNowMs(t);
        setManualStrikes((prev) => (prev.length ? prev.filter((s) => t - s.startedAt < 900) : prev));
        setDyingFlashes((prev) => (prev.length ? prev.filter((f) => t - f.startedAt < 1700) : prev));
        setPetBonusPopups((prev) => (prev.length ? prev.filter((p) => t - p.startedAt < 2600) : prev));
      }, 400);
      return () => window.clearInterval(id);
    }

    let rafId = 0;
    let lastTick = 0;
    const step = (ts: number) => {
      if (ts - lastTick >= 24) {
        lastTick = ts;
        const t = Date.now();
        setAnimNowMs(t);
        setManualStrikes((prev) => (prev.length ? prev.filter((s) => t - s.startedAt < 900) : prev));
        setDyingFlashes((prev) => (prev.length ? prev.filter((f) => t - f.startedAt < 1700) : prev));
        setPetBonusPopups((prev) => (prev.length ? prev.filter((p) => t - p.startedAt < 2600) : prev));
      }
      rafId = window.requestAnimationFrame(step);
    };
    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [active, chestAnimStartMs]);

  useEffect(() => {
    if (!active) {
      prevRoomsClearedRef.current = 0;
      setDyingFlashes([]);
      setManualStrikes([]);
      setPetBonusPopups([]);
      return;
    }
    if (roomsCleared > prevRoomsClearedRef.current) {
      const now = Date.now();
      const newlyCleared: DyingRoomFlash[] = [];
      const newPetPopups: PetBonusPopup[] = [];
      for (let r = prevRoomsClearedRef.current; r < roomsCleared; r++) {
        newlyCleared.push({ roomIdx: r, kind: r, startedAt: now });
        const clearedNum = r + 1;
        if (activePet && clearedNum % 2 === 0) {
          const cycleIdx = Math.floor(clearedNum / 2) - 1;
          const perk =
            cycleIdx % 3 === 0
              ? { label: '+3', kind: 'gold' as const, color: '#fde047' }
              : cycleIdx % 3 === 1
                ? { label: '+4', kind: 'dmg' as const, color: '#fb923c' }
                : { label: '+2', kind: 'hp' as const, color: '#5ce09e' };
          newPetPopups.push({ id: now + clearedNum, startedAt: now, ...perk });
        }
      }
      setDyingFlashes((prev) => [...prev, ...newlyCleared]);
      if (newPetPopups.length > 0) {
        setPetBonusPopups((prev) => [...prev.slice(-2), ...newPetPopups]);
      }
    }
    prevRoomsClearedRef.current = roomsCleared;
  }, [active, roomsCleared, activePet]);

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
    if (!active || isComplete || isCampfireRest) return;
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
    const specB = getClassSpecBonuses(save);
    const dur = activeDuration;
    const rooms = isPomodoro ? Math.max(1, Math.round((dur / 30) * 5)) : Math.max(1, Math.floor(dur / 5));
    const petLoot = computeFocusPetLoot(Boolean(activePet), rooms);
    const baseXp =
      dur >= 120 ? 130 : dur >= 90 ? 90 : dur >= 50 ? 45 : dur >= 25 ? 20 : Math.round(dur * 0.8);
    const baseGold =
      dur >= 120
        ? 54
        : dur >= 90
          ? 36
          : dur >= 50
            ? 18
            : dur >= 25
              ? 8
              : Math.max(4, Math.round(dur * 0.35));
    const xp =
      Math.round(baseXp * skillB.focusXpMult * homeB.focusXpMult * rankB.focusXpMult * specB.focusXpMult) +
      rooms * 3;
    const gold =
      Math.round(
        (baseGold + rooms * 2 + (dur >= 120 ? 16 : dur >= 50 ? 10 : dur >= 25 ? 4 : 1)) * specB.focusGoldMult
      ) + petLoot.bonusGold;
    const dmgBase =
      Math.round(Math.max(5, Math.round(dur * 0.36)) * specB.focusDmgMult * specB.bossDmgMult) +
      petLoot.bonusDmg;
    const dmg = hasFocusWeakness ? Math.round(dmgBase * 2.2) : dmgBase;
    const treats = dur >= 120 ? 3 : dur >= 50 ? 2 : dur >= 25 ? 1 : 0;
    return { rooms, xp, gold, dmg, treats, petLoot };
  }, [save, activeDuration, hasFocusWeakness, isPomodoro, activePet]);

  const visibleSlots = Math.min(4, totalRooms);
  const windowStart = Math.max(
    0,
    Math.min(totalRooms - visibleSlots, currentRoomIndex - Math.floor(visibleSlots / 2))
  );
  const visibleRoomIndices = Array.from({ length: visibleSlots }, (_, idx) => windowStart + idx);
  const chamberWidth = 396 / visibleSlots;

  const isActiveRun = Boolean(active);
  const chamberElapsedMs =
    isActiveRun && !isComplete && !isCampfireRest
      ? isPomodoro
        ? (elapsedMs % 1800000) % 300000
        : elapsedMs % 300000
      : 0;
  const chamberProgress = isActiveRun
    ? isComplete || isCampfireRest
      ? 1
      : Math.min(1, chamberElapsedMs / 300000)
    : 0;
  const rawWalkIn =
    isActiveRun && !isComplete && !isCampfireRest ? Math.min(1, chamberElapsedMs / 2200) : 1;
  const walkInProgress = easeOutCubic(rawWalkIn);
  const isWalkingIntoRoom = isActiveRun && !isComplete && !isCampfireRest && rawWalkIn < 1;

  // Periodic combat exchange every 2.5s
  const combatPhase =
    isActiveRun && !isComplete && !isCampfireRest && !isWalkingIntoRoom
      ? (elapsedMs % COMBAT_CYCLE_MS) / COMBAT_CYCLE_MS
      : 0;
  const combatCycleIndex = Math.floor(elapsedMs / COMBAT_CYCLE_MS);
  const autoDmg = 12 + (combatCycleIndex % 7) + Math.min(12, save.level);
  const autoCrit = combatCycleIndex % 4 === 2;

  const isHeroAttacking =
    isActiveRun && !isComplete && !isCampfireRest && !isWalkingIntoRoom && combatPhase >= 0.08 && combatPhase <= 0.56;
  const heroAttackPhase = isHeroAttacking ? (combatPhase - 0.08) / 0.48 : 0;
  const autoRecoilT =
    isActiveRun && !isComplete && !isCampfireRest && !isWalkingIntoRoom && combatPhase >= 0.31 && combatPhase <= 0.54
      ? (combatPhase - 0.31) / 0.23
      : 0;

  const isMonsterAttacking =
    isActiveRun && !isComplete && !isCampfireRest && !isWalkingIntoRoom && combatPhase >= 0.60 && combatPhase <= 0.92;
  const enemyAttackPhase = isMonsterAttacking ? (combatPhase - 0.60) / 0.32 : 0;
  const isMonsterWindup =
    isActiveRun && !isComplete && !isCampfireRest && !isWalkingIntoRoom && combatPhase >= 0.54 && combatPhase <= 0.72;

  const latestManualStrike = manualStrikes[manualStrikes.length - 1] || null;
  const manualActiveT = latestManualStrike ? Math.min(1, (liveNow - latestManualStrike.startedAt) / 680) : null;
  const manualRecoilT =
    manualActiveT !== null && manualActiveT >= 0.38 && manualActiveT <= 0.85
      ? (manualActiveT - 0.38) / 0.47
      : 0;

  const combinedRecoilT = Math.max(autoRecoilT, manualRecoilT);
  const combinedAttacking = !isCampfireRest && (isHeroAttacking || (manualActiveT !== null && manualActiveT < 0.85));
  const combinedAttackPhase = manualActiveT !== null && manualActiveT < 0.85 ? manualActiveT / 0.85 : heroAttackPhase;

  const handleBegin = () => {
    onDismissResult();
    setConfirmAbandon(false);
    setChestAnimStartMs(null);
    if (selectedQuestKey.startsWith('habit:')) {
      const id = selectedQuestKey.slice(6);
      const h = openHabits.find((x) => x.id === id);
      if (h) {
        onStartFocus(selectedDuration, 'habit', h.id, h.title, h.domain || 'Discipline', pomodoroSetup);
        return;
      }
    }
    if (selectedQuestKey.startsWith('todo:')) {
      const id = selectedQuestKey.slice(5);
      const td = openTodos.find((x) => x.id === id);
      if (td) {
        onStartFocus(selectedDuration, 'todo', td.id, td.title, td.domain || 'Discipline', pomodoroSetup);
        return;
      }
    }
    onStartFocus(
      selectedDuration,
      'free',
      '',
      pomodoroSetup
        ? de
          ? `Pomodoro-Run (${selectedDuration}m)`
          : `Pomodoro Delve (${selectedDuration}m)`
        : de
          ? `Dungeon-Run (${selectedDuration}m)`
          : `Dungeon Delve (${selectedDuration}m)`,
      'Discipline',
      pomodoroSetup
    );
  };

  const currentMonsterName = getMonsterName(currentRoomIndex, de);
  const activeWeaponId = save.costumeMode ? save.costume?.Weapon : save.equipped?.Weapon;

  return (
    <section className="space-y-5">
      {/* Section Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[#f5f5f7]">
          {de ? 'Fokus-Dungeon' : 'Focus Dungeon'}
        </h1>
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
          <RewardValue
            kind="dmg"
            value="2.2×"
            className="shrink-0 text-xs font-bold text-[#93c5fd]"
            iconClassName="h-3.5 w-3.5"
          />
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
                <div className="font-mono-num mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs font-semibold text-[#f5f5f7]">
                  <span>
                    {lastResult.roomsCleared} {de ? 'Kammern geräumt' : 'chambers cleared'} ·
                  </span>
                  <RewardList
                    iconClassName="h-3.5 w-3.5"
                    items={[
                      { kind: 'xp', value: `+${lastResult.xp}` },
                      { kind: 'gold', value: `+${lastResult.gold}` },
                      { kind: 'dmg', value: `+${lastResult.bossDmg}` },
                      ...(lastResult.bonusTreats > 0
                        ? [{ kind: 'treats' as const, value: `+${lastResult.bonusTreats}` }]
                        : []),
                    ]}
                  />
                </div>
                {lastResult.petName &&
                  ((lastResult.petBonusGold || 0) > 0 ||
                    (lastResult.petBonusDmg || 0) > 0 ||
                    (lastResult.petHealHp || 0) > 0) && (
                    <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] font-semibold text-[#67e8f9]">
                      <span>{lastResult.petName}:</span>
                      <RewardList
                        iconClassName="h-3.5 w-3.5"
                        items={[
                          ...((lastResult.petBonusGold || 0) > 0
                            ? [{ kind: 'gold' as const, value: `+${lastResult.petBonusGold}` }]
                            : []),
                          ...((lastResult.petBonusDmg || 0) > 0
                            ? [{ kind: 'dmg' as const, value: `+${lastResult.petBonusDmg}` }]
                            : []),
                          ...((lastResult.petHealHp || 0) > 0
                            ? [{ kind: 'hp' as const, value: `+${lastResult.petHealHp}` }]
                            : []),
                        ]}
                      />
                    </div>
                  )}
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
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <PixelDungeonPreviewIcon accent={dungeonBiome.accent} />
            <span className="font-semibold text-[#f5f5f7]">
              {active ? active.questTitle : de ? 'Vorschau' : 'Preview'}
            </span>
            <span
              className="rounded-full border px-2 py-0.5 text-[10px] font-semibold"
              style={{
                borderColor: `${dungeonBiome.accent}40`,
                backgroundColor: `${dungeonBiome.accent}14`,
                color: dungeonBiome.accent,
              }}
            >
              {dungeonBiome.name} · {dungeonBiome.regionName}
            </span>
          </div>
          <span className="font-mono-num text-xs font-semibold text-[#d4d4d8]">
            {active
              ? `${roomsCleared} / ${totalRooms} ${de ? 'geräumt' : 'cleared'}`
              : isPomodoro
                ? `${selectedDuration} min · ${Math.round(selectedDuration / 30)}× (25+5m)`
                : `${selectedDuration} min · ${totalRooms}×5m`}
          </span>
        </div>

        {/* Crisp Pixel Dungeon Corridor SVG */}
        <div
          className="overflow-hidden rounded-xl border"
          style={{
            borderColor: dungeonBiome.stageBorder,
            backgroundColor: dungeonBiome.stageBg,
          }}
          onClick={active && !isComplete ? triggerManualStrike : undefined}
        >
          <svg
            viewBox="0 0 420 162"
            className="pixel-svg h-auto w-full select-none"
            shapeRendering="crispEdges"
            aria-label="ARCANA Focus Mini-Dungeon"
          >
            {/* Dungeon Ceiling & Masonry Wall */}
            <rect x="0" y="0" width="420" height="162" fill={dungeonBiome.stageBg} />
            <rect x="0" y="0" width="420" height="18" fill={dungeonBiome.ceilingFill} />
            <rect x="0" y="18" width="420" height="4" fill={dungeonBiome.ceilingTrim} />

            {/* Background Stone Bricks */}
            {[26, 46, 66, 86].map((by, row) =>
              [12, 54, 96, 138, 180, 222, 264, 306, 348, 390].map((bx) => (
                <rect
                  key={`db-${bx}-${by}`}
                  x={bx + (row % 2 === 0 ? 0 : 14)}
                  y={by}
                  width="26"
                  height="12"
                  fill={dungeonBiome.brickFill}
                />
              ))
            )}

            {/* Stone Flagstone Floor starting cleanly at FLOOR_Y = 116 */}
            <rect x="0" y={FLOOR_Y} width="420" height="46" fill={dungeonBiome.floorBase} />
            <rect x="0" y={FLOOR_Y} width="420" height="3" fill={dungeonBiome.floorTrim} />
            {[14, 62, 110, 158, 206, 254, 302, 350, 398].map((fx, fi) => (
              <rect
                key={`fl-${fi}`}
                x={fx}
                y={FLOOR_Y + 8 + (fi % 2) * 10}
                width="34"
                height="6"
                fill={dungeonBiome.floorTile}
              />
            ))}

            {/* Biome-specific Pixel Environment Accents */}
            {dungeonBiome.id === 'frost-caverns' && (
              <g>
                {[28, 76, 128, 186, 242, 298, 352, 394].map((ix, idx) => (
                  <g key={`ice-${ix}`}>
                    <rect x={ix} y="22" width="4" height={6 + (idx % 3) * 3} fill="#38bdf8" />
                    <rect x={ix + 1} y="22" width="2" height={8 + (idx % 3) * 3} fill="#bae6fd" />
                  </g>
                ))}
                {[42, 174, 318].map((cx) => (
                  <g key={`frost-shard-${cx}`}>
                    <rect x={cx} y={FLOOR_Y - 5} width="2" height="5" fill="#38bdf8" />
                    <rect x={cx + 2} y={FLOOR_Y - 8} width="2" height="8" fill="#bae6fd" />
                    <rect x={cx + 4} y={FLOOR_Y - 4} width="2" height="4" fill="#0284c7" />
                  </g>
                ))}
              </g>
            )}

            {dungeonBiome.id === 'ember-vault' && (
              <g>
                {[36, 146, 266, 368].map((lx, idx) => (
                  <g key={`lava-${lx}`}>
                    <rect x={lx} y={FLOOR_Y + 4} width="18" height="2" fill="#ea580c" />
                    <rect x={lx + 4} y={FLOOR_Y + 4} width="8" height="2" fill="#facc15" />
                    <rect
                      x={lx + 6}
                      y={Math.round(92 - ((liveNow / 90 + idx * 17) % 44))}
                      width="2"
                      height="2"
                      fill="#fb923c"
                      opacity="0.7"
                    />
                  </g>
                ))}
              </g>
            )}

            {dungeonBiome.id === 'moss-temple' && (
              <g>
                {[24, 92, 166, 232, 304, 378].map((vx, idx) => (
                  <g key={`vine-${vx}`}>
                    <rect x={vx} y="22" width="2" height={10 + (idx % 3) * 6} fill="#22c55e" />
                    <rect x={vx + 2} y="26" width="2" height={6 + (idx % 2) * 5} fill="#4ade80" />
                  </g>
                ))}
                {[48, 188, 326].map((mx) => (
                  <g key={`moss-tuft-${mx}`}>
                    <rect x={mx} y={FLOOR_Y - 2} width="8" height="2" fill="#22c55e" />
                    <rect x={mx + 2} y={FLOOR_Y - 4} width="4" height="2" fill="#4ade80" />
                  </g>
                ))}
              </g>
            )}

            {dungeonBiome.id === 'starlight-ruins' && (
              <g>
                {[
                  [34, 30],
                  [94, 42],
                  [160, 28],
                  [228, 38],
                  [294, 32],
                  [362, 44],
                  [402, 28],
                ].map(([sx, sy], idx) => (
                  <rect
                    key={`star-${sx}`}
                    x={sx}
                    y={sy}
                    width="2"
                    height="2"
                    fill={idx % 2 === 0 ? '#e9d5ff' : '#c084fc'}
                    opacity={Math.sin(liveNow / 420 + idx) > 0 ? '0.9' : '0.35'}
                  />
                ))}
                {[68, 210, 344].map((rx) => (
                  <rect key={`rune-${rx}`} x={rx} y={FLOOR_Y + 5} width="6" height="2" fill="#a855f7" opacity="0.6" />
                ))}
              </g>
            )}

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

              const baseHeroX = rx + 12;
              const battleHeroX = cx - 34;
              const walkStepOffset = isWalkingIntoRoom
                ? baseHeroX + (battleHeroX - baseHeroX) * walkInProgress
                : battleHeroX;

              // Smooth subpixel attack lunges and idle breathing
              const heroAttackLunge =
                isCurrent && combinedAttacking
                  ? save.className === 'Rogue'
                    ? Math.sin(combinedAttackPhase * Math.PI) * 12
                    : save.className === 'Knight'
                      ? Math.sin(combinedAttackPhase * Math.PI) * 7.5
                      : Math.sin(combinedAttackPhase * Math.PI) * 3.5
                  : 0;
              const heroWalkBob =
                active && !isComplete && isWalkingIntoRoom
                  ? Math.abs(Math.sin(liveNow / 115)) * -2.8
                  : active && !isComplete
                    ? Math.sin(liveNow / 340) * -0.9
                    : 0;
              const weaponIdleSway =
                active && !isComplete ? Math.sin(liveNow / 420) * 3 : 0;

              const heroDrawX =
                isCampfireRest
                  ? cx - 28
                  : isFinalVault && isComplete
                    ? cx - 36
                    : walkStepOffset + heroAttackLunge;
              const heroDrawY = FLOOR_Y - 43 + heroWalkBob;

              // Active Pet companion trailing smoothly beside/behind hero
              const petDrawX = heroDrawX - 18;
              const petHop =
                active && !isComplete && !isCampfireRest && isWalkingIntoRoom
                  ? Math.abs(Math.sin((liveNow + 150) / 115)) * -2.8
                  : active && !isComplete && !isCampfireRest && combinedAttacking
                    ? Math.sin(combinedAttackPhase * Math.PI) * -2.2
                    : Math.sin(liveNow / 310) * -0.8;
              const petDrawY = FLOOR_Y - 19 + petHop;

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

              const monsterX = isCurrent || (!active && roomIdx === 0) ? cx + 12 : cx - 10;
              const monsterLunge =
                isCurrent && isMonsterAttacking ? Math.sin(enemyAttackPhase * Math.PI) * -6.5 : 0;
              const monsterHoverBob =
                roomIdx % 4 === 2 && !isCleared
                  ? Math.sin(liveNow / 200 + roomIdx) * 2.2
                  : !isCleared
                    ? Math.sin(liveNow / 480 + roomIdx * 1.4) * 0.6
                    : 0;

              const monsterCenterX = monsterX + 10;
              const monsterCenterY = FLOOR_Y - 11;

              return (
                <g key={roomIdx}>
                  {/* Stone Arch Pillar Separator with Capital & Base Plinth */}
                  {slotIdx > 0 && (
                    <g>
                      <rect x={rx - 3} y="22" width="6" height={FLOOR_Y - 22} fill={dungeonBiome.pillarBase} />
                      <rect x={rx - 1} y="22" width="2" height={FLOOR_Y - 22} fill={dungeonBiome.pillarHighlight} />
                      <rect x={rx - 5} y="22" width="10" height="4" fill={dungeonBiome.pillarHighlight} />
                      <rect x={rx - 5} y={FLOOR_Y - 4} width="10" height="4" fill={dungeonBiome.pillarBase} />
                      {/* Hanging Chamber Banner / Sconce Accent */}
                      <rect x={rx - 2} y="31" width="4" height="7" fill={dungeonBiome.accent} opacity="0.55" />
                      <rect x={rx - 1} y="38" width="2" height="2" fill={dungeonBiome.accent} opacity="0.4" />
                    </g>
                  )}

                  {/* Recessed Stone Archway Alcove in Chamber Background */}
                  <rect
                    x={cx - 18}
                    y="40"
                    width="36"
                    height={FLOOR_Y - 40}
                    fill="#09080f"
                    opacity="0.28"
                  />
                  <rect
                    x={cx - 14}
                    y="34"
                    width="28"
                    height="6"
                    fill="#09080f"
                    opacity="0.28"
                  />
                  <rect
                    x={cx - 18}
                    y="40"
                    width="2"
                    height={FLOOR_Y - 40}
                    fill={dungeonBiome.pillarBase}
                    opacity="0.35"
                  />
                  <rect
                    x={cx + 16}
                    y="40"
                    width="2"
                    height={FLOOR_Y - 40}
                    fill={dungeonBiome.pillarBase}
                    opacity="0.35"
                  />

                  {/* Subtle Floor Props per Chamber */}
                  <g opacity="0.55">
                    <rect x={rx + 10} y={FLOOR_Y - 2} width="3" height="2" fill={dungeonBiome.floorTrim} />
                    <rect x={rx + chamberWidth - 18} y={FLOOR_Y - 2} width="4" height="2" fill={dungeonBiome.pillarBase} />
                    {roomIdx % 2 === 1 && (
                      <rect x={cx - 6} y={FLOOR_Y + 2} width="6" height="1.5" fill={dungeonBiome.accent} opacity="0.35" />
                    )}
                  </g>

                  {/* Drifting Ambient Dust / Mana Motes */}
                  {active && !isComplete && (
                    <g opacity="0.45">
                      <circle
                        cx={cx - 16 + Math.sin(liveNow / 950 + roomIdx) * 8}
                        cy={56 + ((liveNow / 75 + roomIdx * 19) % 42)}
                        r="1"
                        fill={dungeonBiome.accent}
                      />
                      <circle
                        cx={cx + 18 + Math.cos(liveNow / 1100 + roomIdx) * 7}
                        cy={48 + ((liveNow / 95 + roomIdx * 29) % 48)}
                        r="0.9"
                        fill="#ffffff"
                      />
                    </g>
                  )}

                  {/* Active Chamber Subtle Spotlight */}
                  {(isCurrent || (isFinalVault && isComplete)) && (
                    <rect
                      x={rx + 2}
                      y="22"
                      width={chamberWidth - 4}
                      height={FLOOR_Y - 22}
                      fill={
                        isCampfireRest
                          ? '#f97316'
                          : isFinalVault && isComplete
                            ? '#facc15'
                            : dungeonBiome.spotlightFill
                      }
                      opacity={isCampfireRest ? '0.09' : isFinalVault && isComplete ? '0.09' : '0.07'}
                    />
                  )}

                  {/* Wall Torch with Iron Bracket & Dual Glow */}
                  <rect x={cx - 3} y="37" width="6" height="2" fill="#52525b" />
                  <rect x={cx - 1} y="34" width="2" height="10" fill={dungeonBiome.torchPole} />
                  {torchLit ? (
                    <>
                      <circle cx={cx} cy="32" r="15" fill={dungeonBiome.torchOuter} opacity="0.11" />
                      <circle cx={cx} cy="32" r="8" fill={dungeonBiome.torchInner} opacity="0.14" />
                      <rect x={cx - 2} y="29" width="4" height="5" fill={dungeonBiome.torchOuter} />
                      <rect
                        x={cx - 1}
                        y={30 + Math.sin(liveNow / 140 + roomIdx) * 0.7}
                        width="2"
                        height="3"
                        fill={dungeonBiome.torchInner}
                      />
                    </>
                  ) : (
                    <rect x={cx - 2} y="32" width="4" height="2" fill="#3f3f46" />
                  )}

                  {/* Campfire Rest OR Monster OR Final Vault Treasure Chest */}
                  {isCampfireRest && isCurrent ? (
                    <PixelDungeonCampfire x={Math.round(cx + 4)} floorY={FLOOR_Y} liveNow={liveNow} />
                  ) : isFinalVault ? (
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

                  {/* Hero Sprite + Active Pet Companion + Animated Equipped Weapon */}
                  {((active && roomIdx === currentRoomIndex) || (!active && roomIdx === 0)) && (
                    <g>
                      {/* Active Pet Companion */}
                      {petSpriteData && (
                        <g>
                          <rect
                            x={petDrawX + 3}
                            y={FLOOR_Y - 1}
                            width="12"
                            height="2"
                            fill="#0b0912"
                            opacity="0.55"
                          />
                          <g transform={`translate(${petDrawX}, ${petDrawY}) scale(0.8)`}>
                            <g dangerouslySetInnerHTML={{ __html: petSpriteData.rects }} />
                          </g>
                          {/* Pet 2-Room Bonus Floating Popup */}
                          {petBonusPopups.map((pp) => {
                            const pt = (liveNow - pp.startedAt) / 2600;
                            if (pt < 0 || pt > 1) return null;
                            return (
                              <g key={pp.id} opacity={pt < 0.7 ? 1 : Math.max(0, 1 - (pt - 0.7) * 3.3)}>
                                <rect
                                  x={petDrawX + 1}
                                  y={Math.round(petDrawY - 6 - pt * 14)}
                                  width="2"
                                  height="2"
                                  fill="#fef08a"
                                />
                                <rect
                                  x={petDrawX + 15}
                                  y={Math.round(petDrawY - 9 - pt * 12)}
                                  width="2"
                                  height="2"
                                  fill="#67e8f9"
                                />
                                <g transform={`translate(${petDrawX + 9}, ${Math.round(petDrawY - 6 - pt * 16)})`}>
                                  <text
                                    x="-3.5"
                                    y="2.5"
                                    textAnchor="middle"
                                    fill={pp.color}
                                    stroke="#09090d"
                                    strokeWidth="1.4"
                                    paintOrder="stroke"
                                    fontSize="7"
                                    fontWeight="800"
                                  >
                                    {pp.label}
                                  </text>
                                  {pp.kind === 'gold' ? (
                                    <circle cx="5.5" cy="0" r="2.7" fill="#fde047" stroke="#6b3e07" strokeWidth="0.7" />
                                  ) : pp.kind === 'dmg' ? (
                                    <path
                                      d="M3.2 2.4L7.8 -2.2M4.4 0.8L6.2 2.6"
                                      stroke="#fb923c"
                                      strokeWidth="1.4"
                                      strokeLinecap="round"
                                    />
                                  ) : (
                                    <path
                                      d="M5.5 2.7L3.1 0.3C2.5 -0.3 2.5 -1.3 3.2 -1.9C3.8 -2.5 4.8 -2.3 5.5 -1.5C6.2 -2.3 7.2 -2.5 7.8 -1.9C8.5 -1.3 8.5 -0.3 7.9 0.3L5.5 2.7Z"
                                      fill="#5ce09e"
                                      stroke="#09090d"
                                      strokeWidth="0.6"
                                    />
                                  )}
                                </g>
                              </g>
                            );
                          })}
                        </g>
                      )}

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
                        idleSway={weaponIdleSway}
                      />
                    </g>
                  )}

                  {/* Active Chamber Class Attack + Boss-Style Impact Frames */}
                  {active && isCurrent && !isFinalVault && !isCampfireRest && (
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

        {/* Left-Aligned Live Countdown, Subtitle & Clean Progress Bar */}
        <div className="mt-4 flex flex-col items-start gap-3 text-left">
          <div className="w-full">
            <p className="font-mono-num text-4xl font-bold tracking-tight text-[#f5f5f7]">
              {formatClock(remainingSec)}
            </p>
            <p className="font-mono-num mt-1 text-xs text-[#8e8e93]">
              {!active
                ? isPomodoro
                  ? de
                    ? `${totalRooms} Kammern in 25+5m Blöcken · Truhe am Ziel`
                    : `${totalRooms} Chambers in 25+5m blocks · Chest at goal`
                  : de
                    ? `${totalRooms} Kammern · Truhe am Ziel`
                    : `${totalRooms} Chambers · Treasure Chest at goal`
                : isComplete
                  ? de
                    ? 'Dungeon abgeschlossen — klicke auf die Truhe oder den Button!'
                    : 'Dungeon cleared — tap the chest or button to open!'
                  : isCampfireRest
                    ? de
                      ? `Lagerfeuer-Rast (Pause) · Weiter in ${formatClock(secToNextRoom)}`
                      : `Campfire Rest (Break) · Next block in ${formatClock(secToNextRoom)}`
                    : de
                      ? `Kammer ${currentRoomIndex + 1}/${totalRooms} (${currentMonsterName}) · Nächste in ${formatClock(secToNextRoom)}`
                      : `Chamber ${currentRoomIndex + 1}/${totalRooms} (${currentMonsterName}) · Next in ${formatClock(secToNextRoom)}`}
            </p>
          </div>

          {active && (
            <div className="w-full space-y-1.5">
              <div className="flex items-center justify-between text-[11px] font-semibold text-[#a1a1aa]">
                <span>{de ? 'Dungeon-Fortschritt' : 'Dungeon Progress'}</span>
                <span className="font-mono-num text-[#5eead4]">{overallPct}%</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full border border-white/[0.06] bg-[#0e1015]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#0ea5e9] via-[#2dd4bf] to-[#34d399] shadow-[0_0_12px_rgba(45,212,191,0.32)] transition-all duration-500"
                  style={{ width: `${overallPct}%` }}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Compact Ambient Music Mini-Player */}
      <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/[0.07] bg-[#18181b] px-3.5 py-2.5">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <div className="h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-white/[0.1] bg-[#111114]">
            <SoundscapeCoverArt trackId={ambientTrack.id} />
          </div>
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-[#f5f5f7]">
              {de ? ambientTrack.nameDe : ambientTrack.name}
            </p>
            <p className="font-mono-num truncate text-[11px] text-[#8e8e93]">
              {ambientIdx + 1}/{AMBIENT_SOUNDSCAPES.length} ·{' '}
              {de ? ambientTrack.subtitleDe : ambientTrack.subtitle}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={() => stepAmbientTrack(-1)}
            aria-label={de ? 'Vorheriger Track' : 'Previous track'}
            className="grid h-9 w-9 place-items-center rounded-full text-[#8e8e93] transition-colors hover:bg-white/[0.06] hover:text-[#f5f5f7]"
          >
            <SkipBack className="h-4 w-4 fill-current" />
          </button>
          <button
            type="button"
            onClick={() => {
              unlockAudio();
              onToggleAmbient(!ambientEnabled);
            }}
            aria-label={
              ambientEnabled
                ? de
                  ? 'Musik pausieren'
                  : 'Pause music'
                : de
                  ? 'Musik abspielen'
                  : 'Play music'
            }
            className="grid h-9 w-9 place-items-center rounded-full bg-[#f5f5f7] text-[#111113] transition-transform hover:scale-105 hover:bg-white active:scale-95"
          >
            {ambientEnabled ? (
              <Pause className="h-4 w-4 fill-current" />
            ) : (
              <Play className="ml-0.5 h-4 w-4 fill-current" />
            )}
          </button>
          <button
            type="button"
            onClick={() => stepAmbientTrack(1)}
            aria-label={de ? 'Nächster Track' : 'Next track'}
            className="grid h-9 w-9 place-items-center rounded-full text-[#8e8e93] transition-colors hover:bg-white/[0.06] hover:text-[#f5f5f7]"
          >
            <SkipForward className="h-4 w-4 fill-current" />
          </button>
        </div>
      </div>

      {/* Pre-Run Setup OR Active Run Action Panel */}
      {!active ? (
        <div className="space-y-4 rounded-2xl border border-white/[0.07] bg-[#18181b] p-4 sm:p-5">
          {/* Focus Mode Toggle: Classic vs Pomodoro 25+5 */}
          <div>
            <p className="mb-2 text-xs font-semibold text-[#d1d1d6]">
              {de ? 'Fokus-Rhythmus' : 'Focus Rhythm'}
            </p>
            <div className="grid grid-cols-2 gap-1 rounded-xl border border-white/[0.08] bg-[#111114] p-1">
              <button
                type="button"
                onClick={() => {
                  setPomodoroSetup(false);
                  if (!DURATION_OPTIONS.includes(selectedDuration as (typeof DURATION_OPTIONS)[number])) {
                    setSelectedDuration(25);
                  }
                }}
                className={`min-h-[40px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  !pomodoroSetup
                    ? 'bg-[#f5f5f7] text-[#111113]'
                    : 'text-[#8e8e93] hover:text-[#f5f5f7]'
                }`}
              >
                {de ? 'Klassisch · Durchgehend' : 'Classic · Continuous'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setPomodoroSetup(true);
                  if (!POMODORO_OPTIONS.includes(selectedDuration as (typeof POMODORO_OPTIONS)[number])) {
                    setSelectedDuration(30);
                  }
                }}
                className={`min-h-[40px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  pomodoroSetup
                    ? 'bg-[#f5f5f7] text-[#111113]'
                    : 'text-[#8e8e93] hover:text-[#f5f5f7]'
                }`}
              >
                {de ? 'Pomodoro · 25m + 5m Rast' : 'Pomodoro · 25m + 5m Rest'}
              </button>
            </div>
          </div>

          <div>
            <p className="mb-2 text-xs font-semibold text-[#d1d1d6]">
              {pomodoroSetup
                ? de
                  ? 'Intervalle wählen (25 Min Fokus + 5 Min Lagerfeuer-Rast)'
                  : 'Select Intervals (25m Focus + 5m Campfire Rest)'
                : de
                  ? 'Dungeon-Länge wählen (1 Kammer / 5 Min)'
                  : 'Select Dungeon Length (1 room per 5 min)'}
            </p>
            <div
              className={`grid gap-2 ${
                pomodoroSetup ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-3 sm:grid-cols-6'
              }`}
            >
              {(pomodoroSetup ? POMODORO_OPTIONS : DURATION_OPTIONS).map((min) => {
                const rooms = pomodoroSetup ? Math.round((min / 30) * 5) : Math.floor(min / 5);
                const cycles = Math.round(min / 30);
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
                      {pomodoroSetup
                        ? `${cycles}×25+5m · ${rooms}R`
                        : `${rooms} ${de ? 'Kammern' : 'Rooms'}`}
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

          <div className="space-y-1.5 rounded-xl border border-white/[0.06] bg-[#121216] px-3.5 py-2.5 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 text-[#a1a1aa]">
                <PixelChestBadgeIcon />
                {de ? 'Truhen-Belohnung:' : 'Chest Reward:'}
              </span>
              <span className="font-mono-num font-semibold text-[#f5f5f7]">
                <RewardList
                  iconClassName="h-3.5 w-3.5"
                  items={
                    [
                      { kind: 'xp', value: `+${previewRewards.xp}` },
                      { kind: 'gold', value: `+${previewRewards.gold}` },
                      { kind: 'dmg', value: `+${previewRewards.dmg}` },
                      ...(previewRewards.treats > 0
                        ? [{ kind: 'treats' as const, value: `+${previewRewards.treats}` }]
                        : []),
                    ] as RewardChipItem[]
                  }
                />
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleBegin}
            className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#f5f5f7] px-6 py-3 text-sm font-semibold text-[#111113] transition-colors hover:bg-white"
          >
            <Play className="h-4 w-4 fill-current" />
            {pomodoroSetup
              ? de
                ? 'Pomodoro-Dungeon starten'
                : 'Start Pomodoro Dungeon'
              : de
                ? 'Dungeon betreten'
                : 'Enter Dungeon'}
          </button>
        </div>
      ) : (
        <div className="space-y-3 rounded-2xl border border-white/[0.07] bg-[#18181b] p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-[#a1a1aa]">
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
    </section>
  );
}
