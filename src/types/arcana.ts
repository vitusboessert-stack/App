export type ClassName = 'Knight' | 'Mage' | 'Healer' | 'Rogue' | 'Bowman';

export type EquipSlot =
  | 'Weapon'
  | 'Off-hand'
  | 'Head'
  | 'Armor'
  | 'Back'
  | 'Eyewear'
  | 'Accessory';

export type HabitKind = 'good' | 'bad';
export type HabitRhythm = 'daily' | 'every' | 'monthly' | 'weekdays';
export type TaskPriority = 'A' | 'B' | 'C';
export type LifeDomain = 'Knowledge' | 'Strength' | 'Discipline' | 'Mindfulness';
export type TabId = 'habits' | 'todos' | 'focus' | 'realm';
export type AtmosphereOverride =
  | 'auto'
  | 'dawn'
  | 'day'
  | 'dusk'
  | 'night'
  | 'rain'
  | 'storm'
  | 'snow';
export type SeasonTheme = 'fall' | 'christmas';
export type AppLanguage = 'en' | 'de';
export type TimeOfDay = 'morning' | 'day' | 'evening' | 'any';
export type DungeonBiomeId = 'frost-caverns' | 'ember-vault' | 'moss-temple' | 'starlight-ruins';
export type TodoResetMode = 'clear-done' | 'uncheck-all' | 'clear-all';
export type AchievementTier = 'Basic' | 'Rare' | 'Epic' | 'Legendary';
export type AmbientSoundscapeId =
  | 'guild-hall'
  | 'forest-path'
  | 'boss-arena'
  | 'arcane-study'
  | 'dark-castle'
  | 'hide-drift'
  | 'sunken-temple'
  | 'starlight-observatory'
  | 'alchemist-cellar'
  | 'nordic-fjord';

export type RealmSection =
  | ''
  | 'Profile'
  | 'Stats'
  | 'Skills'
  | 'Skill Tree'
  | 'World Map'
  | 'My Home'
  | 'Analytics'
  | 'Weekly Review'
  | 'Equipment'
  | 'Pets'
  | 'Boss'
  | 'Challenges'
  | 'Market'
  | 'Achievements'
  | 'Settings';

export interface AvatarConfig {
  skin: number;
  hair: number;
  hairColor: number;
  eyes: number;
  eyeColor: number;
  glasses: number;
  top: number;
  pants: number;
  accessory: number;
  bg: number;
}

export interface StatBlock {
  str: number;
  def: number;
  int: number;
  agi: number;
}

export interface HabitItem {
  id: string;
  title: string;
  kind: HabitKind;
  rhythm: HabitRhythm;
  everyDays?: number;
  weekdays: number[];
  priority?: TaskPriority;
  domain?: LifeDomain;
  timeOfDay?: TimeOfDay;
  pinnedToBoard?: boolean;
  createdDate: string;
  doneDates: string[];
  slips: string[];
  streak: number;
  consecutiveMisses?: number;
}

export interface TodoItem {
  id: string;
  title: string;
  dueDate: string;
  priority?: TaskPriority;
  domain?: LifeDomain;
  timeOfDay?: TimeOfDay;
  pinnedToBoard?: boolean;
  done: boolean;
}

export interface RewardItem {
  id: string;
  title: string;
  minutes: number;
  cost: number;
}

export type PetSpriteId =
  | 'slime'
  | 'crab'
  | 'squirrel'
  | 'frog'
  | 'fox'
  | 'tortoise'
  | 'moth'
  | 'cat'
  | 'owl'
  | 'bunny'
  | 'beetle'
  | 'pup'
  | 'axolotl'
  | 'griffin'
  | 'wyrm'
  | 'phoenix';

export type PetRarity = 'Common' | 'Uncommon' | 'Rare' | 'Epic' | 'Legendary';

export interface PetRarityStyle {
  label: PetRarity;
  hex: string;
  tagBg: string;
  tagBorder: string;
  cardBorder: string;
  cardBg: string;
  cardGlow: string;
  spriteGlow: string;
  auraBg: string;
}

export const PET_RARITY_STYLES: Record<PetRarity, PetRarityStyle> = {
  Common: {
    label: 'Common',
    hex: '#f5f5f9',
    tagBg: 'rgba(245, 245, 249, 0.10)',
    tagBorder: 'rgba(245, 245, 249, 0.28)',
    cardBorder: 'rgba(245, 245, 249, 0.18)',
    cardBg: 'rgba(245, 245, 249, 0.03)',
    cardGlow: '0 0 14px rgba(245, 245, 249, 0.10)',
    spriteGlow: 'drop-shadow(0 0 2px rgba(245, 245, 249, 0.45))',
    auraBg: 'radial-gradient(circle, rgba(245,245,249,0.14) 0%, transparent 72%)',
  },
  Uncommon: {
    label: 'Uncommon',
    hex: '#5ce09e',
    tagBg: 'rgba(92, 224, 158, 0.13)',
    tagBorder: 'rgba(92, 224, 158, 0.36)',
    cardBorder: 'rgba(92, 224, 158, 0.26)',
    cardBg: 'rgba(92, 224, 158, 0.04)',
    cardGlow: '0 0 16px rgba(92, 224, 158, 0.14)',
    spriteGlow: 'drop-shadow(0 0 3px rgba(92, 224, 158, 0.55))',
    auraBg: 'radial-gradient(circle, rgba(92,224,158,0.18) 0%, transparent 72%)',
  },
  Rare: {
    label: 'Rare',
    hex: '#60a5fa',
    tagBg: 'rgba(96, 165, 250, 0.15)',
    tagBorder: 'rgba(96, 165, 250, 0.44)',
    cardBorder: 'rgba(96, 165, 250, 0.34)',
    cardBg: 'rgba(96, 165, 250, 0.06)',
    cardGlow: '0 0 18px rgba(96, 165, 250, 0.22)',
    spriteGlow: 'drop-shadow(0 0 3px rgba(96, 165, 250, 0.68))',
    auraBg: 'radial-gradient(circle, rgba(96,165,250,0.24) 0%, transparent 72%)',
  },
  Epic: {
    label: 'Epic',
    hex: '#c084fc',
    tagBg: 'rgba(192, 132, 252, 0.16)',
    tagBorder: 'rgba(192, 132, 252, 0.48)',
    cardBorder: 'rgba(192, 132, 252, 0.40)',
    cardBg: 'rgba(192, 132, 252, 0.07)',
    cardGlow: '0 0 22px rgba(192, 132, 252, 0.28)',
    spriteGlow: 'drop-shadow(0 0 4px rgba(192, 132, 252, 0.78))',
    auraBg: 'radial-gradient(circle, rgba(192,132,252,0.28) 0%, transparent 72%)',
  },
  Legendary: {
    label: 'Legendary',
    hex: '#fb923c',
    tagBg: 'rgba(251, 146, 60, 0.18)',
    tagBorder: 'rgba(251, 146, 60, 0.54)',
    cardBorder: 'rgba(251, 146, 60, 0.46)',
    cardBg: 'rgba(251, 146, 60, 0.08)',
    cardGlow: '0 0 24px rgba(251, 146, 60, 0.34)',
    spriteGlow: 'drop-shadow(0 0 4px rgba(251, 146, 60, 0.85))',
    auraBg: 'radial-gradient(circle, rgba(251,146,60,0.32) 0%, transparent 72%)',
  },
};

export function getPetRarityStyle(rarity: string): PetRarityStyle {
  if (rarity in PET_RARITY_STYLES) {
    return PET_RARITY_STYLES[rarity as PetRarity];
  }
  return PET_RARITY_STYLES.Common;
}

export interface PetPerk {
  title: string;
  stats?: Partial<StatBlock>;
  bonusXp?: number;
  bonusGold?: number;
  bonusBossDmg?: number;
  bonusMp?: number;
  cleanHealHp?: number;
  rolloverBlock?: number;
}

export const PET_PERKS: Record<PetSpriteId, PetPerk> = {
  slime: { title: 'Dewy Vitality', stats: { def: 1 }, cleanHealHp: 1 },
  crab: { title: 'Shell Guard', stats: { def: 1 }, bonusBossDmg: 2 },
  squirrel: { title: "Forager's Cheek", stats: { agi: 1 }, bonusGold: 1 },
  frog: { title: 'Spring Leap', stats: { int: 1 }, bonusXp: 2 },
  fox: { title: 'Lunar Grace', stats: { int: 2 }, bonusXp: 3 },
  tortoise: { title: 'Ancient Carapace', stats: { def: 2 }, rolloverBlock: 1 },
  moth: { title: 'Guiding Glow', stats: { int: 1, agi: 1 }, bonusGold: 2 },
  cat: { title: 'Midnight Pounce', stats: { agi: 2 }, bonusBossDmg: 4 },
  owl: { title: 'Arcane Insight', stats: { int: 3 }, bonusXp: 5, bonusMp: 1 },
  bunny: { title: 'Winter Stride', stats: { agi: 3 }, bonusGold: 3 },
  beetle: { title: 'Gearwork Bastion', stats: { str: 2, def: 2 }, bonusBossDmg: 5 },
  pup: { title: 'Blazing Fang', stats: { str: 4 }, bonusBossDmg: 8 },
  axolotl: { title: 'Tidal Mending', stats: { int: 3, def: 2 }, cleanHealHp: 3 },
  griffin: { title: 'Gale Surge', stats: { str: 3, agi: 3 }, bonusGold: 4, bonusXp: 5 },
  wyrm: { title: 'Starforged Might', stats: { str: 4, int: 4 }, bonusBossDmg: 12, bonusXp: 8 },
  phoenix: { title: 'Sunfire Rebirth', stats: { def: 3, agi: 4, int: 3 }, bonusGold: 5, bonusXp: 6, cleanHealHp: 4 },
};

export interface OwnedPet {
  id: string;
  name: string;
  nickname?: string;
  rarity: PetRarity | string;
  sprite: PetSpriteId;
  color: string;
  hatched: string;
  level?: number;
  feedCount?: number;
}

export interface CombatEntry {
  id: string;
  day: string;
  text: string;
  type: 'hit' | 'hurt' | 'victory' | 'heal';
}

export interface ChallengeProgress {
  joined: string;
  progress: number;
  done: boolean;
  claimed: boolean;
}

export type DailyChallengeKind =
  | 'habit'
  | 'todo'
  | 'priorityA'
  | 'clean'
  | 'bossDmg'
  | 'focus'
  | 'explore';

export interface DailyChallengeDef {
  id: string;
  name: string;
  nameDe: string;
  badgeName: string;
  desc: string;
  descDe: string;
  target: number;
  kind: DailyChallengeKind;
  joinGold: number;
  completionGold: number;
  completionXP: number;
  bonusTreats?: number;
  color: string;
  iconKey: 'focus' | 'quests' | 'streak' | 'boss';
}

export interface DailyChallengeEntry {
  id: string;
  progress: number;
  joined: boolean;
  done: boolean;
  claimed: boolean;
}

export interface DailyChallengesState {
  date: string;
  entries: DailyChallengeEntry[];
}

export type WeeklyChallengeKind =
  | 'habit'
  | 'todo'
  | 'priorityA'
  | 'clean'
  | 'bossDmg'
  | 'boss'
  | 'focus'
  | 'explore';

export type WeeklyBadgeId =
  | 'focus'
  | 'quests'
  | 'streak'
  | 'boss'
  | 'vanguard'
  | 'explorer'
  | 'champion'
  | 'mastery';

export interface WeeklyChallengeDef {
  id: string;
  name: string;
  nameDe: string;
  badgeName: string;
  badgeNameDe: string;
  desc: string;
  descDe: string;
  target: number;
  kind: WeeklyChallengeKind;
  joinGold: number;
  completionGold: number;
  completionXP: number;
  bonusTreats?: number;
  color: string;
  badgeId: WeeklyBadgeId;
}

export interface WeeklyChallengeEntry {
  id: string;
  progress: number;
  joined: boolean;
  done: boolean;
  claimed: boolean;
}

export interface WeeklyChallengesState {
  weekKey: string;
  entries: WeeklyChallengeEntry[];
}

export interface GuildState {
  name: string;
  xp: number;
  buildings: Record<string, number>;
  members: string[];
}

export interface HistoryEntry {
  id: string;
  at: string;
  text: string;
}

export interface DailyQuestEntry {
  id: string;
  refType: 'habit' | 'todo';
  refId: string;
  title: string;
  priority: TaskPriority;
  domain: LifeDomain;
  xpReward: number;
  goldReward: number;
  done: boolean;
  pinned?: boolean;
}

export interface DailyQuestBoard {
  date: string;
  quests: DailyQuestEntry[];
  bonusClaimed: boolean;
}

export interface WorldState {
  currentRegionId: string;
  exploredRegions: string[];
  claimedChests: string[];
  lastEncounterByRegion?: Record<string, string>;
  regionMastery?: Record<string, number>;
  merchantDiscountPct?: number;
}

export interface SkillTreeState {
  domainXp: Record<LifeDomain, number>;
  domainLevel: Record<LifeDomain, number>;
  skillPoints: number;
  unlockedNodes: string[];
}

export interface WeeklyBossState {
  weekKey: string;
  bossIndex: number;
  maxHp: number;
  hp: number;
  damageDealt: number;
  specialStrikes: number;
  habitsHit: number;
  evaluated: boolean;
  affinityDomain?: LifeDomain;
}

export type HomeRoomId = 'living' | 'library' | 'training' | 'garden' | 'trophy' | 'basement';

export interface HomeState {
  houseName: string;
  rooms: Record<HomeRoomId, number>;
  furniture: string[];
  trophies: string[];
  masterworks?: string[];
  ascensionLevel?: number;
}

export interface ActiveFocusSession {
  durationMin: number;
  startedAt: number;
  questRefType: 'habit' | 'todo' | 'free';
  questRefId: string;
  questTitle: string;
  domain: LifeDomain;
  pomodoroMode?: boolean;
}

export interface FocusHistoryEntry {
  id: string;
  date: string;
  minutes: number;
  domain: LifeDomain;
  questTitle: string;
  xp: number;
}

export interface FocusSessionState {
  active: ActiveFocusSession | null;
  totalMinutes: number;
  sessionsCompleted: number;
  history: FocusHistoryEntry[];
}

export interface DailyStatsRecord {
  date: string;
  completedTasks: number;
  focusMinutes: number;
  xpEarned: number;
  hpLost: number;
  cleanDay: boolean;
}

export interface WeeklyReviewHistory {
  weekKey: string;
  questsDone: number;
  focusMinutes: number;
  hpLost: number;
  bossDmg: number;
  goals: string[];
}

export interface WeeklyReviewState {
  lastReviewedWeek: string;
  nextWeekGoals: string[];
  pastReviews: WeeklyReviewHistory[];
}

export interface HeroSave {
  version: number;
  name: string;
  className: ClassName;
  avatar: AvatarConfig;
  level: number;
  xp: number;
  gold: number;
  hp: number;
  mp: number;
  lastDay: string;
  habits: HabitItem[];
  todos: TodoItem[];
  rewards: RewardItem[];
  rewardMinutes: number;
  slips: string[];
  damageQueued: number;
  protection: number;
  bossWins: number;
  bossHp: number;
  combatLog: CombatEntry[];
  eggs: number;
  petFood: number;
  petsFedCount: number;
  pets: OwnedPet[];
  activePetId: string | null;
  owned: string[];
  gearPurchasedCount: number;
  equipped: Partial<Record<EquipSlot, string>>;
  costumeMode: boolean;
  costume: Partial<Record<EquipSlot, string>>;
  classProgress: Record<ClassName, number>;
  guild: GuildState;
  challenges: Record<string, ChallengeProgress>;
  habitChecks: number;
  todoChecks: number;
  cleanDays: number;
  history: HistoryEntry[];
  blockedSites: string[];
  restrictedMode: boolean;
  selectedRestrictions: string[];
  ownedCosmetics: string[];
  activeCosmetics: Partial<Record<'Frame' | 'Badge', string>>;
  friends: string[];
  soundEnabled: boolean;
  faintCount: number;
  welcomeShown: boolean;
  onboardingRewardClaimed: boolean;
  dailyBoard: DailyQuestBoard;
  world: WorldState;
  skillTree: SkillTreeState;
  weeklyBoss: WeeklyBossState;
  home: HomeState;
  focus: FocusSessionState;
  dailyHistory: Record<string, DailyStatsRecord>;
  weeklyReview: WeeklyReviewState;
  language?: AppLanguage;
  routineCombosDate?: string;
  routineCombosDone?: ('morning' | 'day' | 'evening')[];
  merlinSeenQuotes?: string[];
  bossWeekKey?: string;
  bossRotationIndex?: number;
  bossBonusMaxHp?: number;
  bossEnrageCount?: number;
  bossHealedTotal?: number;
  dailyChallenges?: DailyChallengesState;
  dailyChallengesCompletedCount?: number;
  weeklyChallenges?: WeeklyChallengesState;
  weeklyChallengesCompletedCount?: number;
  todoResetMode?: TodoResetMode;
  rankXp?: number;
  highestRankIndex?: number;
  storyArc?: StoryArcState;
  ambientEnabled?: boolean;
  ambientTrack?: AmbientSoundscapeId;
  ambientVolume?: number;
  ambientAutoWeather?: boolean;
  atmosphereMode?: AtmosphereOverride;
  classSpecs?: Partial<Record<ClassName, ClassSpecId>>;
  merlinWeeklyTipDismissedWeek?: string;
  sleepingMerlinEnabled?: boolean;
}

export type BossArtKind =
  | 'wyrm'
  | 'golem'
  | 'hydra'
  | 'lich'
  | 'kraken'
  | 'titan'
  | 'reaper'
  | 'warlock'
  | 'plaguelich'
  | 'cyclops'
  | 'shadowblade';

export type BossMechanicKind =
  | 'none'
  | 'focus-ward'
  | 'priority-a-armor'
  | 'domain-resonance'
  | 'clean-oath'
  | 'routine-sync';

export interface StoryArcStageDef {
  id: string;
  regionId: string;
  bossName: string;
  bossSubtitleEn: string;
  bossSubtitleDe: string;
  hp: number;
  color: string;
  art: BossArtKind;
  mechanic: BossMechanicKind;
  mechanicDomain?: LifeDomain;
  cutsceneTitleEn: string;
  cutsceneTitleDe: string;
  merlinTextEn: string;
  merlinTextDe: string;
}

export interface StoryArcDef {
  id: WorldMapId;
  chapterNumeral: string;
  titleEn: string;
  titleDe: string;
  summaryEn: string;
  summaryDe: string;
  rewardXp: number;
  rewardGold: number;
  rewardEggs: number;
  rewardTrophyId: string;
  victoryTitleEn: string;
  victoryTitleDe: string;
  victoryMerlinEn: string;
  victoryMerlinDe: string;
  stages: StoryArcStageDef[];
}

export interface StoryArcState {
  activeArcId: WorldMapId;
  stageByArc: Record<WorldMapId, number>;
  completedArcs: WorldMapId[];
  seenCutscenes: string[];
}

export type GearSpriteId =
  | 'sword'
  | 'copper-sword'
  | 'moonblade'
  | 'greataxe'
  | 'halberd'
  | 'claymore'
  | 'staff'
  | 'wand'
  | 'oakwand'
  | 'emberstaff'
  | 'archstaff'
  | 'scepter'
  | 'wardstaff'
  | 'mace'
  | 'crozier'
  | 'lumenstaff'
  | 'dagger'
  | 'dirk'
  | 'twinblades'
  | 'katana'
  | 'kris'
  | 'bow'
  | 'shortbow'
  | 'crossbow'
  | 'longbow'
  | 'arbalest'
  | 'scythe'
  | 'candycane'
  | 'froststaff'
  | 'shield'
  | 'buckler'
  | 'dragonshield'
  | 'book'
  | 'orb'
  | 'lantern'
  | 'helm'
  | 'paladinhelm'
  | 'hood'
  | 'rangerhat'
  | 'crown'
  | 'pumpkinhelm'
  | 'witchhat'
  | 'santahat'
  | 'armor'
  | 'steelplate'
  | 'starrobe'
  | 'shadowleather'
  | 'verdanthide'
  | 'autumncoat'
  | 'holidaycoat'
  | 'obsidian-suit'
  | 'gilded-tuxedo'
  | 'crimson-tailcoat'
  | 'cyber-trench'
  | 'fedora'
  | 'halo'
  | 'aviators'
  | 'ravenwings'
  | 'cape'
  | 'crimsonmantle'
  | 'wings'
  | 'batcloak'
  | 'frostcloak'
  | 'glasses'
  | 'monocle'
  | 'visor'
  | 'gem'
  | 'ruby'
  | 'clover'
  | 'bell';

export interface GearItem {
  id: string;
  name: string;
  slot: EquipSlot;
  cost: number;
  rarity: 'Common' | 'Uncommon' | 'Rare' | 'Epic' | 'Seasonal';
  stats: Partial<StatBlock>;
  sprite: GearSpriteId;
  seasonal?: SeasonTheme;
  allowedClasses?: ClassName[];
}

export const STORE_KEY = 'arcana-v2-save';
export const OLD_STORE_KEY = 'arcana-habits-v1';

export function getActiveSeason(date = new Date()): SeasonTheme {
  const month = date.getMonth(); // 0=Jan ... 10=Nov, 11=Dec
  if (month === 11 || month === 0 || month === 1) return 'christmas';
  return 'fall';
}

export const CLASSES: ClassName[] = ['Knight', 'Mage', 'Healer', 'Rogue', 'Bowman'];

export const CLASS_COLORS: Record<ClassName, string> = {
  Knight: '#84b3ff',
  Mage: '#c196ff',
  Healer: '#63d6a6',
  Rogue: '#f5a36b',
  Bowman: '#d5d97e',
};

export const CLASS_GLYPHS: Record<ClassName, string> = {
  Knight: '♜',
  Mage: '✦',
  Healer: '✚',
  Rogue: '◈',
  Bowman: '➶',
};

export const CLASS_DESCRIPTIONS: Record<ClassName, string> = {
  Knight: 'Steel-clad frontliner with shielded resolve and heavy strikes.',
  Mage: 'Runic caster with starbound robes and high-impact arcane focus.',
  Healer: 'Sacred guardian wrapped in emerald light and restorative blessings.',
  Rogue: 'Masked skirmisher who lands swift ambushes from the shadows.',
  Bowman: 'Precision marksman trained in longbow focus and steady aim.',
};

export const CLASS_SKILLS: Record<ClassName, [string, number, string][]> = {
  Knight: [
    ['Iron Guard', 5, 'Prevent 8 HP damage on the next rollover'],
    ['Valor Strike', 6, 'Add 20+ boss damage based on STR'],
  ],
  Mage: [
    ['Starfall', 7, 'Add 32+ boss damage based on INT'],
    ['Meditation', 4, 'Recover 8 MP immediately'],
  ],
  Healer: [
    ['Sanctuary', 5, 'Heal 14+ HP based on INT'],
    ['Guardian Light', 6, 'Prevent 10 HP damage on the next rollover'],
  ],
  Rogue: [
    ['Shadow Ambush', 5, 'Add 25+ boss damage based on AGI'],
    ['Lucky Hand', 5, 'Earn 10 Gold immediately'],
  ],
  Bowman: [
    ['Deadeye', 5, 'Add 24+ boss damage based on AGI'],
    ['Steady Aim', 4, 'Add 14 boss damage and 2 XP'],
  ],
};

export const CLASS_BONUS: Record<ClassName, StatBlock> = {
  Knight: { str: 4, def: 3, int: 0, agi: 0 },
  Mage: { str: 0, def: 0, int: 5, agi: 1 },
  Healer: { str: 0, def: 2, int: 4, agi: 0 },
  Rogue: { str: 1, def: 0, int: 0, agi: 5 },
  Bowman: { str: 3, def: 0, int: 0, agi: 3 },
};

export type ClassSpecId =
  | 'knight-vanguard'
  | 'knight-berserker'
  | 'mage-chronomancer'
  | 'mage-pyromancer'
  | 'healer-oracle'
  | 'healer-warden'
  | 'rogue-assassin'
  | 'rogue-treasure'
  | 'bowman-sniper'
  | 'bowman-ranger';

export interface ClassSpecializationDef {
  id: ClassSpecId;
  className: ClassName;
  nameEn: string;
  nameDe: string;
  taglineEn: string;
  taglineDe: string;
  perkSummaryEn: string;
  perkSummaryDe: string;
  accent: string;
  stats: Partial<StatBlock>;
  questXpMult?: number;
  focusXpMult?: number;
  focusGoldMult?: number;
  focusDmgMult?: number;
  bossDmgMult?: number;
  skillDmgMult?: number;
  bonusGoldPerQuest?: number;
  rolloverBlock?: number;
  cleanHealHp?: number;
  cleanHealMp?: number;
}

export const CLASS_SPECIALIZATIONS: Record<ClassName, [ClassSpecializationDef, ClassSpecializationDef]> = {
  Knight: [
    {
      id: 'knight-vanguard',
      className: 'Knight',
      nameEn: 'Aegis Vanguard',
      nameDe: 'Ägis-Wächter',
      taglineEn: 'Unbreakable shield & streak protection',
      taglineDe: 'Unerschütterlicher Schild & Serienschutz',
      perkSummaryEn: '+2 DEF · +1 STR · +2 Rollover Block · +2 Clean Day HP',
      perkSummaryDe: '+2 DEF · +1 STR · +2 Tageswechsel-Block · +2 HP Heilung',
      accent: '#60a5fa',
      stats: { def: 2, str: 1 },
      rolloverBlock: 2,
      cleanHealHp: 2,
    },
    {
      id: 'knight-berserker',
      className: 'Knight',
      nameEn: 'Crimson Berserker',
      nameDe: 'Blutklingen-Berserker',
      taglineEn: 'Relentless boss assault & heavy strikes',
      taglineDe: 'Gnadenlose Boss-Angriffe & Wuchthiebe',
      perkSummaryEn: '+3 STR · +15% Boss DMG · +25% Skill DMG',
      perkSummaryDe: '+3 STR · +15 % Boss-Schaden · +25 % Skill-Schaden',
      accent: '#f87171',
      stats: { str: 3 },
      bossDmgMult: 1.15,
      skillDmgMult: 1.25,
    },
  ],
  Mage: [
    {
      id: 'mage-chronomancer',
      className: 'Mage',
      nameEn: 'Chronomancer',
      nameDe: 'Chronomant',
      taglineEn: 'Master of deep focus & temporal XP',
      taglineDe: 'Meister tiefer Fokus-Sessions & Zeitmagie',
      perkSummaryEn: '+2 INT · +1 AGI · +20% Focus XP · +15% Quest XP',
      perkSummaryDe: '+2 INT · +1 AGI · +20 % Fokus-XP · +15 % Quest-XP',
      accent: '#a78bfa',
      stats: { int: 2, agi: 1 },
      focusXpMult: 1.2,
      questXpMult: 1.15,
    },
    {
      id: 'mage-pyromancer',
      className: 'Mage',
      nameEn: 'Pyromancer',
      nameDe: 'Pyromant',
      taglineEn: 'Explosive starfire & lethal boss spells',
      taglineDe: 'Explosives Sternenfeuer & Boss-Zerstörung',
      perkSummaryEn: '+3 INT · +18% Boss DMG · +30% Skill DMG',
      perkSummaryDe: '+3 INT · +18 % Boss-Schaden · +30 % Skill-Schaden',
      accent: '#fb923c',
      stats: { int: 3 },
      bossDmgMult: 1.18,
      skillDmgMult: 1.3,
    },
  ],
  Healer: [
    {
      id: 'healer-oracle',
      className: 'Healer',
      nameEn: 'Dawn Oracle',
      nameDe: 'Morgenlicht-Orakel',
      taglineEn: 'Radiant HP & MP renewal every clean day',
      taglineDe: 'Strahlende HP- & MP-Erneuerung an sauberen Tagen',
      perkSummaryEn: '+2 INT · +1 DEF · +3 Clean Day HP · +2 Clean Day MP',
      perkSummaryDe: '+2 INT · +1 DEF · +3 HP & +2 MP an sauberen Tagen',
      accent: '#5ce09e',
      stats: { int: 2, def: 1 },
      cleanHealHp: 3,
      cleanHealMp: 2,
    },
    {
      id: 'healer-warden',
      className: 'Healer',
      nameEn: 'Sanctuary Warden',
      nameDe: 'Sanktuariums-Hüter',
      taglineEn: 'Ward missed-day damage & empower focus',
      taglineDe: 'Wehrt Patzer-Schaden ab & stärkt Fokus-Runs',
      perkSummaryEn: '+2 DEF · +1 INT · +3 Rollover Block · +15% Focus XP',
      perkSummaryDe: '+2 DEF · +1 INT · +3 Block · +15 % Fokus-XP',
      accent: '#38bdf8',
      stats: { def: 2, int: 1 },
      rolloverBlock: 3,
      focusXpMult: 1.15,
    },
  ],
  Rogue: [
    {
      id: 'rogue-assassin',
      className: 'Rogue',
      nameEn: 'Nightblade',
      nameDe: 'Schattenklinge',
      taglineEn: 'Surgical critical strikes on raid bosses',
      taglineDe: 'Präzise Todesschläge gegen Raid-Bosse',
      perkSummaryEn: '+2 AGI · +1 STR · +18% Boss DMG · +25% Skill DMG',
      perkSummaryDe: '+2 AGI · +1 STR · +18 % Boss-Schaden · +25 % Skill-Schaden',
      accent: '#f43f5e',
      stats: { agi: 2, str: 1 },
      bossDmgMult: 1.18,
      skillDmgMult: 1.25,
    },
    {
      id: 'rogue-treasure',
      className: 'Rogue',
      nameEn: 'Treasure Hunter',
      nameDe: 'Schatzjäger',
      taglineEn: 'Extra coinage from every quest & chest',
      taglineDe: 'Mehr Goldmünzen aus Quests & Dungeon-Truhen',
      perkSummaryEn: '+2 AGI · +1 INT · +3 Gold/Quest · +20% Focus Gold',
      perkSummaryDe: '+2 AGI · +1 INT · +3 Gold/Quest · +20 % Fokus-Gold',
      accent: '#eab949',
      stats: { agi: 2, int: 1 },
      bonusGoldPerQuest: 3,
      focusGoldMult: 1.2,
    },
  ],
  Bowman: [
    {
      id: 'bowman-sniper',
      className: 'Bowman',
      nameEn: 'Deadeye Marksman',
      nameDe: 'Scharfschütze',
      taglineEn: 'Lethal precision in dungeons & boss fights',
      taglineDe: 'Tödliche Präzision in Dungeons & Bosskämpfen',
      perkSummaryEn: '+2 AGI · +1 STR · +18% Boss DMG · +20% Focus DMG',
      perkSummaryDe: '+2 AGI · +1 STR · +18 % Boss-DMG · +20 % Fokus-DMG',
      accent: '#facc15',
      stats: { agi: 2, str: 1 },
      bossDmgMult: 1.18,
      focusDmgMult: 1.2,
    },
    {
      id: 'bowman-ranger',
      className: 'Bowman',
      nameEn: 'Wildwood Ranger',
      nameDe: 'Waldläufer',
      taglineEn: 'Balanced foraging, XP mastery & recovery',
      taglineDe: 'Ausgewogene XP-Meisterschaft, Gold & Heilung',
      perkSummaryEn: '+2 STR · +1 AGI · +15% Quest XP · +2 Gold · +1 Clean HP',
      perkSummaryDe: '+2 STR · +1 AGI · +15 % Quest-XP · +2 Gold · +1 HP',
      accent: '#84cc16',
      stats: { str: 2, agi: 1 },
      questXpMult: 1.15,
      bonusGoldPerQuest: 2,
      cleanHealHp: 1,
    },
  ],
};

export const BG_NAMES = [
  'Moonmist Woods',
  'Sun Meadow',
  'Arcane Hall',
  'Twilight Ruins',
  'Frost Garden',
];

export const AVATAR_DEFAULT: AvatarConfig = {
  skin: 0,
  hair: 0,
  hairColor: 0,
  eyes: 0,
  eyeColor: 0,
  glasses: 0,
  top: 0,
  pants: 0,
  accessory: 0,
  bg: 0,
};

export const AVATAR_OPTIONS: Record<keyof AvatarConfig, string[]> = {
  skin: ['Porcelain', 'Honey', 'Copper', 'Warm Bronze', 'Deep Bronze', 'Olive', 'Caramel', 'Rose'],
  hair: [
    'Short',
    'Wave',
    'Messy',
    'Spiky',
    'Curly',
    'Ponytail',
    'Side Part',
    'Long',
    'Braids',
    'Fringe',
    'Dreadlocks',
    'Tied Dreads',
    'Afro',
    'Undercut',
  ],
  hairColor: ['Raven', 'Chestnut', 'Honey', 'Silver', 'Rose', 'Violet', 'Cobalt', 'Blossom', 'Crimson', 'Moss'],
  eyes: ['Heroic', 'Sharp', 'Bright', 'Calm', 'Sleepy'],
  eyeColor: ['Obsidian', 'Sapphire', 'Emerald', 'Amber', 'Amethyst', 'Ruby'],
  glasses: ['None', 'Round', 'Gold Rimmed', 'Shades', 'Cyber Shades', 'Amber Tint'],
  top: [
    'Cobalt Tunic',
    'Crimson Jacket',
    'Brigandine',
    'Astral Robe',
    'Ranger Jerkin',
    'Shadow Coat',
    'Scholar Vest',
    'Traveler Cloak',
    'Midnight Suit',
    'Royal Velvet Suit',
    'Ivory Tuxedo',
    'Ronin Kimono',
  ],
  pants: ['Leather', 'Iron Greaves', 'Obsidian', 'Forest', 'Sand', 'Royal'],
  accessory: [
    'None',
    'Traveler Cape',
    'Gold Pendant',
    'Explorer Scarf',
    'Crimson Band',
    'Leather Satchel',
    'Halo Crown',
    'Rose Corsage',
    'Arcane Aura',
  ],
  bg: BG_NAMES,
};

export const PALETTES = {
  skin: ['#f4cba7', '#dfab80', '#c88c62', '#a2674b', '#754b37', '#dbc098', '#a96a47', '#e8ad94'],
  hair: ['#1f1d28', '#56362b', '#b5814a', '#dedce6', '#b16578', '#7552b2', '#2f6d8c', '#dc95bc', '#c9463d', '#6e8c54'],
  eye: ['#1c1926', '#2e72b8', '#2c9b6e', '#c9842b', '#8753c4', '#c23f58'],
  top: [
    '#4e6cc7',
    '#be4a62',
    '#6483a3',
    '#845ec2',
    '#577c4e',
    '#46455a',
    '#9c7e5a',
    '#7c5369',
    '#22232c',
    '#5e1f33',
    '#ebe8df',
    '#2c3c61',
  ],
  pants: ['#6b523c', '#575b78', '#353642', '#476550', '#9c7f58', '#57466e'],
};

export const ITEMS: GearItem[] = [
  // Knight Weapons (Swords, Greatswords, Halberds, Greataxes)
  { id: 'training-sword', name: 'Training Sword', slot: 'Weapon', cost: 0, rarity: 'Common', stats: { str: 1 }, sprite: 'sword', allowedClasses: ['Knight'] },
  { id: 'copper-broadsword', name: 'Copper Broadsword', slot: 'Weapon', cost: 28, rarity: 'Common', stats: { str: 3 }, sprite: 'copper-sword', allowedClasses: ['Knight'] },
  { id: 'iron-halberd', name: 'Vanguard Halberd', slot: 'Weapon', cost: 48, rarity: 'Uncommon', stats: { str: 4, def: 1 }, sprite: 'halberd', allowedClasses: ['Knight'] },
  { id: 'moonblade', name: 'Moonsteel Blade', slot: 'Weapon', cost: 65, rarity: 'Rare', stats: { str: 5, agi: 1 }, sprite: 'moonblade', allowedClasses: ['Knight'] },
  { id: 'sunflare-axe', name: 'Sunflare Greataxe', slot: 'Weapon', cost: 115, rarity: 'Epic', stats: { str: 7, def: 1 }, sprite: 'greataxe', allowedClasses: ['Knight'] },
  { id: 'obsidian-claymore', name: 'Obsidian Claymore', slot: 'Weapon', cost: 145, rarity: 'Epic', stats: { str: 8, def: 2 }, sprite: 'claymore', allowedClasses: ['Knight'] },

  // Mage Weapons (Wands & Arcane Staffs)
  { id: 'apprentice-wand', name: 'Apprentice Oak Wand', slot: 'Weapon', cost: 0, rarity: 'Common', stats: { int: 1 }, sprite: 'oakwand', allowedClasses: ['Mage'] },
  { id: 'ember-rod', name: 'Embercaster Staff', slot: 'Weapon', cost: 34, rarity: 'Uncommon', stats: { int: 3, agi: 1 }, sprite: 'emberstaff', allowedClasses: ['Mage'] },
  { id: 'runestaff', name: 'Runebound Staff', slot: 'Weapon', cost: 75, rarity: 'Rare', stats: { int: 6 }, sprite: 'staff', allowedClasses: ['Mage'] },
  { id: 'celestial-wand', name: 'Celestial Wand', slot: 'Weapon', cost: 110, rarity: 'Epic', stats: { int: 7, agi: 2 }, sprite: 'wand', allowedClasses: ['Mage'] },
  { id: 'astral-archstaff', name: 'Astral Archstaff', slot: 'Weapon', cost: 145, rarity: 'Epic', stats: { int: 9, agi: 1 }, sprite: 'archstaff', allowedClasses: ['Mage'] },

  // Healer Weapons (Sacred Scepters, Maces & Prayer Staffs)
  { id: 'acolyte-scepter', name: 'Acolyte Scepter', slot: 'Weapon', cost: 0, rarity: 'Common', stats: { int: 1 }, sprite: 'scepter', allowedClasses: ['Healer'] },
  { id: 'olive-wardstaff', name: 'Verdant Wardstaff', slot: 'Weapon', cost: 36, rarity: 'Uncommon', stats: { int: 3, def: 1 }, sprite: 'wardstaff', allowedClasses: ['Healer'] },
  { id: 'dawnlight-mace', name: 'Dawnlight Mace', slot: 'Weapon', cost: 72, rarity: 'Rare', stats: { int: 4, def: 2 }, sprite: 'mace', allowedClasses: ['Healer'] },
  { id: 'seraph-crozier', name: 'Seraphic Crozier', slot: 'Weapon', cost: 118, rarity: 'Epic', stats: { int: 6, def: 3 }, sprite: 'crozier', allowedClasses: ['Healer'] },
  { id: 'lumen-relic-staff', name: 'Lumen Spire Staff', slot: 'Weapon', cost: 142, rarity: 'Epic', stats: { int: 7, def: 3 }, sprite: 'lumenstaff', allowedClasses: ['Healer'] },

  // Rogue Weapons (Daggers, Twinblades, Katanas, Krises)
  { id: 'rusty-dirk', name: 'Shadowstone Dirk', slot: 'Weapon', cost: 0, rarity: 'Common', stats: { agi: 1 }, sprite: 'dirk', allowedClasses: ['Rogue'] },
  { id: 'viper-twinblades', name: 'Viper Twinblades', slot: 'Weapon', cost: 42, rarity: 'Uncommon', stats: { agi: 3, str: 1 }, sprite: 'twinblades', allowedClasses: ['Rogue'] },
  { id: 'shadowdagger', name: 'Shadow Fang', slot: 'Weapon', cost: 78, rarity: 'Rare', stats: { agi: 5, str: 1 }, sprite: 'dagger', allowedClasses: ['Rogue'] },
  { id: 'crimson-katana', name: 'Crimson Katana', slot: 'Weapon', cost: 120, rarity: 'Epic', stats: { agi: 5, str: 4 }, sprite: 'katana', allowedClasses: ['Rogue'] },
  { id: 'nightfang-kris', name: 'Nightfang Kris', slot: 'Weapon', cost: 145, rarity: 'Epic', stats: { agi: 7, str: 3 }, sprite: 'kris', allowedClasses: ['Rogue'] },

  // Bowman Weapons (Bows & Crossbows)
  { id: 'oak-shortbow', name: 'Pinewood Shortbow', slot: 'Weapon', cost: 0, rarity: 'Common', stats: { agi: 1 }, sprite: 'shortbow', allowedClasses: ['Bowman'] },
  { id: 'hunter-crossbow', name: 'Scout Crossbow', slot: 'Weapon', cost: 40, rarity: 'Uncommon', stats: { str: 2, agi: 2 }, sprite: 'crossbow', allowedClasses: ['Bowman'] },
  { id: 'huntingbow', name: 'Duskwood Bow', slot: 'Weapon', cost: 68, rarity: 'Rare', stats: { str: 3, agi: 3 }, sprite: 'bow', allowedClasses: ['Bowman'] },
  { id: 'windrunner-longbow', name: 'Windrunner Longbow', slot: 'Weapon', cost: 112, rarity: 'Epic', stats: { agi: 6, str: 3 }, sprite: 'longbow', allowedClasses: ['Bowman'] },
  { id: 'starfall-arbalest', name: 'Starfall Arbalest', slot: 'Weapon', cost: 145, rarity: 'Epic', stats: { str: 5, agi: 5 }, sprite: 'arbalest', allowedClasses: ['Bowman'] },

  // Off-hand
  { id: 'oakshield', name: 'Oak Shield', slot: 'Off-hand', cost: 30, rarity: 'Common', stats: { def: 3 }, sprite: 'shield' },
  { id: 'iron-buckler', name: 'Aegis Buckler', slot: 'Off-hand', cost: 52, rarity: 'Uncommon', stats: { def: 4, str: 1 }, sprite: 'buckler' },
  { id: 'wardbook', name: 'Tome of Stars', slot: 'Off-hand', cost: 45, rarity: 'Uncommon', stats: { int: 3 }, sprite: 'book' },
  { id: 'crystal-orb', name: 'Aether Crystal Orb', slot: 'Off-hand', cost: 82, rarity: 'Rare', stats: { int: 5, agi: 1 }, sprite: 'orb' },
  { id: 'dragon-kite', name: 'Wyrmguard Shield', slot: 'Off-hand', cost: 105, rarity: 'Epic', stats: { def: 6, str: 2 }, sprite: 'dragonshield' },

  // Head
  { id: 'ironhelm', name: 'Iron Circlet', slot: 'Head', cost: 35, rarity: 'Common', stats: { def: 2 }, sprite: 'helm' },
  { id: 'ranger-hat', name: 'Featherwood Hat', slot: 'Head', cost: 46, rarity: 'Uncommon', stats: { agi: 3, str: 1 }, sprite: 'rangerhat' },
  { id: 'obsidian-fedora', name: 'Shadow Gentleman Fedora', slot: 'Head', cost: 50, rarity: 'Uncommon', stats: { agi: 3, int: 2 }, sprite: 'fedora' },
  { id: 'silkhood', name: 'Astral Hood', slot: 'Head', cost: 48, rarity: 'Uncommon', stats: { int: 3, def: 1 }, sprite: 'hood' },
  { id: 'paladin-helm', name: 'Paladin Greathelm', slot: 'Head', cost: 84, rarity: 'Rare', stats: { def: 5, str: 2 }, sprite: 'paladinhelm' },
  { id: 'astral-halo', name: 'Celestial Star Halo', slot: 'Head', cost: 115, rarity: 'Epic', stats: { int: 5, def: 3 }, sprite: 'halo' },
  { id: 'gold-crown', name: 'Sovereign Crown', slot: 'Head', cost: 130, rarity: 'Epic', stats: { int: 4, agi: 3, def: 2 }, sprite: 'crown' },

  // Armor & Tailored Suits
  { id: 'wandercoat', name: 'Wanderer Coat', slot: 'Armor', cost: 48, rarity: 'Uncommon', stats: { def: 4 }, sprite: 'armor' },
  { id: 'emerald-tunic', name: 'Verdant Brigandine', slot: 'Armor', cost: 54, rarity: 'Uncommon', stats: { def: 3, agi: 2 }, sprite: 'verdanthide' },
  { id: 'obsidian-suit', name: 'Obsidian Tailored Suit', slot: 'Armor', cost: 65, rarity: 'Rare', stats: { agi: 3, int: 3, def: 2 }, sprite: 'obsidian-suit' },
  { id: 'crimson-tailcoat', name: 'Velvet Noble Tailcoat', slot: 'Armor', cost: 78, rarity: 'Rare', stats: { str: 3, def: 3, agi: 2 }, sprite: 'crimson-tailcoat' },
  { id: 'steelplate', name: 'Knightly Steelplate', slot: 'Armor', cost: 88, rarity: 'Rare', stats: { def: 6, str: 2 }, sprite: 'steelplate' },
  { id: 'star-robe', name: 'Archmage Vestments', slot: 'Armor', cost: 85, rarity: 'Rare', stats: { int: 5, def: 3 }, sprite: 'starrobe' },
  { id: 'shadow-leathers', name: 'Shadowstalker Vest', slot: 'Armor', cost: 86, rarity: 'Rare', stats: { agi: 5, def: 3 }, sprite: 'shadowleather' },
  { id: 'gilded-tuxedo', name: 'Gilded Sovereign Tuxedo', slot: 'Armor', cost: 110, rarity: 'Epic', stats: { int: 5, agi: 4, def: 3 }, sprite: 'gilded-tuxedo' },
  { id: 'cyber-trench', name: 'Neon Astral Trench', slot: 'Armor', cost: 125, rarity: 'Epic', stats: { agi: 5, int: 5 }, sprite: 'cyber-trench' },

  // Back
  { id: 'nightcloak', name: 'Nightfall Cape', slot: 'Back', cost: 42, rarity: 'Uncommon', stats: { agi: 2 }, sprite: 'cape' },
  { id: 'crimson-mantle', name: 'Royal Velvet Mantle', slot: 'Back', cost: 74, rarity: 'Rare', stats: { str: 2, def: 3 }, sprite: 'crimsonmantle' },
  { id: 'feather-wings', name: 'Seraph Wings', slot: 'Back', cost: 135, rarity: 'Epic', stats: { agi: 5, int: 3 }, sprite: 'wings' },
  { id: 'shadow-wings', name: 'Obsidian Raven Wings', slot: 'Back', cost: 140, rarity: 'Epic', stats: { agi: 6, str: 3 }, sprite: 'ravenwings' },

  // Eyewear
  { id: 'glasses', name: 'Scholar Lenses', slot: 'Eyewear', cost: 30, rarity: 'Common', stats: { int: 2 }, sprite: 'glasses' },
  { id: 'monocle', name: 'Gilded Monocle', slot: 'Eyewear', cost: 44, rarity: 'Uncommon', stats: { int: 2, agi: 2 }, sprite: 'monocle' },
  { id: 'starlight-shades', name: 'Starlight Aviators', slot: 'Eyewear', cost: 48, rarity: 'Uncommon', stats: { agi: 3, int: 1 }, sprite: 'aviators' },
  { id: 'arcane-visor', name: 'Rune Visor', slot: 'Eyewear', cost: 72, rarity: 'Rare', stats: { int: 4, str: 2 }, sprite: 'visor' },

  // Accessory
  { id: 'lucky-clover', name: 'Four-Leaf Charm', slot: 'Accessory', cost: 38, rarity: 'Uncommon', stats: { agi: 3 }, sprite: 'clover' },
  { id: 'moonpendant', name: 'Moon Pendant', slot: 'Accessory', cost: 58, rarity: 'Rare', stats: { int: 2, agi: 2 }, sprite: 'gem' },
  { id: 'ruby-amulet', name: 'Heartfire Amulet', slot: 'Accessory', cost: 68, rarity: 'Rare', stats: { str: 3, def: 2 }, sprite: 'ruby' },

  // Seasonal: Fall & Halloween (Active Oct–Nov)
  { id: 'pumpkin-helm', name: "Jack-o'-Lantern Helm", slot: 'Head', cost: 65, rarity: 'Seasonal', stats: { def: 4, str: 2 }, sprite: 'pumpkinhelm', seasonal: 'fall' },
  { id: 'witch-hat', name: 'Harvest Witch Hat', slot: 'Head', cost: 70, rarity: 'Seasonal', stats: { int: 5, agi: 1 }, sprite: 'witchhat', seasonal: 'fall' },
  { id: 'reaper-scythe', name: 'Twilight Harvester Scythe', slot: 'Weapon', cost: 95, rarity: 'Seasonal', stats: { str: 5, agi: 4 }, sprite: 'scythe', seasonal: 'fall', allowedClasses: ['Rogue'] },
  { id: 'pumpkin-lantern', name: 'Wisp Jack-o-Lantern', slot: 'Off-hand', cost: 55, rarity: 'Seasonal', stats: { int: 4, def: 1 }, sprite: 'lantern', seasonal: 'fall' },
  { id: 'bat-cloak', name: 'Midnight Batwing Cloak', slot: 'Back', cost: 75, rarity: 'Seasonal', stats: { agi: 4, int: 2 }, sprite: 'batcloak', seasonal: 'fall' },
  { id: 'autumn-cloak', name: 'Amber Leaf Coat', slot: 'Armor', cost: 72, rarity: 'Seasonal', stats: { def: 4, agi: 3 }, sprite: 'autumncoat', seasonal: 'fall' },

  // Seasonal: Christmas / Winter (Unlocks December 1)
  { id: 'santa-hat', name: 'Festive Crimson Hat', slot: 'Head', cost: 65, rarity: 'Seasonal', stats: { agi: 3, def: 3 }, sprite: 'santahat', seasonal: 'christmas' },
  { id: 'candycane-blade', name: 'Peppermint Edge', slot: 'Weapon', cost: 85, rarity: 'Seasonal', stats: { str: 6, agi: 2 }, sprite: 'candycane', seasonal: 'christmas', allowedClasses: ['Knight'] },
  { id: 'frost-staff', name: 'Northstar Scepter', slot: 'Weapon', cost: 95, rarity: 'Seasonal', stats: { int: 7, def: 1 }, sprite: 'froststaff', seasonal: 'christmas', allowedClasses: ['Mage', 'Healer'] },
  { id: 'holiday-coat', name: 'Wintertide Fur Coat', slot: 'Armor', cost: 78, rarity: 'Seasonal', stats: { def: 5, int: 2 }, sprite: 'holidaycoat', seasonal: 'christmas' },
  { id: 'frost-cloak', name: 'Snowfall Cape', slot: 'Back', cost: 72, rarity: 'Seasonal', stats: { agi: 3, def: 3 }, sprite: 'frostcloak', seasonal: 'christmas' },
  { id: 'gift-charm', name: 'Golden Bell Charm', slot: 'Accessory', cost: 60, rarity: 'Seasonal', stats: { int: 3, agi: 3 }, sprite: 'bell', seasonal: 'christmas' },
];

export const EQUIP_SLOTS: EquipSlot[] = [
  'Weapon',
  'Off-hand',
  'Head',
  'Armor',
  'Back',
  'Eyewear',
  'Accessory',
];

export const DAILY_CHALLENGE_POOL: DailyChallengeDef[] = [
  {
    id: 'dc-habit-3',
    name: 'Dawn Discipline',
    nameDe: 'Morgendliche Disziplin',
    badgeName: 'Dawn Crest',
    desc: 'Complete 3 good habits today.',
    descDe: 'Erledige heute 3 gute Gewohnheiten.',
    target: 3,
    kind: 'habit',
    joinGold: 15,
    completionGold: 45,
    completionXP: 60,
    color: '#a48aff',
    iconKey: 'focus',
  },
  {
    id: 'dc-habit-5',
    name: 'Unbroken Momentum',
    nameDe: 'Unaufhaltsam',
    badgeName: 'Momentum Seal',
    desc: 'Complete 5 good habits today.',
    descDe: 'Erledige heute 5 gute Gewohnheiten.',
    target: 5,
    kind: 'habit',
    joinGold: 15,
    completionGold: 65,
    completionXP: 85,
    bonusTreats: 1,
    color: '#a48aff',
    iconKey: 'focus',
  },
  {
    id: 'dc-priority-a',
    name: 'Vanguard Priority',
    nameDe: 'Priorität A-Schlag',
    badgeName: 'Vanguard Crest',
    desc: 'Finish 2 Priority-A quests today.',
    descDe: 'Schließe heute 2 Quests mit Priorität A ab.',
    target: 2,
    kind: 'priorityA',
    joinGold: 15,
    completionGold: 55,
    completionXP: 75,
    color: '#fb923c',
    iconKey: 'boss',
  },
  {
    id: 'dc-todo-2',
    name: 'Quest Sweeper',
    nameDe: 'Aufgaben-Jäger',
    badgeName: 'Questkeeper Seal',
    desc: 'Check off 2 To-Dos today.',
    descDe: 'Hake heute 2 To-Dos ab.',
    target: 2,
    kind: 'todo',
    joinGold: 15,
    completionGold: 45,
    completionXP: 55,
    color: '#e4b77d',
    iconKey: 'quests',
  },
  {
    id: 'dc-todo-4',
    name: 'Clear the Slate',
    nameDe: 'Klar Schiff',
    badgeName: 'Ledger Seal',
    desc: 'Check off 4 To-Dos today.',
    descDe: 'Hake heute 4 To-Dos ab.',
    target: 4,
    kind: 'todo',
    joinGold: 15,
    completionGold: 65,
    completionXP: 80,
    bonusTreats: 1,
    color: '#e4b77d',
    iconKey: 'quests',
  },
  {
    id: 'dc-boss-40',
    name: 'Siege Breaker',
    nameDe: 'Belagerungsbrecher',
    badgeName: 'Siege Medallion',
    desc: 'Queue 40 Boss DMG from quests today.',
    descDe: 'Verursache heute 40 Boss-Schaden durch Quests.',
    target: 40,
    kind: 'bossDmg',
    joinGold: 15,
    completionGold: 60,
    completionXP: 80,
    color: '#e38496',
    iconKey: 'boss',
  },
  {
    id: 'dc-boss-75',
    name: 'Wyrmbreaker Assault',
    nameDe: 'Drachenbrecher-Sturm',
    badgeName: 'Wyrmslayer Medallion',
    desc: 'Queue 75 Boss DMG from quests today.',
    descDe: 'Verursache heute 75 Boss-Schaden durch Quests.',
    target: 75,
    kind: 'bossDmg',
    joinGold: 15,
    completionGold: 80,
    completionXP: 105,
    bonusTreats: 2,
    color: '#e38496',
    iconKey: 'boss',
  },
  {
    id: 'dc-clean-1',
    name: 'Iron Will Oath',
    nameDe: 'Eid des eisernen Willens',
    badgeName: 'Oath Flame Crest',
    desc: 'Resolve a day without missing a habit.',
    descDe: 'Schließe einen Tag ohne verpasste Gewohnheiten ab.',
    target: 1,
    kind: 'clean',
    joinGold: 15,
    completionGold: 60,
    completionXP: 80,
    color: '#73cea5',
    iconKey: 'streak',
  },
  {
    id: 'dc-focus-25',
    name: 'Deep Work Ritual',
    nameDe: 'Fokus-Ritual',
    badgeName: 'Hourglass Seal',
    desc: 'Complete 25 minutes in Focus Mode.',
    descDe: 'Schließe 25 Minuten im Fokus-Modus ab.',
    target: 25,
    kind: 'focus',
    joinGold: 15,
    completionGold: 55,
    completionXP: 70,
    color: '#60a5fa',
    iconKey: 'focus',
  },
  {
    id: 'dc-explore-1',
    name: 'Frontier Scout',
    nameDe: 'Grenzland-Späher',
    badgeName: 'Wayfinder Crest',
    desc: 'Scout a region encounter on the World Map.',
    descDe: 'Kundschafte eine Region auf der Weltkarte aus.',
    target: 1,
    kind: 'explore',
    joinGold: 15,
    completionGold: 45,
    completionXP: 60,
    color: '#5ce09e',
    iconKey: 'streak',
  },
];

export const WEEKLY_CHALLENGE_POOL: WeeklyChallengeDef[] = [
  {
    id: 'wc-habit-20',
    name: 'Oath of Consistency',
    nameDe: 'Eid der Beständigkeit',
    badgeName: 'Arcane Crest',
    badgeNameDe: 'Arkanes Siegel',
    desc: 'Complete 20 good habits this week.',
    descDe: 'Erledige diese Woche 20 gute Gewohnheiten.',
    target: 20,
    kind: 'habit',
    joinGold: 25,
    completionGold: 110,
    completionXP: 140,
    bonusTreats: 2,
    color: '#a48aff',
    badgeId: 'focus',
  },
  {
    id: 'wc-todo-10',
    name: 'Grand Questkeeper',
    nameDe: 'Großer Aufgaben-Hüter',
    badgeName: 'Questkeeper Seal',
    badgeNameDe: 'Aufgaben-Siegel',
    desc: 'Finish 10 one-time To-Dos this week.',
    descDe: 'Schließe diese Woche 10 To-Dos ab.',
    target: 10,
    kind: 'todo',
    joinGold: 25,
    completionGold: 95,
    completionXP: 120,
    color: '#e4b77d',
    badgeId: 'quests',
  },
  {
    id: 'wc-clean-5',
    name: 'Iron Resolve Week',
    nameDe: 'Woche des Eisernen Willens',
    badgeName: 'Oath Flame Crest',
    badgeNameDe: 'Eidflammen-Wappen',
    desc: 'Finish 5 day rollovers resisting bad habits.',
    descDe: 'Schließe 5 Tageswechsel ohne Rückfall ab.',
    target: 5,
    kind: 'clean',
    joinGold: 25,
    completionGold: 120,
    completionXP: 150,
    bonusTreats: 2,
    color: '#73cea5',
    badgeId: 'streak',
  },
  {
    id: 'wc-boss-win',
    name: 'Weekly Wyrm Slayer',
    nameDe: 'Wochen-Drachentöter',
    badgeName: 'Wyrmslayer Medallion',
    badgeNameDe: 'Drachentöter-Medaillon',
    desc: 'Defeat the weekly Raid Boss.',
    descDe: 'Besiege den wöchentlichen Raid-Boss.',
    target: 1,
    kind: 'boss',
    joinGold: 30,
    completionGold: 140,
    completionXP: 180,
    bonusTreats: 3,
    color: '#e38496',
    badgeId: 'boss',
  },
  {
    id: 'wc-priority-a-7',
    name: 'Vanguard Striker',
    nameDe: 'Vorhut-Meister',
    badgeName: 'Vanguard Lance Crest',
    badgeNameDe: 'Vorhut-Lanzenwappen',
    desc: 'Complete 7 Priority-A quests this week.',
    descDe: 'Schließe diese Woche 7 Priorität-A-Quests ab.',
    target: 7,
    kind: 'priorityA',
    joinGold: 25,
    completionGold: 115,
    completionXP: 145,
    color: '#fb923c',
    badgeId: 'vanguard',
  },
  {
    id: 'wc-boss-dmg-260',
    name: 'Siege Breaker Campaign',
    nameDe: 'Belagerungs-Feldzug',
    badgeName: 'Warhammer Emblem',
    badgeNameDe: 'Kriegshammer-Emblem',
    desc: 'Deal 260 Boss DMG from quests this week.',
    descDe: 'Verursache diese Woche 260 Boss-Schaden durch Quests.',
    target: 260,
    kind: 'bossDmg',
    joinGold: 25,
    completionGold: 125,
    completionXP: 155,
    color: '#f87171',
    badgeId: 'champion',
  },
  {
    id: 'wc-explore-4',
    name: 'Cartographer Expedition',
    nameDe: 'Kartenzeichner-Expedition',
    badgeName: 'Wayfinder Compass Crest',
    badgeNameDe: 'Kompass-Wappen',
    desc: 'Scout or challenge 4 World Map regions this week.',
    descDe: 'Erkunde oder fordere diese Woche 4 Weltkarten-Regionen heraus.',
    target: 4,
    kind: 'explore',
    joinGold: 25,
    completionGold: 105,
    completionXP: 130,
    bonusTreats: 2,
    color: '#5ce09e',
    badgeId: 'explorer',
  },
  {
    id: 'wc-focus-100',
    name: 'Deep Focus Vigil',
    nameDe: 'Tiefe Fokus-Wacht',
    badgeName: 'Starlight Prism Seal',
    badgeNameDe: 'Sternenprisma-Siegel',
    desc: 'Accumulate 100 minutes in Focus Mode this week.',
    descDe: 'Sammle diese Woche 100 Minuten im Fokus-Modus.',
    target: 100,
    kind: 'focus',
    joinGold: 25,
    completionGold: 115,
    completionXP: 145,
    color: '#60a5fa',
    badgeId: 'mastery',
  },
];

export const CHALLENGES = [
  {
    id: 'focus',
    name: 'The Focus Trials',
    badgeName: 'Focus Emblem',
    desc: 'Complete 5 good habit check-offs.',
    target: 5,
    kind: 'habit',
    joinGold: 20,
    completionGold: 55,
    completionXP: 75,
    color: '#a48aff',
  },
  {
    id: 'quests',
    name: 'The Questkeeper',
    badgeName: 'Questkeeper Seal',
    desc: 'Finish 3 one-time To-Dos.',
    target: 3,
    kind: 'todo',
    joinGold: 20,
    completionGold: 45,
    completionXP: 60,
    color: '#e4b77d',
  },
  {
    id: 'streak',
    name: 'Seven-Day Oath',
    badgeName: 'Oath Flame Crest',
    desc: 'Finish daily rollover with a clean day 5 times.',
    target: 5,
    kind: 'clean',
    joinGold: 20,
    completionGold: 70,
    completionXP: 90,
    color: '#73cea5',
  },
  {
    id: 'boss',
    name: 'Wyrm Hunter',
    badgeName: 'Wyrmslayer Medallion',
    desc: 'Defeat 1 raid boss.',
    target: 1,
    kind: 'boss',
    joinGold: 20,
    completionGold: 65,
    completionXP: 90,
    color: '#e38496',
  },
] as const;

export const CITY_BUILDINGS = [
  { id: 'hall', name: 'Guild Hall', icon: '♜', desc: '+1 bonus Gold on completed quests per level', base: 35 },
  { id: 'forge', name: 'Moon Forge', icon: '⚒', desc: '+1 STR attribute per level', base: 30 },
  { id: 'library', name: 'Rune Library', icon: '✧', desc: '+1 INT & +2 XP per completed quest per level', base: 30 },
  { id: 'garden', name: 'Healing Garden', icon: '❀', desc: 'Restore +1 HP on clean day rollover per level', base: 25 },
] as const;

export const COSMETICS = [
  { id: 'frame-violet', name: 'Moonlit Frame', type: 'Frame' as const, cost: 45, icon: '✧', shop: 'Customization Shop' as const },
  { id: 'frame-gold', name: 'Royal Frame', type: 'Frame' as const, cost: 75, icon: '✦', shop: 'Customization Shop' as const },
  { id: 'frame-crimson', name: 'Crimson Ember Frame', type: 'Frame' as const, cost: 60, icon: '❖', shop: 'Customization Shop' as const },
  { id: 'frame-emerald', name: 'Verdant Jade Frame', type: 'Frame' as const, cost: 65, icon: '❈', shop: 'Customization Shop' as const },
  { id: 'badge-comet', name: 'Comet Crest', type: 'Badge' as const, cost: 45, icon: '✶', shop: 'Customization Shop' as const },
  { id: 'badge-halo', name: 'Golden Cherub Halo', type: 'Badge' as const, cost: 85, icon: '◎', shop: 'Customization Shop' as const },
  { id: 'badge-phoenix-spark', name: 'Ember Familiar Sparks', type: 'Badge' as const, cost: 95, icon: '✴', shop: 'Customization Shop' as const },
  { id: 'autumn-wisp', name: 'Harvest Wisp', type: 'Badge' as const, cost: 85, icon: '❧', shop: 'Seasonal Shop' as const, seasonal: 'fall' as SeasonTheme },
  { id: 'winter-crown', name: 'Frost Crown', type: 'Badge' as const, cost: 80, icon: '❄', shop: 'Seasonal Shop' as const, seasonal: 'christmas' as SeasonTheme },
  { id: 'time-rune', name: 'Ancient Rune', type: 'Frame' as const, cost: 140, icon: '◇', shop: 'Time Traveler Shop' as const },
  { id: 'frame-prism', name: 'Prismatic Astral Frame', type: 'Frame' as const, cost: 160, icon: '◈', shop: 'Time Traveler Shop' as const },
  { id: 'badge-chrono-orb', name: 'Chronos Astrolabe', type: 'Badge' as const, cost: 150, icon: '☼', shop: 'Time Traveler Shop' as const },
];

export const QUEST_SHOP = [
  {
    id: 'mystery-chest',
    name: "Merlin's Mystery Chest",
    cost: 100,
    desc: 'Unlock a random unowned gear item (or +1 Pet Egg & +35 XP if all gear owned)',
    category: 'Chest',
    featured: true,
    pinned: true,
  },
  {
    id: 'healing-elixir',
    name: 'Healing Elixir',
    cost: 28,
    desc: 'Restore 12 HP immediately',
    category: 'Potion',
    featured: true,
    pinned: false,
  },
  {
    id: 'pet-treats',
    name: '3x Pet Treats',
    cost: 15,
    desc: 'Feed your summoned pets to level them up',
    category: 'Companion',
    featured: true,
    pinned: false,
  },
  {
    id: 'bounty-writ',
    name: "Merlin's Bounty Writ",
    cost: 10,
    desc: 'Queue +10 Boss DMG and gain +6 XP immediately',
    category: 'Scroll',
    featured: true,
    pinned: false,
  },
  {
    id: 'scroll-damage',
    name: 'Attack Scroll',
    cost: 32,
    desc: 'Queue +15 boss damage for the next battle',
    category: 'Scroll',
    featured: false,
    pinned: false,
  },
  {
    id: 'mana-tonic',
    name: 'Mana Tonic',
    cost: 22,
    desc: 'Restore 8 MP immediately',
    category: 'Potion',
    featured: false,
    pinned: false,
  },
] as const;

export const PETS: { name: string; rarity: PetRarity; weight: number; color: string; sprite: PetSpriteId }[] = [
  // Common (48%)
  { name: 'Sprout Slime', rarity: 'Common', weight: 14, color: '#6fd8a8', sprite: 'slime' },
  { name: 'Pebble Crab', rarity: 'Common', weight: 12, color: '#e07a5f', sprite: 'crab' },
  { name: 'Acorn Squirrel', rarity: 'Common', weight: 11, color: '#cc8852', sprite: 'squirrel' },
  { name: 'Dewdrop Frog', rarity: 'Common', weight: 11, color: '#78cc66', sprite: 'frog' },
  // Uncommon (28%)
  { name: 'Moon Fox', rarity: 'Uncommon', weight: 8, color: '#cfa8fa', sprite: 'fox' },
  { name: 'Moss Tortoise', rarity: 'Uncommon', weight: 7, color: '#6eb583', sprite: 'tortoise' },
  { name: 'Lantern Moth', rarity: 'Uncommon', weight: 7, color: '#f2cc6b', sprite: 'moth' },
  { name: 'Shadow Cat', rarity: 'Uncommon', weight: 6, color: '#8683a8', sprite: 'cat' },
  // Rare (14%)
  { name: 'Rune Owl', rarity: 'Rare', weight: 5, color: '#75cde6', sprite: 'owl' },
  { name: 'Frost Bunny', rarity: 'Rare', weight: 5, color: '#b8e8ff', sprite: 'bunny' },
  { name: 'Clockwork Beetle', rarity: 'Rare', weight: 4, color: '#d9a452', sprite: 'beetle' },
  // Epic (8%)
  { name: 'Ember Pup', rarity: 'Epic', weight: 3, color: '#ff9d5c', sprite: 'pup' },
  { name: 'Abyssal Axolotl', rarity: 'Epic', weight: 3, color: '#f58eb8', sprite: 'axolotl' },
  { name: 'Storm Griffin', rarity: 'Epic', weight: 2, color: '#8fb2f5', sprite: 'griffin' },
  // Legendary (2%)
  { name: 'Astral Wyrmling', rarity: 'Legendary', weight: 1, color: '#f5d57a', sprite: 'wyrm' },
  { name: 'Solar Phoenix', rarity: 'Legendary', weight: 1, color: '#ff7447', sprite: 'phoenix' },
];

export const BOSSES: {
  name: string;
  subtitle: string;
  hp: number;
  color: string;
  art: BossArtKind;
}[] = [
  { name: 'THE HOLLOW WYRM', subtitle: 'The hunger beneath unfinished plans', hp: 230, color: '#ef4444', art: 'wyrm' },
  { name: 'KRAGOR THE IRONBOUND', subtitle: 'Horned colossus guarding broken oaths', hp: 250, color: '#fb923c', art: 'cyclops' },
  { name: 'MALAKOR THE PLAGUE-CROWNED', subtitle: 'Horned lich of emerald stagnation', hp: 280, color: '#4ade80', art: 'plaguelich' },
  { name: 'THE OBSIDIAN ARCHIVIST', subtitle: 'A keeper of unanswered promises', hp: 300, color: '#91a7e2', art: 'golem' },
  { name: 'THE NIGHTSHADE SOVEREIGN', subtitle: 'The shadow that grows when time is lost', hp: 320, color: '#a887d4', art: 'hydra' },
  { name: 'THE ASHEN TIMEKEEPER', subtitle: 'An undying lich who hoards wasted hours', hp: 350, color: '#64d2ff', art: 'lich' },
  { name: 'MORDRIN THE SKULLCALLER', subtitle: 'Arcane necromancer of fractured focus', hp: 380, color: '#c084fc', art: 'warlock' },
  { name: 'THE ABYSSAL LEVIATHAN', subtitle: 'Terror rising from tides of delay', hp: 400, color: '#38bdf8', art: 'kraken' },
  { name: 'NYX, THE SHADOWBLADE', subtitle: 'Abyssal phantom stalking hesitant minds', hp: 420, color: '#f43f5e', art: 'shadowblade' },
  { name: 'THE IRONWARD COLOSSUS', subtitle: 'Forged from broken routines and rust', hp: 450, color: '#fb923c', art: 'titan' },
  { name: 'THE ECLIPSE HARBINGER', subtitle: 'Phantom reaper of slipping resolve', hp: 490, color: '#e879f9', art: 'reaper' },
];

export const PRIORITY_CONFIG: Record<
  TaskPriority,
  { label: string; short: string; xpMult: number; goldMult: number; dmgMult: number; color: string; bg: string }
> = {
  A: {
    label: 'Priority A · High Impact',
    short: 'A',
    xpMult: 1.5,
    goldMult: 1.5,
    dmgMult: 1.6,
    color: '#fb923c',
    bg: 'rgba(251, 146, 60, 0.16)',
  },
  B: {
    label: 'Priority B · Standard',
    short: 'B',
    xpMult: 1.0,
    goldMult: 1.0,
    dmgMult: 1.0,
    color: '#60a5fa',
    bg: 'rgba(96, 165, 250, 0.14)',
  },
  C: {
    label: 'Priority C · Light',
    short: 'C',
    xpMult: 0.75,
    goldMult: 0.75,
    dmgMult: 0.75,
    color: '#9c9cb0',
    bg: 'rgba(156, 156, 176, 0.14)',
  },
};

export const LIFE_DOMAINS: LifeDomain[] = ['Knowledge', 'Strength', 'Discipline', 'Mindfulness'];

export const DOMAIN_META: Record<
  LifeDomain,
  { color: string; desc: string; examples: string }
> = {
  Knowledge: {
    color: '#60a5fa',
    desc: 'Reading, studying, writing, coding & deep learning.',
    examples: 'Study, Read, Course, Code',
  },
  Strength: {
    color: '#f87171',
    desc: 'Workouts, running, sports, mobility & physical vitality.',
    examples: 'Gym, Run, Pushups, Walk',
  },
  Discipline: {
    color: '#fbbf24',
    desc: 'Routines, chores, planning, budgeting & consistency.',
    examples: 'Clean, Plan, No Sugar, Budget',
  },
  Mindfulness: {
    color: '#5ce09e',
    desc: 'Meditation, journaling, sleep, breathwork & reflection.',
    examples: 'Meditate, Journal, Sleep',
  },
};

export type WorldMapId = 'map-1' | 'map-2' | 'map-3';

export interface WorldMapDef {
  id: WorldMapId;
  name: string;
  nameDe: string;
  subtitle: string;
  subtitleDe: string;
  levelRange: string;
  unlockReqLevel: number;
  unlockPrevRegionId?: string;
  accent: string;
}

export const WORLD_MAPS: WorldMapDef[] = [
  {
    id: 'map-1',
    name: 'I · Eldoria Valley',
    nameDe: 'I · Tal von Eldoria',
    subtitle: 'Pine forests, limestone keeps & the Obsidian Citadel',
    subtitleDe: 'Kiefernwälder, Kalksteinburgen & die Obsidian-Zitadelle',
    levelRange: 'Lv. 1–10',
    unlockReqLevel: 1,
    accent: '#5ce09e',
  },
  {
    id: 'map-2',
    name: 'II · Frostfang Archipelago',
    nameDe: 'II · Frostzahn-Archipel',
    subtitle: 'Storm-lashed glacial isles, shipwrecks & Valkyrie spires',
    subtitleDe: 'Sturmumtoste Eisinseln, Schiffswracks & Walküren-Zinnen',
    levelRange: 'Lv. 10–18',
    unlockReqLevel: 10,
    unlockPrevRegionId: 'obsidian-citadel',
    accent: '#38bdf8',
  },
  {
    id: 'map-3',
    name: 'III · Aetherium Rift',
    nameDe: 'III · Ätherium-Riss',
    subtitle: 'Shattered floating islands, star forges & the Eternity Apex',
    subtitleDe: 'Schwebende Kristallinseln, Sternenschmieden & Ewigkeitsspitze',
    levelRange: 'Lv. 18–26',
    unlockReqLevel: 18,
    unlockPrevRegionId: 'valkyrie-bastion',
    accent: '#c084fc',
  },
];

export interface WorldRegionDef {
  id: string;
  mapId: WorldMapId;
  name: string;
  biome: 'Forest' | 'Village' | 'Dungeon' | 'Castle' | 'Sanctuary' | 'Citadel';
  difficulty: 'Safe' | 'Guarded' | 'Perilous' | 'Deadly' | 'Mythic' | 'Abyssal';
  guardianName: string;
  guardianNameDe: string;
  desc: string;
  lore: string;
  reqLevel: number;
  reqChecks: number;
  reqFocusMin: number;
  reqBossWins: number;
  reqStreak?: number;
  reqStatSum?: number;
  reqDomainLv?: number;
  trialLabelEn: string;
  trialLabelDe: string;
  rewardXp: number;
  rewardGold: number;
  rewardEgg?: boolean;
  mapX: number;
  mapY: number;
  color: string;
}

export const WORLD_REGIONS: WorldRegionDef[] = [
  // MAP 1: ELDORIA VALLEY (Lv. 1–10)
  {
    id: 'whispering-woods',
    mapId: 'map-1',
    name: 'Whispering Woods',
    biome: 'Forest',
    difficulty: 'Safe',
    guardianName: 'Mossback Treant',
    guardianNameDe: 'Moosrücken-Baumwächter',
    desc: 'Sunlit pine trails where every lone adventurer tests their first daily rhythm.',
    lore: 'Ancient moss stones hum softly whenever you check off a habit at dawn.',
    reqLevel: 1,
    reqChecks: 0,
    reqFocusMin: 0,
    reqBossWins: 0,
    trialLabelEn: 'Starter Sanctuary',
    trialLabelDe: 'Start-Zuflucht',
    rewardXp: 25,
    rewardGold: 20,
    mapX: 16,
    mapY: 66,
    color: '#5ce09e',
  },
  {
    id: 'oakhaven-village',
    mapId: 'map-1',
    name: 'Oakhaven Village',
    biome: 'Village',
    difficulty: 'Guarded',
    guardianName: 'Rivergate Bandit',
    guardianNameDe: 'Flusstor-Wegelagerer',
    desc: 'A lantern-lit river port welcoming disciplined solo travelers.',
    lore: 'Timber workshops, river docks, and hearth smoke mark the heart of the valley.',
    reqLevel: 2,
    reqChecks: 5,
    reqFocusMin: 0,
    reqBossWins: 0,
    reqStreak: 2,
    trialLabelEn: '2-Day Habit Streak',
    trialLabelDe: '2-Tage-Streak',
    rewardXp: 45,
    rewardGold: 40,
    mapX: 34,
    mapY: 44,
    color: '#e8b84b',
  },
  {
    id: 'moss-catacombs',
    mapId: 'map-1',
    name: 'Moss Catacombs',
    biome: 'Dungeon',
    difficulty: 'Perilous',
    guardianName: 'Crypt Bone-Warden',
    guardianNameDe: 'Gruft-Knochenwächter',
    desc: 'Subterranean vaults where procrastination shadows ambush lone scouts.',
    lore: 'Torches flare brighter with every streak you defend in battle.',
    reqLevel: 4,
    reqChecks: 15,
    reqFocusMin: 0,
    reqBossWins: 1,
    reqStreak: 4,
    trialLabelEn: '4-Day Habit Streak',
    trialLabelDe: '4-Tage-Streak',
    rewardXp: 75,
    rewardGold: 60,
    rewardEgg: true,
    mapX: 52,
    mapY: 68,
    color: '#a78bfa',
  },
  {
    id: 'sunspire-keep',
    mapId: 'map-1',
    name: 'Sunspire Keep',
    biome: 'Castle',
    difficulty: 'Deadly',
    guardianName: 'Sunforged Sentinel',
    guardianNameDe: 'Sonnengeschmiedeter Wächter',
    desc: 'High limestone battlements guarding the arid eastern plateau.',
    lore: 'Only solo heroes tempered in gear and battle stats hold its banners.',
    reqLevel: 6,
    reqChecks: 28,
    reqFocusMin: 0,
    reqBossWins: 2,
    reqStatSum: 26,
    trialLabelEn: '26+ Total Hero Stats',
    trialLabelDe: '26+ Gesamt-Attribute',
    rewardXp: 105,
    rewardGold: 85,
    mapX: 68,
    mapY: 36,
    color: '#60a5fa',
  },
  {
    id: 'astral-observatory',
    mapId: 'map-1',
    name: 'Astral Observatory',
    biome: 'Sanctuary',
    difficulty: 'Mythic',
    guardianName: 'Starlight Automaton',
    guardianNameDe: 'Sternenlicht-Golem',
    desc: 'A snow-peaked crystal dome tuned to deep mastery and inner poise.',
    lore: 'Starlight lenses chart your skill-tree progress across the northern sky.',
    reqLevel: 8,
    reqChecks: 42,
    reqFocusMin: 0,
    reqBossWins: 3,
    reqDomainLv: 3,
    trialLabelEn: 'Any Skill Lv. 3+',
    trialLabelDe: 'Ein Skill Lv. 3+',
    rewardXp: 140,
    rewardGold: 110,
    rewardEgg: true,
    mapX: 84,
    mapY: 62,
    color: '#38bdf8',
  },
  {
    id: 'obsidian-citadel',
    mapId: 'map-1',
    name: 'Obsidian Citadel',
    biome: 'Citadel',
    difficulty: 'Abyssal',
    guardianName: 'Magma Dreadknight',
    guardianNameDe: 'Magma-Schreckensritter',
    desc: 'The volcanic throne where Raid Bosses forge their storms against solo champions.',
    lore: 'Its iron gates yield only to unwavering streaks, battle power, and boss victories.',
    reqLevel: 10,
    reqChecks: 60,
    reqFocusMin: 0,
    reqBossWins: 5,
    reqStreak: 7,
    reqStatSum: 42,
    trialLabelEn: '7-Day Streak & 42+ Stats',
    trialLabelDe: '7-Tage-Streak & 42+ Stats',
    rewardXp: 200,
    rewardGold: 160,
    rewardEgg: true,
    mapX: 86,
    mapY: 22,
    color: '#fb923c',
  },

  // MAP 2: FROSTFANG ARCHIPELAGO (Lv. 10–18)
  {
    id: 'frosthaven-port',
    mapId: 'map-2',
    name: 'Frosthaven Port',
    biome: 'Village',
    difficulty: 'Guarded',
    guardianName: 'Rimebeard Corsair',
    guardianNameDe: 'Reifbart-Korsar',
    desc: 'Ice-rimmed longship docks launching expeditions into the northern sea.',
    lore: 'Amber harbor lanterns burn night and day to guide returning heroes.',
    reqLevel: 10,
    reqChecks: 65,
    reqFocusMin: 0,
    reqBossWins: 5,
    reqStreak: 7,
    trialLabelEn: '7-Day Streak',
    trialLabelDe: '7-Tage-Streak',
    rewardXp: 210,
    rewardGold: 170,
    mapX: 16,
    mapY: 70,
    color: '#38bdf8',
  },
  {
    id: 'siren-strait',
    mapId: 'map-2',
    name: 'Siren Reef',
    biome: 'Dungeon',
    difficulty: 'Perilous',
    guardianName: 'Abyssal Reef Siren',
    guardianNameDe: 'Tiefseeriff-Sirene',
    desc: 'Shattered galleon hulls circling a roaring glacial whirlpool.',
    lore: 'Treasures from sunken guild fleets shimmer beneath the churning foam.',
    reqLevel: 12,
    reqChecks: 80,
    reqFocusMin: 0,
    reqBossWins: 6,
    reqStreak: 9,
    trialLabelEn: '9-Day Streak',
    trialLabelDe: '9-Tage-Streak',
    rewardXp: 245,
    rewardGold: 195,
    rewardEgg: true,
    mapX: 33,
    mapY: 42,
    color: '#60a5fa',
  },
  {
    id: 'glacier-spire',
    mapId: 'map-2',
    name: 'Glacier Spire',
    biome: 'Castle',
    difficulty: 'Deadly',
    guardianName: 'Frostforged Titan',
    guardianNameDe: 'Eisgeschmiedeter Titan',
    desc: 'Jagged blue ice battlements carved straight into a towering iceberg.',
    lore: 'Auroras ripple overhead whenever a hero breaks past 48 total stats.',
    reqLevel: 14,
    reqChecks: 95,
    reqFocusMin: 0,
    reqBossWins: 7,
    reqStatSum: 48,
    trialLabelEn: '48+ Total Hero Stats',
    trialLabelDe: '48+ Gesamt-Attribute',
    rewardXp: 280,
    rewardGold: 225,
    mapX: 50,
    mapY: 66,
    color: '#818cf8',
  },
  {
    id: 'tempest-lighthouse',
    mapId: 'map-2',
    name: 'Tempest Beacon',
    biome: 'Sanctuary',
    difficulty: 'Deadly',
    guardianName: 'Stormcaller Wraith',
    guardianNameDe: 'Sturmrufer-Gespenst',
    desc: 'A cliffside lightning tower piercing eternal blizzard squalls.',
    lore: 'Only masters of skill disciplines can steady the rune-beacon flame.',
    reqLevel: 15,
    reqChecks: 110,
    reqFocusMin: 0,
    reqBossWins: 8,
    reqDomainLv: 4,
    trialLabelEn: 'Any Skill Lv. 4+',
    trialLabelDe: 'Ein Skill Lv. 4+',
    rewardXp: 315,
    rewardGold: 250,
    mapX: 66,
    mapY: 34,
    color: '#facc15',
  },
  {
    id: 'wyrmbone-atoll',
    mapId: 'map-2',
    name: 'Wyrmbone Atoll',
    biome: 'Dungeon',
    difficulty: 'Mythic',
    guardianName: 'Glacial Sea Leviathan',
    guardianNameDe: 'Eismeer-Leviathan',
    desc: 'A volcanic hot-spring caldera ringed by the colossal ribs of an elder wyrm.',
    lore: 'Thermal vents melt the surrounding permafrost into steaming emerald pools.',
    reqLevel: 17,
    reqChecks: 130,
    reqFocusMin: 0,
    reqBossWins: 9,
    reqStreak: 11,
    reqStatSum: 58,
    trialLabelEn: '11d Streak & 58+ Stats',
    trialLabelDe: '11T Streak & 58+ Stats',
    rewardXp: 360,
    rewardGold: 290,
    rewardEgg: true,
    mapX: 83,
    mapY: 66,
    color: '#f472b6',
  },
  {
    id: 'valkyrie-bastion',
    mapId: 'map-2',
    name: 'Valkyrie Bastion',
    biome: 'Citadel',
    difficulty: 'Abyssal',
    guardianName: 'Valkyrie Shieldmaiden',
    guardianNameDe: 'Walküren-Schildmaid',
    desc: 'The frozen sky-fortress crowning the highest peak of Frostfang.',
    lore: 'Defeating its champion opens the dimensional rift to Aetherium.',
    reqLevel: 18,
    reqChecks: 150,
    reqFocusMin: 0,
    reqBossWins: 11,
    reqStreak: 13,
    reqStatSum: 66,
    trialLabelEn: '13d Streak & 66+ Stats',
    trialLabelDe: '13T Streak & 66+ Stats',
    rewardXp: 420,
    rewardGold: 340,
    rewardEgg: true,
    mapX: 85,
    mapY: 22,
    color: '#22d3ee',
  },

  // MAP 3: AETHERIUM RIFT (Lv. 18–26)
  {
    id: 'shattered-gate',
    mapId: 'map-3',
    name: 'Shattered Gate',
    biome: 'Sanctuary',
    difficulty: 'Perilous',
    guardianName: 'Riftbound Sentinel',
    guardianNameDe: 'Riss-Wächter',
    desc: 'Drifting amethyst islands tethered across a starlit dimensional chasm.',
    lore: 'Every completed habit anchors the glowing bridges beneath your boots.',
    reqLevel: 18,
    reqChecks: 160,
    reqFocusMin: 0,
    reqBossWins: 11,
    reqDomainLv: 5,
    trialLabelEn: 'Any Skill Lv. 5+',
    trialLabelDe: 'Ein Skill Lv. 5+',
    rewardXp: 440,
    rewardGold: 360,
    mapX: 17,
    mapY: 66,
    color: '#c084fc',
  },
  {
    id: 'starforge-crucible',
    mapId: 'map-3',
    name: 'Starforge Crucible',
    biome: 'Castle',
    difficulty: 'Deadly',
    guardianName: 'Solar Anvil Colossus',
    guardianNameDe: 'Sonnenamboss-Koloss',
    desc: 'Molten cosmic iron rivers fueling ancient celestial smithies.',
    lore: 'Relics forged in starfire echo the strength of your toughest battle stats.',
    reqLevel: 20,
    reqChecks: 185,
    reqFocusMin: 0,
    reqBossWins: 13,
    reqStatSum: 72,
    trialLabelEn: '72+ Total Hero Stats',
    trialLabelDe: '72+ Gesamt-Attribute',
    rewardXp: 490,
    rewardGold: 400,
    mapX: 34,
    mapY: 36,
    color: '#fb923c',
  },
  {
    id: 'chrono-labyrinth',
    mapId: 'map-3',
    name: 'Chrono Labyrinth',
    biome: 'Dungeon',
    difficulty: 'Mythic',
    guardianName: 'Timeless Brass Warden',
    guardianNameDe: 'Zeitloser Messingwächter',
    desc: 'Rotating golden clockwork rings suspended above an endless nebula.',
    lore: 'Lost hours become deadly traps unless your streak cuts straight through.',
    reqLevel: 22,
    reqChecks: 210,
    reqFocusMin: 0,
    reqBossWins: 15,
    reqStreak: 15,
    trialLabelEn: '15-Day Habit Streak',
    trialLabelDe: '15-Tage-Streak',
    rewardXp: 540,
    rewardGold: 440,
    rewardEgg: true,
    mapX: 52,
    mapY: 68,
    color: '#eab949',
  },
  {
    id: 'void-observatory',
    mapId: 'map-3',
    name: 'Void Singularity',
    biome: 'Sanctuary',
    difficulty: 'Mythic',
    guardianName: 'Null Horizon Weaver',
    guardianNameDe: 'Horizont-Weber',
    desc: 'A ring of obsidian pylons orbiting a radiant violet singularity.',
    lore: 'True focus bends gravity itself; only disciplined minds walk unscathed.',
    reqLevel: 23,
    reqChecks: 235,
    reqFocusMin: 0,
    reqBossWins: 17,
    reqDomainLv: 6,
    trialLabelEn: 'Any Skill Lv. 6+',
    trialLabelDe: 'Ein Skill Lv. 6+',
    rewardXp: 590,
    rewardGold: 480,
    mapX: 68,
    mapY: 34,
    color: '#a78bfa',
  },
  {
    id: 'eclipse-throne',
    mapId: 'map-3',
    name: 'Eclipse Throne',
    biome: 'Citadel',
    difficulty: 'Abyssal',
    guardianName: 'Eclipse Archon',
    guardianNameDe: 'Finsternis-Archon',
    desc: 'Crimson-lit fortress floating beside a burning solar corona.',
    lore: 'Legends say its obsidian halls test every ounce of discipline you have built.',
    reqLevel: 25,
    reqChecks: 260,
    reqFocusMin: 0,
    reqBossWins: 19,
    reqStreak: 18,
    reqStatSum: 82,
    trialLabelEn: '18d Streak & 82+ Stats',
    trialLabelDe: '18T Streak & 82+ Stats',
    rewardXp: 650,
    rewardGold: 530,
    mapX: 83,
    mapY: 66,
    color: '#f43f5e',
  },
  {
    id: 'eternity-apex',
    mapId: 'map-3',
    name: 'Eternity Apex',
    biome: 'Citadel',
    difficulty: 'Abyssal',
    guardianName: 'Aetherion, Sovereign of Time',
    guardianNameDe: 'Aetherion, Herr der Zeit',
    desc: 'The luminous crown of Arcana overlooking every realm and timeline.',
    lore: 'Only heroes of unbroken mastery stand victorious at the apex of the rift.',
    reqLevel: 26,
    reqChecks: 300,
    reqFocusMin: 0,
    reqBossWins: 22,
    reqStreak: 21,
    reqStatSum: 92,
    trialLabelEn: '21d Streak & 92+ Stats',
    trialLabelDe: '21T Streak & 92+ Stats',
    rewardXp: 800,
    rewardGold: 650,
    rewardEgg: true,
    mapX: 86,
    mapY: 22,
    color: '#fde047',
  },
];

export interface SkillNodeDef {
  id: string;
  domain: LifeDomain;
  tier: 1 | 2 | 3;
  name: string;
  effect: string;
  cost: number;
  requires?: string;
}

export const SKILL_TREE_NODES: SkillNodeDef[] = [
  { id: 'know-1', domain: 'Knowledge', tier: 1, name: "Scholar's Spark", effect: '+15% XP from completed quests', cost: 1 },
  { id: 'know-2', domain: 'Knowledge', tier: 2, name: 'Arcane Flow', effect: '+2 INT & +1 MP per habit check', cost: 1, requires: 'know-1' },
  { id: 'know-3', domain: 'Knowledge', tier: 3, name: 'Master Thesis', effect: '+4 XP on Priority A & B quests', cost: 2, requires: 'know-2' },

  { id: 'str-1', domain: 'Strength', tier: 1, name: 'Iron Form', effect: '+3 Boss DMG per completed quest', cost: 1 },
  { id: 'str-2', domain: 'Strength', tier: 2, name: 'Titan Grip', effect: '+2 STR & +30% Special Attack DMG', cost: 1, requires: 'str-1' },
  { id: 'str-3', domain: 'Strength', tier: 3, name: 'Dragonbreaker', effect: '+8 Boss DMG on every quest', cost: 2, requires: 'str-2' },

  { id: 'disc-1', domain: 'Discipline', tier: 1, name: 'Steady Pace', effect: '+2 Gold per completed quest', cost: 1 },
  { id: 'disc-2', domain: 'Discipline', tier: 2, name: 'Ironclad Will', effect: '+2 DEF & block 2 missed-habit DMG', cost: 1, requires: 'disc-1' },
  { id: 'disc-3', domain: 'Discipline', tier: 3, name: 'Unbroken Oath', effect: '+25% Gold from Daily Board & Bosses', cost: 2, requires: 'disc-2' },

  { id: 'mind-1', domain: 'Mindfulness', tier: 1, name: 'Calm Breath', effect: '+2 HP healed on clean day rollover', cost: 1 },
  { id: 'mind-2', domain: 'Mindfulness', tier: 2, name: 'Deep Presence', effect: '+2 XP per quest & +1 AGI', cost: 1, requires: 'mind-1' },
  { id: 'mind-3', domain: 'Mindfulness', tier: 3, name: 'Inner Sanctuary', effect: 'Bad habit slips deal 3 HP instead of 5', cost: 2, requires: 'mind-2' },
];

export const HOME_ROOMS: {
  id: HomeRoomId;
  name: string;
  desc: string;
  baseCost: number;
  maxLevel: number;
}[] = [
  { id: 'living', name: 'Hearth', desc: '+2 Gold per completed quest per level', baseCost: 40, maxLevel: 5 },
  { id: 'library', name: 'Study Library', desc: '+2 XP per completed quest per level', baseCost: 45, maxLevel: 5 },
  { id: 'training', name: 'Training Room', desc: '+1 STR & +2 Boss DMG per level', baseCost: 45, maxLevel: 5 },
  { id: 'garden', name: 'Herb Garden', desc: 'Restore +1 HP on clean day rollover per level', baseCost: 35, maxLevel: 5 },
  { id: 'trophy', name: 'Trophy Alcove', desc: '+1 DEF per level (+1 All Stats at Lv. 3+)', baseCost: 50, maxLevel: 5 },
  { id: 'basement', name: 'Alchemist Cellar', desc: '+1 AGI, +2 Boss DMG & +1 MP clean day per level', baseCost: 45, maxLevel: 5 },
];

export const HOME_FURNITURE: {
  id: string;
  name: string;
  room: HomeRoomId;
  cost: number;
  perk: string;
}[] = [
  { id: 'oak-hearth', name: 'Crackling Hearth', room: 'living', cost: 45, perk: '+1 HP healed on clean days' },
  { id: 'woven-rug', name: 'Embroidered Tapestry Rug', room: 'living', cost: 55, perk: '+2 Gold on Daily Board bonus' },
  { id: 'scholar-desk', name: 'Rune-Carved Desk', room: 'library', cost: 60, perk: '+1 INT permanently' },
  { id: 'star-telescope', name: 'Brass Astrolabe', room: 'library', cost: 85, perk: '+15% Quest XP' },
  { id: 'iron-dummy', name: 'Sparring Automaton', room: 'training', cost: 65, perk: '+3 Boss DMG per quest' },
  { id: 'moon-planter', name: 'Moonflower Planter', room: 'garden', cost: 50, perk: '+1 AGI permanently' },
  { id: 'barrel-rack', name: 'Oak Reserve Barrels', room: 'basement', cost: 50, perk: '+2 Gold on Daily Board bonus' },
  { id: 'alchemy-cauldron', name: 'Bubbling Alchemy Cauldron', room: 'basement', cost: 65, perk: '+3 MP restored on clean days' },
];

export const HOME_TROPHIES: Record<string, { name: string; nameDe?: string; desc: string; descDe?: string; color: string }> = {
  'first-weekly-boss': {
    name: 'Warden Banner',
    nameDe: 'Wächter-Banner',
    desc: 'Defeated or survived your first Weekly Boss.',
    descDe: 'Deinen ersten Wochen-Boss bekämpft oder bezwungen.',
    color: '#fb923c',
  },
  'boss-slayer': {
    name: 'Wyrmfang Crest',
    nameDe: 'Drachenzahn-Wappen',
    desc: 'Vanquished a Raid Boss.',
    descDe: 'Einen Raid-Boss bezwungen.',
    color: '#e25f5f',
  },
  'focus-adept': {
    name: 'Hourglass Relic',
    nameDe: 'Stundenglas-Relikt',
    desc: 'Completed 25 Habits & To-Dos.',
    descDe: '25 Gewohnheiten & To-Dos abgeschlossen.',
    color: '#60a5fa',
  },
  'world-explorer': {
    name: 'Cartographer Compass',
    nameDe: 'Kartographen-Kompass',
    desc: 'Explored 3 regions of the RPG World.',
    descDe: '3 Regionen der Weltkarte erkundet.',
    color: '#5ce09e',
  },
  'board-master': {
    name: 'Golden Seal',
    nameDe: 'Goldenes Siegel',
    desc: 'Completed a full Daily Quest Board.',
    descDe: 'Ein komplettes Tagesbrett abgeschlossen.',
    color: '#e8b84b',
  },
  'eldoria-vanquisher': {
    name: 'Crimson Wyrm Skull',
    nameDe: 'Purpur-Drachenschädel',
    desc: 'Completed Story Arc I: Chronicle of Eldoria Valley.',
    descDe: 'Story-Kampagne I: Chronik von Eldoria abgeschlossen.',
    color: '#ef4444',
  },
  'frostfang-conqueror': {
    name: 'Skullcaller Crown',
    nameDe: 'Schädelrufer-Krone',
    desc: 'Completed Story Arc II: Storms of Frostfang.',
    descDe: 'Story-Kampagne II: Stürme des Frostzahns abgeschlossen.',
    color: '#38bdf8',
  },
  'aetherium-sovereign': {
    name: 'Eclipse Scythe Crest',
    nameDe: 'Finsternis-Sensenwappen',
    desc: 'Completed Story Arc III: The Aetherium Eclipse.',
    descDe: 'Story-Kampagne III: Die Ätherium-Finsternis abgeschlossen.',
    color: '#e879f9',
  },
};

export const STORY_ARCS: StoryArcDef[] = [
  {
    id: 'map-1',
    chapterNumeral: 'I',
    titleEn: 'Chronicle of Eldoria Valley',
    titleDe: 'Chronik des Tals von Eldoria',
    summaryEn: 'Three warlords threaten the valley from the Moss Catacombs to the Obsidian Citadel.',
    summaryDe: 'Drei Kriegsherren bedrohen das Tal von den Moos-Katakomben bis zur Obsidian-Zitadelle.',
    rewardXp: 140,
    rewardGold: 120,
    rewardEggs: 1,
    rewardTrophyId: 'eldoria-vanquisher',
    victoryTitleEn: 'Eldoria Valley Liberated',
    victoryTitleDe: 'Das Tal von Eldoria ist befreit',
    victoryMerlinEn:
      'Magnificent! As Ignis falls into the Obsidian Citadel’s embers, the pine winds of Eldoria clear at last. Take this Crimson Wyrm Skull for your Trophy Alcove — and prepare your sails for Frostfang.',
    victoryMerlinDe:
      'Großartig! Als Ignis in der Glut der Obsidian-Zitadelle fällt, klaren die Wälder von Eldoria endlich auf. Nimm diesen Purpur-Drachenschädel für deine Trophäennische — bald rufen die Stürme von Frostzahn!',
    stages: [
      {
        id: 'arc1-cyclops',
        regionId: 'moss-catacombs',
        bossName: 'KRAGOR THE IRONBOUND',
        bossSubtitleEn: 'Horned Cyclops blocking the Moss Catacombs',
        bossSubtitleDe: 'Gehörnter Zyklop der Moos-Katakomben',
        hp: 210,
        color: '#fb923c',
        art: 'cyclops',
        mechanic: 'priority-a-armor',
        cutsceneTitleEn: 'Chapter I · The Brute at the Gate',
        cutsceneTitleDe: 'Kapitel I · Der Koloss am Tor',
        merlinTextEn:
          'Welcome to Eldoria’s campaign! Kragor the Ironbound wears heavy iron pauldrons that blunt casual strikes. Prioritize your most important Priority-A quests to shatter his vanguard armor for double damage!',
        merlinTextDe:
          'Willkommen in der Eldoria-Kampagne! Kragor trägt schwere Eisenschultern, die leichte Treffer abfangen. Priorität-A-Quests durchbrechen seine Rüstung und verursachen doppelten Schaden!',
      },
      {
        id: 'arc1-plaguelich',
        regionId: 'sunspire-keep',
        bossName: 'MALAKOR THE PLAGUE-CROWNED',
        bossSubtitleEn: 'Emerald-flame Lich haunting Sunspire Keep',
        bossSubtitleDe: 'Grünflammen-Lich der Sonnenspitzen-Festung',
        hp: 270,
        color: '#4ade80',
        art: 'plaguelich',
        mechanic: 'focus-ward',
        cutsceneTitleEn: 'Chapter I · The Emerald Ward',
        cutsceneTitleDe: 'Kapitel I · Der Smaragd-Bann',
        merlinTextEn:
          'Kragor has fallen, yet emerald fires now burn atop Sunspire Keep! Malakor shields himself with a Focus Ward — complete Focus Sessions (Timer) to strike through his barrier with 2.2× arcane damage.',
        merlinTextDe:
          'Kragor ist gefallen, doch über der Sonnenspitzen-Festung lodern grüne Flammen! Malakor hüllt sich in einen Fokus-Schild — nutze Fokus-Sitzungen, um seine Barriere mit 2,2× Schaden zu sprengen.',
      },
      {
        id: 'arc1-wyrm',
        regionId: 'obsidian-citadel',
        bossName: 'IGNIS, THE HOLLOW WYRM',
        bossSubtitleEn: 'Winged Sovereign of the Obsidian Citadel',
        bossSubtitleDe: 'Geflügelter Drache der Obsidian-Zitadelle',
        hp: 340,
        color: '#ef4444',
        art: 'wyrm',
        mechanic: 'domain-resonance',
        mechanicDomain: 'Strength',
        cutsceneTitleEn: 'Chapter I Finale · Wings Over Obsidian',
        cutsceneTitleDe: 'Kapitel-I-Finale · Schwingen über Obsidian',
        merlinTextEn:
          'At last, the Obsidian Citadel opens before us! Ignis feeds on stagnation — channel your Strength domain quests for 2× resonant strikes, slay the wyrm, and claim Eldoria’s trophy for your cottage.',
        merlinTextDe:
          'Endlich liegt die Obsidian-Zitadelle vor uns! Ignis nährt sich von Trägheit — nutze Quests aus dem Bereich Stärke für 2× Resonanzschaden und erobere die Trophäe für dein Zuhause!',
      },
    ],
  },
  {
    id: 'map-2',
    chapterNumeral: 'II',
    titleEn: 'Storms of Frostfang',
    titleDe: 'Stürme des Frostzahns',
    summaryEn: 'Sail the glacial isles to break the Sea Leviathan, Timekeeper Lich & Skullcaller.',
    summaryDe: 'Segle durch das Eis-Archipel gegen Leviathan, Zeit-Lich und Schädelrufer.',
    rewardXp: 230,
    rewardGold: 200,
    rewardEggs: 1,
    rewardTrophyId: 'frostfang-conqueror',
    victoryTitleEn: 'Frostfang Archipelago Pacified',
    victoryTitleDe: 'Frostzahn-Archipel bezwungen',
    victoryMerlinEn:
      'Remarkable discipline, hero! Mordrin’s floating skull aura shatters across the northern aurora. Display the Skullcaller Crown proudly at home — only the Aetherium Rift remains.',
    victoryMerlinDe:
      'Beeindruckende Disziplin! Mordrins schwebende Schädel-Aura zerbricht unter dem Nordlicht. Stelle die Schädelrufer-Krone stolz in deiner Trophäennische aus — nun wartet nur noch der Ätherium-Riss.',
    stages: [
      {
        id: 'arc2-kraken',
        regionId: 'siren-strait',
        bossName: 'VEXIS OF THE ABYSSAL REEF',
        bossSubtitleEn: 'Leviathan stirring whirlpools in Siren Reef',
        bossSubtitleDe: 'Tiefsee-Leviathan im Sirenenriff',
        hp: 380,
        color: '#38bdf8',
        art: 'kraken',
        mechanic: 'clean-oath',
        cutsceneTitleEn: 'Chapter II · Tides of Temptation',
        cutsceneTitleDe: 'Kapitel II · Gezeiten der Versuchung',
        merlinTextEn:
          'Welcome to Frostfang! Beneath Siren Reef lurks Vexis, drawn to impulsive slips. Every clean day where you resist bad habits unleashes a massive +14 Boss DMG purification wave upon it!',
        merlinTextDe:
          'Willkommen im Frostzahn-Archipel! Unter dem Sirenenriff lauert Vexis. Jeder saubere Tag ohne Rückfall entfesselt bei der Auswertung eine +14 Boss-Schaden Läuterungswelle!',
      },
      {
        id: 'arc2-lich',
        regionId: 'glacier-spire',
        bossName: 'AURELIUS, ASHEN TIMEKEEPER',
        bossSubtitleEn: 'Glacial Lich freezing hours in Glacier Spire',
        bossSubtitleDe: 'Frost-Lich der Gletscherspitze',
        hp: 440,
        color: '#60a5fa',
        art: 'lich',
        mechanic: 'routine-sync',
        cutsceneTitleEn: 'Chapter II · The Frozen Hourglass',
        cutsceneTitleDe: 'Kapitel II · Das gefrorene Stundenglas',
        merlinTextEn:
          'Atop Glacier Spire, Aurelius freezes wasted afternoons in solid ice. Chain your Morning, Day, and Evening habits into Routine Combos to deal devastating 2.2× temporal surges!',
        merlinTextDe:
          'Auf der Gletscherspitze friert Aurelius ungenutzte Stunden ein. Schließe Morgen-, Tages- und Abend-Routinen als Kombo ab, um vernichtende 2,2× Zeitschläge zu landen!',
      },
      {
        id: 'arc2-warlock',
        regionId: 'valkyrie-bastion',
        bossName: 'MORDRIN THE SKULLCALLER',
        bossSubtitleEn: 'Necro-Warlock commanding Valkyrie Bastion',
        bossSubtitleDe: 'Nekro-Hexenmeister der Walküren-Bastion',
        hp: 510,
        color: '#c084fc',
        art: 'warlock',
        mechanic: 'focus-ward',
        cutsceneTitleEn: 'Chapter II Finale · The Bastion Summit',
        cutsceneTitleDe: 'Kapitel-II-Finale · Gipfel der Bastion',
        merlinTextEn:
          'Only Mordrin stands between us and the dimensional rift! His phantom skull shields him against scattered effort — lock in deep Focus Sessions to pierce his veil and claim Frostfang’s Crown.',
        merlinTextDe:
          'Nur Mordrin steht noch zwischen uns und dem Dimensionsriss! Sein Geisterschädel wehrt halbe Sachen ab — tiefgehende Fokus-Sitzungen durchbrechen seinen Schleier für 2,2× Schaden.',
      },
    ],
  },
  {
    id: 'map-3',
    chapterNumeral: 'III',
    titleEn: 'The Aetherium Eclipse',
    titleDe: 'Die Ätherium-Finsternis',
    summaryEn: 'Ascend the astral islands to face the Shadowblade, Ironward Colossus & Eclipse Harbinger.',
    summaryDe: 'Steige zu den Äther-Inseln auf gegen Schattenklinge, Eisenkoloss und Finsternis-Schnitter.',
    rewardXp: 360,
    rewardGold: 300,
    rewardEggs: 2,
    rewardTrophyId: 'aetherium-sovereign',
    victoryTitleEn: 'Master of the Aetherium Rift',
    victoryTitleDe: 'Meister des Ätherium-Risses',
    victoryMerlinEn:
      'Legendary! The Eclipse Harbinger dissolves into starlight at Eternity Apex. Your name echoes across every realm, and the Eclipse Scythe Crest gleams forever in your sanctuary.',
    victoryMerlinDe:
      'Legendär! Der Finsternis-Schnitter löst sich auf der Ewigkeitsspitze in Sternenlicht auf. Dein Name hallt durch alle Reiche, und das Finsternis-Sensenwappen schmückt für immer dein Heim.',
    stages: [
      {
        id: 'arc3-shadowblade',
        regionId: 'chrono-labyrinth',
        bossName: 'NYX, THE SHADOWBLADE',
        bossSubtitleEn: 'Abyssal assassin lurking in the Chrono Labyrinth',
        bossSubtitleDe: 'Schatten-Assassinin des Zeit-Labyrinths',
        hp: 560,
        color: '#f43f5e',
        art: 'shadowblade',
        mechanic: 'priority-a-armor',
        cutsceneTitleEn: 'Chapter III · Blade in the Starlight',
        cutsceneTitleDe: 'Kapitel III · Klinge im Sternenlicht',
        merlinTextEn:
          'The Aetherium Rift warps every careless habit! Nyx strikes from the blind spots of procrastination. Only decisive Priority-A quests pin down her shadow-cloak for double damage!',
        merlinTextDe:
          'Der Ätherium-Riss bestraft Zögern! Nyx lauert im Schatten aufgeschobener Aufgaben. Nur entschlossene Priorität-A-Quests nageln ihren Umhang fest und treffen doppelt so hart!',
      },
      {
        id: 'arc3-titan',
        regionId: 'eclipse-throne',
        bossName: 'VULKAN, IRONWARD COLOSSUS',
        bossSubtitleEn: 'Molten siege titan upon the Eclipse Throne',
        bossSubtitleDe: 'Geschmolzener Belagerungskoloss des Finsternis-Throns',
        hp: 640,
        color: '#fb923c',
        art: 'titan',
        mechanic: 'domain-resonance',
        mechanicDomain: 'Discipline',
        cutsceneTitleEn: 'Chapter III · Forge of the Eclipse',
        cutsceneTitleDe: 'Kapitel III · Schmiede der Finsternis',
        merlinTextEn:
          'Vulkan’s furnace armor is tempered by chaos. Bring unshakeable Discipline quests to resonate with his core and melt his defenses at 2× power!',
        merlinTextDe:
          'Vulkans Glutpanzer besteht aus reinem Chaos. Quests aus dem Bereich Disziplin bringen seinen Kern ins Wanken und treffen mit 2× Kraft!',
      },
      {
        id: 'arc3-reaper',
        regionId: 'eternity-apex',
        bossName: 'MALVUS, ECLIPSE HARBINGER',
        bossSubtitleEn: 'Scythe-bearing reaper crowning Eternity Apex',
        bossSubtitleDe: 'Sensenträger auf der Ewigkeitsspitze',
        hp: 750,
        color: '#e879f9',
        art: 'reaper',
        mechanic: 'focus-ward',
        cutsceneTitleEn: 'Grand Finale · The Scythe at Eternity’s Edge',
        cutsceneTitleDe: 'Großes Finale · Die Sense am Rand der Ewigkeit',
        merlinTextEn:
          'The final trial awaits at Eternity Apex! Malvus wields the astral rune-scythe against every fractured mind. Anchor yourself in deep Focus Sessions and Priority-A mastery to end the Eclipse once and for all!',
        merlinTextDe:
          'Die letzte Prüfung auf der Ewigkeitsspitze! Malvus führt die arkane Runensense gegen zerstreute Geister. Ankere dich in tiefen Fokus-Sitzungen, um die Finsternis endgültig zu brechen!',
      },
    ],
  },
];

export interface HomeMasterworkDef {
  id: string;
  name: string;
  nameDe: string;
  desc: string;
  descDe: string;
  cost: number;
  color: string;
}

export const HOME_MASTERWORKS: HomeMasterworkDef[] = [
  {
    id: 'leyline-foundation',
    name: 'Leyline Rune Foundation',
    nameDe: 'Leylinien-Runenfundament',
    desc: '+2 All Stats & +10 Boss DMG permanently',
    descDe: '+2 Alle Attribute & +10 Boss-Schaden dauerhaft',
    cost: 160,
    color: '#38bdf8',
  },
  {
    id: 'celestial-spire',
    name: 'Observatory Crystal Spire',
    nameDe: 'Kristallturm-Observatorium',
    desc: '+5 XP per quest & +2 INT permanently',
    descDe: '+5 XP pro Quest & +2 INT dauerhaft',
    cost: 200,
    color: '#c084fc',
  },
  {
    id: 'phoenix-hearthstone',
    name: 'Phoenix Hearth Crest',
    nameDe: 'Phönix-Herdfeuer',
    desc: '+5 Gold per quest & +3 HP clean day heal',
    descDe: '+5 Gold pro Quest & +3 HP Heilung am sauberen Tag',
    cost: 220,
    color: '#fb923c',
  },
  {
    id: 'moonlight-greenhouse',
    name: 'Moonlight Conservatory',
    nameDe: 'Mondlicht-Wintergarten',
    desc: '+20% Quest XP & +4 MP clean day restore',
    descDe: '+20% Quest-XP & +4 MP Regeneration am sauberen Tag',
    cost: 240,
    color: '#5ce09e',
  },
  {
    id: 'grand-vault',
    name: 'Astral Treasury Vault',
    nameDe: 'Astrale Schatzkammer',
    desc: '+12 Boss DMG & +15 Board Gold bonus',
    descDe: '+12 Boss-Schaden & +15 Tagesbrett-Goldbonus',
    cost: 280,
    color: '#e8b84b',
  },
];

export const WEEKLY_BOSSES = [
  { name: 'THE IRON LEVIATHAN', title: 'Breaker of Routines', baseHp: 350, color: '#e05f72', art: 'wyrm' as const },
  { name: 'THE CHRONO WARDEN', title: 'Lord of Drifting Hours', baseHp: 420, color: '#60a5fa', art: 'golem' as const },
  { name: 'THE ECLIPSE HYDRA', title: 'Threefold Shadow of Doubt', baseHp: 500, color: '#a78bfa', art: 'hydra' as const },
];

export type RankShieldShape =
  | 'classic'
  | 'notched'
  | 'faceted'
  | 'winged'
  | 'crowned'
  | 'spired'
  | 'imperial'
  | 'cosmic';

export type RankCoreKind =
  | 'ember'
  | 'rune'
  | 'spark'
  | 'fissure'
  | 'crystal'
  | 'orb'
  | 'star'
  | 'prism'
  | 'solar'
  | 'nova'
  | 'hourglass'
  | 'crown'
  | 'aurora'
  | 'eternal';

export interface RankDef {
  id: string;
  tierNumeral: string;
  nameEn: string;
  nameDe: string;
  minXp: number;
  descEn: string;
  descDe: string;
  accentHex: string;
  frameLight: string;
  frameDark: string;
  innerBg: string;
  coreHex: string;
  coreBright: string;
  shape: RankShieldShape;
  core: RankCoreKind;
  shardCount: number;
  perks: {
    xpMult: number; // e.g., 1.15 = +15% Quest XP
    goldBonus: number; // flat Gold added per quest
    bossDmgMult: number; // e.g., 1.18 = +18% Boss DMG
    focusXpMult: number; // e.g., 1.15 = +15% Focus XP
    rolloverBlock: number; // DMG blocked on missed rollover
    cleanHealHp: number; // HP healed on clean day
  };
  promotionReward: {
    stats: Partial<StatBlock>;
    gold: number;
    xp: number;
  };
}

export const RANKS: RankDef[] = [
  {
    id: 'wanderer',
    tierNumeral: 'I',
    nameEn: 'Wanderer',
    nameDe: 'Wanderer',
    minXp: 0,
    descEn: 'A lone traveler stepping onto the stone road of discipline. Every checked quest kindles your first seal.',
    descDe: 'Ein einsamer Reisender am Beginn des Pfades. Jede erledigte Gewohnheit entfacht dein erstes Siegel.',
    accentHex: '#94a3b8',
    frameLight: '#7c8594',
    frameDark: '#393e47',
    innerBg: '#16181f',
    coreHex: '#64748b',
    coreBright: '#cbd5e1',
    shape: 'classic',
    core: 'ember',
    shardCount: 0,
    perks: { xpMult: 1.0, goldBonus: 0, bossDmgMult: 1.0, focusXpMult: 1.0, rolloverBlock: 0, cleanHealHp: 0 },
    promotionReward: { stats: {}, gold: 0, xp: 0 },
  },
  {
    id: 'novice',
    tierNumeral: 'II',
    nameEn: 'Novice',
    nameDe: 'Novize',
    minXp: 300,
    descEn: 'Your daily oath has taken root. Brass runes awaken along the rim of your shield.',
    descDe: 'Dein täglicher Schwur schlägt Wurzeln. Bronzerunen erwachen auf dem Rand deines Schildes.',
    accentHex: '#d99b52',
    frameLight: '#b8834b',
    frameDark: '#593c20',
    innerBg: '#1c1612',
    coreHex: '#d97706',
    coreBright: '#fde68a',
    shape: 'classic',
    core: 'rune',
    shardCount: 2,
    perks: { xpMult: 1.0, goldBonus: 1, bossDmgMult: 1.05, focusXpMult: 1.0, rolloverBlock: 0, cleanHealHp: 0 },
    promotionReward: { stats: { str: 1, def: 1 }, gold: 35, xp: 40 },
  },
  {
    id: 'apprentice',
    tierNumeral: 'III',
    nameEn: 'Apprentice',
    nameDe: 'Lehrling',
    minXp: 1000,
    descEn: 'Tempered in early streaks, you channel steady arcane sparks into every quest.',
    descDe: 'Gestählt durch erste Serien leitest du beständige Funken in jede Aufgabe.',
    accentHex: '#2dd4bf',
    frameLight: '#5a8f88',
    frameDark: '#23423f',
    innerBg: '#101d1d',
    coreHex: '#14b8a6',
    coreBright: '#99f6e4',
    shape: 'notched',
    core: 'spark',
    shardCount: 3,
    perks: { xpMult: 1.05, goldBonus: 1, bossDmgMult: 1.08, focusXpMult: 1.0, rolloverBlock: 0, cleanHealHp: 0 },
    promotionReward: { stats: { int: 1, agi: 1 }, gold: 60, xp: 75 },
  },
  {
    id: 'initiate',
    tierNumeral: 'IV',
    nameEn: 'Initiate',
    nameDe: 'Eingeweihter',
    minXp: 2500,
    descEn: 'Jade steel reinforces your resolve, blunting slip penalties and sharpening focus.',
    descDe: 'Jadestahl stärkt deine Entschlossenheit, dämpft Rückschläge und schärft deinen Geist.',
    accentHex: '#4ade80',
    frameLight: '#5c9c74',
    frameDark: '#214530',
    innerBg: '#0f1c15',
    coreHex: '#22c55e',
    coreBright: '#bbf7d0',
    shape: 'notched',
    core: 'fissure',
    shardCount: 4,
    perks: { xpMult: 1.08, goldBonus: 1, bossDmgMult: 1.1, focusXpMult: 1.05, rolloverBlock: 1, cleanHealHp: 0 },
    promotionReward: { stats: { str: 1, def: 1, int: 1 }, gold: 90, xp: 110 },
  },
  {
    id: 'adept',
    tierNumeral: 'V',
    nameEn: 'Adept',
    nameDe: 'Adept',
    minXp: 5000,
    descEn: 'Stone shards orbit a fractured cobalt crystal — proof that discipline bends chaos into power.',
    descDe: 'Steinsplitter umkreisen einen leuchtenden Kobaltkristall — dein Wille formt Chaos zu Kraft.',
    accentHex: '#38bdf8',
    frameLight: '#6e7e99',
    frameDark: '#2d3545',
    innerBg: '#0e1726',
    coreHex: '#0ea5e9',
    coreBright: '#a5f3fc',
    shape: 'faceted',
    core: 'crystal',
    shardCount: 6,
    perks: { xpMult: 1.12, goldBonus: 2, bossDmgMult: 1.14, focusXpMult: 1.08, rolloverBlock: 1, cleanHealHp: 0 },
    promotionReward: { stats: { def: 1, int: 2, agi: 1 }, gold: 130, xp: 160 },
  },
  {
    id: 'mage',
    tierNumeral: 'VI',
    nameEn: 'Mage',
    nameDe: 'Magier',
    minXp: 9500,
    descEn: 'Arcane currents surge effortlessly through your routines, amplifying both EXP and Boss strikes.',
    descDe: 'Arkane Strömungen durchfließen deine Routinen und verstärken Erfahrung sowie Bosstreffer.',
    accentHex: '#60a5fa',
    frameLight: '#7b93bd',
    frameDark: '#2b3959',
    innerBg: '#10182b',
    coreHex: '#3b82f6',
    coreBright: '#dbeafe',
    shape: 'faceted',
    core: 'orb',
    shardCount: 6,
    perks: { xpMult: 1.15, goldBonus: 2, bossDmgMult: 1.18, focusXpMult: 1.15, rolloverBlock: 1, cleanHealHp: 1 },
    promotionReward: { stats: { str: 2, int: 2, agi: 1 }, gold: 180, xp: 220 },
  },
  {
    id: 'spellbinder',
    tierNumeral: 'VII',
    nameEn: 'Spellbinder',
    nameDe: 'Bannwirker',
    minXp: 16000,
    descEn: 'Twin amethyst wings frame your seal. Distractions shatter before your forged concentration.',
    descDe: 'Zwei Amethystschwingen zieren dein Wappen. Ablenkungen zerbrechen an deiner Konzentration.',
    accentHex: '#a78bfa',
    frameLight: '#8e7cc4',
    frameDark: '#392c61',
    innerBg: '#161129',
    coreHex: '#8b5cf6',
    coreBright: '#ede9fe',
    shape: 'winged',
    core: 'star',
    shardCount: 6,
    perks: { xpMult: 1.18, goldBonus: 3, bossDmgMult: 1.22, focusXpMult: 1.18, rolloverBlock: 2, cleanHealHp: 1 },
    promotionReward: { stats: { str: 2, def: 2, int: 2 }, gold: 240, xp: 300 },
  },
  {
    id: 'magister',
    tierNumeral: 'VIII',
    nameEn: 'Magister',
    nameDe: 'Magister',
    minXp: 25000,
    descEn: 'Revered keeper of the high sanctum. A gilded violet prism radiates mastery across every domain.',
    descDe: 'Hüter des Hohen Sanktums. Ein vergoldetes Violett-Prisma bündelt deine Meisterschaft.',
    accentHex: '#c084fc',
    frameLight: '#d4af5a',
    frameDark: '#59411b',
    innerBg: '#1a1126',
    coreHex: '#a855f7',
    coreBright: '#fae8ff',
    shape: 'winged',
    core: 'prism',
    shardCount: 7,
    perks: { xpMult: 1.22, goldBonus: 3, bossDmgMult: 1.28, focusXpMult: 1.2, rolloverBlock: 2, cleanHealHp: 2 },
    promotionReward: { stats: { str: 2, def: 2, int: 2, agi: 2 }, gold: 320, xp: 400 },
  },
  {
    id: 'grandmaster',
    tierNumeral: 'IX',
    nameEn: 'Grand Master',
    nameDe: 'Großmeister',
    minXp: 38000,
    descEn: 'Crowned in solar crimson steel. Even Raid Bosses recoil from the weight of your habits.',
    descDe: 'Gekrönt in sonnengeschmiedetem Purpurstahl. Selbst Raid-Bosse weichen deiner Beständigkeit.',
    accentHex: '#fb923c',
    frameLight: '#d47c4a',
    frameDark: '#5e2812',
    innerBg: '#21120e',
    coreHex: '#f97316',
    coreBright: '#ffedd5',
    shape: 'crowned',
    core: 'solar',
    shardCount: 7,
    perks: { xpMult: 1.26, goldBonus: 4, bossDmgMult: 1.35, focusXpMult: 1.22, rolloverBlock: 3, cleanHealHp: 3 },
    promotionReward: { stats: { str: 3, def: 2, int: 3, agi: 2 }, gold: 420, xp: 520 },
  },
  {
    id: 'archmage',
    tierNumeral: 'X',
    nameEn: 'Archmage',
    nameDe: 'Erzmagier',
    minXp: 55000,
    descEn: 'Spired platinum and blazing starlight — the rare pinnacle of relentless daily alchemy.',
    descDe: 'Platinzinnen und reines Sternenlicht — der Gipfel unermüdlicher täglicher Alchemie.',
    accentHex: '#22d3ee',
    frameLight: '#cfe0eb',
    frameDark: '#475c6e',
    innerBg: '#0c1d26',
    coreHex: '#06b6d4',
    coreBright: '#ecfeff',
    shape: 'spired',
    core: 'nova',
    shardCount: 8,
    perks: { xpMult: 1.3, goldBonus: 5, bossDmgMult: 1.42, focusXpMult: 1.25, rolloverBlock: 4, cleanHealHp: 3 },
    promotionReward: { stats: { str: 3, def: 3, int: 3, agi: 3 }, gold: 550, xp: 680 },
  },
  {
    id: 'chronomancer',
    tierNumeral: 'XI',
    nameEn: 'Chronomancer',
    nameDe: 'Chronomant',
    minXp: 78000,
    descEn: 'Master of hours rather than their servant. Time bends around your unbroken rituals.',
    descDe: 'Herr über deine Zeit statt ihr Diener. Stunden beugen sich deinen unerschütterlichen Ritualen.',
    accentHex: '#f472b6',
    frameLight: '#d9a16c',
    frameDark: '#5e3c24',
    innerBg: '#21111d',
    coreHex: '#ec4899',
    coreBright: '#fce7f3',
    shape: 'spired',
    core: 'hourglass',
    shardCount: 8,
    perks: { xpMult: 1.35, goldBonus: 6, bossDmgMult: 1.5, focusXpMult: 1.28, rolloverBlock: 5, cleanHealHp: 4 },
    promotionReward: { stats: { str: 4, def: 3, int: 4, agi: 4 }, gold: 700, xp: 850 },
  },
  {
    id: 'sovereign',
    tierNumeral: 'XII',
    nameEn: 'Sovereign',
    nameDe: 'Souverän',
    minXp: 110000,
    descEn: 'Imperial obsidian and sovereign gold. Few heroes in any realm walk with such quiet authority.',
    descDe: 'Kaiserlicher Obsidian und Gold. Nur wenige Helden besitzen eine solche ruhige Autorität.',
    accentHex: '#fbbf24',
    frameLight: '#f0c45d',
    frameDark: '#694b14',
    innerBg: '#1c160b',
    coreHex: '#eab308',
    coreBright: '#fef9c3',
    shape: 'imperial',
    core: 'crown',
    shardCount: 8,
    perks: { xpMult: 1.4, goldBonus: 8, bossDmgMult: 1.6, focusXpMult: 1.32, rolloverBlock: 6, cleanHealHp: 5 },
    promotionReward: { stats: { str: 4, def: 4, int: 4, agi: 4 }, gold: 900, xp: 1100 },
  },
  {
    id: 'ascendant',
    tierNumeral: 'XIII',
    nameEn: 'Ascendant',
    nameDe: 'Aszendent',
    minXp: 155000,
    descEn: 'Prismatic aurora surges between floating monoliths. Discipline has become second nature.',
    descDe: 'Prismatische Aurora pulsiert zwischen schwebenden Monolithen. Disziplin ist dein Wesen geworden.',
    accentHex: '#5eead4',
    frameLight: '#a5f3fc',
    frameDark: '#155e75',
    innerBg: '#0b1d21',
    coreHex: '#10b981',
    coreBright: '#f0fdfa',
    shape: 'imperial',
    core: 'aurora',
    shardCount: 10,
    perks: { xpMult: 1.45, goldBonus: 10, bossDmgMult: 1.7, focusXpMult: 1.36, rolloverBlock: 7, cleanHealHp: 6 },
    promotionReward: { stats: { str: 5, def: 5, int: 5, agi: 5 }, gold: 1200, xp: 1400 },
  },
  {
    id: 'eternal',
    tierNumeral: 'XIV',
    nameEn: 'Eternal',
    nameDe: 'Ewiger',
    minXp: 215000,
    descEn: 'Mythic apex of the Arcane Order. Twin astral horns frame a starborn core beyond mortal limits.',
    descDe: 'Mythischer Zenit des Arkanen Ordens. Ein sternengeborener Kern jenseits sterblicher Grenzen.',
    accentHex: '#fde047',
    frameLight: '#fef08a',
    frameDark: '#713f12',
    innerBg: '#181024',
    coreHex: '#f59e0b',
    coreBright: '#ffffff',
    shape: 'cosmic',
    core: 'eternal',
    shardCount: 10,
    perks: { xpMult: 1.55, goldBonus: 12, bossDmgMult: 1.85, focusXpMult: 1.4, rolloverBlock: 8, cleanHealHp: 8 },
    promotionReward: { stats: { str: 7, def: 7, int: 7, agi: 7 }, gold: 2000, xp: 2000 },
  },
];


