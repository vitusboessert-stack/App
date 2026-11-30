import { useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  Compass,
  Crown,
  Eye,
  Flame,
  Lock,
  MapPin,
  Shield,
  Sparkles,
  Swords,
  Tag,
  Trophy,
  X,
} from 'lucide-react';
import {
  COSMETICS,
  getActiveSeason,
  HOME_FURNITURE,
  HOME_MASTERWORKS,
  HOME_ROOMS,
  HOME_TROPHIES,
  ITEMS,
  WORLD_MAPS,
  WORLD_REGIONS,
  type AtmosphereOverride,
  type HeroSave,
  type HomeRoomId,
  type WorldMapId,
} from '../types/arcana';
import {
  ATMOSPHERE_PRESETS,
  useAtmosphere,
} from '../engine/atmosphere';
import {
  canScoutRegionToday,
  getActiveStoryArc,
  getBossMechanicInfo,
  getDiscountedCost,
  getHeroExplorationPower,
  getHeroMaxStreak,
  getHeroStatSum,
  getHomeBonuses,
  getHomeMasterworkProgress,
  getMaxDomainLevel,
  getNextAscensionCost,
  getRegionMastery,
  getRegionTrialThreshold,
  getStoryArcDef,
  isMapUnlocked,
  isRegionUnlocked,
  type RegionEncounterResult,
} from '../engine/game';
import { getT } from '../i18n/translations';
import { buildHeroSpriteLayers } from '../sprites/heroSprite';
import { buildPetSprite } from '../sprites/worldSprites';
import { BossSprite, HomeFurnitureIcon, HomeRoomIcon } from './PixelSprite';
import {
  FormattedRewardText,
  RewardList,
  RewardValue,
  type RewardChipItem,
} from './RewardIcons';

function hash2d(x: number, y: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

interface MapTile {
  x: number;
  y: number;
  fill: string;
}

const MAP_COLS = 64;
const MAP_ROWS = 36;
const CELL = 8;
const MAP_OFFSET_X = 16;
const MAP_OFFSET_Y = 16;

function buildMinecraftTerrain(): {
  tiles: MapTile[];
  canopy: MapTile[];
  villages: MapTile[];
} {
  const tiles: MapTile[] = [];
  const canopy: MapTile[] = [];
  const villages: MapTile[] = [];

  // River centerline X per row (in tile cols)
  const riverCol = (r: number) => {
    if (r < 8) return 38 - r * 0.45;
    if (r < 20) return 34.4 + Math.sin((r - 8) * 0.25) * 2.2;
    return 36.8 + (r - 20) * 0.42;
  };

  const villageCenters: [number, number][] = [
    [18, 15],
    [21, 13],
    [24, 15],
    [20, 17],
    [25, 17],
    [16, 17],
  ];

  const castleBlocks: [number, number][] = [
    [43, 12],
    [44, 12],
    [45, 12],
    [43, 13],
    [45, 13],
    [43, 14],
    [44, 14],
    [45, 14],
  ];

  for (let r = 0; r < MAP_ROWS; r++) {
    const rCol = riverCol(r);
    for (let c = 0; c < MAP_COLS; c++) {
      const h = hash2d(c, r);
      const h2 = hash2d(c + 91, r + 47);
      const x = MAP_OFFSET_X + c * CELL;
      const y = MAP_OFFSET_Y + r * CELL;

      const distWoods = Math.hypot(c - 10, r - 24);
      const distVillage = Math.hypot(c - 21, r - 15);
      const distCatacomb = Math.hypot(c - 33, r - 25);
      const distKeep = Math.hypot(c - 44, r - 13);
      const distObservatory = Math.hypot(c - 54, r - 23);
      const distCitadel = Math.hypot(c - 55, r - 7);

      let fill = '#529332';

      // Biome base terrain
      if (distCitadel < 11 + h * 2.2) {
        // Obsidian Citadel volcanic basalt + lava cracks
        if (h < 0.14 && distCitadel < 7) {
          fill = h2 > 0.5 ? '#eb5e28' : '#f7a22d';
        } else if (h < 0.45) {
          fill = '#25212d';
        } else if (h < 0.78) {
          fill = '#322b3d';
        } else {
          fill = '#40364d';
        }
      } else if (distObservatory < 10 + h * 1.8) {
        // Astral Observatory alpine crystal ridges
        if (h < 0.25) fill = '#355370';
        else if (h < 0.6) fill = '#446b8f';
        else if (h < 0.88) fill = '#5886ad';
        else fill = '#7ab2de';
      } else if (c >= rCol + 1.4) {
        // Eastern Sunspire sand / limestone plateau (matches Minecraft desert palette)
        if (distKeep < 6) {
          fill = h > 0.5 ? '#d9cc96' : '#ccc088';
        } else if (h < 0.35) {
          fill = '#dfd49f';
        } else if (h < 0.72) {
          fill = '#d5c68c';
        } else if (h < 0.92) {
          fill = '#cbb97e';
        } else {
          fill = '#bfb075';
        }
      } else if (distCatacomb < 8.5 + h * 1.5) {
        // Moss Catacombs mossy stone ruins
        if (h < 0.35) fill = '#455442';
        else if (h < 0.68) fill = '#566951';
        else if (h < 0.88) fill = '#63755c';
        else fill = '#4c5259';
      } else {
        // Western green forest & meadow plains
        if (h < 0.28) fill = '#48852b';
        else if (h < 0.62) fill = '#559933';
        else if (h < 0.88) fill = '#62a83d';
        else fill = '#72b84a';
      }

      // Winding river & shoreline banks
      const riverDist = Math.abs(c - rCol);
      const riverWidth = r > 22 && r < 27 ? 2.2 : 1.55;
      if (riverDist < riverWidth) {
        fill = h < 0.35 ? '#2045cc' : h < 0.78 ? '#2b58eb' : '#4070f5';
      } else if (riverDist < riverWidth + 0.9 && c >= rCol) {
        fill = '#d2c793';
      } else if (riverDist < riverWidth + 0.85 && c < rCol) {
        fill = '#5f9446';
      }

      // Pixel dirt roads connecting regions
      const onWestRoad =
        (Math.abs(r - (24 - (c - 10) * 0.7)) < 0.75 && c >= 10 && c <= 22) ||
        (Math.abs(r - (15 + (c - 22) * 0.85)) < 0.7 && c >= 22 && c <= 33) ||
        (Math.abs(r - (15 - (c - 22) * 0.14)) < 0.7 && c >= 22 && c <= 44);
      if (onWestRoad && riverDist >= riverWidth) {
        fill = h > 0.5 ? '#7a593a' : '#694b30';
      }
      // Wooden bridge over the river around row 13-14
      if (r >= 13 && r <= 14 && riverDist <= riverWidth + 0.8) {
        fill = (c + r) % 2 === 0 ? '#8c6239' : '#a37648';
      }

      tiles.push({ x, y, fill });

      // Dense Minecraft tree canopies (dark emerald pixel clusters in forest/plains)
      const isRoadOrWater = onWestRoad || riverDist < riverWidth + 1.1;
      if (
        !isRoadOrWater &&
        c < rCol - 1 &&
        distVillage > 4.5 &&
        distCatacomb > 5 &&
        ((distWoods < 13 && h2 > 0.44) || (h2 > 0.72 && r > 4))
      ) {
        canopy.push({
          x,
          y,
          fill: h < 0.33 ? '#1e4a16' : h < 0.72 ? '#295e1e' : '#357326',
        });
      }
    }
  }

  // Oakhaven terracotta village cottages (matches orange roof squares in Minecraft screenshot)
  for (const [vc, vr] of villageCenters) {
    const vx = MAP_OFFSET_X + vc * CELL;
    const vy = MAP_OFFSET_Y + vr * CELL;
    villages.push({ x: vx, y: vy, fill: '#b55422' });
    villages.push({ x: vx + CELL, y: vy, fill: '#cf6a2f' });
    villages.push({ x: vx, y: vy + CELL, fill: '#cf6a2f' });
    villages.push({ x: vx + CELL, y: vy + CELL, fill: '#e0823d' });
  }

  // Sunspire Keep stone castle walls + 4 corner towers
  for (const [kc, kr] of castleBlocks) {
    villages.push({
      x: MAP_OFFSET_X + kc * CELL,
      y: MAP_OFFSET_Y + kr * CELL,
      fill: (kc + kr) % 2 === 0 ? '#9da5b5' : '#7f8799',
    });
  }
  const keepTowers: [number, number][] = [
    [42, 11],
    [46, 11],
    [42, 15],
    [46, 15],
  ];
  for (const [tc, tr] of keepTowers) {
    villages.push({ x: MAP_OFFSET_X + tc * CELL, y: MAP_OFFSET_Y + tr * CELL, fill: '#b8c0d1' });
  }
  // Desert mesa rock spires east of Keep
  for (const [mc, mr] of [
    [49, 10],
    [50, 10],
    [49, 11],
    [51, 14],
  ] as [number, number][]) {
    villages.push({ x: MAP_OFFSET_X + mc * CELL, y: MAP_OFFSET_Y + mr * CELL, fill: '#b58a57' });
  }

  // Oakhaven central well, river dock & moored boat
  villages.push({ x: MAP_OFFSET_X + 20 * CELL, y: MAP_OFFSET_Y + 15 * CELL, fill: '#4f79b8' });
  villages.push({ x: MAP_OFFSET_X + 32 * CELL, y: MAP_OFFSET_Y + 16 * CELL, fill: '#8c6239' });
  villages.push({ x: MAP_OFFSET_X + 33 * CELL, y: MAP_OFFSET_Y + 16 * CELL, fill: '#a37648' });
  villages.push({ x: MAP_OFFSET_X + 34 * CELL, y: MAP_OFFSET_Y + 17 * CELL, fill: '#754c29' });

  // Whispering Woods monolith stones & warm camp ember
  for (const [sc, sr] of [
    [8, 25],
    [12, 25],
    [10, 27],
  ] as [number, number][]) {
    villages.push({ x: MAP_OFFSET_X + sc * CELL, y: MAP_OFFSET_Y + sr * CELL, fill: '#7b878c' });
  }
  villages.push({ x: MAP_OFFSET_X + 11 * CELL, y: MAP_OFFSET_Y + 23 * CELL, fill: '#ff8d36' });

  // Moss Catacombs stone crypt archway & glowing violet torches
  villages.push({ x: MAP_OFFSET_X + 32 * CELL, y: MAP_OFFSET_Y + 24 * CELL, fill: '#6c737d' });
  villages.push({ x: MAP_OFFSET_X + 33 * CELL, y: MAP_OFFSET_Y + 24 * CELL, fill: '#474c54' });
  villages.push({ x: MAP_OFFSET_X + 34 * CELL, y: MAP_OFFSET_Y + 24 * CELL, fill: '#6c737d' });
  villages.push({ x: MAP_OFFSET_X + 31 * CELL, y: MAP_OFFSET_Y + 25 * CELL, fill: '#c084fc' });
  villages.push({ x: MAP_OFFSET_X + 35 * CELL, y: MAP_OFFSET_Y + 25 * CELL, fill: '#c084fc' });

  // Astral Observatory snow-capped peaks, azure dome & star crystals
  for (const [ac, ar] of [
    [51, 20],
    [52, 19],
    [53, 20],
    [56, 20],
    [57, 21],
  ] as [number, number][]) {
    villages.push({
      x: MAP_OFFSET_X + ac * CELL,
      y: MAP_OFFSET_Y + ar * CELL,
      fill: ar === 19 ? '#e2f1ff' : '#b6d6f2',
    });
  }
  villages.push({ x: MAP_OFFSET_X + 54 * CELL, y: MAP_OFFSET_Y + 22 * CELL, fill: '#90d5ff' });
  villages.push({ x: MAP_OFFSET_X + 55 * CELL, y: MAP_OFFSET_Y + 22 * CELL, fill: '#5fb3f0' });
  villages.push({ x: MAP_OFFSET_X + 52 * CELL, y: MAP_OFFSET_Y + 24 * CELL, fill: '#c4f1ff' });

  // Obsidian Citadel dark fortress gate, lava channel, bridge & jagged spires
  for (const [lc, lr] of [
    [51, 7],
    [52, 8],
    [53, 9],
    [56, 9],
    [57, 10],
  ] as [number, number][]) {
    villages.push({ x: MAP_OFFSET_X + lc * CELL, y: MAP_OFFSET_Y + lr * CELL, fill: '#f77f2d' });
  }
  for (const [oc, or] of [
    [53, 5],
    [57, 5],
    [58, 7],
  ] as [number, number][]) {
    villages.push({ x: MAP_OFFSET_X + oc * CELL, y: MAP_OFFSET_Y + or * CELL, fill: '#4e3f63' });
  }
  villages.push({ x: MAP_OFFSET_X + 53 * CELL, y: MAP_OFFSET_Y + 8 * CELL, fill: '#2a2236' });
  villages.push({ x: MAP_OFFSET_X + 55 * CELL, y: MAP_OFFSET_Y + 8 * CELL, fill: '#524066' });
  villages.push({ x: MAP_OFFSET_X + 54 * CELL, y: MAP_OFFSET_Y + 8 * CELL, fill: '#ff8d36' });

  return { tiles, canopy, villages };
}

function buildFrostfangTerrain(): {
  tiles: MapTile[];
  canopy: MapTile[];
  villages: MapTile[];
} {
  const tiles: MapTile[] = [];
  const canopy: MapTile[] = [];
  const villages: MapTile[] = [];

  for (let r = 0; r < MAP_ROWS; r++) {
    for (let c = 0; c < MAP_COLS; c++) {
      const h = hash2d(c + 137, r + 59);
      const h2 = hash2d(c + 211, r + 97);
      const x = MAP_OFFSET_X + c * CELL;
      const y = MAP_OFFSET_Y + r * CELL;

      const distPort = Math.hypot(c - 10, r - 25);
      const distReef = Math.hypot(c - 21, r - 15);
      const distGlacier = Math.hypot(c - 32, r - 24);
      const distBeacon = Math.hypot(c - 42, r - 12);
      const distAtoll = Math.hypot(c - 53, r - 24);
      const distValkyrie = Math.hypot(c - 54, r - 8);

      // Deep arctic ocean base
      let fill = h < 0.35 ? '#0f2847' : h < 0.72 ? '#14355c' : '#1b4475';

      // Swirling Siren Reef whirlpool rings
      if (distReef < 7.2) {
        const ring = Math.abs(distReef - 3.6);
        if (distReef < 2.2) {
          fill = '#081529';
        } else if (ring < 1.0) {
          fill = '#3b82b8';
        } else if (distReef > 4.6 && distReef < 6.4 && h > 0.45) {
          fill = '#3f4859';
        }
      }

      // Glacial & volcanic islands
      if (distValkyrie < 8.5 + h * 1.4) {
        if (h < 0.28) fill = '#8abbe3';
        else if (h < 0.65) fill = '#b8dcf7';
        else fill = '#e2f2ff';
      } else if (distAtoll < 7.5 + h * 1.3) {
        // Volcanic geothermal oasis in permafrost
        if (distAtoll < 3.4) {
          fill = h < 0.4 ? '#238a72' : '#32ab89';
        } else if (distAtoll < 5.6) {
          fill = h < 0.5 ? '#353842' : '#4a4e5c';
        } else {
          fill = '#b6d2e8';
        }
      } else if (distBeacon < 6.6 + h * 1.2) {
        fill = h < 0.42 ? '#4d5d73' : h < 0.78 ? '#72859e' : '#c8dfef';
      } else if (distGlacier < 7.6 + h * 1.4) {
        fill = h < 0.3 ? '#3b73a8' : h < 0.72 ? '#5e9ad1' : '#a8d5f7';
      } else if (distPort < 7.8 + h * 1.3) {
        fill = h < 0.35 ? '#4c5766' : h < 0.7 ? '#8ca0b5' : '#d2e6f5';
      } else if (h2 > 0.87 && r > 4 && r < 31) {
        // Drifting sea ice floes
        fill = h > 0.5 ? '#c7e4fa' : '#9cc4e4';
      }

      // Shimmering aurora band across upper northern sky/water
      if (r >= 1 && r <= 3 && ((c + r) % 3 === 0 || h > 0.6)) {
        fill = h2 > 0.5 ? '#26786b' : '#2d5c8f';
      }

      tiles.push({ x, y, fill });

      // Frost pine trees around Frosthaven Port
      if (distPort > 2.5 && distPort < 6.5 && h2 > 0.52) {
        canopy.push({ x, y, fill: h > 0.5 ? '#1f453e' : '#2d5e54' });
      }
    }
  }

  // Frosthaven timber piers & warm amber tavern roofs
  for (const [vc, vr] of [
    [9, 24], [11, 24], [10, 26], [13, 25],
  ] as [number, number][]) {
    villages.push({ x: MAP_OFFSET_X + vc * CELL, y: MAP_OFFSET_Y + vr * CELL, fill: '#966336' });
  }
  villages.push({ x: MAP_OFFSET_X + 10 * CELL, y: MAP_OFFSET_Y + 25 * CELL, fill: '#f59e0b' });
  // Viking Longships with crimson/cream striped sails
  for (const [sc, sr] of [
    [15, 22], [16, 22], [25, 17],
  ] as [number, number][]) {
    villages.push({ x: MAP_OFFSET_X + sc * CELL, y: MAP_OFFSET_Y + sr * CELL, fill: '#6b4226' });
    villages.push({ x: MAP_OFFSET_X + sc * CELL, y: MAP_OFFSET_Y + (sr - 1) * CELL, fill: '#dc2626' });
  }

  // Siren Reef shattered masts
  for (const [rc, rr] of [
    [19, 14], [23, 16], [20, 17],
  ] as [number, number][]) {
    villages.push({ x: MAP_OFFSET_X + rc * CELL, y: MAP_OFFSET_Y + rr * CELL, fill: '#7a5a42' });
  }

  // Glacier Spire crystalline battlements
  for (const [gc, gr] of [
    [30, 23], [31, 22], [32, 22], [33, 23], [31, 24], [32, 24],
  ] as [number, number][]) {
    villages.push({ x: MAP_OFFSET_X + gc * CELL, y: MAP_OFFSET_Y + gr * CELL, fill: '#bae6fd' });
  }

  // Tempest Beacon lighthouse & golden beacon rays
  villages.push({ x: MAP_OFFSET_X + 42 * CELL, y: MAP_OFFSET_Y + 12 * CELL, fill: '#e5e7eb' });
  villages.push({ x: MAP_OFFSET_X + 42 * CELL, y: MAP_OFFSET_Y + 11 * CELL, fill: '#fde047' });
  villages.push({ x: MAP_OFFSET_X + 43 * CELL, y: MAP_OFFSET_Y + 11 * CELL, fill: '#fef08a' });
  villages.push({ x: MAP_OFFSET_X + 41 * CELL, y: MAP_OFFSET_Y + 11 * CELL, fill: '#fef08a' });

  // Wyrmbone Atoll colossal bleached fossil ribs
  for (const [wc, wr] of [
    [50, 22], [51, 21], [53, 21], [55, 22], [51, 26], [54, 26],
  ] as [number, number][]) {
    villages.push({ x: MAP_OFFSET_X + wc * CELL, y: MAP_OFFSET_Y + wr * CELL, fill: '#f3efe4' });
  }

  // Valkyrie Bastion frost citadel towers
  for (const [kc, kr] of [
    [52, 7], [56, 7], [53, 8], [55, 8], [54, 6],
  ] as [number, number][]) {
    villages.push({ x: MAP_OFFSET_X + kc * CELL, y: MAP_OFFSET_Y + kr * CELL, fill: '#67e8f9' });
  }

  return { tiles, canopy, villages };
}

function buildAetheriumTerrain(): {
  tiles: MapTile[];
  canopy: MapTile[];
  villages: MapTile[];
} {
  const tiles: MapTile[] = [];
  const canopy: MapTile[] = [];
  const villages: MapTile[] = [];

  for (let r = 0; r < MAP_ROWS; r++) {
    for (let c = 0; c < MAP_COLS; c++) {
      const h = hash2d(c + 307, r + 149);
      const h2 = hash2d(c + 409, r + 233);
      const x = MAP_OFFSET_X + c * CELL;
      const y = MAP_OFFSET_Y + r * CELL;

      const distGate = Math.hypot(c - 11, r - 24);
      const distForge = Math.hypot(c - 22, r - 13);
      const distChrono = Math.hypot(c - 33, r - 24);
      const distVoid = Math.hypot(c - 43, r - 12);
      const distEclipse = Math.hypot(c - 53, r - 24);
      const distApex = Math.hypot(c - 55, r - 8);

      // Deep astral cosmos void + nebula filaments
      const nebulaWave = Math.sin(c * 0.16 + r * 0.22);
      let fill = '#0b0917';
      if (nebulaWave > 0.48) {
        fill = h > 0.5 ? '#1b1438' : '#251a4a';
      } else if (nebulaWave < -0.52) {
        fill = h > 0.5 ? '#121933' : '#182245';
      } else if (h2 > 0.92) {
        fill = '#4c3e7d';
      }

      // Floating islands & cosmic constructs
      if (distApex < 7.2 + h * 1.2) {
        fill = distApex < 3.8 ? '#facc15' : h < 0.5 ? '#5b3c88' : '#8b5cf6';
      } else if (distEclipse < 7.4 + h * 1.3) {
        if (distEclipse < 3.6) {
          fill = h < 0.5 ? '#be123c' : '#fb7185';
        } else {
          fill = h < 0.5 ? '#261421' : '#3d1b2c';
        }
      } else if (distVoid < 7.2) {
        if (distVoid < 2.2) {
          fill = '#030208';
        } else if (distVoid < 4.0) {
          fill = '#7c3aed';
        } else {
          fill = h < 0.5 ? '#1c1830' : '#2f274d';
        }
      } else if (distChrono < 7.6) {
        if (Math.abs(distChrono - 4.8) < 1.1 || distChrono < 2.4) {
          fill = h > 0.4 ? '#d9a441' : '#f5cf6b';
        } else {
          fill = '#232036';
        }
      } else if (distForge < 7.2 + h * 1.2) {
        if (distForge < 3.2 || (Math.abs(c - 22) < 1.2 && r > 13 && r < 20)) {
          fill = h > 0.5 ? '#ea580c' : '#fb923c';
        } else {
          fill = h < 0.5 ? '#2d242b' : '#42333e';
        }
      } else if (distGate < 7.4 + h * 1.2) {
        fill = h < 0.35 ? '#3e2963' : h < 0.72 ? '#593b8c' : '#8b5cf6';
      }

      tiles.push({ x, y, fill });

      // Twinkling star dust flecks across cosmic void
      if (
        distGate > 8 &&
        distForge > 8 &&
        distChrono > 8 &&
        distVoid > 8 &&
        distEclipse > 8 &&
        distApex > 8 &&
        h > 0.93
      ) {
        canopy.push({ x, y, fill: h2 > 0.5 ? '#e0e7ff' : '#c4b5fd' });
      }
    }
  }

  // Crystal Shattered Gate pylons
  for (const [gc, gr] of [
    [9, 23], [13, 23], [10, 22], [12, 22], [11, 21],
  ] as [number, number][]) {
    villages.push({ x: MAP_OFFSET_X + gc * CELL, y: MAP_OFFSET_Y + gr * CELL, fill: '#e879f9' });
  }

  // Starforge Crucible glowing golden anvil & forge walls
  for (const [fc, fr] of [
    [20, 12], [24, 12], [21, 14], [23, 14],
  ] as [number, number][]) {
    villages.push({ x: MAP_OFFSET_X + fc * CELL, y: MAP_OFFSET_Y + fr * CELL, fill: '#fde047' });
  }

  // Void Singularity obsidian ring monoliths
  for (const [vc, vr] of [
    [40, 10], [46, 10], [40, 14], [46, 14],
  ] as [number, number][]) {
    villages.push({ x: MAP_OFFSET_X + vc * CELL, y: MAP_OFFSET_Y + vr * CELL, fill: '#c4b5fd' });
  }

  // Eternity Apex radiant golden crown pillars
  for (const [ac, ar] of [
    [53, 6], [57, 6], [55, 5], [54, 9], [56, 9],
  ] as [number, number][]) {
    villages.push({ x: MAP_OFFSET_X + ac * CELL, y: MAP_OFFSET_Y + ar * CELL, fill: '#fef08a' });
  }

  return { tiles, canopy, villages };
}

function PixelBannerMarker({
  x,
  y,
  color,
  unlocked,
  selected,
  isCurrent,
  hasChest,
  biome,
  isStoryBoss = false,
}: {
  x: number;
  y: number;
  color: string;
  unlocked: boolean;
  selected: boolean;
  isCurrent: boolean;
  hasChest: boolean;
  biome: string;
  isStoryBoss?: boolean;
}) {
  const cloth = isStoryBoss
    ? unlocked
      ? '#b91c1c'
      : '#6b252c'
    : unlocked
      ? color
      : '#585c6b';
  const clothEdge = isStoryBoss ? '#ef4444' : unlocked ? '#ffffff' : '#9ca3af';

  return (
    <g>
      {/* Prominent ground beacon ring for Hero's Current Camp */}
      {isCurrent && (
        <g>
          <ellipse
            cx={x}
            cy={y + 1}
            rx={15}
            ry={6}
            fill="rgba(253, 224, 71, 0.16)"
            stroke="#fde047"
            strokeWidth="1.5"
          />
          <ellipse cx={x} cy={y + 1} rx={9} ry={3.2} fill="none" stroke="#ffffff" strokeWidth="1" />
        </g>
      )}

      {/* Selected reticle */}
      {selected && (
        <g>
          <rect
            x={x - 14}
            y={y - 27}
            width={28}
            height={30}
            fill="none"
            stroke="#ffe588"
            strokeWidth="1.6"
            strokeDasharray="3 2"
          />
        </g>
      )}

      {/* Ground shadow */}
      <rect x={x - 6} y={y - 1} width={12} height={3} fill="#0b0912" opacity="0.65" />

      {/* Banner Pole & Crossbar */}
      <rect x={x - 1.5} y={y - 23} width={3} height={23} fill="#0b0912" />
      <rect x={x - 0.5} y={y - 22} width={1.5} height={21} fill={isStoryBoss ? '#eab308' : '#a1774b'} />

      {/* Ornate Finial */}
      {isStoryBoss ? (
        <g>
          {/* Golden Boss Crown Horns on Top of Crossbar */}
          <rect x={x - 9} y={y - 24} width={18} height={3.5} fill="#0b0912" />
          <rect x={x - 8} y={y - 23} width={16} height={1.5} fill="#facc15" />
          <rect x={x - 9} y={y - 27} width={2.5} height={3} fill="#fde047" />
          <rect x={x + 6.5} y={y - 27} width={2.5} height={3} fill="#fde047" />
          <rect x={x - 2} y={y - 26} width={4} height={2} fill="#ef4444" />
        </g>
      ) : (
        <g>
          <rect x={x - 8} y={y - 23} width={16} height={3} fill="#0b0912" />
          <rect x={x - 7} y={y - 22} width={14} height={1.5} fill="#d4a36a" />
          <rect x={x - 1.5} y={y - 25} width={3} height={2} fill="#fde047" />
        </g>
      )}

      {/* Larger, Sharper Banner Cloth Silhouette */}
      <rect x={x - 7} y={y - 20} width={14} height={17} fill="#0b0912" />
      <rect x={x - 6} y={y - 19} width={12} height={15} fill={cloth} />
      {/* Swallowtail Notch Cutout at Bottom for Crisp Heraldic Shape */}
      <rect x={x - 2} y={y - 5} width={4} height={2} fill="#0b0912" />

      {/* Distinct Border Trim */}
      {isStoryBoss ? (
        <>
          <rect x={x - 6} y={y - 19} width={12} height={1.5} fill="#fde047" />
          <rect x={x - 6} y={y - 19} width={1.5} height={14} fill="#ef4444" />
          <rect x={x + 4.5} y={y - 19} width={1.5} height={14} fill="#7f1d1d" />
          <rect x={x - 6} y={y - 7} width={4} height={2} fill="#facc15" />
          <rect x={x + 2} y={y - 7} width={4} height={2} fill="#facc15" />
        </>
      ) : (
        <>
          <rect x={x - 6} y={y - 19} width={1.5} height={14} fill={clothEdge} opacity="0.32" />
          <rect x={x + 4.5} y={y - 19} width={1.5} height={14} fill="#0b0912" opacity="0.28" />
          <rect x={x - 6} y={y - 7} width={4} height={2} fill="#0b0912" opacity="0.24" />
          <rect x={x + 2} y={y - 7} width={4} height={2} fill="#0b0912" opacity="0.24" />
        </>
      )}

      {/* Banner Heraldic Pattern: Story Boss Skull AS the Banner Emblem, OR Clearer Biome Emblem */}
      {isStoryBoss ? (
        <g>
          {/* Crisp Pixel Boss Skull Woven Directly Onto the Banner */}
          <rect x={x - 4} y={y - 17} width={8} height={6} fill="#180a0e" />
          <rect x={x - 3} y={y - 16} width={6} height={5} fill="#fef2f2" />
          <rect x={x - 2} y={y - 14} width={1.5} height={2} fill="#dc2626" />
          <rect x={x + 0.5} y={y - 14} width={1.5} height={2} fill="#dc2626" />
          <rect x={x - 2} y={y - 11} width={4} height={2} fill="#fca5a5" />
          <rect x={x - 1} y={y - 10} width={1} height={1} fill="#180a0e" />
          <rect x={x + 0.5} y={y - 10} width={1} height={1} fill="#180a0e" />
        </g>
      ) : (
        <>
          {biome === 'Forest' && (
            <g>
              <rect x={x - 1} y={y - 17} width={2} height={2} fill="#ecfdf5" />
              <rect x={x - 3} y={y - 15} width={6} height={3} fill="#d1fae5" />
              <rect x={x - 4} y={y - 12} width={8} height={3} fill="#064e3b" />
              <rect x={x - 1} y={y - 9} width={2} height={3} fill="#3f2a1d" />
            </g>
          )}
          {biome === 'Village' && (
            <g>
              <rect x={x - 4} y={y - 15} width={8} height={2} fill="#451a03" />
              <rect x={x - 3} y={y - 13} width={6} height={5} fill="#fef3c7" />
              <rect x={x - 1} y={y - 11} width={2} height={3} fill="#f59e0b" />
            </g>
          )}
          {biome === 'Dungeon' && (
            <g>
              <rect x={x - 4} y={y - 16} width={8} height={8} fill="#181029" />
              <rect x={x - 2} y={y - 15} width={4} height={6} fill="#a855f7" />
              <rect x={x - 1} y={y - 14} width={2} height={4} fill="#f3e8ff" />
            </g>
          )}
          {biome === 'Castle' && (
            <g>
              <rect x={x - 4} y={y - 16} width={2} height={2} fill="#e2e8f0" />
              <rect x={x - 1} y={y - 16} width={2} height={2} fill="#e2e8f0" />
              <rect x={x + 2} y={y - 16} width={2} height={2} fill="#e2e8f0" />
              <rect x={x - 4} y={y - 14} width={8} height={6} fill="#1e293b" />
              <rect x={x - 1.5} y={y - 12} width={3} height={4} fill="#93c5fd" />
            </g>
          )}
          {biome === 'Sanctuary' && (
            <g>
              <rect x={x - 1} y={y - 17} width={2} height={9} fill="#ffffff" />
              <rect x={x - 4} y={y - 14} width={8} height={2.5} fill="#e0f2fe" />
              <rect x={x - 1.5} y={y - 14} width={3} height={2.5} fill="#fde047" />
            </g>
          )}
          {biome === 'Citadel' && (
            <g>
              <rect x={x - 3} y={y - 16} width={6} height={7} fill="#1e1121" />
              <rect x={x - 1.5} y={y - 15} width={3} height={5} fill="#fde047" />
              <rect x={x - 3} y={y - 11} width={6} height={1.5} fill="#f87171" />
            </g>
          )}
        </>
      )}

      {/* Unclaimed Discovery Chest Pixel Icon */}
      {unlocked && hasChest && (
        <g transform={`translate(${x + 8}, ${y - 16})`}>
          <rect x={0} y={0} width={8} height={7} fill="#0b0912" />
          <rect x={1} y={1} width={6} height={5} fill="#d98c2b" />
          <rect x={1} y={3} width={6} height={1} fill="#784414" />
          <rect x={3} y={2} width={2} height={2} fill="#ffe97d" />
        </g>
      )}

      {/* High-Visibility Player Locator Arrow Directly Above Current Camp Banner */}
      {isCurrent && (
        <g className="animate-map-beacon">
          <g transform={`translate(${x - 6}, ${y - 38})`}>
            <polygon
              points="6,12 0,4 3.5,4 3.5,0 8.5,0 8.5,4 12,4"
              fill="#ffffff"
              stroke="#0b0912"
              strokeWidth="1.8"
              strokeLinejoin="miter"
            />
            <polygon points="6,10 2.5,5 4.8,5 4.8,1.5 7.2,1.5 7.2,5 9.5,5" fill="#fde047" />
          </g>
        </g>
      )}
    </g>
  );
}

const DIFFICULTY_STYLES: Record<
  (typeof WORLD_REGIONS)[number]['difficulty'],
  { color: string; bg: string }
> = {
  Safe: { color: '#30d158', bg: 'rgba(48, 209, 88, 0.14)' },
  Guarded: { color: '#eab949', bg: 'rgba(234, 185, 73, 0.14)' },
  Perilous: { color: '#a78bfa', bg: 'rgba(167, 139, 250, 0.15)' },
  Deadly: { color: '#60a5fa', bg: 'rgba(96, 165, 250, 0.15)' },
  Mythic: { color: '#38bdf8', bg: 'rgba(56, 189, 248, 0.16)' },
  Abyssal: { color: '#fb923c', bg: 'rgba(251, 146, 60, 0.18)' },
};

const MAP_FRAME_PALETTES: Record<
  WorldMapId,
  { outer: string; inner: string; trim: string; core: string; grid: string; compassStroke: string }
> = {
  'map-1': {
    outer: '#c7ae82',
    inner: '#dec9a0',
    trim: '#9c8056',
    core: '#6b5538',
    grid: '#14111a',
    compassStroke: '#c7ae82',
  },
  'map-2': {
    outer: '#6a8fa8',
    inner: '#90b8d4',
    trim: '#416178',
    core: '#1d3245',
    grid: '#bae6fd',
    compassStroke: '#90b8d4',
  },
  'map-3': {
    outer: '#5e4985',
    inner: '#8267b3',
    trim: '#3a2b57',
    core: '#171126',
    grid: '#c4b5fd',
    compassStroke: '#c4b5fd',
  },
};

export function WorldMapSection({
  save,
  onTravel,
  onExplore,
  onSelectStoryArc,
  onOpenStoryCutscene,
}: {
  save: HeroSave;
  onTravel: (regionId: string) => void;
  onExplore: (regionId: string, mode?: 'scout' | 'trial') => RegionEncounterResult | undefined;
  onSelectStoryArc?: (mapId: WorldMapId) => void;
  onOpenStoryCutscene?: (arcId: WorldMapId, stageId?: string, mode?: 'stage' | 'victory') => void;
}) {
  const t = getT(save.language);
  const lang = save.language || 'en';
  const de = lang === 'de';
  const atmos = useAtmosphere(save.atmosphereMode || 'auto');
  const currentRegionDef = WORLD_REGIONS.find((r) => r.id === save.world.currentRegionId) || WORLD_REGIONS[0];
  const [activeMapId, setActiveMapId] = useState<WorldMapId>(currentRegionDef.mapId);
  const [selectedId, setSelectedId] = useState(currentRegionDef.id);
  const [encounter, setEncounter] = useState<RegionEncounterResult | null>(null);

  const activeMapDef = WORLD_MAPS.find((m) => m.id === activeMapId) || WORLD_MAPS[0];
  const activeStory = getActiveStoryArc(save);
  const mapArcDef = getStoryArcDef(activeMapId);
  const mapArcStageIdx = Math.max(
    0,
    Math.min(mapArcDef.stages.length, save.storyArc?.stageByArc?.[activeMapId] ?? 0)
  );
  const mapArcCompleted =
    Boolean(save.storyArc?.completedArcs?.includes(activeMapId)) ||
    mapArcStageIdx >= mapArcDef.stages.length;
  const mapArcStage = !mapArcCompleted ? mapArcDef.stages[mapArcStageIdx] : null;
  const mapArcIsCurrent = activeStory.arc.id === activeMapId;
  const mapOpen = isMapUnlocked(save, activeMapId);
  const mapArcTrophy = HOME_TROPHIES[mapArcDef.rewardTrophyId];
  const mapStageMechanic = mapArcStage
    ? getBossMechanicInfo(mapArcStage.mechanic, mapArcStage.mechanicDomain, lang)
    : null;
  const mapRegions = useMemo(
    () => WORLD_REGIONS.filter((r) => r.mapId === activeMapId),
    [activeMapId]
  );
  const selected =
    mapRegions.find((r) => r.id === selectedId) ||
    WORLD_REGIONS.find((r) => r.id === selectedId) ||
    mapRegions[0];

  const unlocked = isRegionUnlocked(save, selected);
  const isCurrent = save.world.currentRegionId === selected.id;
  const chestClaimed = save.world.claimedChests.includes(selected.id);
  const canScout = unlocked && chestClaimed && canScoutRegionToday(save, selected.id);
  const totalChecks = save.habitChecks + save.todoChecks;
  const discountPct = save.world.merchantDiscountPct || 0;

  const maxStreak = getHeroMaxStreak(save);
  const statSum = getHeroStatSum(save);
  const maxDomainLv = getMaxDomainLevel(save);
  const mastery = getRegionMastery(save, selected.id);
  const diffStyle = DIFFICULTY_STYLES[selected.difficulty];
  const heroPower = getHeroExplorationPower(save);
  const trialThreshold = getRegionTrialThreshold(selected);
  const trialFavored = heroPower >= trialThreshold;

  const trialSatisfied =
    (!selected.reqStreak || maxStreak >= selected.reqStreak) &&
    (!selected.reqStatSum || statSum >= selected.reqStatSum) &&
    (!selected.reqDomainLv || maxDomainLv >= selected.reqDomainLv);

  const trialProgressText = selected.reqStreak && selected.reqStatSum
    ? `${maxStreak}/${selected.reqStreak}d · ${statSum}/${selected.reqStatSum}`
    : selected.reqStreak
      ? `${maxStreak} / ${selected.reqStreak}d`
      : selected.reqStatSum
        ? `${statSum} / ${selected.reqStatSum}`
        : selected.reqDomainLv
          ? `Lv.${maxDomainLv} / ${selected.reqDomainLv}`
          : lang === 'de'
            ? 'Bereit'
            : 'Ready';

  const terrain = useMemo(() => {
    if (activeMapId === 'map-2') return buildFrostfangTerrain();
    if (activeMapId === 'map-3') return buildAetheriumTerrain();
    return buildMinecraftTerrain();
  }, [activeMapId]);

  const frame = MAP_FRAME_PALETTES[activeMapId];

  const handleSelectMap = (mapId: WorldMapId) => {
    setActiveMapId(mapId);
    setEncounter(null);
    const regionsForMap = WORLD_REGIONS.filter((r) => r.mapId === mapId);
    const campOnMap = regionsForMap.find((r) => r.id === save.world.currentRegionId);
    if (campOnMap) {
      setSelectedId(campOnMap.id);
    } else if (regionsForMap[0]) {
      setSelectedId(regionsForMap[0].id);
    }
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-white/[0.07] bg-[#18181b] px-4 py-3 text-xs">
        <p className="text-[#8e8e93]">
          {t.currentCamp}:{' '}
          <strong className="text-[#f5f5f7]">
            {WORLD_REGIONS.find((r) => r.id === save.world.currentRegionId)?.name || 'Whispering Woods'}
          </strong>
        </p>
        <p className="font-mono-num mt-0.5 font-semibold text-[#30d158]">
          {save.world.exploredRegions.length} / {WORLD_REGIONS.length} {t.regionsExplored}
        </p>
      </div>

      {/* 3-World Map Realm Switcher */}
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        {WORLD_MAPS.map((m) => {
          const active = activeMapId === m.id;
          const mapOpen = isMapUnlocked(save, m.id);
          const regionsInMap = WORLD_REGIONS.filter((r) => r.mapId === m.id);
          const exploredInMap = regionsInMap.filter((r) =>
            save.world.exploredRegions.includes(r.id)
          ).length;

          return (
            <button
              key={m.id}
              type="button"
              onClick={() => handleSelectMap(m.id)}
              className={`flex items-center justify-between gap-2 rounded-2xl border px-3.5 py-2.5 text-left transition-colors ${
                active
                  ? 'border-white/30 bg-[#23232a]'
                  : 'border-white/[0.07] bg-[#18181b] hover:bg-[#202024]'
              }`}
            >
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  {!mapOpen && <Lock className="h-3 w-3 shrink-0 text-[#8e8e93]" />}
                  <p
                    className="truncate text-xs font-bold"
                    style={{ color: active ? m.accent : '#f5f5f7' }}
                  >
                    {lang === 'de' ? m.nameDe : m.name}
                  </p>
                </div>
                <p className="mt-0.5 text-[11px] text-[#8e8e93]">{m.levelRange}</p>
              </div>
              <span className="font-mono-num shrink-0 text-[11px] font-semibold text-[#d4d4d8]">
                {exploredInMap}/{regionsInMap.length}
              </span>
            </button>
          );
        })}
      </div>

      {!isMapUnlocked(save, activeMapId) && (
        <div className="flex items-center gap-2 rounded-2xl border border-[#fbbf24]/30 bg-[#211d15] px-4 py-2.5 text-xs text-[#fde68a]">
          <Lock className="h-4 w-4 shrink-0" />
          <span>
            {lang === 'de'
              ? `${activeMapDef.nameDe} öffnet sich ab Level ${activeMapDef.unlockReqLevel} (oder nach Erkunden der vorherigen Zitadelle).`
              : `${activeMapDef.name} unlocks at Hero Level ${activeMapDef.unlockReqLevel} (or by conquering the previous Citadel).`}
          </span>
        </div>
      )}

      {discountPct > 0 && (
        <div className="flex items-center gap-2.5 rounded-2xl border border-[#eab949]/30 bg-[#221e14] px-4 py-2.5 text-xs text-[#f3ca6b]">
          <Tag className="h-4 w-4 shrink-0" />
          <span>{t.merchantDiscountBanner}</span>
        </div>
      )}

      {/* Minecraft-Style Pixel Locator Map with Banners */}
      <div className="overflow-hidden rounded-2xl border border-white/[0.1] bg-[#141418] p-2 shadow-inner">
        <svg
          viewBox="0 0 544 320"
          className="pixel-svg h-auto w-full select-none"
          shapeRendering="crispEdges"
          aria-label={`ARCANA Pixel Map: ${activeMapDef.name}`}
        >
          {/* Biome Map Frame */}
          <rect x="0" y="0" width="544" height="320" fill={frame.outer} />
          <rect x="4" y="4" width="536" height="312" fill={frame.inner} />
          <rect x="12" y="12" width="520" height="296" fill={frame.trim} />
          <rect x="14" y="14" width="516" height="292" fill={frame.core} />
          {/* Frame Corner Pixel Tacks */}
          <rect x="6" y="6" width="4" height="4" fill={frame.trim} />
          <rect x="534" y="6" width="4" height="4" fill={frame.trim} />
          <rect x="6" y="310" width="4" height="4" fill={frame.trim} />
          <rect x="534" y="310" width="4" height="4" fill={frame.trim} />

          {/* Base Terrain Tiles */}
          {terrain.tiles.map((t, i) => (
            <rect key={i} x={t.x} y={t.y} width={CELL} height={CELL} fill={t.fill} />
          ))}

          {/* Forest Canopies / Star Dust */}
          {terrain.canopy.map((t, i) => (
            <rect key={`c-${i}`} x={t.x} y={t.y} width={CELL} height={CELL} fill={t.fill} />
          ))}

          {/* Landmarks, Ships, Lighthouses & Citadels */}
          {terrain.villages.map((t, i) => (
            <rect key={`v-${i}`} x={t.x} y={t.y} width={CELL} height={CELL} fill={t.fill} />
          ))}

          {/* Atmospheric Time-of-Day & Weather Lighting Overlay */}
          <rect
            x="14"
            y="14"
            width="516"
            height="292"
            fill={atmos.mapTintColor}
            opacity={atmos.mapTintOpacity}
            pointerEvents="none"
          />

          {/* Subtle Cartographic Grid Overlay */}
          {[144, 272, 400].map((gx) => (
            <line key={`gx-${gx}`} x1={gx} y1={16} x2={gx} y2={304} stroke={frame.grid} strokeWidth="1" opacity="0.1" />
          ))}
          {[112, 208].map((gy) => (
            <line key={`gy-${gy}`} x1={16} y1={gy} x2={528} y2={gy} stroke={frame.grid} strokeWidth="1" opacity="0.1" />
          ))}

          {/* Night Stars along Map Horizon */}
          {atmos.starsVisible && (
            <g pointerEvents="none" opacity="0.8">
              {[
                [88, 28], [134, 22], [198, 30], [262, 24], [336, 20], [412, 28], [488, 22], [506, 40],
              ].map(([sx, sy], si) => (
                <rect key={`mstar-${si}`} x={sx} y={sy} width="2" height="2" fill={si % 2 === 0 ? '#f8fafc' : '#fde68a'} />
              ))}
            </g>
          )}

          {/* Pixel Compass Rose (Top Left) */}
          <g transform="translate(26, 24)">
            <rect x="0" y="0" width="28" height="28" rx="4" fill="rgba(16, 15, 22, 0.76)" stroke={frame.compassStroke} strokeWidth="1" />
            <polygon points="14,3 16,12 12,12" fill="#f87171" />
            <polygon points="14,25 16,16 12,16" fill="#d4d4d8" />
            <polygon points="3,14 12,12 12,16" fill="#d4d4d8" />
            <polygon points="25,14 16,12 16,16" fill="#d4d4d8" />
            <rect x="13" y="13" width="2" height="2" fill="#fde047" />
            <text x="14" y="10" textAnchor="middle" fill="#fff3c4" fontSize="5.5" fontWeight="800">N</text>
          </g>

          {/* Trail Path Segments Between Regions on Active Map */}
          {mapRegions.slice(0, -1).map((reg, idx) => {
            const next = mapRegions[idx + 1];
            const bothUnlocked = isRegionUnlocked(save, next);
            const x1 = MAP_OFFSET_X + (reg.mapX / 100) * 512;
            const y1 = MAP_OFFSET_Y + (reg.mapY / 100) * 288;
            const x2 = MAP_OFFSET_X + (next.mapX / 100) * 512;
            const y2 = MAP_OFFSET_Y + (next.mapY / 100) * 288;
            return (
              <g key={reg.id}>
                <line
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke="#0b0912"
                  strokeWidth="4.4"
                  strokeDasharray="5 5"
                  opacity="0.72"
                />
                <line
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={bothUnlocked ? activeMapDef.accent : '#524c5c'}
                  strokeWidth="2.4"
                  strokeDasharray="5 5"
                  opacity={bothUnlocked ? 0.96 : 0.72}
                />
              </g>
            );
          })}

          {/* Subtle Fog Overlay on Locked Sectors */}
          {mapRegions.map((reg) => {
            if (isRegionUnlocked(save, reg)) return null;
            const bx = Math.round(MAP_OFFSET_X + (reg.mapX / 100) * 512);
            const by = Math.round(MAP_OFFSET_Y + (reg.mapY / 100) * 288);
            return (
              <rect
                key={`fog-${reg.id}`}
                x={Math.max(16, bx - 44)}
                y={Math.max(16, by - 36)}
                width={88}
                height={72}
                fill="#0f0e17"
                opacity="0.22"
              />
            );
          })}

          {/* Standing Minecraft Pixel Banners + Dark Translucent Nameplates */}
          {mapRegions.map((reg) => {
            const bx = Math.round(MAP_OFFSET_X + (reg.mapX / 100) * 512);
            const by = Math.round(MAP_OFFSET_Y + (reg.mapY / 100) * 288);
            const regUnlocked = isRegionUnlocked(save, reg);
            const active = selected.id === reg.id;
            const here = save.world.currentRegionId === reg.id;
            const claimed = save.world.claimedChests.includes(reg.id);
            const levelMet = save.level >= reg.reqLevel;
            const regMastery = getRegionMastery(save, reg.id);
            const isBossBanner = mapArcStage?.regionId === reg.id;
            const plateWidth = Math.max(82, reg.name.length * 5.6 + 16);
            const plateX = Math.max(20, Math.min(524 - plateWidth, bx - plateWidth / 2));
            const labelCenterX = plateX + plateWidth / 2;

            return (
              <g
                key={reg.id}
                onClick={() => setSelectedId(reg.id)}
                className="cursor-pointer"
              >
                {atmos.litWindows && regUnlocked && (
                  <g pointerEvents="none">
                    <circle cx={bx} cy={by - 6} r={14} fill="#fb923c" opacity="0.18" />
                    <rect x={bx - 12} y={by - 3} width={2} height={4} fill="#5e3e2c" />
                    <rect x={bx - 12} y={by - 6} width={2} height={3} fill="#fde047" />
                  </g>
                )}
                <PixelBannerMarker
                  x={bx}
                  y={by}
                  color={reg.color}
                  unlocked={regUnlocked}
                  selected={active}
                  isCurrent={here}
                  hasChest={!claimed}
                  biome={reg.biome}
                  isStoryBoss={isBossBanner}
                />

                {/* Dark translucent banner nameplate with Required Level directly under the banner */}
                <rect
                  x={plateX}
                  y={by + 3}
                  width={plateWidth}
                  height={23}
                  rx={2}
                  fill="rgba(14, 13, 20, 0.92)"
                  stroke={active ? '#ffe588' : 'rgba(255, 255, 255, 0.22)'}
                  strokeWidth="1"
                />
                <circle
                  cx={plateX + 5}
                  cy={by + 8.5}
                  r={2}
                  fill={DIFFICULTY_STYLES[reg.difficulty].color}
                />
                <text
                  x={labelCenterX + 2}
                  y={by + 12}
                  textAnchor="middle"
                  fill={regUnlocked ? '#ffffff' : '#b8b8c4'}
                  fontSize="8.3"
                  fontWeight="700"
                >
                  {reg.name}
                </text>
                <text
                  x={labelCenterX}
                  y={by + 21.5}
                  textAnchor="middle"
                  fill={levelMet ? '#5ce09e' : '#fbbf24'}
                  fontSize="7.2"
                  fontWeight="700"
                >
                  Req. Lv. {reg.reqLevel}{regMastery > 0 ? ` · ★${regMastery}` : ''}
                </text>
              </g>
            );
          })}

          {/* Map Weather Particles: Rain / Storm / Winter Snow */}
          {(atmos.weather === 'rain' || atmos.weather === 'storm') && (
            <>
              {atmos.weather === 'storm' && (
                <rect
                  x="14"
                  y="14"
                  width="516"
                  height="292"
                  fill="#dbeafe"
                  className="animate-storm-sky"
                  pointerEvents="none"
                />
              )}
              <g className="animate-weather-rain" pointerEvents="none" opacity={atmos.weather === 'storm' ? 0.78 : 0.55}>
                {Array.from({ length: atmos.weather === 'storm' ? 18 : 10 }).map((_, idx) => {
                  const rx = 24 + ((idx * 53) % 496);
                  const ry = 20 + ((idx * 61) % 268);
                  return (
                    <g key={`mrain-a-${idx}`}>
                      <rect x={rx} y={ry} width="1.5" height="6" fill="#93c5fd" />
                      <rect x={rx - 1.5} y={ry + 6} width="1.5" height="5" fill="#bfdbfe" />
                    </g>
                  );
                })}
              </g>
              <g className="animate-weather-rain-slow" pointerEvents="none" opacity={atmos.weather === 'storm' ? 0.68 : 0.45}>
                {Array.from({ length: atmos.weather === 'storm' ? 16 : 8 }).map((_, idx) => {
                  const rx = 38 + ((idx * 67) % 480);
                  const ry = 28 + ((idx * 43) % 260);
                  return (
                    <g key={`mrain-b-${idx}`}>
                      <rect x={rx} y={ry} width="1.5" height="5" fill="#60a5fa" />
                      <rect x={rx - 1.5} y={ry + 5} width="1.5" height="4" fill="#dbeafe" />
                    </g>
                  );
                })}
              </g>
            </>
          )}
          {atmos.weather === 'snow' && (
            <g className="animate-weather-snow" pointerEvents="none" opacity="0.85">
              {Array.from({ length: 24 }).map((_, idx) => {
                const sx = 22 + ((idx * 53) % 500);
                const sy = 22 + ((idx * 43) % 274);
                return <rect key={`msnow-${idx}`} x={sx} y={sy} width="2.5" height="2.5" fill={idx % 2 === 0 ? '#ffffff' : '#dbeafe'} />;
              })}
            </g>
          )}
        </svg>
      </div>

      {/* Map Story-Arc Campaign Panel */}
      <div className="rounded-2xl border border-white/[0.08] bg-[#16161b] p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: activeMapDef.accent }}>
              {de ? `Story-Kampagne · Kapitel ${mapArcDef.chapterNumeral}` : `Story Campaign · Chapter ${mapArcDef.chapterNumeral}`}
              {mapArcIsCurrent ? (de ? ' · Aktiv' : ' · Active') : ''}
            </p>
            <h3 className="mt-0.5 text-base font-bold text-[#f5f5f7]">
              {de ? mapArcDef.titleDe : mapArcDef.titleEn}
            </h3>
            <p className="mt-0.5 text-xs text-[#8e8e93]">
              {de ? mapArcDef.summaryDe : mapArcDef.summaryEn}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {!mapArcIsCurrent && mapOpen && onSelectStoryArc && (
              <button
                type="button"
                onClick={() => onSelectStoryArc(activeMapId)}
                className="min-h-[38px] whitespace-nowrap rounded-full bg-[#f5f5f7] px-3.5 py-1.5 text-xs font-semibold text-[#111114] transition-colors hover:bg-white"
              >
                {de ? 'Kampagne aktivieren' : 'Activate Chapter'}
              </button>
            )}
            {onOpenStoryCutscene && (
              <button
                type="button"
                onClick={() =>
                  onOpenStoryCutscene(
                    activeMapId,
                    mapArcStage?.id,
                    mapArcCompleted ? 'victory' : 'stage'
                  )
                }
                className="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-full border border-white/[0.1] bg-[#202026] px-3.5 py-1.5 text-xs font-semibold text-[#f5f5f7] transition-colors hover:bg-[#2a2a32]"
              >
                <BookOpen className="h-3.5 w-3.5 text-[#c084fc]" />
                {de ? 'Merlins Story' : "Merlin's Story"}
              </button>
            )}
          </div>
        </div>

        {/* 3 Boss Stage Progression Track */}
        <div className="mt-3.5 grid grid-cols-1 gap-2 sm:grid-cols-3">
          {mapArcDef.stages.map((st, idx) => {
            const defeated = mapArcCompleted || idx < mapArcStageIdx;
            const currentStage = !mapArcCompleted && idx === mapArcStageIdx;
            const stageReg = WORLD_REGIONS.find((r) => r.id === st.regionId);
            const mech = getBossMechanicInfo(st.mechanic, st.mechanicDomain, lang);
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => setSelectedId(st.regionId)}
                className={`flex items-center gap-2.5 rounded-xl border p-2.5 text-left transition-colors ${
                  currentStage
                    ? 'border-[#ef4444]/45 bg-[#23171b]'
                    : defeated
                      ? 'border-[#30d158]/30 bg-[#15221a]'
                      : 'border-white/[0.06] bg-[#1c1c21] opacity-75 hover:opacity-100'
                }`}
              >
                <div className="h-11 w-12 shrink-0 rounded-lg bg-[#111116] p-1">
                  <BossSprite art={st.art} wins={idx} glow={false} className="h-full w-full" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-mono-num text-[10px] font-semibold uppercase tracking-wider text-[#8e8e93]">
                      {de ? `Boss ${idx + 1}` : `Boss ${idx + 1}`}
                    </span>
                    {defeated ? (
                      <Check className="h-3.5 w-3.5 shrink-0 text-[#30d158]" />
                    ) : currentStage ? (
                      <Flame className="h-3.5 w-3.5 shrink-0 text-[#ef4444]" />
                    ) : null}
                  </div>
                  <p className="truncate text-xs font-bold text-[#f5f5f7]">{st.bossName}</p>
                  <p className="truncate text-[10px] text-[#9c9cb0]">
                    {stageReg?.name || st.regionId} · {mech.shortHint}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Stage Mechanic & Chapter Trophy — Balanced 2-Column Footer */}
        <div className="mt-4 grid grid-cols-1 gap-4 border-t border-white/[0.07] pt-3.5 text-xs sm:grid-cols-[1.45fr_1fr] sm:items-start">
          {mapArcStage && mapStageMechanic ? (
            <div className="min-w-0">
              <p className="font-semibold" style={{ color: mapStageMechanic.accent }}>
                {de ? 'Spezial-Mechanik' : 'Boss Mechanic'}: {mapStageMechanic.title}
              </p>
              <p className="mt-1 text-[12px] leading-relaxed text-[#b4b4c0]">
                {mapStageMechanic.detail}
              </p>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-[#30d158]">
              <Crown className="h-4 w-4 shrink-0" />
              <span className="font-semibold">
                {de ? mapArcDef.victoryTitleDe : mapArcDef.victoryTitleEn}
              </span>
            </div>
          )}

          {mapArcTrophy && (
            <div className="flex items-center gap-3 border-t border-white/[0.06] pt-3 sm:border-l sm:border-t-0 sm:pl-4 sm:pt-0">
              <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#201c14] text-[#e8b84b]">
                <Trophy className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-[#8e8e93]">
                  {de ? 'Kapitel-Trophäe' : 'Chapter Trophy'}
                </p>
                <p className="truncate text-xs font-semibold text-[#e8b84b]">
                  {de ? (mapArcTrophy.nameDe || mapArcTrophy.name) : mapArcTrophy.name}
                </p>
                <p className="font-mono-num mt-0.5 text-[11px] text-[#8e8e93]">
                  <RewardList
                    items={[
                      { kind: 'xp', value: `+${mapArcDef.rewardXp}` },
                      { kind: 'gold', value: `+${mapArcDef.rewardGold}` },
                    ]}
                    iconClassName="h-3 w-3"
                  />
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Selected Region Detail Card */}
      <div className="rounded-2xl border border-white/[0.07] bg-[#18181b] p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-xs font-semibold" style={{ color: selected.color }}>
                {selected.biome} {isCurrent ? '· Current Camp' : ''}
              </p>
              <span
                className="rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider"
                style={{ color: diffStyle.color, backgroundColor: diffStyle.bg }}
              >
                {selected.difficulty}
              </span>
              {mastery > 0 && (
                <span className="font-mono-num rounded-md bg-[#242429] px-2 py-0.5 text-[10px] font-semibold text-[#eab949]">
                  ★ Mastery {mastery}
                </span>
              )}
            </div>
            <h2 className="mt-1 text-xl font-bold text-[#f5f5f7]">{selected.name}</h2>
          </div>

          <span className="font-mono-num inline-flex flex-wrap items-center gap-1.5 text-xs font-semibold text-[#eab949]">
            <span>{lang === 'de' ? 'Entdeckung:' : 'Discovery:'}</span>
            <RewardList
              items={[
                { kind: 'xp', value: `+${selected.rewardXp}` },
                { kind: 'gold', value: `+${selected.rewardGold}` },
                ...(selected.rewardEgg ? [{ kind: 'egg' as const, value: '+1' }] : []),
              ]}
              iconClassName="h-3.5 w-3.5"
            />
          </span>
        </div>

        <p className="mt-2 text-sm text-[#d4d4d8]">{selected.desc}</p>
        <p className="mt-1 text-xs italic text-[#8e8e93]">{selected.lore}</p>

        {/* Solo Unlock Requirements */}
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
          <div className="rounded-xl bg-[#202024] px-3 py-2 text-xs">
            <p className="text-[#8e8e93]">Hero Level</p>
            <p className={`font-mono-num font-bold ${save.level >= selected.reqLevel ? 'text-[#30d158]' : 'text-[#f5f5f7]'}`}>
              {save.level} / {selected.reqLevel}
            </p>
          </div>
          <div className="rounded-xl bg-[#202024] px-3 py-2 text-xs">
            <p className="text-[#8e8e93]">Quests Done</p>
            <p className={`font-mono-num font-bold ${totalChecks >= selected.reqChecks ? 'text-[#30d158]' : 'text-[#f5f5f7]'}`}>
              {totalChecks} / {selected.reqChecks}
            </p>
          </div>
          <div className="rounded-xl bg-[#202024] px-3 py-2 text-xs">
            <p className="text-[#8e8e93]">Boss Wins</p>
            <p className={`font-mono-num font-bold ${save.bossWins >= selected.reqBossWins ? 'text-[#30d158]' : 'text-[#f5f5f7]'}`}>
              {save.bossWins} / {selected.reqBossWins}
            </p>
          </div>
          <div className="rounded-xl bg-[#202024] px-3 py-2 text-xs">
            <p className="truncate text-[#8e8e93]">
              {lang === 'de' ? selected.trialLabelDe : selected.trialLabelEn}
            </p>
            <p className={`font-mono-num font-bold ${trialSatisfied ? 'text-[#30d158]' : 'text-[#fbbf24]'}`}>
              {trialProgressText}
            </p>
          </div>
        </div>

        {/* Guardian Trial Power Meter */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/[0.06] bg-[#141418] px-3.5 py-2.5 text-xs">
          <div className="flex items-center gap-2">
            <Swords className="h-4 w-4 text-[#fb923c]" />
            <span className="text-[#d4d4d8]">
              {lang === 'de' ? 'Wächter:' : 'Guardian:'}{' '}
              <strong className="text-[#f5f5f7]">
                {lang === 'de' ? selected.guardianNameDe : selected.guardianName}
              </strong>
            </span>
          </div>
          <span className={`font-mono-num font-semibold ${trialFavored ? 'text-[#30d158]' : 'text-[#fb923c]'}`}>
            {lang === 'de' ? 'Kraft' : 'Power'}: {heroPower} / {trialThreshold}
          </span>
        </div>

        <div className="mt-4 flex flex-wrap gap-3">
          {!unlocked ? (
            <div className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[#202024] px-4 py-2 text-xs font-medium text-[#8e8e93]">
              <Lock className="h-4 w-4" />
              {t.unlockReqMissing}
            </div>
          ) : !chestClaimed ? (
            <button
              type="button"
              onClick={() => {
                const enc = onExplore(selected.id, 'scout');
                if (enc) setEncounter(enc);
              }}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[#f5f5f7] px-5 py-2 text-xs font-semibold text-[#111114] hover:bg-white"
            >
              <Compass className="h-4 w-4" />
              {t.exploreChestBtn}
            </button>
          ) : (
            <>
              <button
                type="button"
                disabled={isCurrent}
                onClick={() => onTravel(selected.id)}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[#27272c] px-5 py-2 text-xs font-semibold text-[#f5f5f7] hover:bg-[#323238] disabled:opacity-50"
              >
                <MapPin className="h-4 w-4 text-[#30d158]" />
                {isCurrent ? t.campedHere : t.travelHere}
              </button>
              {canScout && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      const enc = onExplore(selected.id, 'scout');
                      if (enc) setEncounter(enc);
                    }}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[#f5f5f7] px-5 py-2 text-xs font-semibold text-[#111114] hover:bg-white"
                  >
                    <Compass className="h-4 w-4" />
                    {t.scoutEncounterBtn}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const enc = onExplore(selected.id, 'trial');
                      if (enc) setEncounter(enc);
                    }}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-[#fb923c]/45 bg-[#2a1b14] px-5 py-2 text-xs font-semibold text-[#fde68a] hover:bg-[#38231a]"
                  >
                    <Swords className="h-4 w-4 text-[#fb923c]" />
                    {t.challengeGuardianBtn} ({lang === 'de' ? '2× Beute · HP-Risiko' : '2× Loot · −HP Risk'})
                  </button>
                </>
              )}
            </>
          )}
        </div>
      </div>

      {encounter && (
        <div
          className={`flex items-start justify-between gap-3 rounded-2xl border p-4 ${
            encounter.kind === 'trial-loss'
              ? 'border-[#ff453a]/45 bg-[#261517]'
              : encounter.kind === 'trial-win'
                ? 'border-[#30d158]/45 bg-[#15241a]'
                : encounter.kind === 'ambush'
                  ? 'border-[#fb923c]/40 bg-[#211915]'
                  : 'border-[#eab949]/35 bg-[#1b1916]'
          }`}
        >
          <div className="flex min-w-0 items-start gap-3">
            <div
              className={`mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl ${
                encounter.kind === 'trial-loss'
                  ? 'bg-[#ff453a]/15 text-[#ff6961]'
                  : encounter.kind === 'trial-win'
                    ? 'bg-[#30d158]/15 text-[#30d158]'
                    : encounter.kind === 'ambush'
                      ? 'bg-[#fb923c]/15 text-[#fb923c]'
                      : 'bg-[#eab949]/15 text-[#eab949]'
              }`}
            >
              {encounter.kind === 'ambush' || encounter.kind === 'trial-win' || encounter.kind === 'trial-loss' ? (
                <Swords className="h-4 w-4" />
              ) : encounter.kind === 'merchant' ? (
                <Tag className="h-4 w-4" />
              ) : encounter.kind === 'shrine' ? (
                <Flame className="h-4 w-4" />
              ) : encounter.kind === 'critter' ? (
                <Shield className="h-4 w-4" />
              ) : (
                <Compass className="h-4 w-4" />
              )}
            </div>
            <div className="min-w-0">
              <p
                className={`text-[11px] font-semibold uppercase tracking-wider ${
                  encounter.kind === 'trial-loss'
                    ? 'text-[#ff6961]'
                    : encounter.kind === 'trial-win'
                      ? 'text-[#30d158]'
                      : encounter.kind === 'ambush'
                        ? 'text-[#fb923c]'
                        : 'text-[#eab949]'
                }`}
              >
                {t.encounterTitle}
              </p>
              <h3 className="mt-0.5 text-base font-semibold text-[#f5f5f7]">
                {save.language === 'de' ? encounter.titleDe : encounter.titleEn}
              </h3>
              <p className="mt-1 text-xs text-[#d4d4d8]">
                {save.language === 'de' ? encounter.descDe : encounter.descEn}
              </p>
              <p
                className={`font-mono-num mt-2 text-xs font-semibold ${
                  encounter.kind === 'trial-loss' ? 'text-[#ff6961]' : 'text-[#30d158]'
                }`}
              >
                <FormattedRewardText text={encounter.rewardSummary} iconClassName="h-3.5 w-3.5" />
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setEncounter(null)}
            aria-label={t.close}
            className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#27272c] text-[#8e8e93] hover:text-[#f5f5f7]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}

function PixelTrophyIcon({ id, x, y, color }: { id: string; x: number; y: number; color: string }) {
  if (id === 'first-weekly-boss') {
    // Warden Banner
    return (
      <g transform={`translate(${x}, ${y})`}>
        <rect x={0} y={0} width={10} height={11} fill="#14111c" />
        <rect x={1} y={1} width={8} height={2} fill="#e8b84b" />
        <rect x={2} y={3} width={6} height={7} fill={color} />
        <rect x={4} y={4} width={2} height={4} fill="#fff3c4" />
      </g>
    );
  }
  if (id === 'boss-slayer') {
    // Wyrmfang Skull Crest
    return (
      <g transform={`translate(${x}, ${y})`}>
        <rect x={1} y={2} width={8} height={8} fill="#14111c" />
        <rect x={2} y={0} width={2} height={3} fill="#f2e6d0" />
        <rect x={6} y={0} width={2} height={3} fill="#f2e6d0" />
        <rect x={2} y={3} width={6} height={6} fill={color} />
        <rect x={3} y={5} width={1} height={2} fill="#fff3c4" />
        <rect x={6} y={5} width={1} height={2} fill="#fff3c4" />
      </g>
    );
  }
  if (id === 'focus-adept') {
    // Hourglass Relic
    return (
      <g transform={`translate(${x}, ${y})`}>
        <rect x={1} y={0} width={8} height={2} fill="#cfa969" />
        <rect x={1} y={9} width={8} height={2} fill="#cfa969" />
        <rect x={2} y={2} width={6} height={3} fill={color} />
        <rect x={4} y={5} width={2} height={1} fill="#e0f2fe" />
        <rect x={2} y={6} width={6} height={3} fill="#93c5fd" />
      </g>
    );
  }
  if (id === 'world-explorer') {
    // Cartographer Compass
    return (
      <g transform={`translate(${x}, ${y})`}>
        <rect x={1} y={1} width={8} height={9} fill="#14111c" />
        <rect x={2} y={2} width={6} height={7} fill="#d4af37" />
        <rect x={3} y={3} width={4} height={5} fill="#182230" />
        <rect x={4} y={3} width={2} height={2} fill="#f87171" />
        <rect x={4} y={6} width={2} height={2} fill={color} />
      </g>
    );
  }
  if (id === 'eldoria-vanquisher') {
    // Crimson Wyrm Skull
    return (
      <g transform={`translate(${x}, ${y})`}>
        <rect x={1} y={0} width={2} height={3} fill="#fde047" />
        <rect x={7} y={0} width={2} height={3} fill="#fde047" />
        <rect x={1} y={2} width={8} height={7} fill="#14111c" />
        <rect x={2} y={3} width={6} height={5} fill={color} />
        <rect x={3} y={4} width={1} height={2} fill="#fff3c4" />
        <rect x={6} y={4} width={1} height={2} fill="#fff3c4" />
        <rect x={3} y={8} width={4} height={2} fill="#f2e6d0" />
      </g>
    );
  }
  if (id === 'frostfang-conqueror') {
    // Skullcaller Crown
    return (
      <g transform={`translate(${x}, ${y})`}>
        <rect x={1} y={1} width={2} height={3} fill="#e0f2fe" />
        <rect x={4} y={0} width={2} height={4} fill="#e0f2fe" />
        <rect x={7} y={1} width={2} height={3} fill="#e0f2fe" />
        <rect x={1} y={4} width={8} height={6} fill="#14111c" />
        <rect x={2} y={4} width={6} height={5} fill={color} />
        <rect x={4} y={5} width={2} height={3} fill="#c084fc" />
      </g>
    );
  }
  if (id === 'aetherium-sovereign') {
    // Eclipse Scythe Crest
    return (
      <g transform={`translate(${x}, ${y})`}>
        <rect x={1} y={1} width={8} height={9} fill="#14111c" />
        <rect x={2} y={1} width={7} height={2} fill="#e2e8f0" />
        <rect x={7} y={3} width={2} height={2} fill={color} />
        <rect x={4} y={3} width={2} height={7} fill="#a855f7" />
        <rect x={2} y={5} width={2} height={2} fill="#f0abfc" />
      </g>
    );
  }
  // Golden Seal
  return (
    <g transform={`translate(${x}, ${y})`}>
      <rect x={1} y={1} width={8} height={9} fill="#14111c" />
      <rect x={2} y={2} width={6} height={7} fill={color} />
      <rect x={3} y={4} width={4} height={3} fill="#fff8d6" />
      <rect x={3} y={9} width={1} height={2} fill="#d94646" />
      <rect x={6} y={9} width={1} height={2} fill="#d94646" />
    </g>
  );
}

function PixelCottageIcon() {
  return (
    <svg
      viewBox="0 0 18 18"
      className="pixel-svg h-7 w-7 shrink-0"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {/* Chimney & Smoke Puff */}
      <rect x="12" y="1" width="2" height="1" fill="#cbd5e1" />
      <rect x="11" y="3" width="3" height="4" fill="#64748b" />
      <rect x="11" y="2" width="3" height="1" fill="#94a3b8" />
      {/* Shingled Terracotta Roof */}
      <rect x="8" y="2" width="2" height="1" fill="#9f1239" />
      <rect x="6" y="3" width="6" height="1" fill="#be123c" />
      <rect x="4" y="4" width="10" height="2" fill="#e11d48" />
      <rect x="2" y="6" width="14" height="2" fill="#9f1239" />
      <rect x="3" y="6" width="12" height="1" fill="#fb7185" opacity="0.45" />
      {/* Oak Timber Cottage Walls */}
      <rect x="3" y="8" width="12" height="7" fill="#925e3b" />
      <rect x="4" y="8" width="10" height="6" fill="#b87b4b" />
      {/* Arched Door */}
      <rect x="5" y="10" width="3" height="5" fill="#451a03" />
      <rect x="6" y="11" width="1" height="4" fill="#78350f" />
      <rect x="7" y="13" width="1" height="1" fill="#fbbf24" />
      {/* Lit Amber Window */}
      <rect x="10" y="9" width="3" height="3" fill="#451a03" />
      <rect x="10" y="9" width="3" height="3" fill="#fde047" />
      <rect x="11" y="9" width="1" height="3" fill="#78350f" />
      <rect x="10" y="10" width="3" height="1" fill="#78350f" />
      {/* Emerald Lawn Base */}
      <rect x="1" y="15" width="16" height="2" fill="#22c55e" />
      <rect x="2" y="16" width="14" height="1" fill="#15803d" />
    </svg>
  );
}

function HomeMasterworkIcon({ id, className = '' }: { id: string; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={`pixel-svg ${className}`}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {id === 'leyline-foundation' && (
        <g>
          <rect x="2" y="15" width="20" height="5" fill="#1e293b" />
          <rect x="3" y="14" width="18" height="2" fill="#334155" />
          <rect x="4" y="17" width="4" height="2" fill="#38bdf8" />
          <rect x="10" y="17" width="4" height="2" fill="#38bdf8" />
          <rect x="16" y="17" width="4" height="2" fill="#38bdf8" />
          <rect x="7" y="5" width="10" height="9" fill="#0f172a" />
          <rect x="8" y="4" width="8" height="9" fill="#1e3a5f" />
          <rect x="11" y="5" width="2" height="7" fill="#38bdf8" />
          <rect x="9" y="7" width="6" height="2" fill="#bae6fd" />
          <rect x="5" y="9" width="1" height="2" fill="#7dd3fc" />
          <rect x="18" y="9" width="1" height="2" fill="#7dd3fc" />
        </g>
      )}
      {id === 'celestial-spire' && (
        <g>
          <rect x="5" y="19" width="14" height="3" fill="#3b2654" />
          <rect x="7" y="12" width="10" height="7" fill="#4c1d95" />
          <rect x="9" y="7" width="6" height="5" fill="#6d28d9" />
          <rect x="11" y="3" width="2" height="4" fill="#c084fc" />
          <rect x="10" y="1" width="4" height="2" fill="#e9d5ff" />
          <rect x="10" y="13" width="4" height="4" fill="#38bdf8" />
          <rect x="11" y="14" width="2" height="2" fill="#e0f2fe" />
          <rect x="3" y="5" width="2" height="2" fill="#fde047" />
          <rect x="18" y="6" width="2" height="2" fill="#fde047" />
          <rect x="19" y="11" width="1" height="1" fill="#c4b5fd" />
        </g>
      )}
      {id === 'phoenix-hearthstone' && (
        <g>
          <rect x="4" y="18" width="16" height="4" fill="#431407" />
          <rect x="6" y="15" width="12" height="3" fill="#9a3412" />
          <rect x="7" y="9" width="10" height="6" fill="#ea580c" />
          <rect x="4" y="7" width="3" height="5" fill="#fb923c" />
          <rect x="17" y="7" width="3" height="5" fill="#fb923c" />
          <rect x="5" y="5" width="2" height="3" fill="#fde047" />
          <rect x="17" y="5" width="2" height="3" fill="#fde047" />
          <rect x="10" y="4" width="4" height="8" fill="#fbbf24" />
          <rect x="11" y="6" width="2" height="6" fill="#fef08a" />
          <rect x="11" y="11" width="2" height="3" fill="#ffffff" />
        </g>
      )}
      {id === 'moonlight-greenhouse' && (
        <g>
          <rect x="3" y="18" width="18" height="3" fill="#3b2820" />
          <rect x="4" y="8" width="16" height="10" fill="#064e3b" />
          <rect x="5" y="7" width="14" height="1" fill="#5ce09e" />
          <rect x="4" y="8" width="1" height="10" fill="#5ce09e" />
          <rect x="19" y="8" width="1" height="10" fill="#5ce09e" />
          <rect x="11" y="8" width="2" height="10" fill="#34d399" opacity="0.55" />
          <rect x="7" y="13" width="3" height="5" fill="#22c55e" />
          <rect x="6" y="11" width="4" height="3" fill="#c084fc" />
          <rect x="14" y="12" width="3" height="6" fill="#10b981" />
          <rect x="13" y="10" width="5" height="3" fill="#fde047" />
          <rect x="8" y="3" width="2" height="2" fill="#fef08a" />
          <rect x="16" y="4" width="2" height="2" fill="#a7f3d0" />
        </g>
      )}
      {id === 'grand-vault' && (
        <g>
          <rect x="3" y="4" width="18" height="17" fill="#451a03" />
          <rect x="4" y="5" width="16" height="15" fill="#92400e" />
          <rect x="5" y="6" width="14" height="13" fill="#b45309" />
          <rect x="7" y="8" width="10" height="9" fill="#d97706" />
          <rect x="9" y="10" width="6" height="5" fill="#fde047" />
          <rect x="11" y="11" width="2" height="3" fill="#fef9c3" />
          <rect x="10" y="9" width="4" height="1" fill="#fbbf24" />
          <rect x="6" y="17" width="3" height="2" fill="#38bdf8" />
          <rect x="15" y="17" width="3" height="2" fill="#f43f5e" />
          <rect x="10" y="17" width="4" height="2" fill="#fde047" />
        </g>
      )}
    </svg>
  );
}

export function HomeSection({
  save,
  onUpgradeRoom,
  onBuyFurniture,
  onBuyMasterwork,
  onAscendHome,
  onRenameHome,
  onChangeAtmosphere,
}: {
  save: HeroSave;
  onUpgradeRoom: (roomId: HomeRoomId) => void;
  onBuyFurniture: (id: string) => void;
  onBuyMasterwork?: (id: string) => void;
  onAscendHome?: () => void;
  onRenameHome: (name: string) => void;
  onChangeAtmosphere?: (mode: AtmosphereOverride) => void;
}) {
  const t = getT(save.language);
  const isDe = save.language === 'de';
  const atmos = useAtmosphere(save.atmosphereMode || 'auto');
  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState(save.home.houseName);
  const [focusedRoom, setFocusedRoom] = useState<HomeRoomId>('living');
  const [studioTab, setStudioTab] = useState<'rooms' | 'decor' | 'masterworks' | 'trophies'>('rooms');
  const [decorRoomFilter, setDecorRoomFilter] = useState<'all' | HomeRoomId>('all');
  const [previewFurnitureId, setPreviewFurnitureId] = useState<string | null>(null);
  const [previewMasterworkId, setPreviewMasterworkId] = useState<string | null>(null);
  const [inspected, setInspected] = useState<{
    title: string;
    subtitle: string;
    detail: string;
    color: string;
  } | null>(null);
  const homeB = getHomeBonuses(save);
  const mwProg = getHomeMasterworkProgress(save);
  const mwSet = new Set(save.home.masterworks || []);
  const hasMw = (id: string) => mwSet.has(id) || previewMasterworkId === id;
  const furn = new Set(save.home.furniture);
  const hasFurn = (id: string) => furn.has(id) || previewFurnitureId === id;
  const rooms = save.home.rooms;
  const totalLevels = Object.values(rooms).reduce((a, b) => a + b, 0);

  const activeSeason = getActiveSeason();
  const ownedSeasonalItems = [
    ...ITEMS.filter((i) => i.seasonal && save.owned.includes(i.id)).map((i) => ({
      name: i.name,
      season: i.seasonal,
    })),
    ...COSMETICS.filter((c) => 'seasonal' in c && c.seasonal && save.ownedCosmetics.includes(c.id)).map((c) => ({
      name: c.name,
      season: c.seasonal,
    })),
  ];
  const hasFallDecor = ownedSeasonalItems.some((x) => x.season === 'fall');
  const hasWinterDecor = ownedSeasonalItems.some((x) => x.season === 'christmas');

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

  const activePet = useMemo(
    () => save.pets.find((p) => p.id === save.activePetId) || null,
    [save.pets, save.activePetId]
  );

  const petSprite = useMemo(
    () => (activePet ? buildPetSprite(activePet) : null),
    [activePet]
  );

  const roomColors: Record<HomeRoomId, string> = {
    living: '#fb923c',
    library: '#60a5fa',
    training: '#f87171',
    garden: '#5ce09e',
    trophy: '#e8b84b',
    basement: '#c084fc',
  };

  const focusedRoomDef = HOME_ROOMS.find((r) => r.id === focusedRoom) || HOME_ROOMS[0];
  const focusedRoomLvl = rooms[focusedRoom] || 0;
  const focusedRoomMaxed = focusedRoomLvl >= focusedRoomDef.maxLevel;
  const focusedRoomCost = focusedRoomDef.baseCost + focusedRoomLvl * 35;
  const focusedRoomHasDecor = HOME_FURNITURE.some((f) => f.room === focusedRoom);
  const previewItem = previewFurnitureId
    ? HOME_FURNITURE.find((f) => f.id === previewFurnitureId) || null
    : null;
  const previewMwItem = previewMasterworkId
    ? HOME_MASTERWORKS.find((m) => m.id === previewMasterworkId) || null
    : null;
  const filteredFurniture =
    decorRoomFilter === 'all'
      ? HOME_FURNITURE
      : HOME_FURNITURE.filter((f) => f.room === decorRoomFilter);
  const decorFilterRooms = HOME_ROOMS.filter((rm) =>
    HOME_FURNITURE.some((f) => f.room === rm.id)
  );

  return (
    <div className="space-y-5">
      {/* Header + Ultra-Detailed Pixel House Diorama */}
      <div className="rounded-2xl border border-white/[0.07] bg-[#18181b] p-4 sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <PixelCottageIcon />
            {editingName ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  onRenameHome(nameInput);
                  setEditingName(false);
                }}
                className="flex items-center gap-2"
              >
                <input
                  type="text"
                  maxLength={35}
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  className="rounded-lg border border-[#4c4063] bg-[#14141b] px-2.5 py-1 text-base font-bold text-[#f5f5f9] sm:text-sm"
                />
                <button
                  type="submit"
                  className="rounded-lg bg-[#9b7bf0] px-3 py-1 text-xs font-bold text-[#14111c]"
                >
                  Save
                </button>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setNameInput(save.home.houseName);
                  setEditingName(true);
                }}
                className="text-left text-lg font-bold text-[#f4f4f8] hover:text-[#c4a3f5]"
              >
                {save.home.houseName}
              </button>
            )}
          </div>
          <span className="font-mono-num inline-flex items-center gap-1.5 text-xs font-bold text-[#e8b84b]">
            <span>Sanctuary Lv. {totalLevels} ·</span>
            <RewardValue kind="gold" value={save.gold} iconClassName="h-3.5 w-3.5" />
          </span>
        </div>

        {/* Translucent Time-of-Day & Weather Preset Bar (No text description) */}
        {onChangeAtmosphere && (
          <div className="mb-3 rounded-2xl border border-white/[0.08] bg-[#12131a]/65 p-1.5 backdrop-blur-md">
            <div className="arcana-scroll flex items-center gap-1 overflow-x-auto">
              {ATMOSPHERE_PRESETS.map((preset) => {
                const active = (save.atmosphereMode || 'auto') === preset.id;
                const label =
                  preset.id === 'auto'
                    ? 'Auto'
                    : isDe
                      ? preset.labelDe
                      : preset.labelEn;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => onChangeAtmosphere(preset.id)}
                    className={`shrink-0 whitespace-nowrap rounded-xl border px-3 py-1.5 text-[11px] font-semibold transition-colors ${
                      active
                        ? 'border-white/25 bg-white/[0.14] text-[#f5f5f7]'
                        : 'border-transparent bg-transparent text-[#8e8e93] hover:bg-white/[0.06] hover:text-[#f5f5f7]'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Terraria / Stardew-Inspired High-Detail Pixel Sanctuary Cross-Section */}
        <div className="overflow-hidden rounded-xl border border-[#3a364d] bg-[#0e101c]">
          <svg
            viewBox="0 0 440 282"
            className="pixel-svg h-auto w-full select-none"
            shapeRendering="crispEdges"
            aria-label="Detailed Personal Pixel Home"
          >
            {/* Dynamic Layered Time & Weather Sky */}
            <rect x="0" y="0" width="440" height="58" fill={atmos.skyBands[0]} />
            <rect x="0" y="58" width="440" height="48" fill={atmos.skyBands[1]} />
            <rect x="0" y="106" width="440" height="44" fill={atmos.skyBands[2]} />
            <rect x="0" y="150" width="440" height="32" fill={atmos.skyBands[3]} />

            {/* Subtle Storm Sky Lightning Flash */}
            {atmos.lightningAccent && (
              <rect
                x="0"
                y="0"
                width="440"
                height="182"
                fill="#dbeafe"
                className="animate-storm-sky"
                pointerEvents="none"
              />
            )}

            {/* Twinkling Stars (Night & Dusk) */}
            {atmos.starsVisible &&
              [
                [24, 18], [52, 34], [84, 14], [136, 20], [282, 16], [322, 30], [412, 22], [356, 48], [18, 70],
              ].map(([sx, sy], i) => (
                <g key={i}>
                  <rect x={sx} y={sy} width={2} height={2} fill={i % 2 === 0 ? '#eef2ff' : '#9fb4e8'} />
                  {i % 3 === 0 && (
                    <>
                      <rect x={sx - 1} y={sy} width={1} height={2} fill="#7e94cc" />
                      <rect x={sx + 2} y={sy} width={1} height={2} fill="#7e94cc" />
                    </>
                  )}
                </g>
              ))}

            {/* Storm / Rain / Day Clouds */}
            {atmos.cloudsVisible && (
              <g opacity={atmos.weather === 'clear' ? 0.72 : 0.78}>
                {[
                  [34, 22],
                  [294, 28],
                  [374, 48],
                ].map(([cx, cy], ci) => (
                  <g key={ci}>
                    <rect
                      x={cx}
                      y={cy}
                      width="42"
                      height="9"
                      fill={atmos.weather === 'storm' ? '#21293b' : atmos.weather === 'rain' ? '#516078' : '#e0f2fe'}
                    />
                    <rect
                      x={cx + 7}
                      y={cy - 5}
                      width="26"
                      height="6"
                      fill={atmos.weather === 'storm' ? '#323d54' : atmos.weather === 'rain' ? '#64748b' : '#ffffff'}
                    />
                  </g>
                ))}
              </g>
            )}

            {/* Animated Intermittent Pixel Lightning Bolt */}
            {atmos.lightningAccent && (
              <g className="animate-storm-lightning" pointerEvents="none">
                <rect x="336" y="34" width="4" height="10" fill="#fef08a" />
                <rect x="332" y="44" width="6" height="4" fill="#fde047" />
                <rect x="334" y="48" width="4" height="10" fill="#fef08a" />
                <rect x="330" y="58" width="5" height="4" fill="#fde047" />
                <rect x="331" y="62" width="3" height="9" fill="#ffffff" />
              </g>
            )}

            {/* Sun / Dawn Horizon Sun / Glowing Crescent Moon */}
            {atmos.sunMoonKind === 'moon' && (
              <>
                <rect x="374" y="14" width="24" height="24" fill={atmos.skyBands[2]} opacity="0.45" />
                <rect x="378" y="18" width="16" height="16" fill="#f7df94" />
                <rect x="380" y="16" width="12" height="20" fill="#f7df94" />
                <rect x="376" y="20" width="20" height="12" fill="#f7df94" />
                <rect x="384" y="17" width="13" height="14" fill={atmos.skyBands[0]} />
              </>
            )}
            {(atmos.sunMoonKind === 'sun' || atmos.sunMoonKind === 'dawn-sun') && (
              <g>
                <rect
                  x={atmos.sunMoonKind === 'dawn-sun' ? 356 : 374}
                  y={atmos.sunMoonKind === 'dawn-sun' ? 84 : 18}
                  width="24"
                  height="24"
                  fill={atmos.sunMoonColor}
                  opacity="0.24"
                />
                <rect
                  x={atmos.sunMoonKind === 'dawn-sun' ? 360 : 378}
                  y={atmos.sunMoonKind === 'dawn-sun' ? 88 : 22}
                  width="16"
                  height="16"
                  fill={atmos.sunMoonColor}
                />
                <rect
                  x={atmos.sunMoonKind === 'dawn-sun' ? 363 : 381}
                  y={atmos.sunMoonKind === 'dawn-sun' ? 91 : 25}
                  width="10"
                  height="10"
                  fill="#fef9c3"
                />
              </g>
            )}

            {/* Distant Mountain Ridge & Horizon Mist */}
            <polygon points="0,178 46,120 98,178" fill="#161d34" />
            <polygon points="280,178 344,114 416,178" fill="#18213a" />
            <polygon points="366,178 424,126 440,148 440,178" fill="#1c2742" />
            <rect x="0" y="166" width="440" height="14" fill={atmos.horizonMist} opacity="0.32" />

            {/* Background Pine Trees (Left & Far Right) */}
            {[16, 32, 418].map((tx, idx) => (
              <g key={idx}>
                <rect x={tx} y={142} width={4} height={38} fill="#3d2922" />
                <polygon points={`${tx - 10},162 ${tx + 2},132 ${tx + 14},162`} fill="#1d3c30" />
                <polygon points={`${tx - 8},148 ${tx + 2},120 ${tx + 12},148`} fill="#264e3d" />
                <polygon points={`${tx - 6},134 ${tx + 2},112 ${tx + 10},134`} fill={atmos.weather === 'snow' ? '#cbd5e1' : '#2f614b'} />
              </g>
            ))}

            {/* Grass, Cobble & Deep Subterranean Earth Strata */}
            <rect x="0" y="178" width="440" height="104" fill="#2b5236" />
            <rect x="0" y="178" width="440" height="4" fill={atmos.weather === 'snow' ? '#e2e8f0' : '#46804f'} />
            <rect x="0" y="188" width="440" height="94" fill="#33221b" />
            <rect x="0" y="206" width="440" height="76" fill="#261914" />
            <rect x="0" y="246" width="440" height="36" fill="#1b1414" />
            {/* Soil pebbles, stone fossils & grass tufts */}
            {[14, 28, 304, 344, 396, 422].map((gx, i) => (
              <rect key={i} x={gx} y={175} width={4} height={3} fill={atmos.weather === 'snow' ? '#f8fafc' : '#5ca361'} />
            ))}
            {[18, 328, 356, 394, 418, 12, 342, 382, 408].map((px, i) => (
              <rect key={i} x={px} y={194 + (i % 5) * 14} width={7} height={3} fill="#4a3b38" />
            ))}
            {[64, 134, 212, 276, 348, 402].map((sx, i) => (
              <rect key={`deep-${i}`} x={sx} y={258 + (i % 2) * 8} width={10} height={4} fill="#2e2b33" />
            ))}

            {/* Front Porch Cobble Path */}
            <rect x="52" y="180" width="48" height="6" fill="#6b7280" />
            <rect x="56" y="182" width="10" height="3" fill="#9ca3af" />
            <rect x="72" y="181" width="12" height="3" fill="#9ca3af" />
            <rect x="88" y="182" width="10" height="3" fill="#9ca3af" />

            {/* Wooden House Signpost on Left Lawn */}
            <rect x="22" y="156" width="3" height="24" fill="#5e3e2c" />
            <rect x="8" y="150" width="30" height="12" fill="#261913" />
            <rect x="10" y="152" width="26" height="8" fill="#8f6343" />
            <rect x="13" y="155" width="20" height="2" fill="#f5dfb0" />

            {/* ================== HOUSE ROOF & CHIMNEY ================== */}
            {/* Stone Brick Chimney with Rising Pixel Smoke */}
            <rect x="242" y="16" width="20" height="34" fill="#454859" />
            <rect x="240" y="14" width="24" height="4" fill="#63687d" />
            <rect x="245" y="20" width="6" height="3" fill="#5d6175" />
            <rect x="253" y="25" width="6" height="3" fill="#5d6175" />
            <rect x="245" y="30" width="6" height="3" fill="#5d6175" />
            {/* Animated / Layered Smoke Puffs */}
            <rect x="249" y="8" width="5" height="4" fill="#9da7c4" opacity="0.7" />
            <rect x="253" y="3" width="6" height="4" fill="#c2cbe3" opacity="0.55" />
            <rect x="258" y="0" width="4" height="3" fill="#dce3f5" opacity="0.4" />

            {/* Shingled Gable Roof */}
            <polygon points="32,56 176,12 320,56" fill="#3a1e28" />
            <polygon points="38,56 176,16 314,56" fill="#592e3b" />
            <polygon points="48,56 176,22 304,56" fill="#733c4b" />
            {atmos.weather === 'snow' && (
              <polygon points="36,56 176,13 316,56 302,56 176,19 50,56" fill="#e2e8f0" opacity="0.88" />
            )}
            {/* Shingle Horizontal Stripes */}
            <rect x="92" y="40" width="168" height="2" fill="#4a2531" />
            <rect x="66" y="48" width="220" height="2" fill="#4a2531" />
            {/* Attic Dormer Window (Warmly Lit at Night / Dusk / Storm) */}
            {atmos.litWindows && (
              <rect x="165" y="27" width="22" height="18" fill="#fb923c" opacity="0.28" />
            )}
            <rect x="164" y="26" width="24" height="20" fill="#3a2822" />
            <rect
              x="168"
              y="30"
              width="16"
              height="12"
              fill={atmos.litWindows ? '#fde047' : '#7ec2f2'}
            />
            {atmos.litWindows && (
              <rect x="170" y="32" width="12" height="8" fill="#fef9c3" opacity="0.75" />
            )}
            <rect x="175" y="30" width="2" height="12" fill="#3a2822" />
            <rect x="168" y="35" width="16" height="2" fill="#3a2822" />

            {/* Exterior House Frame */}
            <rect x="44" y="54" width="264" height="126" fill="#2e221d" />

            {/* ================== UPPER LEFT: STUDY LIBRARY ================== */}
            <g onClick={() => setFocusedRoom('library')} className="cursor-pointer">
              <rect x="48" y="58" width="126" height="54" fill="#231d30" />
              {/* Wallpaper vertical stripes & wood wainscot */}
              {[58, 72, 86, 100, 114, 128, 142, 156].map((wx) => (
                <rect key={wx} x={wx} y={58} width={2} height={40} fill="#2b243b" />
              ))}
              <rect x="48" y="96" width="126" height="16" fill="#3d2b24" />
              <rect x="48" y="96" width="126" height="2" fill="#593f34" />

              {/* Arched Window Showing Live Weather & Warm Interior Glow */}
              {atmos.litWindows && (
                <rect x="106" y="62" width="26" height="28" fill="#fbbf24" opacity="0.16" />
              )}
              <rect x="108" y="64" width="22" height="24" fill="#4d352b" />
              <rect
                x="111"
                y="67"
                width="16"
                height="18"
                fill={atmos.litWindows ? '#fbbf24' : atmos.skyBands[1]}
              />
              {atmos.litWindows ? (
                <rect x="113" y="69" width="12" height="14" fill="#fef08a" opacity="0.75" />
              ) : (
                <>
                  {atmos.starsVisible && (
                    <>
                      <rect x="114" y="70" width="2" height="2" fill="#fff2b2" />
                      <rect x="122" y="75" width="2" height="2" fill="#c7d8ff" />
                    </>
                  )}
                </>
              )}
              <rect x="118" y="67" width="2" height="18" fill="#4d352b" />
              <rect x="111" y="75" width="16" height="2" fill="#4d352b" />

              {rooms.library > 0 ? (
                <g>
                  {/* Tall Oak Bookcase 1 */}
                  <rect x="54" y="62" width="32" height="48" fill="#4f3325" />
                  <rect x="56" y="64" width="28" height="44" fill="#261916" />
                  {/* Shelves & Multi-Colored Books */}
                  {[66, 76, 86, 96].map((sy, si) => (
                    <g key={sy}>
                      <rect x="56" y={sy + 7} width="28" height="2" fill="#6b4634" />
                      <rect x="58" y={sy} width="4" height="7" fill={si % 2 === 0 ? '#d95b5b' : '#589be0'} />
                      <rect x="63" y={sy + 1} width="3" height="6" fill="#e8b84b" />
                      <rect x="67" y={sy} width="4" height="7" fill="#5ce09e" />
                      <rect x="72" y={sy + 1} width="3" height="6" fill="#a78bfa" />
                      <rect x="76" y={sy} width="5" height="7" fill={si === 1 ? '#38bdf8' : '#e07a5f'} />
                    </g>
                  ))}

                  {/* Extra Lv.2+ Arcane Scroll Stand & Floating Crystal */}
                  {rooms.library >= 2 && (
                    <g>
                      <rect x="91" y="70" width="12" height="16" fill="#734b35" />
                      <rect x="93" y="72" width="8" height="12" fill="#ebd9b0" />
                      <rect x="95" y="75" width="4" height="2" fill="#78533a" />
                      <rect x="95" y="79" width="4" height="2" fill="#78533a" />
                    </g>
                  )}
                  {rooms.library >= 3 && (
                    <g>
                      <rect x="94" y="60" width="6" height="6" fill="#60a5fa" />
                      <rect x="95" y="61" width="4" height="4" fill="#cfeaff" />
                    </g>
                  )}
                </g>
              ) : (
                <g>
                  {/* Cobweb & Locked Dusty Crates */}
                  <polygon points="48,58 68,58 48,78" fill="#666882" opacity="0.35" />
                  <rect x="58" y="94" width="18" height="16" fill="#4f3728" />
                  <rect x="60" y="96" width="14" height="12" fill="#694b38" />
                  <rect x="82" y="76" width="58" height="14" fill="#171421" opacity="0.85" />
                  <text x="111" y="86" textAnchor="middle" fill="#9c9cb5" fontSize="7.5" fontWeight="700">
                    Study (Locked)
                  </text>
                </g>
              )}

              {/* Rune-Carved Desk Furniture (Owned or Live Preview) */}
              {hasFurn('scholar-desk') && (
                <g
                  opacity={!furn.has('scholar-desk') ? 0.85 : 1}
                  onClick={(e) => {
                    e.stopPropagation();
                    setFocusedRoom('library');
                    const def = HOME_FURNITURE.find((f) => f.id === 'scholar-desk');
                    if (def) {
                      setInspected({
                        title: def.name,
                        subtitle: `Study Library · Lv.${rooms.library || 0}${!furn.has('scholar-desk') ? ' (Preview)' : ''}`,
                        detail: def.perk,
                        color: roomColors.library,
                      });
                    }
                  }}
                  className="cursor-pointer"
                >
                  <rect x="92" y="94" width="38" height="4" fill="#82563c" />
                  <rect x="95" y="98" width="4" height="14" fill="#593827" />
                  <rect x="123" y="98" width="4" height="14" fill="#593827" />
                  {/* Open Spellbook & Glowing Lamp */}
                  <rect x="98" y="89" width="14" height="5" fill="#f5ead0" />
                  <rect x="104" y="89" width="2" height="5" fill="#c7b287" />
                  <rect x="116" y="86" width="7" height="8" fill="#38bdf8" />
                  <rect x="118" y="88" width="3" height="4" fill="#e0f7ff" />
                </g>
              )}

              {/* Brass Astrolabe Telescope Furniture (Owned or Live Preview) */}
              {hasFurn('star-telescope') && (
                <g
                  opacity={!furn.has('star-telescope') ? 0.85 : 1}
                  onClick={(e) => {
                    e.stopPropagation();
                    setFocusedRoom('library');
                    const def = HOME_FURNITURE.find((f) => f.id === 'star-telescope');
                    if (def) {
                      setInspected({
                        title: def.name,
                        subtitle: `Study Library · Lv.${rooms.library || 0}${!furn.has('star-telescope') ? ' (Preview)' : ''}`,
                        detail: def.perk,
                        color: roomColors.library,
                      });
                    }
                  }}
                  className="cursor-pointer"
                >
                  <rect x="148" y="76" width="14" height="5" fill="#e8b84b" />
                  <rect x="145" y="74" width="5" height="5" fill="#fde68a" />
                  <rect x="159" y="77" width="4" height="4" fill="#93c5fd" />
                  <rect x="153" y="81" width="3" height="29" fill="#7d533c" />
                  <rect x="147" y="106" width="4" height="6" fill="#593827" />
                  <rect x="158" y="106" width="4" height="6" fill="#593827" />
                </g>
              )}
            </g>

            {/* ================== UPPER RIGHT: TROPHY ALCOVE & QUARTERS ================== */}
            <g onClick={() => setFocusedRoom('trophy')} className="cursor-pointer">
              <rect x="178" y="58" width="126" height="54" fill="#2b202e" />
              {/* Warm wood wainscot & Crimson Wall Tapestry */}
              <rect x="178" y="96" width="126" height="16" fill="#422c26" />
              <rect x="184" y="62" width="16" height="26" fill="#7c2d3b" />
              <rect x="186" y="64" width="12" height="20" fill="#a13d4f" />
              <rect x="190" y="68" width="4" height="10" fill="#e8b84b" />

              {/* Cozy Bedside Window with Warm Glow when Dusk / Night / Storm */}
              {atmos.litWindows && (
                <rect x="280" y="60" width="22" height="22" fill="#fb923c" opacity="0.2" />
              )}
              <rect x="282" y="62" width="18" height="18" fill="#4d352b" />
              <rect
                x="284"
                y="64"
                width="14"
                height="14"
                fill={atmos.litWindows ? '#fbbf24' : atmos.skyBands[1]}
              />
              {atmos.litWindows && (
                <rect x="286" y="66" width="10" height="10" fill="#fef08a" opacity="0.72" />
              )}
              <rect x="290" y="64" width="2" height="14" fill="#4d352b" />
              <rect x="284" y="70" width="14" height="2" fill="#4d352b" />

              {/* Cozy Quilted Hero Bed */}
              <rect x="254" y="92" width="44" height="18" fill="#593828" />
              <rect x="252" y="84" width="5" height="26" fill="#6e4632" />
              <rect x="295" y="88" width="5" height="22" fill="#6e4632" />
              <rect x="257" y="88" width="12" height="6" fill="#ede9fe" />
              <rect x="269" y="90" width="26" height="12" fill="#9b7bf0" />
              <rect x="271" y="92" width="22" height="4" fill="#c4b5fd" />

              {/* Oak Trophy Shelf */}
              <rect x="206" y="78" width="74" height="4" fill="#7d523a" />
              <rect x="208" y="82" width="4" height="5" fill="#543626" />
              <rect x="274" y="82" width="4" height="5" fill="#543626" />

              {rooms.trophy > 0 || save.home.trophies.length > 0 ? (
                <g>
                  {save.home.trophies.length > 5 && (
                    <>
                      <rect x="206" y="98" width="46" height="3" fill="#7d523a" />
                      <rect x="208" y="101" width="3" height="4" fill="#543626" />
                      <rect x="247" y="101" width="3" height="4" fill="#543626" />
                    </>
                  )}
                  {save.home.trophies.map((tid, idx) => {
                    const tr = HOME_TROPHIES[tid];
                    const row2 = idx >= 5;
                    const tx = row2 ? 209 + (idx - 5) * 14 : 210 + idx * 14;
                    const ty = row2 ? 87 : 67;
                    return (
                      <g
                        key={tid}
                        onClick={(e) => {
                          e.stopPropagation();
                          setFocusedRoom('trophy');
                          if (tr) {
                            setInspected({
                              title: save.language === 'de' ? (tr.nameDe || tr.name) : tr.name,
                              subtitle: save.language === 'de' ? 'Trophäennische' : 'Trophy Alcove',
                              detail: save.language === 'de' ? (tr.descDe || tr.desc) : tr.desc,
                              color: tr.color,
                            });
                          }
                        }}
                        className="cursor-pointer"
                      >
                        <PixelTrophyIcon
                          id={tid}
                          x={tx}
                          y={ty}
                          color={tr?.color || '#e8b84b'}
                        />
                      </g>
                    );
                  })}
                  {/* Knight Armor Stand at Lv.2+ */}
                  {rooms.trophy >= 2 && (
                    <g transform="translate(185, 89)">
                      <rect x={4} y={0} width={6} height={6} fill="#9ca3af" />
                      <rect x={2} y={6} width={10} height={10} fill="#6b7280" />
                      <rect x={5} y={16} width={4} height={6} fill="#4b3629" />
                    </g>
                  )}
                </g>
              ) : (
                <g>
                  <rect x="208" y="64" width="68" height="13" fill="#181421" opacity="0.82" />
                  <text x="242" y="73" textAnchor="middle" fill="#a2a2b8" fontSize="7" fontWeight="700">
                    Trophy Alcove
                  </text>
                </g>
              )}
            </g>

            {/* Floor Divider Beam & Central Ladder Shaft */}
            <rect x="44" y="112" width="264" height="6" fill="#5e4031" />
            <rect x="44" y="112" width="264" height="2" fill="#825a46" />
            <rect x="174" y="58" width="4" height="122" fill="#4f3629" />
            {/* Wooden Ladder Connecting Floors */}
            <rect x="158" y="86" width="2" height="86" fill="#9c6f4b" />
            <rect x="168" y="86" width="2" height="86" fill="#9c6f4b" />
            {[92, 102, 112, 122, 132, 142, 152, 162].map((ly) => (
              <rect key={ly} x="160" y={ly} width="8" height="2" fill="#ba8961" />
            ))}

            {/* ================== GROUND LEFT: LIVING HALL (+ HERO & PET!) ================== */}
            <g onClick={() => setFocusedRoom('living')} className="cursor-pointer">
              <rect x="48" y="118" width="126" height="62" fill="#2c2330" />
              {/* Brick lower stone wainscot */}
              <rect x="48" y="156" width="126" height="24" fill="#3a2c29" />
              <rect x="48" y="156" width="126" height="2" fill="#5e453b" />
              {/* Wooden Floorboards */}
              <rect x="48" y="176" width="126" height="4" fill="#6b4a36" />

              {/* Arched Oak Front Door with Iron Bands */}
              <rect x="54" y="132" width="24" height="44" fill="#261914" />
              <rect x="56" y="134" width="20" height="42" fill="#63402e" />
              <rect x="56" y="144" width="20" height="2" fill="#3b3d4a" />
              <rect x="56" y="162" width="20" height="2" fill="#3b3d4a" />
              <rect x="70" y="152" width="3" height="3" fill="#fbbf24" />

              {/* Framed Landscape Painting on Wall */}
              <rect x="88" y="124" width="24" height="16" fill="#704b36" />
              <rect x="90" y="126" width="20" height="12" fill="#3b6e8c" />
              <polygon points="90,138 98,131 105,138" fill="#3a6b48" />
              <rect x="104" y="128" width="3" height="3" fill="#fde047" />

              {/* Crackling Stone Hearth Furniture */}
              {hasFurn('oak-hearth') ? (
                <g
                  opacity={!furn.has('oak-hearth') ? 0.85 : 1}
                  onClick={(e) => {
                    e.stopPropagation();
                    setFocusedRoom('living');
                    const def = HOME_FURNITURE.find((f) => f.id === 'oak-hearth');
                    if (def) {
                      setInspected({
                        title: def.name,
                        subtitle: `Hearth · Lv.${rooms.living || 0}${!furn.has('oak-hearth') ? ' (Preview)' : ''}`,
                        detail: def.perk,
                        color: roomColors.living,
                      });
                    }
                  }}
                  className="cursor-pointer"
                >
                  <rect x="132" y="124" width="30" height="52" fill="#545869" />
                  <rect x="130" y="142" width="34" height="4" fill="#73788c" />
                  {/* Brick pattern */}
                  <rect x="135" y="128" width="8" height="4" fill="#696e82" />
                  <rect x="148" y="134" width="9" height="4" fill="#696e82" />
                  {/* Firebox & Layered Flames */}
                  <rect x="138" y="154" width="18" height="22" fill="#140f17" />
                  <rect x="140" y="170" width="14" height="4" fill="#5c3a28" />
                  <rect x="141" y="160" width="12" height="11" fill="#ea580c" opacity="0.9" />
                  <rect x="143" y="158" width="8" height="12" fill="#fb923c" />
                  <rect x="145" y="162" width="4" height="8" fill="#fde047" />
                  <rect x="146" y="165" width="2" height="4" fill="#ffffff" />
                  {/* Warm Firelight Floor Reflection */}
                  <rect x="128" y="176" width="36" height="3" fill="#fb923c" opacity="0.25" />
                </g>
              ) : (
                /* Cozy Small Dining Table with Candle when Hearth not bought yet */
                <g>
                  <rect x="132" y="158" width="26" height="4" fill="#7d533c" />
                  <rect x="135" y="162" width="3" height="14" fill="#593a2a" />
                  <rect x="152" y="162" width="3" height="14" fill="#593a2a" />
                  <rect x="142" y="152" width="4" height="6" fill="#fef3c7" />
                  <rect x="143" y="149" width="2" height="3" fill="#fb923c" />
                </g>
              )}

              {/* Embroidered Geometric Tapestry Rug */}
              {hasFurn('woven-rug') && (
                <g
                  opacity={!furn.has('woven-rug') ? 0.85 : 1}
                  onClick={(e) => {
                    e.stopPropagation();
                    setFocusedRoom('living');
                    const def = HOME_FURNITURE.find((f) => f.id === 'woven-rug');
                    if (def) {
                      setInspected({
                        title: def.name,
                        subtitle: `Hearth · Lv.${rooms.living || 0}${!furn.has('woven-rug') ? ' (Preview)' : ''}`,
                        detail: def.perk,
                        color: roomColors.living,
                      });
                    }
                  }}
                  className="cursor-pointer"
                >
                  <rect x="82" y="173" width="54" height="4" fill="#b83b5e" />
                  <rect x="85" y="174" width="48" height="2" fill="#f08a5d" />
                  <rect x="103" y="174" width="12" height="2" fill="#ffe680" />
                </g>
              )}

              {/* The Player's Actual Customized Hero Standing Inside Their Home! */}
              <g transform="translate(82, 126) scale(0.8)">
                <g dangerouslySetInnerHTML={{ __html: heroLayers.charRects }} />
                {heroLayers.wispRects && <g dangerouslySetInnerHTML={{ __html: heroLayers.wispRects }} />}
              </g>

              {/* Active Pet Companion Inside the Living Hall */}
              {petSprite && (
                <g transform="translate(114, 155) scale(0.9)">
                  <g dangerouslySetInnerHTML={{ __html: petSprite.rects }} />
                </g>
              )}
            </g>

            {/* ================== GROUND RIGHT: TRAINING ROOM & ARMORY ================== */}
            <g onClick={() => setFocusedRoom('training')} className="cursor-pointer">
              <rect x="178" y="118" width="126" height="62" fill="#232530" />
              {/* Ashlar Stone Wall Blocks */}
              {[124, 138, 152, 166].map((by, row) =>
                [184, 212, 240, 268].map((bx) => (
                  <rect
                    key={`${bx}-${by}`}
                    x={bx + (row % 2 === 0 ? 0 : 8)}
                    y={by}
                    width={18}
                    height={10}
                    fill="#2b2e3d"
                  />
                ))
              )}
              <rect x="178" y="176" width="126" height="4" fill="#4f5466" />

              {rooms.training > 0 ? (
                <g>
                  {/* Wall Torch */}
                  <rect x="188" y="134" width="3" height="12" fill="#63402e" />
                  <rect x="187" y="128" width="5" height="6" fill="#fb923c" />
                  <rect x="188" y="130" width="3" height="3" fill="#fde047" />

                  {/* Weapon & Shield Rack */}
                  <rect x="198" y="142" width="36" height="34" fill="#4f3325" />
                  <rect x="200" y="144" width="32" height="30" fill="#2e211b" />
                  {/* Sword */}
                  <rect x="206" y="146" width="3" height="18" fill="#cbd5e1" />
                  <rect x="203" y="160" width="9" height="2" fill="#e8b84b" />
                  {/* Battleaxe */}
                  <rect x="218" y="146" width="3" height="22" fill="#8c5f42" />
                  <rect x="215" y="146" width="8" height="7" fill="#94a3b8" />
                  {/* Round Shield */}
                  <rect x="224" y="152" width="8" height="10" fill="#2563eb" />
                  <rect x="226" y="154" width="4" height="6" fill="#fbbf24" />

                  {/* Archery Bullseye Target */}
                  <rect x="282" y="134" width="14" height="18" fill="#f5e6c8" />
                  <rect x="284" y="136" width="10" height="14" fill="#dc2626" />
                  <rect x="286" y="139" width="6" height="8" fill="#f5e6c8" />
                  <rect x="288" y="141" width="2" height="4" fill="#eab308" />

                  {/* Iron Anvil at Lv.2+ */}
                  {rooms.training >= 2 && (
                    <g transform="translate(238, 162)">
                      <rect x={0} y={4} width={16} height={4} fill="#64748b" />
                      <rect x={4} y={8} width={8} height={6} fill="#475569" />
                    </g>
                  )}
                </g>
              ) : (
                <g>
                  <rect x="194" y="156" width="22" height="20" fill="#4a3327" />
                  <rect x="206" y="136" width="70" height="14" fill="#171421" opacity="0.85" />
                  <text x="241" y="146" textAnchor="middle" fill="#9c9cb5" fontSize="7.5" fontWeight="700">
                    Training (Locked)
                  </text>
                </g>
              )}

              {/* Sparring Automaton Furniture (Owned or Live Preview) */}
              {hasFurn('iron-dummy') && (
                <g
                  opacity={!furn.has('iron-dummy') ? 0.85 : 1}
                  transform="translate(260, 138)"
                  onClick={(e) => {
                    e.stopPropagation();
                    setFocusedRoom('training');
                    const def = HOME_FURNITURE.find((f) => f.id === 'iron-dummy');
                    if (def) {
                      setInspected({
                        title: def.name,
                        subtitle: `Training Room · Lv.${rooms.training || 0}${!furn.has('iron-dummy') ? ' (Preview)' : ''}`,
                        detail: def.perk,
                        color: roomColors.training,
                      });
                    }
                  }}
                  className="cursor-pointer"
                >
                  <rect x={7} y={22} width={4} height={16} fill="#63402e" />
                  <rect x={3} y={10} width={12} height={14} fill="#c2956b" />
                  <rect x={0} y={12} width={18} height={4} fill="#7d533c" />
                  <rect x={5} y={1} width={8} height={9} fill="#94a3b8" />
                  <rect x={7} y={4} width={4} height={2} fill="#1e293b" />
                  {/* Wooden Buckler on arm */}
                  <rect x={15} y={11} width={5} height={8} fill="#d97706" />
                </g>
              )}
            </g>

            {/* Exterior Porch Hanging Lantern */}
            {atmos.litWindows && (
              <circle cx="41" cy="121" r="11" fill="#fb923c" opacity="0.24" />
            )}
            <rect x="36" y="114" width="10" height="3" fill="#3a3d4d" />
            <rect x="38" y="117" width="6" height="8" fill="#18141c" />
            <rect x="39" y="119" width="4" height="4" fill={atmos.litWindows ? '#fef08a' : '#fde047'} />

            {/* ================== COURTYARD RIGHT: HERB GARDEN ================== */}
            <g onClick={() => setFocusedRoom('garden')} className="cursor-pointer">
              {/* Garden Fence */}
              <rect x="308" y="160" width="114" height="3" fill="#5e3f2d" />
              {[316, 336, 356, 376, 396, 416].map((fx) => (
                <rect key={fx} x={fx} y={154} width={4} height={24} fill="#78513a" />
              ))}

              {rooms.garden > 0 ? (
                <g>
                  {/* Stone Lantern Post */}
                  <rect x="406" y="144" width="6" height="34" fill="#6b7280" />
                  <rect x="404" y="138" width="10" height="8" fill="#4b5563" />
                  <rect x="407" y="140" width="4" height="4" fill="#a7f3d0" />

                  {/* Raised Oak Planter Boxes */}
                  <rect x="314" y="164" width="84" height="14" fill="#63402e" />
                  <rect x="316" y="164" width="80" height="4" fill="#3b261c" />

                  {/* Sprouting Pixel Herbs & Glowing Mushrooms */}
                  <rect x="320" y="152" width="12" height="12" fill="#34d399" />
                  <rect x="322" y="148" width="8" height="6" fill="#6ee7b7" />
                  <rect x="338" y="150" width="14" height="14" fill="#22c55e" />
                  <rect x="342" y="148" width="4" height="4" fill="#f43f5e" />
                  <rect x="346" y="154" width="4" height="4" fill="#fbbf24" />

                  {/* Glowing Mushrooms at Lv.2+ */}
                  {rooms.garden >= 2 && (
                    <g>
                      <rect x="358" y="156" width="4" height="8" fill="#e2e8f0" />
                      <rect x="355" y="152" width="10" height="5" fill="#38bdf8" />
                    </g>
                  )}
                </g>
              ) : (
                <g>
                  <rect x="326" y="154" width="76" height="14" fill="#171421" opacity="0.82" />
                  <text x="364" y="164" textAnchor="middle" fill="#9c9cb5" fontSize="7.5" fontWeight="700">
                    Garden (Locked)
                  </text>
                </g>
              )}

              {/* Luminous Moonflower Planter Furniture (Owned or Live Preview) */}
              {hasFurn('moon-planter') && (
                <g
                  opacity={!furn.has('moon-planter') ? 0.85 : 1}
                  onClick={(e) => {
                    e.stopPropagation();
                    setFocusedRoom('garden');
                    const def = HOME_FURNITURE.find((f) => f.id === 'moon-planter');
                    if (def) {
                      setInspected({
                        title: def.name,
                        subtitle: `Herb Garden · Lv.${rooms.garden || 0}${!furn.has('moon-planter') ? ' (Preview)' : ''}`,
                        detail: def.perk,
                        color: roomColors.garden,
                      });
                    }
                  }}
                  className="cursor-pointer"
                >
                  <rect x="374" y="146" width="16" height="18" fill="#4c1d95" opacity="0.4" />
                  <rect x="380" y="154" width="3" height="10" fill="#4ade80" />
                  <rect x="376" y="144" width="12" height="10" fill="#a78bfa" />
                  <rect x="379" y="146" width="6" height="6" fill="#e9d5ff" />
                  <rect x="381" y="148" width="2" height="2" fill="#fef08a" />
                  {/* Fireflies */}
                  <rect x="372" y="138" width="2" height="2" fill="#fde047" />
                  <rect x="392" y="140" width="2" height="2" fill="#67e8f9" />
                </g>
              )}
            </g>

            {/* ================== SUBTERRANEAN: ALCHEMIST CELLAR (BASEMENT) ================== */}
            <g onClick={() => setFocusedRoom('basement')} className="cursor-pointer">
              {/* Heavy Stone Foundation Rim & Cellar Outer Masonry */}
              <rect x="44" y="180" width="264" height="6" fill="#474a59" />
              <rect x="44" y="186" width="264" height="62" fill="#1d1e29" />
              <rect x="48" y="186" width="256" height="58" fill="#171522" />

              {/* Stone Ashlar Vault Wall */}
              {[190, 204, 218, 232].map((by, row) =>
                [52, 84, 116, 148, 180, 212, 244, 276].map((bx) => (
                  <rect
                    key={`cellar-${bx}-${by}`}
                    x={bx + (row % 2 === 0 ? 0 : 10)}
                    y={by}
                    width={20}
                    height={10}
                    fill="#211f2e"
                  />
                ))
              )}
              {/* Flagstone Cellar Floor */}
              <rect x="48" y="240" width="256" height="4" fill="#3a3d4d" />

              {/* Wooden Cellar Staircase on Left */}
              <rect x="54" y="186" width="3" height="54" fill="#5e3e2c" />
              {[192, 200, 208, 216, 224, 232].map((sy, idx) => (
                <rect key={`step-${sy}`} x={56 + idx * 4} y={sy} width={10} height={3} fill="#7d533c" />
              ))}

              {(rooms.basement || 0) > 0 ? (
                <g>
                  {/* Warm Wall Sconces */}
                  <rect x="94" y="200" width="3" height="10" fill="#5e3e2c" />
                  <rect x="93" y="195" width="5" height="5" fill="#fb923c" />
                  <rect x="94" y="196" width="3" height="3" fill="#fde047" />
                  <rect x="284" y="200" width="3" height="10" fill="#5e3e2c" />
                  <rect x="283" y="195" width="5" height="5" fill="#c084fc" />
                  <rect x="284" y="196" width="3" height="3" fill="#f3e8ff" />

                  {/* Glowing Elixir Shelf */}
                  <rect x="114" y="196" width="58" height="3" fill="#6b4634" />
                  <rect x="114" y="210" width="58" height="3" fill="#6b4634" />
                  {/* Bottles on Top Shelf */}
                  <rect x="118" y="189" width="5" height="7" fill="#ef4444" />
                  <rect x="126" y="190" width="6" height="6" fill="#38bdf8" />
                  <rect x="135" y="188" width="5" height="8" fill="#5ce09e" />
                  <rect x="144" y="190" width="5" height="6" fill="#a855f7" />
                  <rect x="153" y="189" width="6" height="7" fill="#fbbf24" />
                  {/* Bottles on Lower Shelf */}
                  <rect x="120" y="203" width="6" height="7" fill="#60a5fa" />
                  <rect x="130" y="204" width="5" height="6" fill="#f43f5e" />
                  <rect x="142" y="202" width="6" height="8" fill="#34d399" />

                  {/* Crystal Alembic at Lv.2+ */}
                  {(rooms.basement || 0) >= 2 && (
                    <g>
                      <rect x="180" y="220" width="16" height="20" fill="#4f3325" />
                      <rect x="183" y="208" width="10" height="12" fill="#38bdf8" opacity="0.7" />
                      <rect x="186" y="204" width="4" height="4" fill="#bae6fd" />
                      <rect x="185" y="212" width="6" height="6" fill="#c084fc" />
                    </g>
                  )}
                </g>
              ) : (
                <g>
                  {/* Cobwebs & Old Cellar Crates */}
                  <polygon points="282,186 304,186 304,208" fill="#666882" opacity="0.3" />
                  <rect x="114" y="222" width="18" height="18" fill="#4f3728" />
                  <rect x="116" y="224" width="14" height="14" fill="#694b38" />
                  <rect x="138" y="226" width="14" height="14" fill="#4f3728" />
                  <rect x="150" y="206" width="92" height="16" fill="#14121d" opacity="0.88" />
                  <text x="196" y="217" textAnchor="middle" fill="#a7a7be" fontSize="7.5" fontWeight="700">
                    Cellar (Locked)
                  </text>
                </g>
              )}

              {/* Oak Reserve Barrels Furniture (Owned or Live Preview) */}
              {hasFurn('barrel-rack') && (
                <g
                  opacity={!furn.has('barrel-rack') ? 0.85 : 1}
                  onClick={(e) => {
                    e.stopPropagation();
                    setFocusedRoom('basement');
                    const def = HOME_FURNITURE.find((f) => f.id === 'barrel-rack');
                    if (def) {
                      setInspected({
                        title: def.name,
                        subtitle: `Alchemist Cellar · Lv.${rooms.basement || 0}${!furn.has('barrel-rack') ? ' (Preview)' : ''}`,
                        detail: def.perk,
                        color: roomColors.basement,
                      });
                    }
                  }}
                  className="cursor-pointer"
                >
                  <rect x="204" y="218" width="34" height="22" fill="#4f3325" />
                  {/* Two Stacked Oak Barrels */}
                  <rect x="206" y="220" width="14" height="18" fill="#7d533c" />
                  <rect x="206" y="224" width="14" height="2" fill="#94a3b8" />
                  <rect x="206" y="233" width="14" height="2" fill="#94a3b8" />
                  <rect x="222" y="220" width="14" height="18" fill="#8c5e44" />
                  <rect x="222" y="224" width="14" height="2" fill="#94a3b8" />
                  <rect x="222" y="233" width="14" height="2" fill="#94a3b8" />
                  <rect x="212" y="229" width="2" height="2" fill="#fbbf24" />
                  <rect x="228" y="229" width="2" height="2" fill="#fbbf24" />
                </g>
              )}

              {/* Bubbling Alchemy Cauldron Furniture (Owned or Live Preview) */}
              {hasFurn('alchemy-cauldron') && (
                <g
                  opacity={!furn.has('alchemy-cauldron') ? 0.85 : 1}
                  onClick={(e) => {
                    e.stopPropagation();
                    setFocusedRoom('basement');
                    const def = HOME_FURNITURE.find((f) => f.id === 'alchemy-cauldron');
                    if (def) {
                      setInspected({
                        title: def.name,
                        subtitle: `Alchemist Cellar · Lv.${rooms.basement || 0}${!furn.has('alchemy-cauldron') ? ' (Preview)' : ''}`,
                        detail: def.perk,
                        color: roomColors.basement,
                      });
                    }
                  }}
                  className="cursor-pointer"
                >
                  {/* Ember Glow & Iron Legs */}
                  <rect x="252" y="236" width="20" height="4" fill="#ea580c" opacity="0.85" />
                  <rect x="256" y="237" width="12" height="3" fill="#fde047" />
                  {/* Cauldron Pot */}
                  <rect x="250" y="220" width="24" height="16" fill="#272936" />
                  <rect x="248" y="218" width="28" height="4" fill="#3f4354" />
                  {/* Glowing Potion & Bubbles */}
                  <rect x="252" y="216" width="20" height="3" fill="#a855f7" />
                  <rect x="256" y="215" width="10" height="2" fill="#5ce09e" />
                  <rect x="258" y="208" width="3" height="3" fill="#c084fc" />
                  <rect x="265" y="204" width="3" height="3" fill="#5ce09e" />
                  <rect x="261" y="200" width="2" height="2" fill="#e9d5ff" />
                </g>
              )}
            </g>

            {/* Seasonal Sanctuary Decor (Unlocked via Market) */}
            {hasFallDecor && (
              <g
                onClick={() =>
                  setInspected({
                    title: 'Autumn Harvest Lanterns',
                    subtitle: t.seasonalDecorTitle,
                    detail: 'Glowing carved pumpkin & amber leaf garland from the Fall Collection.',
                    color: '#fb923c',
                  })
                }
                className="cursor-pointer"
              >
                {/* Glowing Jack-o'-Lantern on Porch */}
                <rect x="32" y="169" width="10" height="9" fill="#ea580c" />
                <rect x="36" y="166" width="2" height="3" fill="#4d7c0f" />
                <rect x="34" y="172" width="2" height="2" fill="#fef08a" />
                <rect x="38" y="172" width="2" height="2" fill="#fef08a" />
                <rect x="34" y="175" width="6" height="1" fill="#fde047" />
                {/* Autumn Leaf Eave Garland */}
                {[52, 74, 96, 118, 140, 162, 184, 206, 228, 250, 272, 294].map((gx, gi) => (
                  <rect
                    key={gx}
                    x={gx}
                    y={55}
                    width={6}
                    height={3}
                    fill={gi % 2 === 0 ? '#f97316' : '#eab308'}
                  />
                ))}
              </g>
            )}

            {hasWinterDecor && (
              <g
                onClick={() =>
                  setInspected({
                    title: 'Wintertide Frost Lights & Wreath',
                    subtitle: t.seasonalDecorTitle,
                    detail: 'Festive wreath, roof lights, and frosted pine from the Christmas Collection.',
                    color: '#60a5fa',
                  })
                }
                className="cursor-pointer"
              >
                {/* Snow Lights under Eaves */}
                {[52, 72, 92, 112, 132, 152, 172, 192, 212, 232, 252, 272, 292].map((lx, li) => (
                  <rect
                    key={lx}
                    x={lx}
                    y={55}
                    width={4}
                    height={3}
                    fill={li % 3 === 0 ? '#93c5fd' : li % 3 === 1 ? '#fde047' : '#f87171'}
                  />
                ))}
                {/* Festive Wreath on Front Door */}
                <rect x="61" y="138" width="10" height="10" fill="#16a34a" />
                <rect x="63" y="140" width="6" height="6" fill="#63402e" />
                <rect x="65" y="138" width="2" height="2" fill="#ef4444" />
                {/* Mini Frosted Pine by Porch */}
                <rect x="32" y="170" width="2" height="8" fill="#5c3a28" />
                <polygon points="26,172 33,158 40,172" fill="#15803d" />
                <rect x="32" y="156" width="2" height="2" fill="#fde047" />
              </g>
            )}

            {/* Grand Masterworks & Ascension Pixel Visuals (Owned or Live Preview) */}
            {hasMw('leyline-foundation') && (
              <g
                opacity={!mwSet.has('leyline-foundation') ? 0.88 : 1}
                className="cursor-pointer"
                onClick={() => {
                  const def = HOME_MASTERWORKS.find((m) => m.id === 'leyline-foundation');
                  if (def) {
                    setInspected({
                      title: isDe ? def.nameDe : def.name,
                      subtitle: `${isDe ? 'Meisterwerk' : 'Grand Estate'}${!mwSet.has('leyline-foundation') ? ' (Preview)' : ''}`,
                      detail: isDe ? def.descDe : def.desc,
                      color: def.color,
                    });
                  }
                }}
              >
                <rect x="44" y="244" width="264" height="6" fill="#0f2942" />
                <rect x="44" y="244" width="264" height="2" fill="#1d4ed8" />
                {[56, 88, 120, 152, 184, 216, 248, 280].map((rx) => (
                  <g key={rx}>
                    <rect x={rx} y="245" width="12" height="3" fill="#38bdf8" />
                    <rect x={rx + 3} y="246" width="6" height="1" fill="#e0f2fe" />
                  </g>
                ))}
              </g>
            )}
            {hasMw('celestial-spire') && (
              <g
                opacity={!mwSet.has('celestial-spire') ? 0.88 : 1}
                className="cursor-pointer"
                onClick={() => {
                  const def = HOME_MASTERWORKS.find((m) => m.id === 'celestial-spire');
                  if (def) {
                    setInspected({
                      title: isDe ? def.nameDe : def.name,
                      subtitle: `${isDe ? 'Meisterwerk' : 'Grand Estate'}${!mwSet.has('celestial-spire') ? ' (Preview)' : ''}`,
                      detail: isDe ? def.descDe : def.desc,
                      color: def.color,
                    });
                  }
                }}
              >
                <rect x="169" y="5" width="14" height="13" fill="#4c1d95" />
                <rect x="171" y="3" width="10" height="12" fill="#6d28d9" />
                <polygon points="168,7 176,0 184,7" fill="#c084fc" />
                <rect x="174" y="6" width="4" height="7" fill="#38bdf8" />
                <rect x="175" y="7" width="2" height="5" fill="#e0f2fe" />
                <rect x="164" y="3" width="2" height="2" fill="#fde047" />
                <rect x="186" y="4" width="2" height="2" fill="#fde047" />
              </g>
            )}
            {hasMw('phoenix-hearthstone') && (
              <g
                opacity={!mwSet.has('phoenix-hearthstone') ? 0.88 : 1}
                className="cursor-pointer"
                onClick={() => {
                  const def = HOME_MASTERWORKS.find((m) => m.id === 'phoenix-hearthstone');
                  if (def) {
                    setInspected({
                      title: isDe ? def.nameDe : def.name,
                      subtitle: `${isDe ? 'Meisterwerk' : 'Grand Estate'}${!mwSet.has('phoenix-hearthstone') ? ' (Preview)' : ''}`,
                      detail: isDe ? def.descDe : def.desc,
                      color: def.color,
                    });
                  }
                }}
              >
                <rect x="245" y="9" width="14" height="6" fill="#ea580c" />
                <rect x="243" y="7" width="3" height="5" fill="#fb923c" />
                <rect x="258" y="7" width="3" height="5" fill="#fb923c" />
                <rect x="248" y="5" width="8" height="7" fill="#fbbf24" />
                <rect x="250" y="7" width="4" height="4" fill="#fef08a" />
              </g>
            )}
            {hasMw('moonlight-greenhouse') && (
              <g
                opacity={!mwSet.has('moonlight-greenhouse') ? 0.88 : 1}
                className="cursor-pointer"
                onClick={() => {
                  const def = HOME_MASTERWORKS.find((m) => m.id === 'moonlight-greenhouse');
                  if (def) {
                    setInspected({
                      title: isDe ? def.nameDe : def.name,
                      subtitle: `${isDe ? 'Meisterwerk' : 'Grand Estate'}${!mwSet.has('moonlight-greenhouse') ? ' (Preview)' : ''}`,
                      detail: isDe ? def.descDe : def.desc,
                      color: def.color,
                    });
                  }
                }}
              >
                <rect x="310" y="135" width="88" height="3" fill="#5ce09e" />
                <rect x="316" y="132" width="76" height="3" fill="#34d399" />
                <rect x="310" y="138" width="2" height="26" fill="#5ce09e" />
                <rect x="353" y="138" width="2" height="26" fill="#34d399" opacity="0.65" />
                <rect x="396" y="138" width="2" height="26" fill="#5ce09e" />
                <rect x="312" y="138" width="84" height="26" fill="#5ce09e" opacity="0.14" />
                <rect x="328" y="142" width="2" height="2" fill="#fef08a" />
                <rect x="368" y="141" width="2" height="2" fill="#a7f3d0" />
              </g>
            )}
            {hasMw('grand-vault') && (
              <g
                opacity={!mwSet.has('grand-vault') ? 0.88 : 1}
                className="cursor-pointer"
                onClick={() => {
                  const def = HOME_MASTERWORKS.find((m) => m.id === 'grand-vault');
                  if (def) {
                    setInspected({
                      title: isDe ? def.nameDe : def.name,
                      subtitle: `${isDe ? 'Meisterwerk' : 'Grand Estate'}${!mwSet.has('grand-vault') ? ' (Preview)' : ''}`,
                      detail: isDe ? def.descDe : def.desc,
                      color: def.color,
                    });
                  }
                }}
              >
                <rect x="278" y="223" width="22" height="17" fill="#78350f" />
                <rect x="280" y="225" width="18" height="15" fill="#b45309" />
                <rect x="280" y="225" width="18" height="3" fill="#fbbf24" />
                <rect x="286" y="229" width="6" height="6" fill="#fde047" />
                <rect x="288" y="231" width="2" height="2" fill="#fef9c3" />
                <rect x="281" y="237" width="3" height="2" fill="#38bdf8" />
                <rect x="294" y="237" width="3" height="2" fill="#f43f5e" />
              </g>
            )}

            {/* Dynamic Weather Particles Across Cottage Sky & Yard */}
            {(atmos.weather === 'rain' || atmos.weather === 'storm') && (
              <>
                <g className="animate-weather-rain" pointerEvents="none" opacity={atmos.weather === 'storm' ? 0.82 : 0.58}>
                  {Array.from({ length: atmos.weather === 'storm' ? 18 : 10 }).map((_, idx) => {
                    const rx = 12 + ((idx * 47) % 416);
                    const ry = 8 + ((idx * 53) % 156);
                    return (
                      <g key={`hrain-a-${idx}`}>
                        <rect x={rx} y={ry} width="1.5" height="6" fill="#93c5fd" />
                        <rect x={rx - 1.5} y={ry + 6} width="1.5" height="4" fill="#bfdbfe" />
                      </g>
                    );
                  })}
                </g>
                <g className="animate-weather-rain-slow" pointerEvents="none" opacity={atmos.weather === 'storm' ? 0.72 : 0.48}>
                  {Array.from({ length: atmos.weather === 'storm' ? 16 : 8 }).map((_, idx) => {
                    const rx = 24 + ((idx * 59) % 404);
                    const ry = 14 + ((idx * 37) % 150);
                    return (
                      <g key={`hrain-b-${idx}`}>
                        <rect x={rx} y={ry} width="1.5" height="5" fill="#60a5fa" />
                        <rect x={rx - 1.5} y={ry + 5} width="1.5" height="4" fill="#dbeafe" />
                      </g>
                    );
                  })}
                </g>
                {/* Ground Rain Splashes */}
                <g pointerEvents="none" opacity="0.65">
                  {[22, 68, 128, 232, 318, 366, 408].map((sx, si) => (
                    <rect key={`rsplash-${si}`} x={sx} y="176" width="4" height="2" fill="#93c5fd" />
                  ))}
                </g>
              </>
            )}
            {atmos.weather === 'snow' && (
              <g className="animate-weather-snow" pointerEvents="none" opacity="0.9">
                {Array.from({ length: atmos.snowFlakes }).map((_, idx) => {
                  const sx = 12 + ((idx * 41) % 416);
                  const sy = 8 + ((idx * 29) % 168);
                  return <rect key={`hsnow-${idx}`} x={sx} y={sy} width="2.5" height="2.5" fill={idx % 2 === 0 ? '#ffffff' : '#dbeafe'} />;
                })}
              </g>
            )}
            {mwProg.ascensionLevel > 0 && (
              <g>
                <rect x="8" y="12" width="58" height="14" fill="#2a1f14" />
                <rect x="9" y="13" width="56" height="12" fill="#47321b" />
                <text x="37" y="22" textAnchor="middle" fill="#fde047" fontSize="7.5" fontWeight="800">
                  TIER {mwProg.ascensionLevel}
                </text>
              </g>
            )}

            {/* Active Room Highlight Frame */}
            {focusedRoom === 'library' && (
              <rect x="48" y="58" width="126" height="54" fill="none" stroke={roomColors.library} strokeWidth="1.5" strokeDasharray="4 3" />
            )}
            {focusedRoom === 'trophy' && (
              <rect x="178" y="58" width="126" height="54" fill="none" stroke={roomColors.trophy} strokeWidth="1.5" strokeDasharray="4 3" />
            )}
            {focusedRoom === 'living' && (
              <rect x="48" y="118" width="126" height="62" fill="none" stroke={roomColors.living} strokeWidth="1.5" strokeDasharray="4 3" />
            )}
            {focusedRoom === 'training' && (
              <rect x="178" y="118" width="126" height="62" fill="none" stroke={roomColors.training} strokeWidth="1.5" strokeDasharray="4 3" />
            )}
            {focusedRoom === 'garden' && (
              <rect x="308" y="138" width="114" height="42" fill="none" stroke={roomColors.garden} strokeWidth="1.5" strokeDasharray="4 3" />
            )}
            {focusedRoom === 'basement' && (
              <rect x="48" y="186" width="256" height="58" fill="none" stroke={roomColors.basement} strokeWidth="1.5" strokeDasharray="4 3" />
            )}
          </svg>
        </div>

        {/* Interactive Room Selector Pills */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {HOME_ROOMS.map((rm) => {
              const active = focusedRoom === rm.id;
              return (
                <button
                  key={rm.id}
                  type="button"
                  onClick={() => {
                    setFocusedRoom(rm.id);
                    setInspected({
                      title: rm.name,
                      subtitle: `Lv. ${rooms[rm.id] || 0} / ${rm.maxLevel}`,
                      detail: rm.desc,
                      color: roomColors[rm.id],
                    });
                  }}
                  className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold transition ${
                    active ? 'bg-[#2c2c32] text-[#f5f5f7]' : 'bg-[#202024] text-[#8e8e93] hover:text-[#e5e5ea]'
                  }`}
                  style={active ? { boxShadow: `inset 0 0 0 1px ${roomColors[rm.id]}` } : undefined}
                >
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: roomColors[rm.id] }}
                  />
                  <span>{rm.name}</span>
                  <span className="font-mono-num text-[10px] text-[#a1a1aa]">
                    Lv.{rooms[rm.id] || 0}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Contextual Quick-Build / Upgrade Dock for Selected Room */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/[0.08] bg-[#141418] p-3">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-white/[0.08] bg-[#111114] p-1">
              <HomeRoomIcon id={focusedRoomDef.id} className="h-full w-full" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-sm font-semibold text-[#f5f5f7]">{focusedRoomDef.name}</p>
                <span
                  className="font-mono-num rounded-md px-1.5 py-0.5 text-[10px] font-semibold"
                  style={{
                    backgroundColor: `${roomColors[focusedRoomDef.id]}22`,
                    color: roomColors[focusedRoomDef.id],
                  }}
                >
                  Lv. {focusedRoomLvl}/{focusedRoomDef.maxLevel}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-[#8e8e93]">{focusedRoomDef.desc}</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {focusedRoomHasDecor && (
              <button
                type="button"
                onClick={() => {
                  setStudioTab('decor');
                  setDecorRoomFilter(focusedRoomDef.id);
                }}
                className="min-h-[38px] rounded-full border border-white/[0.08] bg-[#202024] px-3.5 py-1.5 text-xs font-semibold text-[#d4d4d8] transition hover:bg-[#2a2a30] hover:text-[#f5f5f7]"
              >
                Decor
              </button>
            )}
            <button
              type="button"
              disabled={focusedRoomMaxed || save.gold < focusedRoomCost}
              onClick={() => onUpgradeRoom(focusedRoomDef.id)}
              className="font-mono-num inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-full bg-[#f5f5f7] px-4 py-1.5 text-xs font-semibold text-[#111114] transition hover:bg-white disabled:bg-[#27272c] disabled:text-[#636369]"
            >
              {focusedRoomMaxed ? (
                'Max Level'
              ) : (
                <>
                  <span>{focusedRoomLvl === 0 ? 'Build ·' : 'Upgrade ·'}</span>
                  <RewardValue kind="gold" value={focusedRoomCost} iconClassName="h-3.5 w-3.5" />
                </>
              )}
            </button>
          </div>
        </div>

        {/* Live Furniture / Grand Estate Preview Indicator */}
        {(previewItem || previewMwItem) && (
          <div className="mt-2.5 flex items-center justify-between gap-3 rounded-xl border border-[#eab949]/35 bg-[#eab949]/10 px-3.5 py-2 text-xs">
            <div className="flex min-w-0 items-center gap-2.5">
              <Eye className="h-4 w-4 shrink-0 text-[#eab949]" />
              <p className="truncate text-[#f5f5f7]">
                {isDe ? 'Vorschau' : 'Previewing'}{' '}
                <span className="font-semibold">
                  {previewItem
                    ? previewItem.name
                    : isDe
                      ? previewMwItem?.nameDe
                      : previewMwItem?.name}
                </span>{' '}
                {isDe ? 'in deiner Zuflucht' : 'inside your sanctuary'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setPreviewFurnitureId(null);
                setPreviewMasterworkId(null);
              }}
              className="shrink-0 rounded-full bg-[#27272c] px-2.5 py-1 text-[11px] font-semibold text-[#f5f5f7] hover:bg-[#323238]"
            >
              {isDe ? 'Ausblenden' : 'Clear'}
            </button>
          </div>
        )}

        {/* Interactive Inspection Tooltip Card */}
        {inspected ? (
          <div className="mt-2.5 flex items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-[#202024] px-3.5 py-2.5">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold" style={{ color: inspected.color }}>
                <FormattedRewardText text={inspected.subtitle} iconClassName="h-3 w-3" />
              </p>
              <p className="text-sm font-semibold text-[#f5f5f7]">{inspected.title}</p>
              <p className="text-xs text-[#a1a1aa]">
                <FormattedRewardText text={inspected.detail} iconClassName="h-3.5 w-3.5" />
              </p>
            </div>
            <button
              type="button"
              onClick={() => setInspected(null)}
              aria-label={t.close}
              className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#2b2b30] text-[#8e8e93] hover:text-[#f5f5f7]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ) : (
          <p className="mt-2.5 text-[11px] text-[#636369]">{t.inspectHint}</p>
        )}

        {/* Seasonal Sanctuary Decor Summary */}
        {ownedSeasonalItems.length > 0 && (
          <div className="mt-2.5 flex flex-wrap items-center gap-2 rounded-xl border border-white/[0.06] bg-[#141418] px-3 py-2 text-[11px] text-[#a1a1aa]">
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#fb923c]" />
            <span className="font-semibold text-[#f5f5f7]">{t.seasonalDecorTitle}:</span>
            <span>
              {ownedSeasonalItems.slice(0, 3).map((x) => x.name).join(' · ')}
              {ownedSeasonalItems.length > 3 ? ` +${ownedSeasonalItems.length - 3}` : ''}
              {' '}({activeSeason === 'christmas' ? 'Winter' : 'Fall'})
            </span>
          </div>
        )}

        {/* Active Home Bonuses */}
        <div className="mt-3 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs text-[#8e8e93]">
          <span>{t.activeHomePerks}:</span>
          <span className="font-mono-num inline-flex flex-wrap items-center gap-1.5 text-[#f5f5f7]">
            <RewardList
              items={
                [
                  { kind: 'xp', value: `+${homeB.bonusXpPerQuest}`, suffix: '/quest' },
                  { kind: 'gold', value: `+${homeB.bonusGoldPerQuest}`, suffix: '/quest' },
                  { kind: 'dmg', value: `+${homeB.bonusBossDmg}` },
                  { kind: 'hp', value: `+${homeB.cleanHealHp}` },
                  ...(homeB.cleanHealMp > 0 ? [{ kind: 'mp' as const, value: `+${homeB.cleanHealMp}` }] : []),
                ] satisfies RewardChipItem[]
              }
              iconClassName="h-3.5 w-3.5"
            />
            <span className="text-[#8e8e93]">{isDe ? 'sauberer Tag' : 'clean day'}</span>
          </span>
        </div>
      </div>

      {/* Sanctuary Architect & Decor Studio */}
      <div className="rounded-2xl border border-white/[0.07] bg-[#18181b] p-4 sm:p-5">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="grid w-full grid-cols-2 gap-1.5 rounded-2xl border border-white/[0.06] bg-[#111114] p-1.5 sm:flex-1 sm:grid-cols-4">
            {[
              { id: 'rooms' as const, label: t.roomsExpansions, count: `${mwProg.roomsLevel}/${mwProg.roomsMax}` },
              { id: 'decor' as const, label: t.furnitureDecor, count: `${save.home.furniture.length}/${HOME_FURNITURE.length}` },
              {
                id: 'masterworks' as const,
                label: isDe ? 'Meisterwerke' : 'Grand Estates',
                count: mwProg.baseComplete
                  ? mwProg.allMasterworksDone
                    ? `T${mwProg.ascensionLevel}`
                    : `${mwProg.masterworksOwned}/${mwProg.masterworksTotal}`
                  : '🔒',
              },
              { id: 'trophies' as const, label: 'Trophies', count: `${save.home.trophies.length}/${Object.keys(HOME_TROPHIES).length}` },
            ].map((tab) => {
              const active = studioTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStudioTab(tab.id)}
                  className={`flex min-h-[38px] items-center justify-center gap-1 rounded-xl px-2.5 py-1.5 text-[11px] font-semibold transition sm:text-xs ${
                    active ? 'bg-[#f5f5f7] text-[#111114]' : 'text-[#8e8e93] hover:text-[#f5f5f7]'
                  }`}
                >
                  <span className="truncate">{tab.label}</span>
                  <span className="font-mono-num shrink-0 opacity-75">({tab.count})</span>
                </button>
              );
            })}
          </div>
          <span className="font-mono-num inline-flex items-center self-end rounded-xl border border-[#e8b84b]/20 bg-[#202024] px-3 py-2 text-xs font-semibold text-[#e8b84b] sm:self-auto">
            <RewardValue kind="gold" value={save.gold} iconClassName="h-3.5 w-3.5" />
          </span>
        </div>

        {/* Tab 1: Rooms & Expansions */}
        {studioTab === 'rooms' && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {HOME_ROOMS.map((room) => {
              const lvl = rooms[room.id] || 0;
              const maxed = lvl >= room.maxLevel;
              const cost = room.baseCost + lvl * 35;
              const isSelected = focusedRoom === room.id;
              const roomAccent = roomColors[room.id];
              return (
                <div
                  key={room.id}
                  onClick={() => setFocusedRoom(room.id)}
                  className={`flex cursor-pointer flex-col justify-between rounded-2xl border p-4 transition ${
                    isSelected ? 'border-white/20 bg-[#202024]' : 'border-white/[0.07] bg-[#141418] hover:border-white/15'
                  }`}
                >
                  <div className="flex items-start gap-3.5">
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-white/[0.08] bg-[#111114] p-1.5">
                      <HomeRoomIcon id={room.id} className="h-full w-full" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-sm font-semibold text-[#f5f5f7]">{room.name}</p>
                        <span className="font-mono-num shrink-0 text-xs font-semibold text-[#eab949]">
                          Lv. {lvl}/{room.maxLevel}
                        </span>
                      </div>
                      {/* Segmented 5-pip room level bar */}
                      <div className="mt-1.5 flex gap-1">
                        {Array.from({ length: room.maxLevel }).map((_, pipIdx) => (
                          <span
                            key={pipIdx}
                            className="h-1.5 flex-1 rounded-full"
                            style={{
                              backgroundColor: pipIdx < lvl ? roomAccent : '#27272c',
                            }}
                          />
                        ))}
                      </div>
                      <p className="mt-2 text-xs text-[#8e8e93]">
                        <FormattedRewardText text={room.desc} iconClassName="h-3.5 w-3.5" />
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={maxed || save.gold < cost}
                    onClick={(e) => {
                      e.stopPropagation();
                      setFocusedRoom(room.id);
                      onUpgradeRoom(room.id);
                    }}
                    className="font-mono-num mt-3.5 inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-full bg-[#f5f5f7] px-4 py-2 text-xs font-semibold text-[#111114] transition hover:bg-white disabled:bg-[#27272c] disabled:text-[#636369]"
                  >
                    {maxed ? (
                      'Max Level'
                    ) : (
                      <>
                        <span>{lvl === 0 ? 'Build ·' : 'Upgrade ·'}</span>
                        <RewardValue kind="gold" value={cost} iconClassName="h-3.5 w-3.5" />
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* Tab 2: Decor & Furniture (Visual Catalog + Room Filter + Live Preview) */}
        {studioTab === 'decor' && (
          <div className="space-y-3.5">
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setDecorRoomFilter('all')}
                className={`min-h-[34px] rounded-full px-3 py-1 text-xs font-semibold transition ${
                  decorRoomFilter === 'all'
                    ? 'bg-[#2c2c32] text-[#f5f5f7]'
                    : 'bg-[#141418] text-[#8e8e93] hover:text-[#f5f5f7]'
                }`}
              >
                All Rooms
              </button>
              {decorFilterRooms.map((rm) => {
                const active = decorRoomFilter === rm.id;
                return (
                  <button
                    key={rm.id}
                    type="button"
                    onClick={() => {
                      setDecorRoomFilter(rm.id);
                      setFocusedRoom(rm.id);
                    }}
                    className={`flex min-h-[34px] items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition ${
                      active
                        ? 'bg-[#2c2c32] text-[#f5f5f7]'
                        : 'bg-[#141418] text-[#8e8e93] hover:text-[#f5f5f7]'
                    }`}
                    style={active ? { boxShadow: `inset 0 0 0 1px ${roomColors[rm.id]}` } : undefined}
                  >
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: roomColors[rm.id] }} />
                    {rm.name}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {filteredFurniture.map((item) => {
                const owned = furn.has(item.id);
                const isPreviewing = previewFurnitureId === item.id;
                const roomDef = HOME_ROOMS.find((r) => r.id === item.room);
                const roomName = roomDef?.name || item.room;
                const hostRoomBuilt = (rooms[item.room] || 0) > 0;
                const finalCost = getDiscountedCost(save, item.cost);
                return (
                  <div
                    key={item.id}
                    onClick={() => {
                      setFocusedRoom(item.room);
                      setInspected({
                        title: item.name,
                        subtitle: `${roomName} · ${owned ? 'Placed' : `${finalCost} Gold`}`,
                        detail: item.perk,
                        color: roomColors[item.room],
                      });
                    }}
                    className={`flex cursor-pointer flex-col justify-between rounded-2xl border p-4 transition ${
                      isPreviewing
                        ? 'border-[#eab949]/45 bg-[#202024]'
                        : 'border-white/[0.07] bg-[#141418] hover:border-white/15'
                    }`}
                  >
                    <div className="flex items-start gap-3.5">
                      <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-white/[0.08] bg-[#111114] p-1.5">
                        <HomeFurnitureIcon id={item.id} className="h-full w-full" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-sm font-semibold text-[#f5f5f7]">{item.name}</p>
                          {owned && (
                            <span className="flex shrink-0 items-center gap-1 rounded-full bg-[#30d158]/15 px-2 py-0.5 text-[11px] font-semibold text-[#30d158]">
                              <Check className="h-3 w-3" />
                              Placed
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-xs text-[#a1a1aa]">
                          <FormattedRewardText text={item.perk} iconClassName="h-3.5 w-3.5" />
                        </p>
                        <div className="mt-1.5 flex flex-wrap items-center gap-2">
                          <span
                            className="rounded-md px-1.5 py-0.5 text-[10px] font-semibold"
                            style={{
                              backgroundColor: `${roomColors[item.room]}1c`,
                              color: roomColors[item.room],
                            }}
                          >
                            {roomName}
                          </span>
                          {!hostRoomBuilt && !owned && (
                            <span className="text-[10px] font-medium text-[#8e8e93]">
                              Build {roomName} to display
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {!owned && (
                      <div className="mt-3.5 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setFocusedRoom(item.room);
                            setPreviewFurnitureId(isPreviewing ? null : item.id);
                          }}
                          className={`flex min-h-[38px] items-center justify-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                            isPreviewing
                              ? 'border-[#eab949]/50 bg-[#eab949]/15 text-[#eab949]'
                              : 'border-white/[0.08] bg-[#202024] text-[#d4d4d8] hover:bg-[#2a2a30] hover:text-[#f5f5f7]'
                          }`}
                        >
                          <Eye className="h-3.5 w-3.5" />
                          {isPreviewing ? 'Previewing' : 'Preview'}
                        </button>
                        <button
                          type="button"
                          disabled={save.gold < finalCost}
                          onClick={(e) => {
                            e.stopPropagation();
                            if (isPreviewing) setPreviewFurnitureId(null);
                            setFocusedRoom(item.room);
                            onBuyFurniture(item.id);
                          }}
                          className="font-mono-num inline-flex min-h-[38px] flex-1 items-center justify-center gap-1.5 rounded-full bg-[#f5f5f7] px-4 py-1.5 text-xs font-semibold text-[#111114] transition hover:bg-white disabled:bg-[#27272c] disabled:text-[#636369]"
                        >
                          <span>Buy & Place ·</span>
                          <RewardValue kind="gold" value={finalCost} iconClassName="h-3.5 w-3.5" />
                          {finalCost < item.cost && (
                            <span className="text-[10px] line-through opacity-55">({item.cost})</span>
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Tab 3: Grand Estates (Endgame Masterworks & Ascension) */}
        {studioTab === 'masterworks' && (
          <div className="space-y-4">
            {!mwProg.baseComplete && (
              <div className="rounded-2xl border border-white/[0.08] bg-[#141418] p-4 text-center">
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <Lock className="h-4 w-4 text-[#e8b84b]" />
                  <p className="text-sm font-bold text-[#f5f5f7]">
                    {isDe ? 'Großbauwerke & Aufstieg freischalten' : 'Unlock Grand Estates & Sanctuary Ascension'}
                  </p>
                </div>
                <p className="mx-auto mt-1 max-w-md text-xs text-[#8e8e93]">
                  {isDe
                    ? 'Sobald alle 6 Räume Lv. 5 erreichen und alle 8 Möbelstücke platziert sind, kannst du diese Bauwerke errichten — Vorschau ist schon jetzt möglich.'
                    : 'Once all 6 rooms reach Lv. 5 and all 8 furniture items are placed, you can construct these estates — preview them inside your sanctuary anytime.'}
                </p>
                <div className="mt-3 flex flex-wrap items-center justify-center gap-4 text-xs">
                  <span className="font-mono-num text-[#f5f5f7]">
                    {isDe ? 'Räume' : 'Rooms'}: {mwProg.roomsLevel}/{mwProg.roomsMax}
                  </span>
                  <span className="text-[#52525b]">·</span>
                  <span className="font-mono-num text-[#f5f5f7]">
                    {isDe ? 'Möbel' : 'Furniture'}: {mwProg.furnitureOwned}/{mwProg.furnitureTotal}
                  </span>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {HOME_MASTERWORKS.map((mw) => {
                const built = mwSet.has(mw.id);
                const isPreviewing = previewMasterworkId === mw.id;
                const finalCost = getDiscountedCost(save, mw.cost);
                return (
                  <div
                    key={mw.id}
                    onClick={() => {
                      setInspected({
                        title: isDe ? mw.nameDe : mw.name,
                        subtitle: `${isDe ? 'Meisterwerk' : 'Grand Estate'} · ${built ? (isDe ? 'Gebaut' : 'Built') : `${finalCost} Gold`}`,
                        detail: isDe ? mw.descDe : mw.desc,
                        color: mw.color,
                      });
                    }}
                    className={`flex cursor-pointer flex-col justify-between rounded-2xl border p-4 transition ${
                      built
                        ? 'border-[#e8b84b]/35 bg-[#202024]'
                        : isPreviewing
                          ? 'border-[#eab949]/45 bg-[#202024]'
                          : 'border-white/[0.08] bg-[#141418] hover:border-white/15'
                    }`}
                  >
                    <div className="flex items-start gap-3.5">
                      <div
                        className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border bg-[#111114] p-1.5"
                        style={{
                          borderColor: built || isPreviewing ? `${mw.color}55` : 'rgba(255,255,255,0.08)',
                          boxShadow: built || isPreviewing ? `0 0 14px ${mw.color}22` : undefined,
                        }}
                      >
                        <HomeMasterworkIcon id={mw.id} className="h-full w-full" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-sm font-semibold text-[#f5f5f7]">
                            {isDe ? mw.nameDe : mw.name}
                          </p>
                          {built && (
                            <span className="flex shrink-0 items-center gap-1 rounded-full bg-[#5ce09e]/15 px-2 py-0.5 text-[11px] font-semibold text-[#5ce09e]">
                              <Check className="h-3 w-3" />
                              {isDe ? 'Gebaut' : 'Built'}
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-xs text-[#a1a1aa]">
                          <FormattedRewardText
                            text={isDe ? mw.descDe : mw.desc}
                            iconClassName="h-3.5 w-3.5"
                          />
                        </p>
                      </div>
                    </div>

                    {!built && (
                      <div className="mt-3.5 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setPreviewMasterworkId(isPreviewing ? null : mw.id);
                          }}
                          className={`flex min-h-[38px] items-center justify-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                            isPreviewing
                              ? 'border-[#eab949]/50 bg-[#eab949]/15 text-[#eab949]'
                              : 'border-white/[0.08] bg-[#202024] text-[#d4d4d8] hover:bg-[#2a2a30] hover:text-[#f5f5f7]'
                          }`}
                        >
                          <Eye className="h-3.5 w-3.5" />
                          {isPreviewing
                            ? isDe
                              ? 'Vorschau aktiv'
                              : 'Previewing'
                            : isDe
                              ? 'Vorschau'
                              : 'Preview'}
                        </button>
                        {mwProg.baseComplete && onBuyMasterwork ? (
                          <button
                            type="button"
                            disabled={save.gold < finalCost}
                            onClick={(e) => {
                              e.stopPropagation();
                              if (isPreviewing) setPreviewMasterworkId(null);
                              onBuyMasterwork(mw.id);
                            }}
                            className="font-mono-num inline-flex min-h-[38px] flex-1 items-center justify-center gap-1.5 rounded-full bg-[#f5f5f7] px-4 py-1.5 text-xs font-semibold text-[#111114] transition hover:bg-white disabled:bg-[#27272c] disabled:text-[#636369]"
                          >
                            <span>{isDe ? 'Errichten ·' : 'Construct ·'}</span>
                            <RewardValue kind="gold" value={finalCost} iconClassName="h-3.5 w-3.5" />
                          </button>
                        ) : (
                          <span className="font-mono-num inline-flex min-h-[38px] flex-1 items-center justify-center gap-1.5 rounded-full bg-[#202024] px-4 py-1.5 text-xs font-semibold text-[#71717a]">
                            <Lock className="h-3 w-3" />
                            <RewardValue kind="gold" value={finalCost} iconClassName="h-3.5 w-3.5" />
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Infinite Sanctuary Ascension after all 5 Masterworks */}
            {mwProg.baseComplete && mwProg.allMasterworksDone && (
              <div className="rounded-2xl border border-[#e8b84b]/40 bg-[#1f1b14] p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#e8b84b]">
                      {isDe
                        ? `Zuflucht-Aufstieg · Stufe ${mwProg.ascensionLevel}`
                        : `Sanctuary Ascension · Prestige Tier ${mwProg.ascensionLevel}`}
                    </p>
                    <p className="mt-1 text-sm font-semibold text-[#f5f5f7]">
                      {isDe
                        ? 'Endloses Prestige-Wachstum für dein vollendetes Reich'
                        : 'Repeatable endgame ascension for your completed estate'}
                    </p>
                    <p className="mt-1 text-xs text-[#c7b89c]">
                      <FormattedRewardText
                        text={
                          isDe
                            ? 'Jede Stufe gewährt dauerhaft +2 Alle Attribute, +4 Boss-Schaden, +3 XP/Quest, +3 Gold/Quest und +1 HP Heilung.'
                            : 'Each tier permanently adds +2 All Stats, +4 Boss DMG, +3 XP/quest, +3 Gold/quest & +1 HP clean day heal.'
                        }
                        iconClassName="h-3.5 w-3.5"
                      />
                    </p>
                  </div>
                  {onAscendHome && (
                    <button
                      type="button"
                      disabled={save.gold < getNextAscensionCost(mwProg.ascensionLevel)}
                      onClick={onAscendHome}
                      className="font-mono-num inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full bg-[#e8b84b] px-5 py-2.5 text-xs font-bold text-[#141118] transition hover:brightness-110 disabled:bg-[#27272c] disabled:text-[#636369]"
                    >
                      <span>
                        {isDe
                          ? `Aufsteigen (Stufe ${mwProg.ascensionLevel + 1}) ·`
                          : `Ascend to Tier ${mwProg.ascensionLevel + 1} ·`}
                      </span>
                      <RewardValue
                        kind="gold"
                        value={getNextAscensionCost(mwProg.ascensionLevel)}
                        iconClassName="h-3.5 w-3.5"
                      />
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tab 4: Trophies */}
        {studioTab === 'trophies' && (
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {Object.entries(HOME_TROPHIES).map(([id, tr]) => {
              const unlocked = save.home.trophies.includes(id);
              return (
                <div
                  key={id}
                  className={`flex items-center gap-3 rounded-xl border p-3.5 ${
                    unlocked
                      ? 'border-[#eab949]/30 bg-[#202024]'
                      : 'border-white/[0.04] bg-[#141418] opacity-55'
                  }`}
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#111114]">
                    {unlocked ? (
                      <svg viewBox="0 0 12 12" className="pixel-svg h-7 w-7" shapeRendering="crispEdges" aria-hidden="true">
                        <PixelTrophyIcon id={id} x={1} y={1} color={tr.color} />
                      </svg>
                    ) : (
                      <Trophy className="h-4 w-4 text-[#636369]" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#f5f5f7]">
                      {save.language === 'de' ? (tr.nameDe || tr.name) : tr.name}
                    </p>
                    <p className="text-[11px] text-[#8e8e93]">
                      {save.language === 'de' ? (tr.descDe || tr.desc) : tr.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
