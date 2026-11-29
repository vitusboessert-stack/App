import type { AchievementTier, BossArtKind, GearItem, OwnedPet } from '../types/arcana';
import { PixelGrid, SPRITE_INK, mixHex, shadeHex } from './PixelGrid';

export type { BossArtKind };

export function getBossGlowColor(art?: BossArtKind): string {
  switch (art) {
    case 'reaper':
      return '#c084fc';
    case 'warlock':
      return '#f472b6';
    case 'plaguelich':
      return '#4ade80';
    case 'wyrm':
      return '#fb923c';
    case 'cyclops':
      return '#f59e0b';
    case 'shadowblade':
      return '#f43f5e';
    case 'lich':
      return '#38bdf8';
    case 'kraken':
      return '#2dd4bf';
    case 'titan':
      return '#f97316';
    case 'golem':
      return '#60a5fa';
    case 'hydra':
      return '#a78bfa';
    default:
      return '#e879f9';
  }
}

export function buildBossSprite(index: number, art?: BossArtKind): { width: number; height: number; rects: string } {
  const kinds: BossArtKind[] = [
    'wyrm',
    'cyclops',
    'plaguelich',
    'golem',
    'hydra',
    'lich',
    'warlock',
    'kraken',
    'shadowblade',
    'titan',
    'reaper',
  ];
  const kind = art || kinds[Math.abs(index) % kinds.length];
  const g = new PixelGrid(80, 68);

  if (kind === 'reaper') {
    // Hooded Violet Reaper with Rune-Crystal Scythe, Chest Sigil & Hanging Lantern (ref: image_6b05bdc2)
    // Staff & curved astral scythe blade
    g.line(18, 63, 21, 13, '#5c3c28', 3);
    g.line(19, 63, 21, 14, '#85583a', 1);
    for (const wy of [20, 26, 35, 45, 54]) {
      g.box(17, wy, 5, 2, '#9c836e');
    }
    // Ornate scythe socket & glowing purple crystal
    g.poly([[15, 11], [22, 6], [27, 11], [22, 16]], '#4a4359');
    g.poly([[18, 11], [22, 8], [25, 11], [22, 14]], '#7c3aed');
    g.box(21, 10, 2, 2, '#f5d0fe');
    g.set(22, 9, '#ffffff');
    // Curved crescent blade
    g.poly([[24, 8], [39, 4], [52, 8], [43, 12], [29, 12]], '#7c7694');
    g.poly([[27, 7], [40, 5], [50, 8], [39, 9]], '#cbd5e1');
    g.line(30, 5, 48, 7, '#ffffff', 1);
    g.line(29, 10, 42, 10, '#c084fc', 1);
    g.poly([[18, 12], [13, 17], [16, 19], [20, 14]], '#5e5673');

    // Tattered lower robes & flying cloak shreds
    g.poly([[20, 59], [26, 26], [56, 26], [64, 57], [56, 61], [50, 56], [44, 62], [38, 56], [32, 62], [25, 55]], '#211430');
    g.poly([[25, 55], [29, 28], [52, 28], [58, 54], [48, 52], [40, 58], [32, 52]], '#351f4d');
    g.poly([[15, 48], [23, 27], [28, 49], [20, 54]], '#2d1a42');
    g.poly([[54, 27], [65, 48], [60, 54], [53, 45]], '#2d1a42');
    // Outer cloak tattered tips
    g.poly([[14, 59], [21, 51], [24, 60]], '#4d2b70');
    g.poly([[58, 52], [67, 58], [61, 61]], '#4d2b70');

    // Draped mantle & shoulder rings
    g.poly([[24, 26], [30, 19], [50, 19], [56, 26], [49, 32], [31, 32]], '#472866');
    g.poly([[26, 25], [32, 20], [48, 20], [54, 25]], '#623a8c');
    g.ellipse(32, 24, 2, 2, '#94a3b8');
    g.ellipse(48, 24, 2, 2, '#94a3b8');
    g.set(32, 24, '#1e1b2e');
    g.set(48, 24, '#1e1b2e');

    // Deep pointed hood & glowing eyes
    g.poly([[29, 21], [34, 8], [46, 8], [51, 21]], '#3a2154');
    g.poly([[32, 20], [36, 9], [44, 9], [48, 20]], '#533078');
    g.ellipse(40, 16, 6, 5, '#09050f');
    g.box(36, 15, 2, 2, '#e879f9');
    g.box(42, 15, 2, 2, '#e879f9');
    g.set(36, 15, '#ffffff');
    g.set(42, 15, '#ffffff');

    // Glowing diamond chest rune
    g.poly([[40, 24], [46, 30], [40, 36], [34, 30]], '#7e22ce');
    g.poly([[40, 26], [44, 30], [40, 34], [36, 30]], '#d8b4fe');
    g.box(39, 27, 2, 6, '#ffffff');
    g.box(37, 29, 6, 2, '#ffffff');

    // Leather belt, buckle, tabard & glowing violet lantern
    g.box(31, 36, 18, 3, '#543526');
    g.box(38, 35, 4, 4, '#cbd5e1');
    g.box(39, 36, 2, 2, '#1f162b');
    g.poly([[37, 39], [43, 39], [44, 57], [40, 61], [36, 57]], '#4a2969');
    g.line(40, 41, 40, 56, '#a855f7', 1);
    // Hanging lantern
    g.box(32, 41, 4, 6, '#3f3b52');
    g.box(33, 42, 2, 4, '#c084fc');
    g.set(33, 43, '#ffffff');

    // Gauntleted hands gripping staff & gesturing
    g.box(17, 29, 5, 4, '#94a3b8');
    g.box(18, 30, 3, 2, '#cbd5e1');
    g.box(52, 39, 5, 5, '#64748b');
    g.box(53, 40, 3, 2, '#cbd5e1');
  } else if (kind === 'warlock') {
    // Floating Arcane Necro-Warlock with Pink Skull Aura & Cyan Eyes (ref: image_b8239bce)
    // Floating tattered purple robes
    g.poly([[23, 56], [28, 30], [52, 30], [57, 56], [51, 50], [47, 61], [43, 51], [40, 63], [37, 51], [33, 61], [29, 50]], '#3b2166');
    g.poly([[28, 52], [32, 31], [48, 31], [52, 52], [45, 49], [40, 56], [35, 49]], '#5b3499');
    // Silver rune trim along flared skirt
    g.line(24, 55, 31, 37, '#94a3b8', 1);
    g.line(56, 55, 49, 37, '#94a3b8', 1);
    g.box(34, 32, 12, 14, '#7c3aed');
    g.box(38, 34, 4, 12, '#475569');

    // Raised casting sleeves & pale clawed hands
    g.poly([[16, 30], [26, 26], [31, 33], [20, 39]], '#4c2b82');
    g.poly([[64, 30], [54, 26], [49, 33], [60, 39]], '#4c2b82');
    g.box(15, 29, 3, 7, '#64748b');
    g.box(62, 29, 3, 7, '#64748b');
    g.box(12, 22, 6, 7, '#cbbab0');
    g.box(62, 22, 6, 7, '#cbbab0');
    g.set(12, 21, '#f2e8e1');
    g.set(15, 21, '#f2e8e1');
    g.set(64, 21, '#f2e8e1');
    g.set(67, 21, '#f2e8e1');

    // Spiked purple & silver mantle collar
    g.poly([[22, 26], [31, 21], [49, 21], [58, 26], [50, 32], [30, 32]], '#6d28d9');
    g.poly([[21, 25], [29, 20], [31, 23]], '#cbd5e1');
    g.poly([[59, 25], [51, 20], [49, 23]], '#cbd5e1');

    // Horned dark cowl, pale scarred face, flowing beard & glowing cyan eyes
    g.poly([[28, 25], [27, 10], [34, 15], [46, 15], [53, 10], [52, 25]], '#271745');
    g.box(32, 15, 16, 12, '#b8a9bd');
    g.box(34, 16, 12, 5, '#d6cad9');
    g.box(33, 18, 5, 3, '#0f172a');
    g.box(42, 18, 5, 3, '#0f172a');
    g.box(34, 19, 4, 2, '#38bdf8');
    g.box(42, 19, 4, 2, '#38bdf8');
    g.set(35, 19, '#e0f2fe');
    g.set(43, 19, '#e0f2fe');
    // Dark forked beard & forehead rune
    g.box(36, 15, 2, 2, '#9333ea');
    g.poly([[34, 24], [46, 24], [43, 38], [40, 41], [37, 38]], '#1e1b2e');
    g.line(40, 26, 40, 37, '#334155', 1);

    // Floating radiant pink/violet spectral skull above head
    g.ellipse(40, 8, 8, 6, '#d946ef');
    g.ellipse(40, 8, 6, 5, '#f5d0fe');
    g.box(36, 7, 3, 3, '#3b0764');
    g.box(41, 7, 3, 3, '#3b0764');
    g.box(39, 10, 2, 2, '#3b0764');
    g.box(37, 12, 6, 2, '#fbcfe8');
  } else if (kind === 'plaguelich') {
    // Horned Green-Flame Lich with Grinning Skull & Twin Emerald Fireballs (ref: image_35fc2463)
    // Flowing tattered moss & slate cloak behind
    g.poly([[10, 42], [24, 24], [56, 24], [64, 58], [22, 58], [13, 52], [18, 47]], '#3f4539');
    g.poly([[26, 56], [29, 27], [52, 27], [58, 56], [42, 58]], '#687a6a');
    g.poly([[28, 36], [42, 32], [54, 55], [27, 55]], '#869c87');
    g.line(11, 46, 25, 36, '#7a8f7b', 2);
    g.line(14, 52, 26, 46, '#566357', 2);

    // Armored collar & crimson ruby clasp
    g.poly([[30, 25], [50, 25], [47, 32], [33, 32]], '#4b5563');
    g.ellipse(36, 29, 2, 2, '#eab308');
    g.set(36, 29, '#ef4444');

    // Crowned skull with sweeping curved ivory horns
    g.poly([[31, 14], [24, 9], [22, 13], [27, 17]], '#d6cbb5');
    g.poly([[49, 14], [57, 7], [60, 12], [54, 17]], '#e8dec8');
    g.box(33, 7, 14, 5, '#594833');
    g.box(39, 6, 2, 5, '#60a5fa');
    g.ellipse(40, 17, 7, 7, '#e2e8f0');
    g.box(36, 20, 8, 5, '#cbd5e1');
    g.box(36, 15, 3, 3, '#052e16');
    g.box(42, 15, 3, 3, '#052e16');
    g.set(37, 16, '#4ade80');
    g.set(43, 16, '#4ade80');
    g.box(37, 21, 6, 3, '#450a0a');
    g.box(38, 21, 4, 1, '#f8fafc');
    g.box(38, 23, 4, 1, '#f8fafc');

    // Skeletal arms & twin blazing emerald fireballs
    g.line(30, 32, 22, 38, '#cbd5e1', 2);
    g.line(50, 32, 52, 38, '#cbd5e1', 2);
    // Left large emerald fireball
    g.ellipse(19, 34, 8, 9, '#16a34a');
    g.poly([[19, 17], [25, 29], [19, 36], [13, 29]], '#4ade80');
    g.ellipse(19, 34, 5, 6, '#86efac');
    g.ellipse(19, 34, 3, 3, '#ecfccb');
    g.set(14, 24, '#bbf7d0');
    g.set(24, 21, '#bbf7d0');
    // Right emerald fireball
    g.ellipse(53, 36, 7, 8, '#16a34a');
    g.poly([[53, 22], [58, 32], [53, 38], [48, 32]], '#4ade80');
    g.ellipse(53, 36, 4, 5, '#86efac');
    g.ellipse(53, 36, 2, 2, '#ffffff');
  } else if (kind === 'wyrm') {
    // Classic Crimson Fire Wyrm with Huge Spread Amber Wings & Spiked Tail (ref: image_2d3cab36)
    // Back wing (left/upper sweep)
    g.poly([[32, 24], [14, 7], [10, 9], [23, 25]], '#8c1d18');
    g.poly([[23, 23], [15, 11], [19, 14], [29, 25]], '#dc2626');
    g.box(10, 8, 4, 2, '#e2e8f0');

    // Front huge spread wing with golden-orange membrane
    g.poly([[38, 24], [64, 7], [70, 9], [58, 21], [66, 24], [52, 33], [42, 41]], '#991b1b');
    g.poly([[41, 25], [61, 12], [55, 22], [62, 24], [51, 31], [42, 37]], '#f59e0b');
    g.poly([[43, 27], [56, 17], [51, 29]], '#fde047');
    // Wing rib bones
    g.line(39, 24, 67, 8, '#7f1d1d', 2);
    g.line(41, 25, 64, 24, '#7f1d1d', 1);
    g.line(41, 27, 53, 33, '#7f1d1d', 1);
    g.box(67, 7, 3, 2, '#f8fafc');

    // Curving spiked crimson tail
    g.poly([[38, 44], [48, 54], [60, 52], [67, 36], [63, 35], [57, 48], [48, 49], [41, 41]], '#991b1b');
    g.line(42, 46, 58, 50, '#dc2626', 2);
    g.set(67, 35, '#fca5a5');

    // Muscular wyrm torso & golden belly scales
    g.ellipse(36, 36, 10, 12, '#b91c1c');
    g.ellipse(34, 34, 6, 8, '#dc2626');
    for (const [bx, by] of [[28, 30], [29, 34], [31, 38], [33, 41]] as const) {
      g.box(bx, by, 5, 2, '#fbbf24');
    }

    // Haunches, legs & white talons
    g.poly([[29, 41], [38, 43], [36, 53], [26, 53]], '#991b1b');
    g.line(31, 52, 24, 57, '#dc2626', 2);
    g.box(21, 56, 3, 3, '#f8fafc');
    g.box(34, 54, 3, 3, '#f8fafc');

    // Neck, horned dragon skull, roaring jaw & glowing eye
    g.poly([[21, 26], [31, 22], [35, 30], [26, 33]], '#b91c1c');
    g.poly([[16, 26], [27, 25], [28, 37], [17, 38]], '#dc2626');
    // Twin ivory horns
    g.poly([[19, 25], [16, 17], [21, 23]], '#f8fafc');
    g.poly([[24, 25], [24, 17], [27, 24]], '#e2e8f0');
    // Glowing eye & roaring fangs
    g.box(19, 29, 2, 3, '#fef08a');
    g.set(19, 30, '#ffffff');
    g.box(17, 37, 7, 5, '#450a0a');
    g.box(17, 37, 2, 2, '#f8fafc');
    g.box(21, 37, 2, 2, '#f8fafc');
    g.box(19, 41, 6, 3, '#991b1b');
  } else if (kind === 'cyclops') {
    // Hulking Ironclad Cyclops Titan with Spiked Pauldron & Stone Club (ref: image_af9d4652)
    // Raised massive left fist
    g.box(11, 6, 11, 17, '#c99386');
    g.box(13, 8, 6, 11, '#dfb0a4');
    g.box(13, 21, 14, 7, '#b57f72');

    // Towering torso & scarred musculature
    g.box(23, 14, 31, 32, '#c99386');
    g.box(25, 16, 16, 26, '#dba79a');
    g.box(26, 28, 12, 3, '#9e685c');
    g.box(38, 18, 3, 14, '#8f594d');

    // Single fierce cyclops eye & ivory crown horn
    g.poly([[33, 11], [37, 3], [41, 11]], '#fef3c7');
    g.box(36, 4, 2, 5, '#ffffff');
    g.box(29, 13, 11, 8, '#f8fafc');
    g.box(32, 15, 5, 5, '#334155');
    g.box(33, 16, 3, 3, '#ef4444');
    g.set(34, 16, '#ffffff');
    g.box(29, 21, 11, 2, '#9e685c');

    // Spiked iron shoulder pauldron & right arm holding stone club
    g.poly([[49, 12], [63, 10], [66, 25], [51, 25]], '#64748b');
    g.poly([[51, 13], [61, 12], [63, 22], [52, 22]], '#94a3b8');
    g.poly([[54, 12], [58, 5], [61, 12]], '#cbd5e1');
    g.box(55, 25, 9, 20, '#b57f72');
    // Massive iron-banded war club
    g.line(59, 44, 61, 62, '#475569', 5);
    g.box(57, 54, 9, 8, '#334155');
    g.box(59, 56, 4, 4, '#64748b');

    // Fur loincloth, legs & heavy feet
    g.poly([[22, 43], [54, 43], [56, 52], [44, 54], [38, 50], [32, 54], [22, 51]], '#784b2a');
    g.box(25, 45, 26, 4, '#945f37');
    g.box(25, 52, 11, 12, '#b57f72');
    g.box(42, 52, 11, 12, '#b57f72');
    g.box(21, 61, 15, 5, '#c99386');
    g.box(41, 61, 15, 5, '#c99386');
    g.box(22, 64, 3, 2, '#fef3c7');
    g.box(27, 64, 3, 2, '#fef3c7');
    g.box(43, 64, 3, 2, '#fef3c7');
    g.box(48, 64, 3, 2, '#fef3c7');
  } else if (kind === 'shadowblade') {
    // Crouching Crimson-Eyed Abyssal Phantom with Dark Rune Dagger (ref: image_297410f3)
    // Flowing wind-whipped shadow cloak tail
    g.poly([[18, 60], [34, 49], [37, 25], [53, 25], [51, 42], [63, 51], [48, 55], [37, 55], [27, 62]], '#0e0b16');
    g.poly([[39, 28], [50, 28], [58, 49], [46, 51], [35, 56]], '#1a1529');
    g.poly([[16, 58], [28, 54], [24, 61]], '#2b2240');

    // Crouching legs
    g.poly([[51, 45], [64, 50], [54, 59], [50, 56], [56, 50]], '#1a1529');
    g.box(50, 58, 9, 3, '#0e0b16');

    // Extended left dagger arm & dark rune-blade
    g.poly([[39, 22], [23, 35], [27, 41], [42, 28]], '#141021');
    // Tattered sleeve wisps
    g.line(31, 35, 30, 44, '#241c38', 1);
    g.line(34, 34, 34, 41, '#241c38', 1);
    // Crossguard & obsidian dagger
    g.line(21, 35, 27, 42, '#312e47', 2);
    g.set(24, 37, '#ef4444');
    g.line(23, 39, 7, 56, '#1e1b2e', 3);
    g.line(22, 39, 8, 54, '#6366f1', 1);
    g.set(7, 56, '#c7d2fe');

    // Raised clawed hand
    g.poly([[52, 24], [61, 29], [66, 24], [68, 29], [59, 34]], '#141021');
    g.line(58, 32, 58, 39, '#241c38', 1);
    g.set(67, 22, '#475569');
    g.set(69, 25, '#475569');
    g.set(69, 28, '#475569');

    // Deep shadow hood & glowing crimson eyes
    g.poly([[42, 24], [45, 11], [55, 11], [58, 23]], '#181326');
    g.ellipse(50, 18, 5, 5, '#050308');
    g.box(46, 16, 3, 2, '#ef4444');
    g.box(52, 16, 3, 2, '#ef4444');
    g.set(47, 16, '#fca5a5');
    g.set(53, 16, '#fca5a5');
  } else if (kind === 'lich') {
    // Frost-Horned Ashen Timekeeper with Floating Hourglass Staff & Frost Runes
    g.poly([[23, 59], [28, 27], [52, 27], [57, 59], [48, 55], [40, 62], [32, 55]], '#1e314a');
    g.poly([[28, 55], [32, 29], [48, 29], [52, 55]], '#2d4d75');
    g.box(35, 30, 10, 22, '#172336');
    g.box(38, 33, 4, 16, '#38bdf8');
    g.box(39, 36, 2, 10, '#e0f2fe');
    // Armored frost pauldrons
    g.poly([[22, 31], [30, 24], [34, 31]], '#476b99');
    g.poly([[58, 31], [50, 24], [46, 31]], '#476b99');
    // Crowned frost skull
    g.ellipse(40, 18, 8, 8, '#e2e8f0');
    g.box(35, 23, 10, 4, '#cbd5e1');
    g.poly([[32, 15], [23, 5], [34, 12]], '#38bdf8');
    g.poly([[48, 15], [57, 5], [46, 12]], '#38bdf8');
    g.box(35, 16, 3, 3, '#0f172a');
    g.box(42, 16, 3, 3, '#0f172a');
    g.box(36, 17, 2, 2, '#7ceeff');
    g.box(43, 17, 2, 2, '#7ceeff');
    // Hourglass staff
    g.line(15, 60, 15, 16, '#64748b', 2);
    g.box(10, 10, 10, 2, '#f5d47a');
    g.box(10, 21, 10, 2, '#f5d47a');
    g.poly([[12, 12], [18, 12], [15, 16]], '#64d2ff');
    g.poly([[15, 16], [12, 21], [18, 21]], '#64d2ff');
    g.set(15, 16, '#ffffff');
    // Floating frost orb
    g.ellipse(64, 24, 5, 5, '#1d4ed8');
    g.ellipse(64, 24, 3, 3, '#67e8f9');
    g.set(63, 23, '#ffffff');
  } else if (kind === 'kraken') {
    // Abyssal Reef Leviathan with Surging Tentacles & Bioluminescent Crown
    for (const [tx1, ty1, tx2, ty2, tx3, ty3] of [
      [25, 44, 12, 36, 7, 22],
      [28, 49, 14, 54, 10, 62],
      [55, 44, 68, 36, 73, 22],
      [52, 49, 66, 54, 70, 62],
      [33, 52, 26, 60, 24, 64],
      [47, 52, 54, 60, 56, 64],
    ] as const) {
      g.line(tx1, ty1, tx2, ty2, '#1e5e50', 4);
      g.line(tx2, ty2, tx3, ty3, '#2d826e', 3);
      g.set(tx3, ty3, '#5eead4');
    }
    // Bulbous armored cephalopod mantle & dorsal fins
    g.poly([[27, 15], [16, 22], [25, 27]], '#38bdf8');
    g.poly([[53, 15], [64, 22], [55, 27]], '#38bdf8');
    g.ellipse(40, 28, 15, 17, '#1b4d42');
    g.ellipse(38, 24, 10, 12, '#287362');
    g.ellipse(36, 19, 5, 6, '#3ca38b');
    // Glowing crest & piercing sea-monster eyes
    g.box(38, 11, 4, 8, '#5eead4');
    g.box(30, 29, 6, 4, '#091f1a');
    g.box(44, 29, 6, 4, '#091f1a');
    g.box(31, 30, 4, 2, '#5eead4');
    g.box(45, 30, 4, 2, '#5eead4');
    g.set(32, 30, '#ffffff');
    g.set(46, 30, '#ffffff');
    // Serrated maw
    g.box(34, 38, 12, 4, '#0f241f');
    for (const fx of [35, 38, 41, 44]) {
      g.box(fx, 38, 2, 2, '#e2f7ec');
    }
  } else if (kind === 'titan') {
    // Ironward Magma Colossus with Furnace Heart & Siege Gauntlets
    g.box(8, 22, 13, 22, '#473029');
    g.box(10, 24, 7, 16, '#7a5245');
    g.box(59, 22, 13, 22, '#473029');
    g.box(63, 24, 7, 16, '#7a5245');
    g.box(9, 44, 11, 6, '#94a3b8');
    g.box(60, 44, 11, 6, '#94a3b8');
    // Pauldrons & massive iron torso
    g.poly([[18, 22], [26, 15], [54, 15], [62, 22], [58, 52], [22, 52]], '#382621');
    g.box(25, 20, 30, 28, '#593d35');
    // Horned helm & glowing furnace visor
    g.poly([[29, 13], [32, 6], [48, 6], [51, 13], [50, 21], [30, 21]], '#69493f');
    g.poly([[29, 10], [23, 4], [28, 13]], '#cbd5e1');
    g.poly([[51, 10], [57, 4], [52, 13]], '#cbd5e1');
    g.box(33, 13, 14, 4, '#1c0f0c');
    g.box(34, 14, 5, 2, '#fb923c');
    g.box(41, 14, 5, 2, '#fb923c');
    // Molten reactor core in chest
    g.poly([[32, 27], [48, 27], [45, 41], [35, 41]], '#1c0f0c');
    g.ellipse(40, 34, 5, 5, '#ea580c');
    g.ellipse(40, 34, 3, 3, '#fde047');
    g.set(39, 33, '#ffffff');
    // Heavy legs
    g.box(24, 52, 13, 12, '#473029');
    g.box(43, 52, 13, 12, '#473029');
    g.box(22, 46, 36, 4, '#f97316');
  } else if (kind === 'golem') {
    // Obsidian Archivist Rune Golem with Floating Crystal Runes
    g.box(9, 20, 12, 20, '#3e4c66');
    g.box(11, 22, 6, 15, '#667ca6');
    g.box(59, 20, 12, 20, '#3e4c66');
    g.box(63, 22, 6, 15, '#667ca6');
    g.box(22, 21, 36, 33, '#333f54');
    g.box(25, 24, 16, 27, '#4f6080');
    g.box(27, 10, 26, 12, '#4b5b78');
    // Floating frost crystal horns
    g.poly([[28, 10], [25, 3], [32, 8]], '#7dd3fc');
    g.poly([[52, 10], [55, 3], [48, 8]], '#7dd3fc');
    g.box(30, 15, 20, 4, '#141926');
    g.box(32, 16, 5, 2, '#7dd3fc');
    g.box(43, 16, 5, 2, '#7dd3fc');
    // Rune reactor & legs
    g.ellipse(40, 37, 6, 6, '#1a2233');
    g.ellipse(40, 37, 4, 4, '#38bdf8');
    g.set(39, 36, '#ffffff');
    g.box(26, 48, 28, 3, '#7dd3fc');
    g.box(25, 54, 12, 10, '#2a3447');
    g.box(43, 54, 12, 10, '#2a3447');
  } else {
    // Nightshade Hydra: Triple-Headed Serpent Sovereign with Crown & Bioluminescent Fangs
    g.ellipse(40, 47, 19, 12, '#345e4f');
    g.ellipse(37, 45, 13, 8, '#4a856f');
    g.line(29, 41, 18, 22, '#3e6e5c', 5);
    g.line(40, 39, 40, 16, '#56437a', 5);
    g.line(51, 41, 62, 22, '#3e6e5c', 5);
    // Golden crown above central head
    g.poly([[34, 10], [36, 5], [40, 8], [44, 5], [46, 10]], '#fbbf24');
    for (const [hx, hy, tint, eye] of [
      [17, 21, '#4f8f77', '#86efac'],
      [40, 15, '#7c52ab', '#f0abfc'],
      [63, 21, '#4f8f77', '#86efac'],
    ] as const) {
      g.ellipse(hx, hy, 8, 6, tint);
      g.box(hx - 4, hy - 2, 3, 2, eye);
      g.box(hx + 2, hy - 2, 3, 2, eye);
      g.box(hx - 3, hy + 3, 7, 2, '#f8fafc');
    }
    g.box(34, 53, 12, 3, '#a78bfa');
  }

  g.applyOutline(SPRITE_INK);
  return { width: 80, height: 68, rects: g.toSvgRects() };
}

export function buildPetSprite(pet: Pick<OwnedPet, 'sprite' | 'color'> & { level?: number }): {
  width: number;
  height: number;
  rects: string;
  blinkRects: string;
} {
  // Hand-crafted 24x24 pixel companions with multi-tone shading & evolution accents
  const g = new PixelGrid(24, 24);
  const blink = new PixelGrid(24, 24);
  const base = pet.color || '#77d3ad';
  const light = mixHex(base, '#ffffff', 0.36);
  const highlight = mixHex(base, '#ffffff', 0.62);
  const dark = shadeHex(base, 0.72);
  const deep = shadeHex(base, 0.54);
  const lid = shadeHex(base, 0.84);
  const level = pet.level || 1;

  if (pet.sprite === 'slime') {
    // Sprout Slime: glossy dome, rosy cheeks, curling 2-leaf sprout & dewdrop
    g.box(11, 5, 2, 4, '#548c46');
    g.box(8, 4, 3, 2, '#78cf61');
    g.set(7, 5, '#5ca849');
    g.box(13, 5, 3, 2, '#8ee677');
    g.set(14, 4, '#c7ffba');
    g.ellipse(12, 15, 8, 6, base);
    g.box(6, 18, 12, 3, dark);
    g.box(8, 20, 8, 1, deep);
    g.ellipse(12, 13, 6, 4, base);
    g.box(8, 10, 4, 2, light);
    g.set(8, 10, highlight);
    g.set(10, 11, light);
    g.box(6, 16, 2, 1, '#f49ac1');
    g.box(16, 16, 2, 1, '#f49ac1');
    g.box(8, 13, 2, 3, SPRITE_INK);
    g.box(14, 13, 2, 3, SPRITE_INK);
    g.set(8, 13, '#ffffff');
    g.set(14, 13, '#ffffff');
    blink.box(8, 14, 2, 2, lid);
    blink.box(14, 14, 2, 2, lid);
  } else if (pet.sprite === 'crab') {
    // Pebble Crab: raised articulated claws, spotted shell & eyestalks
    g.box(4, 7, 3, 4, base);
    g.box(4, 7, 1, 2, light);
    g.set(6, 7, highlight);
    g.box(5, 11, 2, 2, dark);
    g.box(17, 7, 3, 4, base);
    g.box(19, 7, 1, 2, light);
    g.set(17, 7, highlight);
    g.box(17, 11, 2, 2, dark);
    g.box(9, 10, 1, 2, dark);
    g.box(14, 10, 1, 2, dark);
    g.ellipse(12, 15, 6, 4, base);
    g.ellipse(11, 13, 4, 2, light);
    g.set(10, 13, highlight);
    g.set(14, 14, dark);
    g.box(7, 17, 10, 2, dark);
    g.box(9, 16, 6, 2, '#f5d7c4');
    g.box(5, 18, 2, 3, deep);
    g.box(8, 19, 2, 2, deep);
    g.box(14, 19, 2, 2, deep);
    g.box(17, 18, 2, 3, deep);
    g.box(9, 11, 2, 2, SPRITE_INK);
    g.box(13, 11, 2, 2, SPRITE_INK);
    g.set(9, 11, '#ffffff');
    g.set(13, 11, '#ffffff');
    blink.box(9, 11, 2, 1, lid);
    blink.box(13, 11, 2, 1, lid);
  } else if (pet.sprite === 'squirrel') {
    // Acorn Squirrel: curled striped tail, tufted ears & golden acorn
    g.ellipse(17, 13, 4, 6, light);
    g.ellipse(17, 14, 3, 4, base);
    g.box(16, 10, 3, 2, dark);
    g.box(17, 17, 3, 2, dark);
    g.ellipse(10, 16, 4, 4, base);
    g.box(8, 15, 3, 4, '#f7e5cf');
    g.ellipse(10, 10, 4, 4, base);
    g.box(7, 5, 2, 3, dark);
    g.box(11, 5, 2, 3, dark);
    g.set(7, 5, light);
    g.set(11, 5, light);
    g.box(6, 11, 3, 2, '#f7e5cf');
    g.set(6, 11, '#f28b9c');
    g.box(8, 9, 2, 2, SPRITE_INK);
    g.set(8, 9, '#ffffff');
    // Tiny acorn held in front paws
    g.box(4, 15, 3, 2, '#7d4e2d');
    g.box(4, 17, 3, 2, '#d9a452');
    g.set(5, 17, '#ffe299');
    g.box(8, 20, 4, 2, deep);
    blink.box(8, 9, 2, 1, lid);
  } else if (pet.sprite === 'frog') {
    // Dewdrop Frog: golden-ringed eyes, lily belly & crown water droplet
    g.ellipse(12, 16, 7, 5, base);
    g.ellipse(12, 17, 4, 3, '#dcfad2');
    g.box(7, 19, 10, 2, dark);
    g.ellipse(8, 10, 3, 3, light);
    g.ellipse(16, 10, 3, 3, light);
    g.box(11, 7, 2, 3, '#7be0ff');
    g.set(11, 7, '#e0f9ff');
    g.box(7, 9, 3, 3, '#f7d96f');
    g.box(14, 9, 3, 3, '#f7d96f');
    g.box(8, 9, 2, 2, SPRITE_INK);
    g.box(15, 9, 2, 2, SPRITE_INK);
    g.set(8, 9, '#ffffff');
    g.set(15, 9, '#ffffff');
    g.box(6, 13, 2, 1, '#f49ac1');
    g.box(16, 13, 2, 1, '#f49ac1');
    g.box(10, 14, 4, 1, deep);
    g.box(5, 20, 4, 2, deep);
    g.box(15, 20, 4, 2, deep);
    blink.box(8, 10, 2, 1, light);
    blink.box(15, 10, 2, 1, light);
  } else if (pet.sprite === 'fox') {
    // Moon Fox: crescent brow gem, plush neck ruff & white-tipped brush tail
    g.ellipse(18, 15, 4, 3, base);
    g.ellipse(19, 14, 2, 2, light);
    g.box(19, 13, 3, 3, '#ffffff');
    g.ellipse(11, 16, 4, 4, base);
    g.box(9, 14, 4, 4, '#fff2fa');
    g.ellipse(11, 10, 5, 4, base);
    g.poly([[6, 8], [7, 3], [10, 7]], deep);
    g.poly([[16, 8], [15, 3], [12, 7]], deep);
    g.set(8, 6, '#f9c6df');
    g.set(14, 6, '#f9c6df');
    g.box(10, 7, 2, 1, '#ffe680');
    g.set(11, 8, '#ffe680');
    g.box(8, 12, 6, 2, '#fff2fa');
    g.set(11, 12, '#3d2a4d');
    g.box(8, 10, 2, 2, SPRITE_INK);
    g.box(13, 10, 2, 2, SPRITE_INK);
    g.set(8, 10, '#ffffff');
    g.set(13, 10, '#ffffff');
    g.box(8, 20, 2, 2, deep);
    g.box(12, 20, 2, 2, deep);
    blink.box(8, 10, 2, 1, lid);
    blink.box(13, 10, 2, 1, lid);
  } else if (pet.sprite === 'tortoise') {
    // Moss Tortoise: plated mossy shell, tiny blossom & friendly face
    g.ellipse(13, 15, 7, 5, deep);
    g.ellipse(13, 14, 6, 4, base);
    g.box(10, 12, 2, 2, light);
    g.box(13, 11, 3, 2, light);
    g.box(11, 15, 4, 2, dark);
    g.box(12, 8, 3, 2, '#7fd975');
    g.set(13, 7, '#ffe082');
    g.ellipse(6, 15, 3, 3, '#8dd49a');
    g.box(4, 15, 3, 2, '#a7e8b3');
    g.box(5, 14, 2, 2, SPRITE_INK);
    g.set(5, 14, '#ffffff');
    g.set(4, 17, '#f49ac1');
    g.box(8, 19, 3, 3, '#5c9169');
    g.box(15, 19, 3, 3, '#5c9169');
    blink.box(5, 14, 2, 1, '#8dd49a');
  } else if (pet.sprite === 'moth') {
    // Lantern Moth: scalloped amber wings, glowing lantern spots & plumed antennae
    g.ellipse(7, 12, 5, 5, base);
    g.ellipse(17, 12, 5, 5, base);
    g.ellipse(8, 17, 3, 3, dark);
    g.ellipse(16, 17, 3, 3, dark);
    g.box(5, 10, 3, 3, light);
    g.box(16, 10, 3, 3, light);
    g.box(6, 11, 2, 2, '#fff9d6');
    g.box(16, 11, 2, 2, '#fff9d6');
    g.ellipse(12, 14, 2, 5, '#594235');
    g.box(10, 9, 4, 2, '#fff0c2');
    g.box(9, 5, 2, 3, '#ffd56b');
    g.box(13, 5, 2, 3, '#ffd56b');
    g.set(8, 5, '#fff3b8');
    g.set(15, 5, '#fff3b8');
    g.set(11, 10, '#fff7cc');
    g.set(13, 10, '#fff7cc');
    blink.box(6, 11, 2, 2, light);
    blink.box(16, 11, 2, 2, light);
  } else if (pet.sprite === 'cat') {
    // Shadow Cat: sleek midnight silhouette, emerald eyes & golden collar bell
    g.poly([[16, 18], [20, 13], [20, 9], [18, 11], [17, 16]], dark);
    g.set(20, 9, light);
    g.ellipse(11, 16, 4, 4, base);
    g.box(10, 15, 3, 4, light);
    g.ellipse(11, 10, 5, 4, base);
    g.poly([[7, 8], [7, 3], [10, 7]], deep);
    g.poly([[15, 8], [15, 3], [12, 7]], deep);
    g.set(8, 6, '#e69fc4');
    g.set(14, 6, '#e69fc4');
    g.box(8, 14, 6, 1, '#c94c6d');
    g.box(11, 14, 2, 2, '#ffd56b');
    g.box(8, 9, 2, 2, '#5cf2a4');
    g.box(13, 9, 2, 2, '#5cf2a4');
    g.set(8, 9, '#d8ffea');
    g.set(13, 9, '#d8ffea');
    g.set(11, 11, '#f5a6c0');
    g.box(8, 20, 2, 2, deep);
    g.box(12, 20, 2, 2, deep);
    blink.box(8, 9, 2, 1, lid);
    blink.box(13, 9, 2, 1, lid);
  } else if (pet.sprite === 'owl') {
    // Rune Owl: ear tufts, glowing brow rune, facial disc & golden talons
    g.ellipse(12, 14, 6, 6, base);
    g.ellipse(12, 17, 4, 3, '#eef7fa');
    g.set(11, 16, dark);
    g.set(13, 18, dark);
    g.box(6, 13, 2, 5, dark);
    g.box(16, 13, 2, 5, dark);
    g.poly([[6, 9], [5, 4], [9, 8]], deep);
    g.poly([[18, 9], [19, 4], [15, 8]], deep);
    g.ellipse(9, 11, 2, 2, '#ffffff');
    g.ellipse(15, 11, 2, 2, '#ffffff');
    g.box(11, 8, 2, 1, '#9cf5ff');
    g.set(9, 11, SPRITE_INK);
    g.set(15, 11, SPRITE_INK);
    g.set(9, 10, '#fff7cc');
    g.set(15, 10, '#fff7cc');
    g.box(11, 12, 2, 2, '#f5be4f');
    g.box(8, 20, 3, 2, '#e3a842');
    g.box(13, 20, 3, 2, '#e3a842');
    blink.box(8, 10, 3, 2, lid);
    blink.box(14, 10, 3, 2, lid);
  } else if (pet.sprite === 'bunny') {
    // Frost Bunny: tall frost-tipped ears, icy scarf & fluffy cotton tail
    g.box(8, 3, 2, 6, light);
    g.box(13, 3, 2, 6, light);
    g.box(8, 3, 2, 1, '#ffffff');
    g.box(13, 3, 2, 1, '#ffffff');
    g.box(9, 4, 1, 4, '#ffd4e5');
    g.box(14, 4, 1, 4, '#ffd4e5');
    g.ellipse(12, 17, 5, 4, base);
    g.ellipse(17, 17, 2, 2, '#ffffff');
    g.ellipse(11, 11, 4, 4, light);
    g.box(8, 14, 7, 2, '#6cb8f5');
    g.box(13, 15, 2, 3, '#4f99db');
    g.box(9, 10, 2, 2, '#3d66b8');
    g.box(13, 10, 2, 2, '#3d66b8');
    g.set(9, 10, '#ffffff');
    g.set(13, 10, '#ffffff');
    g.set(11, 12, '#ff9ec2');
    g.box(8, 20, 3, 2, base);
    g.box(13, 20, 3, 2, base);
    blink.box(9, 10, 2, 1, light);
    blink.box(13, 10, 2, 1, light);
  } else if (pet.sprite === 'beetle') {
    // Clockwork Beetle: gilded horn, gear flank & glowing cyan optics
    g.box(11, 3, 2, 5, '#ffd86b');
    g.box(9, 4, 6, 1, '#ffe9a3');
    g.box(10, 7, 4, 2, '#c98e32');
    g.ellipse(12, 14, 6, 6, base);
    g.ellipse(10, 12, 3, 3, light);
    g.box(12, 10, 1, 10, deep);
    g.box(14, 13, 3, 3, '#e8b84b');
    g.set(15, 14, deep);
    g.box(4, 11, 2, 2, deep);
    g.box(18, 11, 2, 2, deep);
    g.box(4, 16, 2, 2, deep);
    g.box(18, 16, 2, 2, deep);
    g.box(9, 9, 2, 2, '#6cf2ff');
    g.box(13, 9, 2, 2, '#6cf2ff');
    g.set(9, 9, '#ffffff');
    g.set(13, 9, '#ffffff');
    blink.box(9, 9, 2, 1, '#c9faff');
    blink.box(13, 9, 2, 1, '#c9faff');
  } else if (pet.sprite === 'pup') {
    // Ember Pup: flame-tipped tail & crest, warm chest blaze & floppy ears
    g.poly([[16, 17], [19, 12], [21, 14], [19, 18]], '#ffcf4d');
    g.set(20, 11, '#fff3b0');
    g.ellipse(11, 16, 5, 4, base);
    g.box(9, 15, 4, 4, '#fff0d4');
    g.ellipse(11, 10, 5, 4, base);
    g.box(10, 5, 2, 2, '#ffd15c');
    g.box(5, 9, 2, 5, deep);
    g.box(16, 9, 2, 5, deep);
    g.box(9, 12, 4, 2, '#fff0d4');
    g.set(11, 12, '#3b2416');
    g.box(8, 9, 2, 2, SPRITE_INK);
    g.box(13, 9, 2, 2, SPRITE_INK);
    g.set(8, 9, '#ffffff');
    g.set(13, 9, '#ffffff');
    g.box(8, 20, 2, 2, dark);
    g.box(13, 20, 2, 2, dark);
    blink.box(8, 9, 2, 1, lid);
    blink.box(13, 9, 2, 1, lid);
  } else if (pet.sprite === 'axolotl') {
    // Abyssal Axolotl: triple coral gill fronds, tail fin & gentle smile
    g.box(4, 8, 2, 6, '#e85a93');
    g.box(18, 8, 2, 6, '#e85a93');
    g.set(3, 8, '#ffadd0');
    g.set(3, 11, '#ffadd0');
    g.set(3, 14, '#ffadd0');
    g.set(20, 8, '#ffadd0');
    g.set(20, 11, '#ffadd0');
    g.set(20, 14, '#ffadd0');
    g.poly([[16, 17], [21, 14], [21, 19]], light);
    g.ellipse(12, 17, 5, 4, base);
    g.box(10, 16, 4, 4, '#ffdbe9');
    g.ellipse(12, 11, 5, 4, light);
    g.box(9, 10, 2, 2, SPRITE_INK);
    g.box(14, 10, 2, 2, SPRITE_INK);
    g.set(9, 10, '#ffffff');
    g.set(14, 10, '#ffffff');
    g.set(8, 12, '#ff9ec2');
    g.set(16, 12, '#ff9ec2');
    g.box(11, 13, 3, 1, '#b84673');
    g.box(8, 20, 2, 2, dark);
    g.box(14, 20, 2, 2, dark);
    blink.box(9, 10, 2, 1, light);
    blink.box(14, 10, 2, 1, light);
  } else if (pet.sprite === 'griffin') {
    // Storm Griffin: layered silver-blue wings, golden beak & swept crest
    g.poly([[6, 14], [2, 7], [5, 17]], '#c9dcff');
    g.poly([[18, 14], [22, 7], [19, 17]], '#c9dcff');
    g.box(3, 9, 2, 4, '#ffffff');
    g.box(19, 9, 2, 4, '#ffffff');
    g.ellipse(12, 17, 5, 4, base);
    g.box(10, 14, 4, 4, '#eef4ff');
    g.ellipse(12, 11, 4, 4, '#eef4ff');
    g.box(9, 6, 2, 2, '#9ec0ff');
    g.box(13, 6, 2, 2, '#9ec0ff');
    g.box(11, 11, 2, 2, '#f5c249');
    g.box(9, 9, 2, 2, SPRITE_INK);
    g.box(14, 9, 2, 2, SPRITE_INK);
    g.set(9, 9, '#ffffff');
    g.set(14, 9, '#ffffff');
    g.box(8, 20, 3, 2, '#e3aa3b');
    g.box(13, 20, 3, 2, '#e3aa3b');
    blink.box(9, 9, 2, 1, '#dce6f7');
    blink.box(14, 9, 2, 1, '#dce6f7');
  } else if (pet.sprite === 'phoenix') {
    // Solar Phoenix: blazing 3-plume crown, layered fire wings & golden tail
    g.poly([[12, 17], [8, 22], [16, 22]], '#ffcf4d');
    g.box(11, 19, 2, 3, '#fff099');
    g.poly([[6, 13], [2, 7], [7, 17]], '#ff9e3d');
    g.poly([[18, 13], [22, 7], [17, 17]], '#ff9e3d');
    g.box(3, 9, 2, 3, '#ffe066');
    g.box(19, 9, 2, 3, '#ffe066');
    g.ellipse(12, 15, 5, 4, base);
    g.box(10, 14, 4, 3, '#ffcf5c');
    g.ellipse(12, 10, 4, 3, light);
    g.poly([[10, 7], [12, 3], [14, 7]], '#ffe675');
    g.set(9, 5, '#ffb84d');
    g.set(15, 5, '#ffb84d');
    g.box(10, 9, 1, 2, '#fff9d6');
    g.box(13, 9, 1, 2, '#fff9d6');
    g.box(11, 11, 2, 1, '#ffe066');
    blink.box(10, 9, 1, 2, light);
    blink.box(13, 9, 1, 2, light);
  } else {
    // Astral Wyrmling: starlit wings, twin ivory horns & plated belly scales
    g.poly([[7, 14], [2, 8], [6, 17]], '#8e74c9');
    g.poly([[17, 14], [22, 8], [18, 17]], '#8e74c9');
    g.set(4, 11, '#fff3b8');
    g.set(19, 11, '#fff3b8');
    g.ellipse(12, 17, 5, 4, base);
    g.box(10, 15, 4, 5, '#fff3cc');
    g.box(10, 17, 4, 1, '#e8c468');
    g.ellipse(12, 10, 4, 3, base);
    g.poly([[8, 8], [7, 3], [10, 7]], '#fff4cc');
    g.poly([[16, 8], [17, 3], [14, 7]], '#fff4cc');
    g.box(9, 10, 2, 2, '#4a3066');
    g.box(13, 10, 2, 2, '#4a3066');
    g.set(9, 10, '#ffffff');
    g.set(13, 10, '#ffffff');
    blink.box(9, 10, 2, 1, lid);
    blink.box(13, 10, 2, 1, lid);
  }

  g.applyOutline(SPRITE_INK);

  // Evolution stage accents (Awakened Lv.5+ / Ascended Lv.10+)
  if (level >= 5) {
    g.set(2, 2, '#ffe885');
    g.set(21, 3, '#ffe885');
  }
  if (level >= 10) {
    g.set(2, 1, '#ffffff');
    g.set(2, 3, '#ffd24c');
    g.set(1, 2, '#ffd24c');
    g.set(3, 2, '#ffd24c');
    g.set(20, 2, '#fff5ba');
    g.set(21, 5, '#9ef0ff');
  }

  return {
    width: 24,
    height: 24,
    rects: g.toSvgRects(),
    blinkRects: blink.toSvgRects(),
  };
}

export function buildPetEggSprite(): { width: number; height: number; rects: string } {
  const g = new PixelGrid(20, 20);
  // Warm mossy twig nest
  g.ellipse(10, 16, 7, 3, '#6b4728');
  g.box(4, 15, 12, 2, '#8a5d36');
  g.box(5, 14, 3, 2, '#5c9652');
  g.box(12, 14, 3, 2, '#5c9652');
  // Speckled Arcane Egg
  g.ellipse(10, 10, 5, 6, '#dfd3f5');
  g.ellipse(9, 9, 3, 4, '#f3ecff');
  g.box(7, 6, 2, 3, '#ffffff');
  g.box(8, 12, 4, 3, '#b89ee6');
  // Glowing rune cracks
  g.box(9, 8, 2, 2, '#e8b84b');
  g.set(11, 10, '#e8b84b');
  g.set(12, 11, '#ffe48f');
  g.set(7, 11, '#a27df2');
  g.applyOutline(SPRITE_INK);
  return { width: 20, height: 20, rects: g.toSvgRects() };
}

export type AchievementBadgeId =
  | 'onb-create'
  | 'onb-complete'
  | 'onb-hatch'
  | 'onb-feed'
  | 'onb-gear'
  | 'boss'
  | 'streak'
  | 'clean'
  | 'lvl5'
  | 'lvl10'
  | 'pets'
  | 'guild'
  | 'challenge'
  | 'equipped'
  | 'focus'
  | 'map'
  | 'gold'
  | 'master'
  | 'star';

export function buildAchievementBadge(
  badge: AchievementBadgeId,
  unlocked: boolean,
  tier?: AchievementTier
): { width: number; height: number; rects: string } {
  const g = new PixelGrid(24, 24);
  const isOnboarding = badge.startsWith('onb-');

  if (isOnboarding) {
    // Pixel Shield Crest inspired by Habitica onboarding shields
    const rim = unlocked ? '#c7d4e6' : '#585c6b';
    const rimLight = unlocked ? '#f2f7ff' : '#73788a';
    const rimDark = unlocked ? '#7e8da3' : '#3a3d47';
    const face = unlocked ? '#7c8ba1' : '#2e313b';
    const faceHi = unlocked ? '#99a8bf' : '#3c404d';
    const glyph = unlocked ? '#ffe587' : '#858a99';
    const glyphHi = unlocked ? '#ffffff' : '#a8adbd';

    g.poly([[12, 2], [20, 6], [20, 14], [12, 21], [4, 14], [4, 6]], rim);
    g.poly([[12, 3], [19, 6], [19, 13], [12, 19], [5, 13], [5, 6]], face);
    g.poly([[12, 3], [12, 19], [5, 13], [5, 6]], faceHi);
    g.line(5, 6, 12, 3, rimLight, 1);
    g.line(12, 3, 19, 6, rimLight, 1);
    g.line(5, 13, 12, 20, rimDark, 1);
    g.line(12, 20, 19, 13, rimDark, 1);

    if (badge === 'onb-create') {
      g.line(8, 15, 15, 8, glyph, 2);
      g.set(16, 7, glyphHi);
      g.set(8, 16, '#d9d2be');
    } else if (badge === 'onb-complete') {
      g.box(8, 8, 8, 8, rimDark);
      g.box(9, 9, 6, 6, face);
      g.line(9, 12, 11, 14, unlocked ? '#74f0ad' : glyphHi, 1);
      g.line(11, 14, 15, 10, unlocked ? '#74f0ad' : glyphHi, 1);
    } else if (badge === 'onb-hatch') {
      g.ellipse(12, 12, 4, 5, glyph);
      g.ellipse(11, 10, 2, 3, glyphHi);
      g.set(10, 13, unlocked ? '#5cd6a6' : rimDark);
      g.set(13, 11, unlocked ? '#5cd6a6' : rimDark);
    } else if (badge === 'onb-feed') {
      g.box(11, 7, 2, 2, unlocked ? '#68d98a' : glyphHi);
      g.ellipse(12, 12, 4, 4, unlocked ? '#f07188' : glyph);
      g.set(10, 11, unlocked ? '#ffc2ce' : glyphHi);
    } else {
      g.box(7, 9, 5, 6, glyph);
      g.set(9, 11, rimDark);
      g.box(14, 10, 4, 2, glyphHi);
      g.box(15, 9, 2, 4, glyphHi);
    }
  } else {
    const tierPalettes = {
      Basic: { rim: '#c7b89c', hi: '#f2ead7', face: '#8a7a60', shade: '#594e3c' },
      Rare: { rim: '#60a5fa', hi: '#cce7ff', face: '#275ca6', shade: '#173766' },
      Epic: { rim: '#c084fc', hi: '#f0dbff', face: '#6d30a8', shade: '#431a6b' },
      Legendary: { rim: '#fb923c', hi: '#ffe5a3', face: '#b85314', shade: '#6e2d08' },
    };
    const pal = tier ? tierPalettes[tier] : tierPalettes.Basic;
    const coinRim = unlocked ? pal.rim : '#787268';
    const coinHi = unlocked ? pal.hi : '#9e978b';
    const coinFace = unlocked ? pal.face : '#4a4640';
    const coinShade = unlocked ? pal.shade : '#2e2b27';

    if (tier === 'Legendary') {
      // Octagonal Champion Medal for Legendary achievements
      g.poly([[8, 3], [16, 3], [21, 8], [21, 16], [16, 21], [8, 21], [3, 16], [3, 8]], coinRim);
      g.poly([[9, 5], [15, 5], [19, 9], [19, 15], [15, 19], [9, 19], [5, 15], [5, 9]], coinFace);
      g.line(9, 4, 15, 4, coinHi, 1);
    } else {
      g.ellipse(12, 12, 9, 9, coinRim);
      g.ellipse(12, 12, 7, 7, coinFace);
      g.line(7, 5, 15, 5, coinHi, 1);
      g.line(8, 19, 16, 19, coinShade, 1);
    }

    if (!unlocked) {
      g.box(10, 7, 4, 2, '#d8d2c7');
      g.box(13, 9, 2, 2, '#d8d2c7');
      g.box(11, 11, 2, 3, '#d8d2c7');
      g.box(11, 15, 2, 2, '#d8d2c7');
      g.box(9, 8, 1, 2, coinShade);
    } else if (badge === 'boss') {
      g.line(8, 16, 16, 8, '#eef6ff', 2);
      g.box(8, 13, 3, 3, '#ffd978');
    } else if (badge === 'streak') {
      g.poly([[12, 6], [16, 12], [14, 17], [10, 17], [8, 12]], '#ff8847');
      g.box(11, 12, 2, 4, '#fff294');
    } else if (badge === 'clean') {
      g.ellipse(12, 12, 3, 3, '#fff099');
      g.set(12, 7, '#fff099');
      g.set(12, 17, '#fff099');
      g.set(7, 12, '#fff099');
      g.set(17, 12, '#fff099');
    } else if (badge === 'lvl5') {
      g.box(11, 7, 2, 10, '#fff5b8');
      g.box(7, 11, 10, 2, '#fff5b8');
      g.box(10, 10, 4, 4, '#ffffff');
    } else if (badge === 'lvl10') {
      g.box(8, 13, 8, 3, '#fff099');
      g.box(8, 9, 2, 4, '#fff099');
      g.box(11, 8, 2, 5, '#ffffff');
      g.box(14, 9, 2, 4, '#fff099');
    } else if (badge === 'pets') {
      g.box(10, 12, 4, 4, '#ffe8b8');
      g.set(9, 10, '#ffe8b8');
      g.set(11, 9, '#ffe8b8');
      g.set(13, 9, '#ffe8b8');
      g.set(15, 10, '#ffe8b8');
    } else if (badge === 'guild') {
      g.box(9, 9, 6, 8, '#eef3ff');
      g.box(9, 7, 2, 2, '#eef3ff');
      g.box(13, 7, 2, 2, '#eef3ff');
      g.box(11, 13, 2, 4, coinShade);
    } else if (badge === 'challenge') {
      g.box(9, 8, 6, 5, '#fff3ad');
      g.box(11, 13, 2, 3, '#fff3ad');
      g.box(9, 16, 6, 1, '#fff3ad');
    } else if (badge === 'focus') {
      g.box(9, 7, 6, 2, '#ffe58f');
      g.poly([[10, 9], [14, 9], [12, 12]], '#9ef2ff');
      g.poly([[12, 12], [10, 15], [14, 15]], '#9ef2ff');
      g.box(9, 15, 6, 2, '#ffe58f');
    } else if (badge === 'map') {
      g.ellipse(12, 12, 4, 4, '#8ee8b5');
      g.box(11, 7, 2, 10, '#ffffff');
      g.box(7, 11, 10, 2, '#ffffff');
    } else if (badge === 'gold') {
      g.ellipse(12, 12, 4, 4, '#ffe066');
      g.box(11, 9, 2, 6, '#b87b14');
    } else if (badge === 'master') {
      g.poly([[12, 6], [17, 11], [15, 17], [9, 17], [7, 11]], '#fff3ad');
      g.box(11, 11, 2, 4, '#ff7747');
    } else if (badge === 'star') {
      g.box(11, 6, 2, 12, '#ffffff');
      g.box(6, 11, 12, 2, '#ffffff');
      g.box(9, 9, 6, 6, '#ffe57f');
    } else {
      g.poly([[12, 7], [16, 10], [15, 15], [12, 17], [9, 15], [8, 10]], '#8ce8ff');
      g.set(11, 10, '#ffffff');
    }
  }

  g.applyOutline(SPRITE_INK);
  return { width: 24, height: 24, rects: g.toSvgRects() };
}

export function buildItemSprite(sprite: GearItem['sprite']): {
  width: number;
  height: number;
  rects: string;
} {
  const g = new PixelGrid(32, 32);

  if (sprite === 'sword' || sprite === 'copper-sword' || sprite === 'moonblade' || sprite === 'claymore') {
    const blade =
      sprite === 'moonblade'
        ? '#85b9ed'
        : sprite === 'copper-sword'
          ? '#d48255'
          : sprite === 'claymore'
            ? '#524f69'
            : '#b7c7d9';
    const edge =
      sprite === 'moonblade'
        ? '#e8f7ff'
        : sprite === 'copper-sword'
          ? '#ffc49e'
          : sprite === 'claymore'
            ? '#c084fc'
            : '#eef5fc';
    const guard =
      sprite === 'moonblade'
        ? '#70d9ff'
        : sprite === 'copper-sword'
          ? '#e0b863'
          : sprite === 'claymore'
            ? '#f0c45d'
            : '#dbb25c';
    g.line(8, 24, 24, 8, blade, sprite === 'claymore' ? 4 : 3);
    g.line(9, 23, 25, 7, edge, 1);
    g.line(8, 19, 13, 24, guard, 2);
    g.line(5, 27, 9, 23, '#6b4931', 2);
  } else if (sprite === 'halberd') {
    g.line(6, 27, 23, 8, '#785134', 2);
    g.poly([[18, 8], [26, 5], [25, 14], [20, 12]], '#9eb2c9');
    g.line(23, 6, 26, 6, '#eef6ff', 1);
    g.poly([[23, 8], [27, 4], [25, 9]], '#dce8f5');
  } else if (sprite === 'greataxe') {
    g.line(6, 26, 23, 9, '#6e4930', 2);
    g.poly([[16, 7], [26, 7], [25, 18], [18, 13]], '#e08943');
    g.poly([[19, 8], [26, 7], [25, 14]], '#ffd478');
    g.box(17, 10, 3, 3, '#fff5cc');
  } else if (sprite === 'katana') {
    g.line(9, 23, 25, 6, '#e0e6f0', 2);
    g.line(10, 22, 26, 6, '#ffffff', 1);
    g.box(8, 21, 5, 2, '#d9b559');
    g.line(5, 27, 9, 23, '#a62e46', 2);
  } else if (sprite === 'dagger' || sprite === 'dirk' || sprite === 'kris') {
    const blade = sprite === 'kris' ? '#49526b' : sprite === 'dirk' ? '#8c99ab' : '#7c6aa6';
    const edge = sprite === 'kris' ? '#86f0be' : sprite === 'dirk' ? '#dce6f2' : '#d8cef5';
    const hilt = sprite === 'kris' ? '#e0b85c' : '#a3405f';
    g.line(10, 22, 22, 10, blade, 2);
    g.line(11, 21, 23, 9, edge, 1);
    if (sprite === 'kris') {
      g.set(16, 15, '#ffffff');
      g.set(19, 12, '#86f0be');
    }
    g.line(9, 19, 13, 23, '#3c364d', 2);
    g.line(7, 25, 10, 22, hilt, 2);
  } else if (sprite === 'twinblades') {
    g.line(6, 22, 18, 10, '#8ba3bd', 2);
    g.line(7, 21, 18, 10, '#eef7ff', 1);
    g.line(14, 25, 26, 13, '#5ec299', 2);
    g.line(15, 24, 26, 13, '#b8ffe0', 1);
    g.box(6, 21, 3, 3, '#d9b559');
    g.box(14, 24, 3, 3, '#d9b559');
  } else if (
    sprite === 'staff' ||
    sprite === 'wand' ||
    sprite === 'froststaff' ||
    sprite === 'oakwand' ||
    sprite === 'emberstaff' ||
    sprite === 'archstaff' ||
    sprite === 'scepter' ||
    sprite === 'wardstaff' ||
    sprite === 'crozier' ||
    sprite === 'lumenstaff'
  ) {
    const shaft =
      sprite === 'froststaff'
        ? '#c2d8eb'
        : sprite === 'scepter' || sprite === 'crozier' || sprite === 'lumenstaff'
          ? '#d6b462'
          : sprite === 'wardstaff'
            ? '#688c5c'
            : '#8c613e';
    const orbOuter =
      sprite === 'wand' || sprite === 'archstaff'
        ? '#6b469c'
        : sprite === 'froststaff'
          ? '#4f8dc4'
          : sprite === 'emberstaff'
            ? '#b84228'
            : sprite === 'scepter' || sprite === 'lumenstaff' || sprite === 'crozier'
              ? '#4b8f73'
              : sprite === 'wardstaff'
                ? '#3d8759'
                : sprite === 'oakwand'
                  ? '#5c7a52'
                  : '#584182';
    const orbInner =
      sprite === 'wand' || sprite === 'archstaff'
        ? '#ff9ee0'
        : sprite === 'froststaff'
          ? '#a6f4ff'
          : sprite === 'emberstaff'
            ? '#ffb547'
            : sprite === 'scepter' || sprite === 'lumenstaff' || sprite === 'crozier'
              ? '#9cf7c8'
              : sprite === 'wardstaff'
                ? '#a7f589'
                : sprite === 'oakwand'
                  ? '#a3e8b5'
                  : '#72ebe8';
    g.line(7, 26, 21, 12, shaft, 2);
    g.ellipse(22, 10, sprite === 'oakwand' ? 3 : 4, sprite === 'oakwand' ? 3 : 4, orbOuter);
    g.ellipse(22, 10, sprite === 'oakwand' ? 2 : 3, sprite === 'oakwand' ? 2 : 3, orbInner);
    g.set(21, 9, '#ffffff');
    if (sprite === 'froststaff' || sprite === 'archstaff' || sprite === 'lumenstaff') {
      g.set(22, 5, '#ffffff');
      g.set(27, 10, '#ffffff');
    }
  } else if (sprite === 'mace') {
    g.line(7, 25, 19, 13, '#7a5233', 2);
    g.ellipse(21, 11, 5, 5, '#d9b559');
    g.ellipse(20, 10, 3, 3, '#fff0a8');
    g.set(25, 8, '#fff7cf');
    g.set(25, 14, '#fff7cf');
    g.set(18, 6, '#fff7cf');
  } else if (sprite === 'scythe') {
    g.line(8, 27, 21, 7, '#594238', 2);
    g.poly([[19, 6], [27, 9], [25, 18], [22, 12], [17, 10]], '#8c9eb5');
    g.line(21, 7, 26, 13, '#e3edfa', 1);
    g.set(20, 9, '#ff9447');
  } else if (sprite === 'candycane') {
    g.line(8, 25, 22, 11, '#f7f7fc', 3);
    g.line(10, 23, 12, 21, '#d93644', 3);
    g.line(14, 19, 16, 17, '#d93644', 3);
    g.line(18, 15, 20, 13, '#d93644', 3);
    g.box(7, 21, 5, 2, '#5cc474');
    g.line(5, 27, 9, 23, '#b82836', 2);
  } else if (sprite === 'bow' || sprite === 'shortbow' || sprite === 'longbow') {
    const wood = sprite === 'longbow' ? '#589c74' : sprite === 'shortbow' ? '#b88856' : '#9e6f40';
    const tip = sprite === 'longbow' ? '#b8ffe0' : '#cfe2ed';
    g.poly([[11, 5], [7, 12], [7, 20], [11, 27], [13, 25], [10, 19], [10, 13], [13, 7]], wood);
    g.line(13, 6, 13, 26, '#e6dec8', 1);
    g.line(9, 16, 25, 16, '#d9d0b4', 1);
    g.poly([[23, 14], [27, 16], [23, 18]], tip);
  } else if (sprite === 'crossbow' || sprite === 'arbalest') {
    const frame = sprite === 'arbalest' ? '#c9a44b' : '#8f6236';
    const bolt = sprite === 'arbalest' ? '#9be8ff' : '#dce8f5';
    g.line(7, 23, 22, 10, '#6e4930', 3);
    g.poly([[11, 8], [21, 8], [24, 18], [21, 19], [18, 11], [11, 11]], frame);
    g.line(12, 11, 21, 19, '#e6dec8', 1);
    g.line(15, 16, 26, 7, bolt, 2);
    g.set(26, 6, '#ffffff');
  } else if (sprite === 'shield' || sprite === 'buckler' || sprite === 'dragonshield') {
    if (sprite === 'buckler') {
      g.ellipse(16, 16, 9, 9, '#7a8a9e');
      g.ellipse(16, 16, 6, 6, '#b8c8db');
      g.ellipse(16, 16, 2, 2, '#e6be60');
    } else if (sprite === 'dragonshield') {
      g.box(8, 7, 16, 15, '#7a2c3b');
      g.box(10, 9, 12, 11, '#a83c50');
      g.box(8, 7, 16, 2, '#ebd074');
      g.box(10, 22, 12, 3, '#7a2c3b');
      g.box(14, 11, 4, 7, '#ffcf66');
    } else {
      g.box(8, 7, 16, 16, '#875a38');
      g.box(10, 9, 12, 12, '#ab784e');
      g.box(8, 7, 16, 2, '#9ca8b8');
      g.box(10, 23, 12, 3, '#875a38');
      g.box(14, 12, 4, 6, '#efd076');
    }
  } else if (sprite === 'book') {
    g.box(7, 7, 18, 18, '#66489e');
    g.box(9, 9, 14, 14, '#8763c7');
    g.box(21, 9, 3, 14, '#f0e7d8');
    g.box(13, 13, 4, 4, '#f5d47a');
  } else if (sprite === 'orb') {
    g.ellipse(16, 16, 8, 8, '#4684b5');
    g.ellipse(15, 14, 5, 5, '#8ce8ff');
    g.set(13, 12, '#ffffff');
    g.box(12, 23, 8, 3, '#d9b559');
  } else if (sprite === 'lantern') {
    g.box(14, 6, 4, 3, '#4c733d');
    g.ellipse(16, 17, 8, 8, '#eb7c28');
    g.ellipse(14, 15, 4, 5, '#ffa747');
    g.box(12, 14, 2, 2, '#fff194');
    g.box(18, 14, 2, 2, '#fff194');
    g.box(12, 19, 8, 2, '#fff194');
  } else if (sprite === 'helm' || sprite === 'paladinhelm') {
    const base = sprite === 'paladinhelm' ? '#c2cfde' : '#8d9cb0';
    const hi = sprite === 'paladinhelm' ? '#f0f6fc' : '#cbd7e6';
    g.box(7, 10, 18, 11, base);
    g.box(9, 11, 8, 4, hi);
    g.box(15, 13, 3, 5, sprite === 'paladinhelm' ? '#f0cc62' : '#72d5eb');
    if (sprite === 'paladinhelm') {
      g.box(14, 6, 4, 4, '#c9425b');
    }
  } else if (sprite === 'hood') {
    g.poly([[6, 22], [10, 8], [21, 8], [26, 22]], '#58428c');
    g.box(11, 13, 10, 7, '#291f42');
    g.box(9, 19, 14, 2, '#e3c06b');
  } else if (sprite === 'rangerhat') {
    g.poly([[8, 19], [11, 11], [16, 8], [21, 10], [23, 19]], '#4e7342');
    g.poly([[9, 18], [12, 11], [16, 9], [15, 18]], '#6c9c5d');
    g.box(5, 19, 22, 3, '#38542e');
    g.box(4, 20, 3, 2, '#273b20');
    g.box(25, 20, 3, 2, '#273b20');
    g.box(9, 17, 14, 2, '#b8864b');
    g.line(19, 15, 26, 7, '#e85d5d', 2);
    g.set(26, 6, '#ffa1a1');
  } else if (sprite === 'crown') {
    g.box(7, 16, 18, 6, '#e8bc4a');
    g.poly([[7, 16], [9, 9], [13, 16]], '#ffe175');
    g.poly([[13, 16], [16, 7], [19, 16]], '#ffe175');
    g.poly([[19, 16], [23, 9], [25, 16]], '#ffe175');
    g.box(15, 18, 2, 2, '#e84868');
  } else if (sprite === 'pumpkinhelm') {
    g.box(14, 7, 4, 3, '#4c733d');
    g.ellipse(16, 17, 9, 8, '#e36f1e');
    g.ellipse(14, 15, 4, 5, '#ff9940');
    g.box(11, 14, 3, 2, '#fff08a');
    g.box(18, 14, 3, 2, '#fff08a');
    g.box(12, 19, 8, 2, '#fff08a');
  } else if (sprite === 'witchhat') {
    // Crooked pointed wizard hat with curved wide brim, sash & star
    g.poly([[9, 19], [11, 12], [15, 6], [20, 4], [24, 6], [21, 9], [23, 19]], '#4d367a');
    g.poly([[10, 19], [12, 12], [16, 7], [19, 5], [15, 13], [14, 19]], '#6e50a8');
    g.poly([[19, 10], [22, 6], [20, 13], [22, 19], [18, 19]], '#332257');
    g.box(22, 5, 3, 2, '#4d367a');
    // Orange sash + gleaming gold buckle
    g.box(9, 17, 14, 2, '#eb802d');
    g.box(14, 16, 4, 3, '#ffe078');
    g.box(15, 17, 2, 1, '#7a4511');
    // Curved wide brim with dipped tips
    g.box(4, 19, 24, 3, '#3d2a63');
    g.box(6, 19, 11, 1, '#6e50a8');
    g.box(3, 20, 3, 2, '#2a1b47');
    g.box(26, 20, 3, 2, '#2a1b47');
    g.box(5, 21, 22, 1, '#2a1b47');
    // Tiny sparkle star
    g.set(14, 12, '#ffe885');
    g.set(15, 11, '#ffffff');
  } else if (sprite === 'santahat') {
    g.poly([[9, 18], [16, 7], [23, 14], [21, 18]], '#cf3244');
    g.box(7, 18, 17, 4, '#f5f7fc');
    g.ellipse(24, 15, 3, 3, '#ffffff');
  } else if (sprite === 'fedora') {
    g.box(9, 10, 14, 8, '#252630');
    g.box(11, 11, 5, 5, '#3b3d4d');
    g.box(9, 16, 14, 2, '#e8c468');
    g.box(4, 18, 24, 3, '#1c1d26');
    g.box(6, 18, 10, 1, '#3b3d4d');
  } else if (sprite === 'halo') {
    g.ellipse(16, 15, 9, 4, '#eab949');
    g.ellipse(16, 15, 6, 2, '#13111c');
    g.box(11, 11, 10, 2, '#fef08a');
    g.set(16, 9, '#ffffff');
  } else if (
    sprite === 'obsidian-suit' ||
    sprite === 'gilded-tuxedo' ||
    sprite === 'crimson-tailcoat' ||
    sprite === 'cyber-trench'
  ) {
    const body =
      sprite === 'gilded-tuxedo'
        ? '#ebe7dc'
        : sprite === 'crimson-tailcoat'
          ? '#6e1e34'
          : sprite === 'cyber-trench'
            ? '#1e2230'
            : '#22232c';
    const hi =
      sprite === 'gilded-tuxedo'
        ? '#ffffff'
        : sprite === 'crimson-tailcoat'
          ? '#992c4a'
          : sprite === 'cyber-trench'
            ? '#30374d'
            : '#363847';
    g.box(8, 7, 16, 17, body);
    g.box(9, 8, 5, 14, hi);
    if (sprite === 'cyber-trench') {
      g.box(10, 7, 12, 3, '#38bdf8');
      g.box(15, 10, 2, 11, '#38e8ff');
      g.box(8, 19, 16, 2, '#0f172a');
      g.box(15, 19, 2, 2, '#38e8ff');
    } else {
      g.poly([[12, 7], [20, 7], [16, 15]], '#f7f6f2');
      g.box(
        15,
        9,
        2,
        sprite === 'gilded-tuxedo' ? 3 : 6,
        sprite === 'gilded-tuxedo'
          ? '#eab949'
          : sprite === 'crimson-tailcoat'
            ? '#ffffff'
            : '#e11d48'
      );
      g.box(8, 20, 16, 2, '#181820');
      g.box(15, 20, 2, 2, '#eab949');
    }
  } else if (
    sprite === 'armor' ||
    sprite === 'steelplate' ||
    sprite === 'starrobe' ||
    sprite === 'shadowleather' ||
    sprite === 'verdanthide' ||
    sprite === 'autumncoat' ||
    sprite === 'holidaycoat'
  ) {
    const body =
      sprite === 'steelplate'
        ? '#8898ad'
        : sprite === 'starrobe'
          ? '#523d8c'
          : sprite === 'shadowleather'
            ? '#333845'
            : sprite === 'verdanthide'
              ? '#48734d'
              : sprite === 'autumncoat'
                ? '#a8512c'
                : sprite === 'holidaycoat'
                  ? '#b82e3f'
                  : '#576b8a';
    const hi =
      sprite === 'steelplate'
        ? '#cddae8'
        : sprite === 'starrobe'
          ? '#8267c9'
          : sprite === 'shadowleather'
            ? '#52596e'
            : sprite === 'verdanthide'
              ? '#6da36f'
              : sprite === 'autumncoat'
                ? '#db7c48'
                : sprite === 'holidaycoat'
                  ? '#e6495c'
                  : '#7a93b8';
    const trim =
      sprite === 'holidaycoat'
        ? '#ffffff'
        : sprite === 'starrobe'
          ? '#f0ce6e'
          : sprite === 'autumncoat'
            ? '#f0b856'
            : '#c9b385';
    g.box(8, 7, 16, 17, body);
    g.box(10, 9, 6, 13, hi);
    g.box(11, 7, 10, 3, trim);
    g.box(8, 19, 16, 2, sprite === 'holidaycoat' ? '#2c2529' : '#5c3f2e');
    g.box(15, 19, 3, 2, '#ebd07a');
  } else if (
    sprite === 'cape' ||
    sprite === 'crimsonmantle' ||
    sprite === 'batcloak' ||
    sprite === 'frostcloak'
  ) {
    const base =
      sprite === 'crimsonmantle'
        ? '#942e44'
        : sprite === 'batcloak'
          ? '#2f2442'
          : sprite === 'frostcloak'
            ? '#5ea8d6'
            : '#4a3b70';
    const hi =
      sprite === 'crimsonmantle'
        ? '#c74c66'
        : sprite === 'batcloak'
          ? '#644d8a'
          : sprite === 'frostcloak'
            ? '#a3e0ff'
            : '#7962b0';
    g.poly([[10, 7], [22, 7], [25, 25], [16, 27], [7, 25]], base);
    g.line(11, 9, 9, 24, hi, 1);
    g.box(11, 7, 10, 2, sprite === 'frostcloak' ? '#ffffff' : '#e3c06b');
  } else if (sprite === 'wings') {
    g.poly([[15, 16], [5, 7], [7, 19], [13, 22]], '#eef5fc');
    g.poly([[17, 16], [27, 7], [25, 19], [19, 22]], '#eef5fc');
    g.box(14, 15, 4, 4, '#ffd978');
  } else if (sprite === 'ravenwings') {
    g.poly([[15, 16], [4, 6], [6, 20], [13, 22]], '#231c33');
    g.poly([[17, 16], [28, 6], [26, 20], [19, 22]], '#231c33');
    g.line(7, 12, 13, 19, '#a855f7', 1);
    g.line(25, 12, 19, 19, '#a855f7', 1);
    g.box(14, 15, 4, 4, '#eab949');
  } else if (sprite === 'glasses' || sprite === 'monocle' || sprite === 'visor' || sprite === 'aviators') {
    if (sprite === 'monocle') {
      g.ellipse(16, 15, 6, 6, '#e8c45e');
      g.ellipse(16, 15, 4, 4, '#b8e8fa');
      g.line(21, 16, 23, 25, '#e8c45e', 1);
    } else if (sprite === 'visor') {
      g.box(6, 12, 20, 6, '#394159');
      g.box(8, 14, 16, 3, '#63ecff');
    } else if (sprite === 'aviators') {
      g.box(5, 11, 9, 8, '#e0be67');
      g.box(14, 13, 4, 2, '#e0be67');
      g.box(18, 11, 9, 8, '#e0be67');
      g.box(7, 13, 5, 4, '#1b1d2b');
      g.box(20, 13, 5, 4, '#1b1d2b');
      g.set(8, 14, '#9be8ff');
      g.set(21, 14, '#9be8ff');
    } else {
      g.box(6, 12, 8, 7, '#e0be67');
      g.box(14, 14, 4, 2, '#e0be67');
      g.box(18, 12, 8, 7, '#e0be67');
      g.box(8, 14, 4, 3, '#b0dcf0');
      g.box(20, 14, 4, 3, '#b0dcf0');
    }
  } else if (sprite === 'clover') {
    g.ellipse(13, 12, 3, 3, '#48b86b');
    g.ellipse(19, 12, 3, 3, '#5cd682');
    g.ellipse(13, 18, 3, 3, '#3b9c59');
    g.ellipse(19, 18, 3, 3, '#48b86b');
    g.line(16, 18, 18, 25, '#2d7a45', 2);
  } else if (sprite === 'bell') {
    g.poly([[10, 20], [13, 9], [19, 9], [22, 20]], '#f2c852');
    g.box(14, 7, 4, 2, '#d43b4a');
    g.ellipse(16, 21, 2, 2, '#b88528');
  } else if (sprite === 'ruby') {
    g.line(11, 6, 16, 11, '#e8c468', 1);
    g.line(21, 6, 16, 11, '#e8c468', 1);
    g.poly([[16, 11], [22, 17], [16, 25], [10, 17]], '#db3b59');
    g.poly([[16, 12], [19, 17], [16, 22], [13, 17]], '#ff8aa0');
    g.set(15, 15, '#ffffff');
  } else {
    g.line(11, 6, 16, 11, '#cbd6e3', 1);
    g.line(21, 6, 16, 11, '#cbd6e3', 1);
    g.poly([[16, 11], [22, 17], [16, 25], [10, 17]], '#5cc9d6');
    g.poly([[16, 12], [19, 17], [16, 22], [13, 17]], '#a8f7ff');
    g.set(15, 15, '#ffffff');
  }

  g.applyOutline(SPRITE_INK);
  return { width: 32, height: 32, rects: g.toSvgRects() };
}

export type ChallengeBadgeId =
  | 'focus'
  | 'quests'
  | 'streak'
  | 'boss'
  | 'vanguard'
  | 'explorer'
  | 'champion'
  | 'mastery';

export function buildChallengeBadge(
  id: ChallengeBadgeId,
  completed: boolean
): { width: number; height: number; rects: string } {
  const g = new PixelGrid(24, 24);

  if (id === 'focus') {
    // Violet Arcane Crest (Focus Emblem)
    const rim = completed ? '#e6c25c' : '#8570bd';
    const rimHi = completed ? '#fff1a8' : '#b7a3eb';
    const face = completed ? '#5d3ea8' : '#3a2c61';
    const faceHi = completed ? '#7c5cd1' : '#4f3d80';
    g.poly([[12, 2], [20, 6], [19, 15], [12, 21], [5, 15], [4, 6]], rim);
    g.poly([[12, 3], [19, 7], [18, 14], [12, 19], [6, 14], [5, 7]], face);
    g.poly([[12, 3], [12, 19], [6, 14], [5, 7]], faceHi);
    g.line(5, 6, 12, 3, rimHi, 1);
    g.box(9, 7, 6, 2, '#f5d97a');
    g.poly([[10, 9], [14, 9], [12, 12]], '#9be8ff');
    g.poly([[12, 12], [10, 15], [14, 15]], '#9be8ff');
    g.box(9, 15, 6, 2, '#f5d97a');
    g.set(12, 12, '#ffffff');
  } else if (id === 'quests') {
    // Golden Parchment & Quill Seal
    const rim = completed ? '#f0c859' : '#a8874d';
    const face = completed ? '#a36b24' : '#5e4628';
    g.ellipse(12, 12, 9, 9, rim);
    g.ellipse(12, 12, 7, 7, face);
    g.box(8, 7, 8, 9, '#f5e8c8');
    g.box(7, 7, 10, 2, '#fff5de');
    g.box(7, 15, 10, 2, '#d9c598');
    g.box(9, 10, 5, 1, '#5e4628');
    g.box(9, 12, 4, 1, '#5e4628');
    g.ellipse(15, 15, 2, 2, '#d93d4e');
    g.set(15, 14, '#ff9aa6');
  } else if (id === 'streak') {
    // Emerald Oath Flame Shield
    const rim = completed ? '#6fe8ab' : '#4a8f6f';
    const face = completed ? '#1d6948' : '#1b3f32';
    g.poly([[12, 2], [20, 6], [20, 14], [12, 21], [4, 14], [4, 6]], rim);
    g.poly([[12, 4], [18, 7], [18, 13], [12, 19], [6, 13], [6, 7]], face);
    g.poly([[12, 6], [16, 12], [14, 17], [10, 17], [8, 12]], '#ff8b3d');
    g.poly([[12, 8], [14, 13], [12, 16], [10, 13]], '#ffe066');
    g.set(12, 12, '#ffffff');
  } else if (id === 'vanguard') {
    // Amber Vanguard Lance & Pennant Crest
    const rim = completed ? '#fbbf24' : '#a8652e';
    const face = completed ? '#8f3f19' : '#4a2614';
    g.poly([[12, 2], [20, 6], [19, 15], [12, 21], [5, 15], [4, 6]], rim);
    g.poly([[12, 4], [18, 7], [17, 14], [12, 19], [7, 14], [6, 7]], face);
    g.line(12, 5, 12, 18, '#e2e8f0', 1);
    g.poly([[12, 5], [17, 8], [12, 11]], '#fb923c');
    g.set(12, 5, '#ffffff');
  } else if (id === 'explorer') {
    // Jade Wayfinder Compass Seal
    const rim = completed ? '#5ce09e' : '#3d8263';
    const face = completed ? '#175440' : '#16332a';
    g.ellipse(12, 12, 9, 9, rim);
    g.ellipse(12, 12, 7, 7, face);
    g.poly([[12, 6], [14, 12], [10, 12]], '#f87171');
    g.poly([[12, 18], [14, 12], [10, 12]], '#e2e8f0');
    g.poly([[6, 12], [12, 10], [12, 14]], '#94a3b8');
    g.poly([[18, 12], [12, 10], [12, 14]], '#94a3b8');
    g.box(11, 11, 2, 2, '#fde047');
  } else if (id === 'champion') {
    // Ruby & Gold Siege Warhammer Medallion
    const rim = completed ? '#f87171' : '#8c4248';
    const face = completed ? '#7d1e2b' : '#421a20';
    g.poly([[6, 2], [18, 2], [22, 6], [22, 18], [18, 22], [6, 22], [2, 18], [2, 6]], rim);
    g.poly([[7, 4], [17, 4], [20, 7], [20, 17], [17, 20], [7, 20], [4, 17], [4, 7]], face);
    g.box(7, 7, 10, 4, '#cbd5e1');
    g.box(8, 8, 8, 2, '#f8fafc');
    g.box(11, 11, 2, 8, '#d97706');
    g.box(10, 17, 4, 2, '#facc15');
  } else if (id === 'mastery') {
    // Sapphire Starlight Prism Seal
    const rim = completed ? '#60a5fa' : '#3e628f';
    const face = completed ? '#1d447d' : '#192a47';
    g.ellipse(12, 12, 9, 9, rim);
    g.ellipse(12, 12, 7, 7, face);
    g.poly([[12, 5], [17, 12], [12, 19], [7, 12]], '#67e8f9');
    g.poly([[12, 7], [15, 12], [12, 17], [9, 12]], '#e0f7ff');
    g.set(12, 11, '#ffffff');
  } else {
    // Crimson Wyrmslayer Medallion
    const rim = completed ? '#f2b84b' : '#9c5260';
    const face = completed ? '#8f263b' : '#4d212b';
    g.ellipse(12, 12, 9, 9, rim);
    g.ellipse(12, 12, 7, 7, face);
    g.line(7, 16, 16, 7, '#e8f1fa', 2);
    g.line(8, 7, 16, 15, '#c8d6e6', 1);
    g.box(8, 14, 3, 2, '#f5d067');
    g.box(14, 14, 3, 2, '#f5d067');
    g.poly([[11, 7], [13, 7], [12, 10]], '#ffcf66');
  }

  g.applyOutline(SPRITE_INK);
  return { width: 24, height: 24, rects: g.toSvgRects() };
}

export function buildMarketSupplySprite(id: string): {
  width: number;
  height: number;
  rects: string;
} {
  const g = new PixelGrid(32, 32);

  if (id === 'mystery-chest') {
    // Detailed pixel wooden & gold-banded Treasure Chest
    g.box(6, 10, 20, 14, '#7d4d27');
    g.box(8, 11, 16, 5, '#a36836');
    g.box(6, 16, 20, 2, '#422813');
    g.box(8, 18, 16, 5, '#8c582d');
    // Gold/Brass corner straps
    g.box(6, 10, 2, 14, '#d9b54e');
    g.box(24, 10, 2, 14, '#d9b54e');
    g.box(11, 10, 2, 14, '#c7a03c');
    g.box(19, 10, 2, 14, '#c7a03c');
    // Center Latch
    g.box(14, 14, 4, 5, '#e8e8f0');
    g.box(15, 16, 2, 2, '#5e5e6e');
  } else if (id === 'healing-elixir') {
    // Sparkling Golden-Ruby Healing Potion Flask
    g.box(13, 5, 6, 3, '#b57b4a');
    g.box(12, 8, 8, 3, '#e8f4fc');
    g.ellipse(16, 19, 7, 7, '#f5d55b');
    g.ellipse(15, 17, 5, 4, '#fff299');
    g.box(17, 18, 3, 3, '#eb547d');
    g.set(12, 17, '#ffffff');
    // Sparkles
    g.set(10, 9, '#ffd95e');
    g.set(22, 10, '#ffd95e');
    g.set(24, 15, '#fff5a8');
  } else if (id === 'pet-treats') {
    // Crimson & Leather Companion Saddle / Treat Pack
    g.poly([[10, 12], [18, 9], [23, 14], [21, 21], [11, 20]], '#c93e3e');
    g.poly([[12, 13], [17, 11], [20, 15], [13, 18]], '#eb5c52');
    g.box(10, 10, 4, 4, '#8c3b2b');
    g.box(17, 17, 3, 5, '#7a4829');
    g.box(17, 21, 4, 2, '#e8c45e');
    g.line(12, 19, 10, 25, '#59331c', 2);
    g.box(8, 24, 4, 2, '#c7ccd6');
  } else if (id === 'bounty-writ') {
    // Sealed Envelope / Scroll with Golden Coin Crest
    g.box(7, 14, 18, 11, '#f7f0d4');
    g.box(8, 15, 16, 9, '#fff9e6');
    g.line(7, 14, 16, 21, '#c9b385', 1);
    g.line(25, 14, 16, 21, '#c9b385', 1);
    g.box(14, 19, 4, 3, '#d93848');
    // Floating Gold Emblem above
    g.ellipse(16, 9, 3, 3, '#f2c249');
    g.set(15, 8, '#fff5a8');
  } else if (id === 'scroll-damage') {
    // Fiery Attack Scroll
    g.box(8, 7, 16, 18, '#f0dfc0');
    g.box(7, 7, 18, 3, '#c99c5b');
    g.box(7, 22, 18, 3, '#c99c5b');
    g.poly([[16, 11], [20, 16], [17, 20], [14, 20], [12, 16]], '#eb5738');
    g.box(15, 15, 2, 4, '#ffe169');
  } else {
    // Sapphire Mana Tonic
    g.box(13, 5, 6, 3, '#9c6e46');
    g.box(12, 8, 8, 3, '#dceef7');
    g.ellipse(16, 19, 7, 7, '#3b82f6');
    g.ellipse(14, 17, 4, 4, '#93c5fd');
    g.set(12, 16, '#ffffff');
  }

  g.applyOutline(SPRITE_INK);
  return { width: 32, height: 32, rects: g.toSvgRects() };
}

export function buildSkillBadge(
  skillName: string,
  classColor: string
): { width: number; height: number; rects: string } {
  const g = new PixelGrid(24, 24);
  const frameOuter = mixHex(classColor, '#ffffff', 0.2);
  const frameBg = shadeHex(classColor, 0.34);
  const frameMid = shadeHex(classColor, 0.52);

  // Octagonal Arcane Skill Badge Backing
  g.poly([[6, 2], [18, 2], [22, 6], [22, 18], [18, 22], [6, 22], [2, 18], [2, 6]], frameOuter);
  g.poly([[7, 3], [17, 3], [21, 7], [21, 17], [17, 21], [7, 21], [3, 17], [3, 7]], frameBg);
  g.poly([[7, 4], [17, 4], [12, 12], [4, 15], [4, 7]], frameMid);

  if (skillName === 'Iron Guard') {
    // Steel Tower Shield with Golden Rim & Cyan Guard Glow
    g.poly([[12, 5], [18, 7], [17, 15], [12, 19], [7, 15], [6, 7]], '#cbd5e1');
    g.poly([[12, 6], [17, 8], [16, 14], [12, 17], [8, 14], [7, 8]], '#64748b');
    g.poly([[12, 6], [12, 17], [8, 14], [7, 8]], '#94a3b8');
    g.box(11, 8, 2, 7, '#64d2ff');
    g.box(9, 10, 6, 2, '#64d2ff');
    g.set(12, 10, '#ffffff');
    g.set(8, 8, '#facc15');
    g.set(16, 8, '#facc15');
  } else if (skillName === 'Valor Strike') {
    // Radiant Broadsword & Golden Slash Shockwave
    g.line(7, 17, 17, 7, '#e2e8f0', 2);
    g.line(8, 16, 17, 7, '#ffffff', 1);
    g.box(7, 14, 4, 2, '#facc15');
    g.box(6, 16, 2, 2, '#92400e');
    // Golden Crescent Slash Trail
    g.line(10, 6, 17, 13, '#fde047', 1);
    g.set(15, 6, '#ffffff');
    g.set(18, 10, '#fde047');
  } else if (skillName === 'Starfall') {
    // Cosmic Falling Star & Sparkles
    g.line(17, 6, 9, 14, '#a78bfa', 2);
    g.line(18, 7, 11, 14, '#e0f2fe', 1);
    g.poly([[9, 11], [12, 13], [14, 10], [13, 14], [16, 16], [12, 16], [10, 19], [9, 16], [6, 15], [9, 13]], '#fde047');
    g.set(10, 14, '#ffffff');
    g.set(6, 8, '#93c5fd');
    g.set(18, 16, '#c4b5fd');
  } else if (skillName === 'Meditation') {
    // Glowing Mana Lotus & Arcane Crystal
    g.poly([[12, 5], [15, 11], [12, 17], [9, 11]], '#64d2ff');
    g.poly([[12, 6], [14, 11], [12, 16], [10, 11]], '#e0f7ff');
    g.poly([[6, 14], [10, 13], [11, 18], [7, 18]], '#a78bfa');
    g.poly([[18, 14], [14, 13], [13, 18], [17, 18]], '#a78bfa');
    g.set(12, 9, '#ffffff');
  } else if (skillName === 'Sanctuary') {
    // Emerald Healing Cross & Radiant Drops
    g.box(10, 6, 4, 12, '#6ee7b7');
    g.box(6, 10, 12, 4, '#6ee7b7');
    g.box(11, 7, 2, 10, '#ecfdf5');
    g.box(7, 11, 10, 2, '#ecfdf5');
    g.set(7, 7, '#fde047');
    g.set(17, 7, '#fde047');
  } else if (skillName === 'Guardian Light') {
    // Golden Sun-Halo Shield
    g.ellipse(12, 12, 5, 5, '#fde047');
    g.ellipse(12, 12, 3, 3, '#fffbeb');
    g.box(11, 4, 2, 3, '#f59e0b');
    g.box(11, 17, 2, 3, '#f59e0b');
    g.box(4, 11, 3, 2, '#f59e0b');
    g.box(17, 11, 3, 2, '#f59e0b');
  } else if (skillName === 'Shadow Ambush') {
    // Twin Crossed Stealth Daggers
    g.line(6, 17, 17, 6, '#e2e8f0', 2);
    g.line(17, 17, 6, 6, '#cbd5e1', 2);
    g.box(6, 15, 3, 2, '#a78bfa');
    g.box(15, 15, 3, 2, '#a78bfa');
    g.set(12, 8, '#f43f5e');
  } else if (skillName === 'Lucky Hand') {
    // Gleaming Gold Coin & Four-Point Sparkle
    g.ellipse(12, 12, 6, 6, '#facc15');
    g.ellipse(12, 12, 4, 4, '#ca8a04');
    g.box(11, 9, 2, 6, '#fef08a');
    g.set(17, 6, '#ffffff');
    g.set(6, 17, '#fef08a');
  } else if (skillName === 'Deadeye') {
    // Bullseye Target Pierced by Arrow
    g.ellipse(12, 12, 6, 6, '#f8fafc');
    g.ellipse(12, 12, 4, 4, '#ef4444');
    g.ellipse(12, 12, 2, 2, '#fde047');
    g.line(18, 6, 12, 12, '#cbd5e1', 1);
    g.set(18, 6, '#4ade80');
    g.set(17, 5, '#4ade80');
  } else {
    // Steady Aim: Longbow & Drawn Arrow
    g.poly([[9, 5], [6, 9], [6, 15], [9, 19]], '#d97706');
    g.line(9, 6, 9, 18, '#e2e8f0', 1);
    g.line(7, 12, 18, 12, '#facc15', 1);
    g.poly([[16, 10], [19, 12], [16, 14]], '#e2e8f0');
  }

  g.applyOutline(SPRITE_INK);
  return { width: 24, height: 24, rects: g.toSvgRects() };
}

export function buildHomeRoomIcon(roomId: string): {
  width: number;
  height: number;
  rects: string;
} {
  const g = new PixelGrid(32, 32);

  if (roomId === 'living') {
    // Cozy Brick Hearth + Doorway
    g.box(4, 6, 24, 21, '#3b2c36');
    g.box(4, 23, 24, 4, '#704b36');
    // Stone Fireplace
    g.box(15, 8, 11, 16, '#64748b');
    g.box(14, 15, 13, 2, '#94a3b8');
    g.box(17, 17, 7, 7, '#18141c');
    g.box(18, 19, 5, 5, '#fb923c');
    g.box(19, 20, 3, 4, '#fde047');
    // Oak Door
    g.box(6, 11, 7, 13, '#6b422e');
    g.set(11, 18, '#fbbf24');
  } else if (roomId === 'library') {
    // Tall Oak Bookcase & Glowing Rune Lamp
    g.box(5, 4, 15, 23, '#5c3b28');
    g.box(6, 5, 13, 21, '#261916');
    for (const sy of [7, 13, 19]) {
      g.box(6, sy + 4, 13, 2, '#7d523a');
      g.box(7, sy, 3, 4, '#ef4444');
      g.box(10, sy + 1, 2, 3, '#eab308');
      g.box(13, sy, 3, 4, '#38bdf8');
      g.box(16, sy + 1, 2, 3, '#a78bfa');
    }
    // Desk & Glowing Cyan Lamp
    g.box(21, 18, 7, 9, '#7d523a');
    g.box(23, 13, 4, 5, '#38bdf8');
    g.set(24, 14, '#e0f7ff');
  } else if (roomId === 'training') {
    // Weapon Rack + Archery Bullseye
    g.box(4, 9, 13, 17, '#5c3b28');
    g.box(5, 10, 11, 15, '#2b201b');
    g.box(7, 11, 2, 11, '#cbd5e1');
    g.box(6, 20, 4, 1, '#eab308');
    g.box(12, 13, 4, 6, '#2563eb');
    g.box(13, 15, 2, 2, '#fbbf24');
    // Target
    g.ellipse(23, 16, 5, 6, '#f5e6c8');
    g.ellipse(23, 16, 3, 4, '#dc2626');
    g.set(23, 16, '#fde047');
  } else if (roomId === 'garden') {
    // Raised Planter with Herbs & Glowing Moonflower
    g.box(4, 19, 24, 8, '#6b422e');
    g.box(5, 19, 22, 2, '#3d281e');
    g.box(7, 13, 5, 6, '#34d399');
    g.box(8, 10, 3, 4, '#6ee7b7');
    g.box(14, 11, 6, 8, '#22c55e');
    g.set(16, 10, '#f43f5e');
    g.box(22, 10, 5, 9, '#a78bfa');
    g.set(24, 12, '#fef08a');
    g.set(21, 7, '#fde047');
  } else if (roomId === 'trophy') {
    // Golden Chalice Trophy & Crimson Banner
    g.box(5, 5, 8, 14, '#9f1239');
    g.box(7, 7, 4, 7, '#facc15');
    g.box(14, 20, 13, 3, '#7d523a');
    g.box(17, 10, 7, 6, '#fbbf24');
    g.box(18, 9, 5, 2, '#fef08a');
    g.box(19, 16, 3, 4, '#d97706');
    g.box(17, 19, 7, 2, '#fbbf24');
  } else {
    // Alchemist Cellar (Basement): Stone Archway + Barrel + Potion Cauldron
    g.box(4, 6, 24, 21, '#2d293e');
    g.box(4, 6, 24, 3, '#4e4869');
    // Oak Barrel
    g.box(6, 14, 8, 11, '#8c5a3c');
    g.box(6, 16, 8, 2, '#cbd5e1');
    g.box(6, 21, 8, 2, '#cbd5e1');
    // Glowing Cauldron / Potion Flask
    g.ellipse(20, 20, 5, 5, '#334155');
    g.box(17, 15, 6, 2, '#4ade80');
    g.set(19, 12, '#a78bfa');
    g.set(22, 11, '#86efac');
  }

  g.applyOutline(SPRITE_INK);
  return { width: 32, height: 32, rects: g.toSvgRects() };
}

export function buildHomeFurnitureIcon(furnitureId: string): {
  width: number;
  height: number;
  rects: string;
} {
  const g = new PixelGrid(32, 32);

  if (furnitureId === 'oak-hearth') {
    // Brick Fireplace with Mantle & Roaring Fire
    g.box(6, 5, 20, 22, '#64748b');
    g.box(5, 13, 22, 3, '#94a3b8');
    g.box(8, 7, 5, 3, '#7c869c');
    g.box(18, 9, 5, 3, '#7c869c');
    g.box(10, 16, 12, 11, '#140f17');
    g.box(11, 24, 10, 3, '#5c3a28');
    g.box(12, 19, 8, 6, '#ea580c');
    g.box(14, 18, 4, 6, '#fde047');
    g.set(15, 21, '#ffffff');
  } else if (furnitureId === 'woven-rug') {
    // Embroidered Tapestry Rug
    g.poly([[4, 19], [9, 12], [28, 12], [24, 19]], '#b83b5e');
    g.poly([[7, 18], [10, 13], [25, 13], [22, 18]], '#f08a5d');
    g.poly([[12, 17], [14, 14], [20, 14], [18, 17]], '#ffe680');
    g.box(3, 19, 21, 2, '#e2e8f0');
  } else if (furnitureId === 'scholar-desk') {
    // Rune-Carved Desk + Open Spellbook + Glowing Lamp
    g.box(4, 15, 24, 3, '#82563c');
    g.box(6, 18, 3, 9, '#593827');
    g.box(23, 18, 3, 9, '#593827');
    g.box(8, 11, 9, 4, '#f5ead0');
    g.box(12, 11, 1, 4, '#c7b287');
    g.box(20, 9, 5, 6, '#38bdf8');
    g.box(21, 10, 3, 4, '#e0f7ff');
  } else if (furnitureId === 'star-telescope') {
    // Brass Astrolabe Telescope on Tripod
    g.line(16, 14, 10, 26, '#7d533c', 2);
    g.line(16, 14, 22, 26, '#7d533c', 2);
    g.line(16, 14, 16, 26, '#593827', 2);
    g.line(9, 14, 22, 8, '#e8b84b', 4);
    g.box(20, 6, 4, 4, '#93c5fd');
    g.set(21, 7, '#ffffff');
  } else if (furnitureId === 'iron-dummy') {
    // Sparring Automaton with Steel Helm & Buckler
    g.box(14, 20, 4, 7, '#63402e');
    g.box(10, 25, 12, 2, '#4a2f21');
    g.box(10, 12, 12, 9, '#c2956b');
    g.box(7, 13, 18, 3, '#7d533c');
    g.box(12, 5, 8, 7, '#94a3b8');
    g.box(14, 7, 4, 2, '#1e293b');
    g.box(22, 12, 4, 7, '#d97706');
  } else if (furnitureId === 'moon-planter') {
    // Luminous Moonflower Planter with Fireflies
    g.box(11, 19, 10, 7, '#7c4d35');
    g.box(10, 18, 12, 2, '#9c6447');
    g.box(15, 12, 2, 7, '#4ade80');
    g.ellipse(16, 10, 5, 4, '#a78bfa');
    g.ellipse(16, 10, 3, 2, '#e9d5ff');
    g.set(16, 10, '#fef08a');
    g.set(8, 8, '#fde047');
    g.set(24, 9, '#67e8f9');
  } else if (furnitureId === 'barrel-rack') {
    // Oak Reserve Barrels
    g.box(6, 16, 9, 10, '#8c5a3c');
    g.box(17, 16, 9, 10, '#784b31');
    g.box(11, 8, 10, 9, '#a36b48');
    g.box(6, 18, 9, 1, '#cbd5e1');
    g.box(17, 18, 9, 1, '#cbd5e1');
    g.box(11, 10, 10, 1, '#e8b84b');
    g.box(11, 14, 10, 1, '#e8b84b');
  } else {
    // Bubbling Alchemy Cauldron
    g.ellipse(16, 19, 7, 6, '#334155');
    g.box(10, 13, 12, 2, '#475569');
    g.box(11, 12, 10, 2, '#4ade80');
    g.box(12, 25, 8, 2, '#ea580c');
    g.set(14, 25, '#fde047');
    g.set(13, 8, '#a78bfa');
    g.set(18, 6, '#86efac');
    g.set(16, 10, '#67e8f9');
  }

  g.applyOutline(SPRITE_INK);
  return { width: 32, height: 32, rects: g.toSvgRects() };
}
