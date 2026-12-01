import { useEffect, useState, type FormEvent } from 'react';
import { ChevronLeft, Dices } from 'lucide-react';
import {
  AVATAR_DEFAULT,
  AVATAR_OPTIONS,
  CLASS_COLORS,
  CLASS_GLYPHS,
  CLASSES,
  DOMAIN_META,
  getPetRarityStyle,
  HOME_TROPHIES,
  ITEMS,
  LIFE_DOMAINS,
  PALETTES,
  PETS,
  PRIORITY_CONFIG,
  RANKS,
  WORLD_MAPS,
  WORLD_REGIONS,
  type AvatarConfig,
  type ClassName,
  type EquipSlot,
  type HabitItem,
  type HabitKind,
  type HabitRhythm,
  type HeroSave,
  type LifeDomain,
  type RankDef,
  type TaskPriority,
  type TimeOfDay,
  type TodoItem,
  type WorldMapId,
} from '../types/arcana';
import {
  formatPetPerkTags,
  getActivePet,
  getBossMechanicInfo,
  getCurrentBossDef,
  getPetPerkEffects,
  getRankBonuses,
  getRankProgress,
  getRankSlipPenalty,
  getSkillTreeBonuses,
  getStoryArcDef,
  inferDomain,
  isGearAllowedForClass,
  isHabitDue,
  today,
  type DayResolutionSummary,
} from '../engine/game';
import { getDomainLabel, getT, getTimeOfDayLabel } from '../i18n/translations';
import { AvatarAttributeIcon, BossSprite, GearIcon, HeroAvatar, MerlinAvatar, PetSprite } from './PixelSprite';
import { RankEmblem } from './RankBadgeArt';
import { FormattedRewardText, RewardList, RewardValue } from './RewardIcons';

export type ActiveModal =
  | { type: 'habit-add' }
  | { type: 'habit-edit'; habit: HabitItem }
  | { type: 'todo-add' }
  | { type: 'todo-edit'; todo: TodoItem }
  | { type: 'avatar-edit' }
  | { type: 'equip-select'; slot: EquipSlot }
  | { type: 'class-switch' }
  | { type: 'wish-pet' }
  | { type: 'resolve-preview' }
  | { type: 'resolution-summary'; summary: DayResolutionSummary }
  | { type: 'rank-detail' }
  | { type: 'rank-up'; rankIndex: number }
  | { type: 'story-cutscene'; arcId: WorldMapId; stageId?: string; mode: 'stage' | 'victory' }
  | { type: 'confirm-reset' }
  | null;

interface ModalsProps {
  modal: ActiveModal;
  save: HeroSave;
  onClose: () => void;
  onCreateHabit: (
    title: string,
    kind: HabitKind,
    rhythm: HabitRhythm,
    everyDays: number,
    weekdays: number[],
    priority: TaskPriority,
    domain: LifeDomain,
    timeOfDay: TimeOfDay
  ) => void;
  onUpdateHabit: (
    id: string,
    title: string,
    kind: HabitKind,
    rhythm: HabitRhythm,
    everyDays: number,
    weekdays: number[],
    priority: TaskPriority,
    domain: LifeDomain,
    timeOfDay: TimeOfDay
  ) => void;
  onDeleteHabit: (id: string) => void;
  onCreateTodo: (title: string, dueDate: string, priority: TaskPriority, domain: LifeDomain, timeOfDay: TimeOfDay) => void;
  onUpdateTodo: (id: string, title: string, dueDate: string, priority: TaskPriority, domain: LifeDomain, timeOfDay: TimeOfDay) => void;
  onDeleteTodo: (id: string) => void;
  onSaveAvatar: (avatar: AvatarConfig) => void;
  onEquipItem: (itemId: string) => void;
  onUnequipSlot: (slot: EquipSlot) => void;
  onGoMarket: () => void;
  onSwitchClass: (cls: ClassName) => void;
  onClaimWishPet: (petIndex: number) => void;
  onConfirmResolveDay: () => void;
  onConfirmResetGame: () => void;
  onOpenRankDetail?: () => void;
  onOpenCutscene?: (arcId: WorldMapId, stageId?: string, mode?: 'stage' | 'victory') => void;
}

const WEEKDAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function Modals(props: ModalsProps) {
  const { modal, save, onClose } = props;
  if (!modal) return null;
  const lang = save.language || 'en';
  const t = getT(lang);
  const isRankView = modal.type === 'rank-detail' || modal.type === 'rank-up' || modal.type === 'story-cutscene';

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-black/80 p-3 backdrop-blur-md sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        className={`arcana-scroll max-h-[92dvh] w-full overflow-y-auto rounded-3xl border shadow-2xl ${
          isRankView
            ? 'max-w-lg border-white/[0.08] bg-[#09090c] p-5 sm:p-6'
            : 'max-w-2xl rounded-2xl border-white/[0.1] bg-[#18181b] p-5 sm:p-6'
        }`}
      >
        {modal.type === 'habit-add' && (
          <HabitFormModal
            lang={lang}
            titleText={t.newHabit}
            submitLabel={lang === 'de' ? 'Gewohnheit erstellen' : 'Create Habit'}
            onClose={onClose}
            onSubmit={(title, kind, rhythm, everyDays, weekdays, priority, domain, timeOfDay) =>
              props.onCreateHabit(title, kind, rhythm, everyDays, weekdays, priority, domain, timeOfDay)
            }
          />
        )}

        {modal.type === 'habit-edit' && (
          <HabitFormModal
            lang={lang}
            titleText={lang === 'de' ? 'Gewohnheit bearbeiten' : 'Edit Habit'}
            submitLabel={t.saveChanges}
            initialHabit={modal.habit}
            onClose={onClose}
            onDelete={() => props.onDeleteHabit(modal.habit.id)}
            onSubmit={(title, kind, rhythm, everyDays, weekdays, priority, domain, timeOfDay) =>
              props.onUpdateHabit(modal.habit.id, title, kind, rhythm, everyDays, weekdays, priority, domain, timeOfDay)
            }
          />
        )}

        {modal.type === 'todo-add' && (
          <TodoFormModal
            lang={lang}
            titleText={t.newTodo}
            submitLabel={lang === 'de' ? 'Aufgabe hinzufügen' : 'Add To-Do'}
            onClose={onClose}
            onSubmit={props.onCreateTodo}
          />
        )}

        {modal.type === 'todo-edit' && (
          <TodoFormModal
            lang={lang}
            titleText={lang === 'de' ? 'Aufgabe bearbeiten' : 'Edit To-Do'}
            submitLabel={t.saveChanges}
            initialTodo={modal.todo}
            onClose={onClose}
            onDelete={() => props.onDeleteTodo(modal.todo.id)}
            onSubmit={(title, due, priority, domain, timeOfDay) =>
              props.onUpdateTodo(modal.todo.id, title, due, priority, domain, timeOfDay)
            }
          />
        )}

        {modal.type === 'avatar-edit' && (
          <AvatarEditModal save={save} onClose={onClose} onSave={props.onSaveAvatar} />
        )}

        {modal.type === 'equip-select' && (
          <EquipSelectModal
            save={save}
            slot={modal.slot}
            onClose={onClose}
            onEquip={props.onEquipItem}
            onUnequip={() => props.onUnequipSlot(modal.slot)}
            onGoMarket={props.onGoMarket}
          />
        )}

        {modal.type === 'class-switch' && (
          <ClassSwitchModal save={save} onClose={onClose} onSwitch={props.onSwitchClass} />
        )}

        {modal.type === 'wish-pet' && (
          <WishPetModal onClose={onClose} onClaim={props.onClaimWishPet} />
        )}

        {modal.type === 'resolve-preview' && (
          <ResolvePreviewModal save={save} onClose={onClose} onConfirm={props.onConfirmResolveDay} />
        )}

        {modal.type === 'resolution-summary' && (
          <ResolutionSummaryModal
            lang={lang}
            summary={modal.summary}
            onClose={onClose}
            onOpenRankDetail={props.onOpenRankDetail}
            onOpenCutscene={props.onOpenCutscene}
          />
        )}

        {modal.type === 'rank-detail' && (
          <RankDetailModal save={save} onClose={onClose} />
        )}

        {modal.type === 'rank-up' && (
          <RankUpModal
            save={save}
            rankIndex={modal.rankIndex}
            onClose={onClose}
            onViewRank={props.onOpenRankDetail}
          />
        )}

        {modal.type === 'story-cutscene' && (
          <MerlinCutsceneModal
            save={save}
            arcId={modal.arcId}
            stageId={modal.stageId}
            mode={modal.mode}
            onClose={onClose}
          />
        )}

        {modal.type === 'confirm-reset' && (
          <div>
            <ModalHeader title={t.resetProgress} onClose={onClose} />
            <p className="text-sm leading-relaxed text-[#8e8e93]">
              {lang === 'de'
                ? 'Dadurch werden Held, Gewohnheiten, Pets, Ausrüstung und Hausdaten dauerhaft aus diesem Browser gelöscht. Erstelle bei Bedarf vorher ein JSON-Backup.'
                : 'This permanently deletes your current hero, habits, pets, gear, and sanctuary data from this browser. Consider exporting a JSON backup first.'}
            </p>
            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[40px] rounded-full border border-white/[0.08] bg-[#202024] px-5 py-2 text-xs font-semibold text-[#f5f5f7] hover:bg-[#2a2a30]"
              >
                {t.cancel}
              </button>
              <button
                type="button"
                onClick={props.onConfirmResetGame}
                className="min-h-[40px] rounded-full bg-[#ff453a] px-5 py-2 text-xs font-semibold text-white hover:bg-[#ff5b52]"
              >
                {lang === 'de' ? 'Spielstand löschen' : 'Delete Save'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function ModalHeader({ title, onClose }: { title: string; onClose: () => void }) {
  return (
    <div className="mb-5 flex items-center justify-between gap-4 border-b border-white/[0.07] pb-3">
      <h2 className="text-lg font-semibold tracking-[-0.01em] text-[#f5f5f7]">{title}</h2>
      <button
        type="button"
        onClick={onClose}
        aria-label="Close modal"
        className="grid h-8 w-8 place-items-center rounded-full border border-white/[0.08] bg-[#202024] text-lg text-[#8e8e93] hover:bg-[#2a2a30] hover:text-[#f5f5f7]"
      >
        ×
      </button>
    </div>
  );
}

function HabitFormModal({
  lang,
  titleText,
  submitLabel,
  initialHabit,
  onClose,
  onDelete,
  onSubmit,
}: {
  lang: 'en' | 'de';
  titleText: string;
  submitLabel: string;
  initialHabit?: HabitItem;
  onClose: () => void;
  onDelete?: () => void;
  onSubmit: (
    title: string,
    kind: HabitKind,
    rhythm: HabitRhythm,
    everyDays: number,
    weekdays: number[],
    priority: TaskPriority,
    domain: LifeDomain,
    timeOfDay: TimeOfDay
  ) => void;
}) {
  const t = getT(lang);
  const [title, setTitle] = useState(initialHabit?.title || '');
  const [kind, setKind] = useState<HabitKind>(initialHabit?.kind || 'good');
  const [rhythm, setRhythm] = useState<HabitRhythm>(initialHabit?.rhythm || 'daily');
  const [everyDays, setEveryDays] = useState(initialHabit?.everyDays || 3);
  const [weekdays, setWeekdays] = useState<number[]>(
    initialHabit?.weekdays?.length ? initialHabit.weekdays : [1, 2, 3, 4, 5]
  );
  const [priority, setPriority] = useState<TaskPriority>(initialHabit?.priority || 'B');
  const [domain, setDomain] = useState<LifeDomain>(
    initialHabit?.domain || inferDomain(initialHabit?.title || '')
  );
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>(initialHabit?.timeOfDay || 'any');
  const [domainManual, setDomainManual] = useState(Boolean(initialHabit?.domain));
  const [error, setError] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError(lang === 'de' ? 'Bitte einen Namen eingeben.' : 'Please enter a habit name.');
      return;
    }
    if (rhythm === 'weekdays' && weekdays.length === 0) {
      setError(lang === 'de' ? 'Mindestens einen Wochentag wählen.' : 'Select at least one weekday.');
      return;
    }
    onSubmit(
      title.trim(),
      kind,
      rhythm,
      Math.max(2, Math.min(7, everyDays)),
      weekdays,
      priority,
      domain,
      timeOfDay
    );
  };

  const toggleDay = (d: number) => {
    setWeekdays((prev) => (prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d]));
  };

  return (
    <div>
      <ModalHeader title={titleText} onClose={onClose} />
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-[#d1d1d6]">
            {lang === 'de' ? 'Name der Gewohnheit' : 'Habit Name'}
          </label>
          <input
            type="text"
            maxLength={70}
            value={title}
            onChange={(e) => {
              const v = e.target.value;
              setTitle(v);
              if (!domainManual) setDomain(inferDomain(v));
            }}
            placeholder={lang === 'de' ? 'z. B. 10 Seiten lesen' : 'e.g. Read 10 pages'}
            required
            className="mt-1.5 min-h-[44px] w-full rounded-xl border border-white/[0.1] bg-[#111114] px-3.5 py-2 text-base text-[#f5f5f7] focus:border-white/30 focus:outline-none sm:text-sm"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-[#d1d1d6]">
              {lang === 'de' ? 'Quest-Typ' : 'Quest Type'}
            </label>
            <select
              value={kind}
              onChange={(e) => setKind(e.target.value as HabitKind)}
              className="mt-1.5 min-h-[44px] w-full rounded-xl border border-white/[0.1] bg-[#111114] px-3 py-2 text-base text-[#f5f5f7] focus:border-white/30 focus:outline-none sm:text-sm"
            >
              <option value="good">{lang === 'de' ? 'Gute Gewohnheit aufbauen' : 'Build a good habit'}</option>
              <option value="bad">{lang === 'de' ? 'Schlechte Gewohnheit ablegen' : 'Break a bad habit'}</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#d1d1d6]">
              {lang === 'de' ? 'Häufigkeit' : 'Frequency'}
            </label>
            <select
              value={rhythm}
              onChange={(e) => setRhythm(e.target.value as HabitRhythm)}
              className="mt-1.5 min-h-[44px] w-full rounded-xl border border-white/[0.1] bg-[#111114] px-3 py-2 text-base text-[#f5f5f7] focus:border-white/30 focus:outline-none sm:text-sm"
            >
              <option value="daily">{lang === 'de' ? 'Jeden Tag' : 'Every day'}</option>
              <option value="every">{lang === 'de' ? 'Alle N Tage' : 'Every N days'}</option>
              <option value="monthly">{lang === 'de' ? 'Monatlich' : 'Monthly'}</option>
              <option value="weekdays">{lang === 'de' ? 'Bestimmte Wochentage' : 'Custom weekdays'}</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#d1d1d6]">
            {lang === 'de' ? 'Tageszeit (Routine-Combo bei ≥2 Quests)' : 'Time of Day (Routine Combo at ≥2 quests)'}
          </label>
          <div className="mt-1.5 grid grid-cols-4 gap-2">
            {(['morning', 'day', 'evening', 'any'] as const).map((slot) => {
              const active = timeOfDay === slot;
              return (
                <button
                  key={slot}
                  type="button"
                  onClick={() => setTimeOfDay(slot)}
                  className={`min-h-[40px] rounded-xl border text-xs font-semibold transition-colors ${
                    active
                      ? 'border-white/40 bg-[#f5f5f7] text-[#111113]'
                      : 'border-white/[0.08] bg-[#202024] text-[#8e8e93] hover:text-[#f5f5f7]'
                  }`}
                >
                  {getTimeOfDayLabel(slot, lang)}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-[#d1d1d6]">
              {lang === 'de' ? 'Priorität (XP & Boss-DMG)' : 'Priority Grade (Scales XP & Boss DMG)'}
            </label>
            <div className="mt-1.5 grid grid-cols-3 gap-2">
              {(['A', 'B', 'C'] as const).map((p) => {
                const cfg = PRIORITY_CONFIG[p];
                const active = priority === p;
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPriority(p)}
                    style={{
                      borderColor: active ? cfg.color : 'rgba(255,255,255,0.08)',
                      backgroundColor: active ? cfg.bg : '#202024',
                      color: active ? cfg.color : '#8e8e93',
                    }}
                    className="min-h-[42px] rounded-xl border text-xs font-semibold transition-colors"
                  >
                    {p} · {cfg.xpMult}x
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#d1d1d6]">
              {lang === 'de' ? 'Lebensbereich (Talentbaum)' : 'Life Domain (Skill Tree)'}
            </label>
            <select
              value={domain}
              onChange={(e) => {
                setDomain(e.target.value as LifeDomain);
                setDomainManual(true);
              }}
              className="mt-1.5 min-h-[42px] w-full rounded-xl border border-white/[0.1] bg-[#111114] px-3 py-2 text-base text-[#f5f5f7] focus:border-white/30 focus:outline-none sm:text-sm"
            >
              {LIFE_DOMAINS.map((d) => (
                <option key={d} value={d}>
                  {getDomainLabel(d, lang)}
                </option>
              ))}
            </select>
            <p className="mt-1 text-[11px] text-[#8e8e93]">{DOMAIN_META[domain].desc}</p>
          </div>
        </div>

        {rhythm === 'every' && (
          <div>
            <label className="block text-xs font-semibold text-[#d1d1d6]">
              {lang === 'de' ? 'Alle N Tage wiederholen (2–7)' : 'Repeat every N days (2–7)'}
            </label>
            <input
              type="number"
              min={2}
              max={7}
              value={everyDays}
              onChange={(e) => setEveryDays(Number(e.target.value) || 2)}
              className="mt-1.5 min-h-[44px] w-32 rounded-xl border border-white/[0.1] bg-[#111114] px-3 py-2 text-base text-[#f5f5f7] sm:text-sm"
            />
          </div>
        )}

        {rhythm === 'weekdays' && (
          <div>
            <label className="mb-2 block text-xs font-semibold text-[#d1d1d6]">
              {lang === 'de' ? 'Aktive Wochentage' : 'Active Weekdays'}
            </label>
            <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
              {WEEKDAY_NAMES.map((day, idx) => {
                const active = weekdays.includes(idx);
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => toggleDay(idx)}
                    className={`min-h-[40px] rounded-lg border text-xs font-semibold transition-colors ${
                      active
                        ? 'border-white/40 bg-[#f5f5f7] text-[#111113]'
                        : 'border-white/[0.08] bg-[#202024] text-[#8e8e93]'
                    }`}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {error && <p className="text-xs text-[#ff6961]">{error}</p>}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          {onDelete ? (
            <button
              type="button"
              onClick={onDelete}
              className="min-h-[42px] rounded-full bg-[#ff453a]/15 px-4 py-2 text-xs font-semibold text-[#ff6961] hover:bg-[#ff453a]/25"
            >
              {t.deleteHabit}
            </button>
          ) : (
            <span />
          )}

          <button
            type="submit"
            className="min-h-[42px] rounded-full bg-[#f5f5f7] px-6 py-2 text-xs font-semibold text-[#111113] hover:bg-white"
          >
            {submitLabel}
          </button>
        </div>
      </form>
    </div>
  );
}

function TodoFormModal({
  lang,
  titleText,
  submitLabel,
  initialTodo,
  onClose,
  onDelete,
  onSubmit,
}: {
  lang: 'en' | 'de';
  titleText: string;
  submitLabel: string;
  initialTodo?: TodoItem;
  onClose: () => void;
  onDelete?: () => void;
  onSubmit: (title: string, dueDate: string, priority: TaskPriority, domain: LifeDomain, timeOfDay: TimeOfDay) => void;
}) {
  const [title, setTitle] = useState(initialTodo?.title || '');
  const [dueDate, setDueDate] = useState(initialTodo?.dueDate || '');
  const [priority, setPriority] = useState<TaskPriority>(initialTodo?.priority || 'B');
  const [domain, setDomain] = useState<LifeDomain>(
    initialTodo?.domain || inferDomain(initialTodo?.title || '')
  );
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>(initialTodo?.timeOfDay || 'any');
  const [domainManual, setDomainManual] = useState(Boolean(initialTodo?.domain));

  return (
    <div>
      <ModalHeader title={titleText} onClose={onClose} />
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (title.trim()) onSubmit(title.trim(), dueDate, priority, domain, timeOfDay);
        }}
        className="space-y-4"
      >
        <div>
          <label className="block text-xs font-semibold text-[#d1d1d6]">
            {lang === 'de' ? 'Aufgabentitel' : 'Quest Name'}
          </label>
          <input
            type="text"
            maxLength={90}
            required
            value={title}
            onChange={(e) => {
              const v = e.target.value;
              setTitle(v);
              if (!domainManual) setDomain(inferDomain(v));
            }}
            placeholder={lang === 'de' ? 'Ein Ziel, das du abschließen möchtest' : 'One objective you want to finish'}
            className="mt-1.5 min-h-[44px] w-full rounded-xl border border-white/[0.1] bg-[#111114] px-3.5 py-2 text-base text-[#f5f5f7] focus:border-white/30 focus:outline-none sm:text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#d1d1d6]">
            {lang === 'de' ? 'Tageszeit' : 'Time of Day'}
          </label>
          <div className="mt-1.5 grid grid-cols-4 gap-2">
            {(['morning', 'day', 'evening', 'any'] as const).map((slot) => {
              const active = timeOfDay === slot;
              return (
                <button
                  key={slot}
                  type="button"
                  onClick={() => setTimeOfDay(slot)}
                  className={`min-h-[40px] rounded-xl border text-xs font-semibold transition-colors ${
                    active
                      ? 'border-white/40 bg-[#f5f5f7] text-[#111113]'
                      : 'border-white/[0.08] bg-[#202024] text-[#8e8e93] hover:text-[#f5f5f7]'
                  }`}
                >
                  {getTimeOfDayLabel(slot, lang)}
                </button>
              );
            })}
          </div>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-[#d1d1d6]">
              {lang === 'de' ? 'Priorität' : 'Priority Grade'}
            </label>
            <div className="mt-1.5 grid grid-cols-3 gap-2">
              {(['A', 'B', 'C'] as const).map((p) => {
                const cfg = PRIORITY_CONFIG[p];
                const active = priority === p;
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPriority(p)}
                    style={{
                      borderColor: active ? cfg.color : 'rgba(255,255,255,0.08)',
                      backgroundColor: active ? cfg.bg : '#202024',
                      color: active ? cfg.color : '#8e8e93',
                    }}
                    className="min-h-[42px] rounded-xl border text-xs font-semibold transition-colors"
                  >
                    {p} · {cfg.xpMult}x
                  </button>
                );
              })}
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#d1d1d6]">
              {lang === 'de' ? 'Lebensbereich' : 'Life Domain'}
            </label>
            <select
              value={domain}
              onChange={(e) => {
                setDomain(e.target.value as LifeDomain);
                setDomainManual(true);
              }}
              className="mt-1.5 min-h-[42px] w-full rounded-xl border border-white/[0.1] bg-[#111114] px-3 py-2 text-base text-[#f5f5f7] focus:border-white/30 focus:outline-none sm:text-sm"
            >
              {LIFE_DOMAINS.map((d) => (
                <option key={d} value={d}>
                  {getDomainLabel(d, lang)}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#d1d1d6]">
            {lang === 'de' ? 'Fälligkeitsdatum (Optional)' : 'Due Date (Optional)'}
          </label>
          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="mt-1.5 min-h-[44px] w-full rounded-xl border border-white/[0.1] bg-[#111114] px-3.5 py-2 text-base text-[#f5f5f7] focus:border-white/30 focus:outline-none sm:text-sm"
          />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          {onDelete ? (
            <button
              type="button"
              onClick={onDelete}
              className="min-h-[42px] rounded-full bg-[#ff453a]/15 px-4 py-2 text-xs font-semibold text-[#ff6961] hover:bg-[#ff453a]/25"
            >
              {lang === 'de' ? 'Aufgabe löschen' : 'Delete To-Do'}
            </button>
          ) : (
            <span />
          )}

          <button
            type="submit"
            className="min-h-[42px] rounded-full bg-[#f5f5f7] px-6 py-2 text-xs font-semibold text-[#111113] hover:bg-white"
          >
            {submitLabel}
          </button>
        </div>
      </form>
    </div>
  );
}


const GRID_ATTRIBUTES: { key: keyof AvatarConfig; label: string; isSwatch?: boolean }[] = [
  { key: 'top', label: 'Shirt / Suit' },
  { key: 'skin', label: 'Skin' },
  { key: 'hairColor', label: 'Hair Color', isSwatch: true },
  { key: 'hair', label: 'Hair Style' },
  { key: 'eyes', label: 'Eye Style' },
  { key: 'eyeColor', label: 'Eye Color', isSwatch: true },
  { key: 'pants', label: 'Pants' },
  { key: 'glasses', label: 'Eyewear' },
  { key: 'accessory', label: 'Extras' },
  { key: 'bg', label: 'Background' },
];

function getGridSwatchHex(key: keyof AvatarConfig, idx: number): string {
  if (key === 'skin') return PALETTES.skin[idx % PALETTES.skin.length];
  if (key === 'hairColor') return PALETTES.hair[idx % PALETTES.hair.length];
  if (key === 'eyeColor') return PALETTES.eye[idx % PALETTES.eye.length];
  return '#666';
}

function AvatarEditModal({
  save,
  onClose,
  onSave,
}: {
  save: HeroSave;
  onClose: () => void;
  onSave: (avatar: AvatarConfig) => void;
}) {
  const [draft, setDraft] = useState<AvatarConfig>({ ...AVATAR_DEFAULT, ...save.avatar });
  const [selectedAttr, setSelectedAttr] = useState<keyof AvatarConfig | null>(null);
  const [previewGear, setPreviewGear] = useState(true);

  const handleRandomize = () => {
    const next: AvatarConfig = { ...draft };
    (Object.keys(AVATAR_OPTIONS) as (keyof AvatarConfig)[]).forEach((k) => {
      next[k] = Math.floor(Math.random() * AVATAR_OPTIONS[k].length);
    });
    setDraft(next);
  };

  const activeAttrMeta = selectedAttr ? GRID_ATTRIBUTES.find((a) => a.key === selectedAttr) : null;

  return (
    <div>
      {/* Top Bar: Back Button + Randomize */}
      <div className="mb-4 flex items-center justify-between">
        <button
          type="button"
          onClick={() => {
            if (selectedAttr) setSelectedAttr(null);
            else onClose();
          }}
          aria-label={selectedAttr ? 'Back to attribute grid' : 'Close'}
          className="grid h-10 w-10 place-items-center rounded-full border border-white/[0.1] bg-[#222229] text-[#f5f5f7] transition-colors hover:bg-[#2c2b35]"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>

        <h2 className="text-sm font-semibold text-[#f5f5f7]">
          {activeAttrMeta ? activeAttrMeta.label : 'Avatar Customization'}
        </h2>

        <button
          type="button"
          onClick={handleRandomize}
          aria-label="Randomize avatar"
          className="inline-flex h-10 items-center gap-1.5 rounded-full border border-white/[0.1] bg-[#222229] px-3.5 text-xs font-semibold text-[#f5f5f7] transition-colors hover:bg-[#2c2b35]"
        >
          <Dices className="h-4 w-4 text-[#9b7bf0]" />
          <span className="hidden sm:inline">Random</span>
        </button>
      </div>

      {/* Centered Hero Preview Card */}
      <div className="flex justify-center">
        <HeroAvatar
          avatar={draft}
          className={save.className}
          equipped={save.equipped}
          costume={save.costume}
          costumeMode={save.costumeMode}
          activeCosmetics={save.activeCosmetics}
          showGear={previewGear}
          classNameWrapper="h-36 w-36 rounded-2xl border border-white/[0.12] shadow-2xl"
        />
      </div>

      {/* Dark Rounded Grid Panel */}
      <div className="mt-5 rounded-[26px] border border-white/[0.07] bg-[#1f1e26] p-4">
        {!selectedAttr ? (
          <>
            <div className="mb-4 flex items-center justify-between gap-3">
              <span className="text-sm font-semibold text-[#f5f5f7]">Appearance</span>
              <div className="inline-flex rounded-full bg-[#15141a] p-1">
                <button
                  type="button"
                  onClick={() => setPreviewGear(true)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                    previewGear ? 'bg-[#363540] text-white' : 'text-[#8e8e93] hover:text-white'
                  }`}
                >
                  Gear
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewGear(false)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                    !previewGear ? 'bg-[#363540] text-white' : 'text-[#8e8e93] hover:text-white'
                  }`}
                >
                  Base
                </button>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
              {GRID_ATTRIBUTES.map((attr) => (
                <button
                  key={attr.key}
                  type="button"
                  onClick={() => setSelectedAttr(attr.key)}
                  className="group flex flex-col items-center gap-1.5 text-center"
                >
                  <div className="aspect-square w-full overflow-hidden rounded-2xl border border-white/[0.05] bg-[#2a2933] p-2 transition-colors group-hover:border-white/20 group-hover:bg-[#33323e]">
                    <AvatarAttributeIcon
                      attrKey={attr.key}
                      value={draft[attr.key]}
                      avatar={draft}
                    />
                  </div>
                  <span className="w-full truncate text-[11px] font-medium text-[#d1d1d6]">
                    {attr.label}
                  </span>
                </button>
              ))}
            </div>
          </>
        ) : (
          <>
            <div className="mb-3.5 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setSelectedAttr(null)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#b996ff] hover:text-white"
              >
                <ChevronLeft className="h-4 w-4" />
                All Attributes
              </button>
              <span className="truncate text-xs font-medium text-[#8e8e93]">
                {AVATAR_OPTIONS[selectedAttr][draft[selectedAttr]]}
              </span>
            </div>

            <div className="arcana-scroll grid max-h-[260px] grid-cols-3 gap-2.5 overflow-y-auto pr-1 sm:grid-cols-4">
              {AVATAR_OPTIONS[selectedAttr].map((optLabel, idx) => {
                const isSelected = draft[selectedAttr] === idx;
                return (
                  <button
                    key={optLabel}
                    type="button"
                    onClick={() => setDraft({ ...draft, [selectedAttr]: idx })}
                    className={`flex flex-col items-center gap-1.5 rounded-2xl p-2 transition-all ${
                      isSelected
                        ? 'bg-[#352b52] ring-2 ring-[#9b7bf0]'
                        : 'bg-[#2a2933] hover:bg-[#33323e]'
                    }`}
                  >
                    <div className="flex aspect-square w-full items-center justify-center overflow-hidden rounded-xl bg-[#18171e] p-1.5">
                      {activeAttrMeta?.isSwatch ? (
                        <span
                          className="h-9 w-9 rounded-full border border-white/20 shadow-inner"
                          style={{ backgroundColor: getGridSwatchHex(selectedAttr, idx) }}
                        />
                      ) : (
                        <AvatarAttributeIcon
                          attrKey={selectedAttr}
                          value={idx}
                          avatar={draft}
                        />
                      )}
                    </div>
                    <span className="w-full truncate text-center text-[10px] font-medium text-[#e4e4ec]">
                      {optLabel}
                    </span>
                  </button>
                );
              })}
            </div>
          </>
        )}
      </div>

      <div className="mt-5 flex justify-end gap-2.5">
        <button
          type="button"
          onClick={onClose}
          className="min-h-[42px] rounded-full border border-white/[0.08] bg-[#202024] px-5 py-2 text-xs font-semibold text-[#f5f5f7] hover:bg-[#2a2a30]"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={() => onSave(draft)}
          className="min-h-[42px] rounded-full bg-[#f5f5f7] px-6 py-2 text-xs font-semibold text-[#111113] hover:bg-white"
        >
          Save Appearance
        </button>
      </div>
    </div>
  );
}

function EquipSelectModal({
  save,
  slot,
  onClose,
  onEquip,
  onUnequip,
  onGoMarket,
}: {
  save: HeroSave;
  slot: EquipSlot;
  onClose: () => void;
  onEquip: (id: string) => void;
  onUnequip: () => void;
  onGoMarket: () => void;
}) {
  const activeId = (save.costumeMode ? save.costume : save.equipped)[slot];
  const candidates = save.owned
    .map((id) => ITEMS.find((i) => i.id === id))
    .filter((i): i is NonNullable<typeof i> => Boolean(i && i.slot === slot && isGearAllowedForClass(i, save.className)));

  return (
    <div>
      <ModalHeader title={`${save.costumeMode ? 'Vanity ' : ''}${slot} Slot`} onClose={onClose} />
      {slot === 'Weapon' && (
        <p className="mb-3 text-xs text-[#8e8e93]">
          {save.language === 'de'
            ? `Nur ${save.className}-Waffen können ausgerüstet werden.`
            : `Only ${save.className} weapons can be equipped.`}
        </p>
      )}
      <div className="space-y-2.5">
        {candidates.length > 0 ? (
          candidates.map((item) => {
            const isEquipped = activeId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onEquip(item.id)}
                className={`flex w-full items-center gap-4 rounded-xl border p-3 text-left transition-colors ${
                  isEquipped
                    ? 'border-white/30 bg-[#27272c]'
                    : 'border-white/[0.07] bg-[#202024] hover:bg-[#27272c]'
                }`}
              >
                <div className="grid h-12 w-12 shrink-0 place-items-center rounded-lg border border-white/[0.08] bg-[#111114] p-1">
                  <GearIcon sprite={item.sprite} className="h-full w-full" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-[#f5f5f7]">{item.name}</p>
                  <p className="font-mono-num mt-0.5 text-xs text-[#8e8e93]">
                    {Object.entries(item.stats)
                      .map(([k, v]) => `+${v} ${k.toUpperCase()}`)
                      .join(' · ')}
                  </p>
                </div>
                <span className="text-xs font-semibold text-[#f5f5f7]">
                  {isEquipped ? 'Equipped' : 'Equip ›'}
                </span>
              </button>
            );
          })
        ) : (
          <p className="rounded-xl border border-dashed border-white/[0.1] p-5 text-center text-sm text-[#8e8e93]">
            You do not own any {slot === 'Weapon' ? `${save.className} ` : ''}{slot.toLowerCase()} gear yet. Visit the Market to buy equipment.
          </p>
        )}
      </div>

      <div className="mt-5 flex flex-wrap gap-3">
        {activeId && (
          <button
            type="button"
            onClick={onUnequip}
            className="min-h-[42px] flex-1 rounded-full border border-white/[0.08] bg-[#202024] px-4 py-2 text-xs font-semibold text-[#f5f5f7] hover:bg-[#2a2a30]"
          >
            Unequip Slot
          </button>
        )}
        <button
          type="button"
          onClick={onGoMarket}
          className="min-h-[42px] flex-1 rounded-full bg-[#f5f5f7] px-4 py-2 text-xs font-semibold text-[#111113] hover:bg-white"
        >
          Visit Market
        </button>
      </div>
    </div>
  );
}

function ClassSwitchModal({
  save,
  onClose,
  onSwitch,
}: {
  save: HeroSave;
  onClose: () => void;
  onSwitch: (cls: ClassName) => void;
}) {
  const locked = save.level < 10;
  return (
    <div>
      <ModalHeader title="Combat Classes" onClose={onClose} />
      <p className="mb-4 text-sm text-[#8e8e93]">
        {locked
          ? 'Switching classes unlocks at Level 10. Reach Level 10 through daily quests to freely change your path.'
          : 'Switch classes freely. Your customized pixel appearance and equipment stay intact.'}
      </p>
      <div className="space-y-2">
        {CLASSES.map((c) => {
          const active = save.className === c;
          return (
            <button
              key={c}
              type="button"
              disabled={locked && !active}
              onClick={() => onSwitch(c)}
              className={`flex w-full items-center gap-3 rounded-xl border p-3.5 text-left transition-colors ${
                active
                  ? 'border-white/30 bg-[#27272c]'
                  : 'border-white/[0.07] bg-[#202024] hover:bg-[#27272c] disabled:opacity-45'
              }`}
            >
              <span className="text-2xl" style={{ color: CLASS_COLORS[c] }}>
                {CLASS_GLYPHS[c]}
              </span>
              <span className="flex-1 font-semibold text-[#f5f5f7]">{c}</span>
              <span className="text-xs font-semibold text-[#d1d1d6]">
                {active ? 'Current' : locked ? 'Lvl 10' : 'Switch'}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function WishPetModal({
  onClose,
  onClaim,
}: {
  onClose: () => void;
  onClaim: (petIndex: number) => void;
}) {
  const [selected, setSelected] = useState(4); // Moon Fox default
  const [rarityFilter, setRarityFilter] = useState<string>('All');
  const rarities = ['All', 'Common', 'Uncommon', 'Rare', 'Epic', 'Legendary'];

  const visiblePets = PETS.map((pet, idx) => ({ pet, idx })).filter(
    ({ pet }) => rarityFilter === 'All' || pet.rarity === rarityFilter
  );

  return (
    <div>
      <ModalHeader title="Choose Your Wish Pet" onClose={onClose} />
      <p className="text-sm text-[#8e8e93]">
        You completed all 5 Onboarding Quests! Pick any companion below to join your hero immediately, plus{' '}
        <span className="font-semibold text-[#e8b84b]">
          <RewardList
            iconClassName="h-3.5 w-3.5"
            items={[
              { kind: 'xp', value: '+100' },
              { kind: 'gold', value: '+75' },
            ]}
          />
        </span>
        .
      </p>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {rarities.map((r) => (
          <button
            key={r}
            type="button"
            onClick={() => setRarityFilter(r)}
            className={`min-h-[30px] rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
              rarityFilter === r
                ? 'bg-[#f5f5f7] text-[#111113]'
                : 'border border-white/[0.08] bg-[#202024] text-[#8e8e93] hover:bg-[#2a2a30]'
            }`}
          >
            {r}
          </button>
        ))}
      </div>

      <div className="arcana-scroll mt-3 grid max-h-[48vh] grid-cols-2 gap-2.5 overflow-y-auto pr-1 sm:grid-cols-3">
        {visiblePets.map(({ pet, idx }) => {
          const active = selected === idx;
          const rarityStyle = getPetRarityStyle(pet.rarity);
          const perkTags = formatPetPerkTags(getPetPerkEffects({ sprite: pet.sprite, level: 1 }));
          return (
            <button
              key={pet.name}
              type="button"
              onClick={() => setSelected(idx)}
              style={{
                borderColor: active ? '#f5f5f7' : rarityStyle.cardBorder,
                boxShadow: rarityStyle.cardGlow,
              }}
              className={`flex flex-col items-center rounded-xl border p-3 text-center transition-colors ${
                active ? 'bg-[#27272c]' : 'bg-[#202024] hover:bg-[#27272c]'
              }`}
            >
              <PetSprite pet={pet} rarity={pet.rarity} className="h-12 w-12" />
              <span
                style={{
                  color: rarityStyle.hex,
                  backgroundColor: rarityStyle.tagBg,
                  borderColor: rarityStyle.tagBorder,
                }}
                className="mt-1.5 rounded-md border px-2 py-0.5 text-xs font-semibold"
              >
                {pet.name}
              </span>
              <p className="mt-1 text-[11px] font-semibold" style={{ color: rarityStyle.hex }}>
                {pet.rarity}
              </p>
              <p className="mt-1 text-[10px] leading-tight text-[#8e8e93]">
                {perkTags.join(' · ')}
              </p>
            </button>
          );
        })}
      </div>

      <button
        type="button"
        onClick={() => onClaim(selected)}
        className="mt-4 inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-full bg-[#f5f5f7] px-5 py-2.5 text-sm font-semibold text-[#111113] hover:bg-white"
      >
        <span>Claim {PETS[selected].name}</span>
        <span className="opacity-85">
          (
          <RewardList
            iconClassName="h-3.5 w-3.5"
            items={[
              { kind: 'xp', value: '+100' },
              { kind: 'gold', value: '+75' },
            ]}
          />
          )
        </span>
      </button>
    </div>
  );
}

function ResolvePreviewModal({
  save,
  onClose,
  onConfirm,
}: {
  save: HeroSave;
  onClose: () => void;
  onConfirm: () => void;
}) {
  const lang = save.language || 'en';
  const t = getT(lang);
  const d = today();
  const missed = save.habits.filter((h) => h.kind === 'good' && isHabitDue(h, d) && !h.doneDates.includes(d));
  const forgivenMisses = missed.filter((h) => (h.consecutiveMisses || 0) === 0);
  const doubleMisses = missed.filter((h) => (h.consecutiveMisses || 0) >= 1);
  const cleanBad = save.habits.filter((h) => h.kind === 'bad' && isHabitDue(h, d) && !h.slips.includes(d));
  const petPerk = getPetPerkEffects(getActivePet(save));
  const skillB = getSkillTreeBonuses(save);
  const rankB = getRankBonuses(save);
  const totalBlock = save.protection + petPerk.rolloverBlock + skillB.rolloverBlock + rankB.rolloverBlock;
  const incomingDmg = doubleMisses.length > 0 ? Math.max(0, doubleMisses.length * skillB.slipPenalty - totalBlock) : 0;
  const rankXpPenalty = doubleMisses.length > 0 ? doubleMisses.length * getRankSlipPenalty(save) : 0;
  const activeBoss = getCurrentBossDef(save);
  const mechInfo = getBossMechanicInfo(activeBoss.mechanic, activeBoss.mechanicDomain, lang);
  const cleanOathBonus = activeBoss.mechanic === 'clean-oath' ? cleanBad.length * 14 : 0;

  return (
    <div>
      <ModalHeader title={lang === 'de' ? 'Tag abschließen & Kampf auswerten' : 'End Day & Resolve Battle'} onClose={onClose} />
      <p className="text-sm text-[#8e8e93]">
        {lang === 'de'
          ? 'Beim Tagesabschluss greift dein Held den Raid-Boss an. Regel „Never Miss Twice“: 1× Aussetzen kostet 0 HP; 2× in Folge zieht HP & Rank-XP ab und stärkt den Boss.'
          : 'Resolving the day strikes the Raid Boss. Never Miss Twice: your 1st missed day is forgiven (0 HP), while 2+ consecutive misses deal slip damage, drain Rank XP, and strengthen the Boss.'}
      </p>

      <div className="mt-4 space-y-2.5 rounded-xl border border-white/[0.07] bg-[#111114] p-4 text-sm">
        <div className="flex justify-between">
          <span className="text-[#8e8e93]">{lang === 'de' ? 'Aktiver Boss' : 'Target Boss'}</span>
          <span className="font-semibold text-[#f5f5f7]">{activeBoss.name}</span>
        </div>
        {activeBoss.mechanic !== 'none' && (
          <div className="flex justify-between gap-2 text-xs">
            <span className="text-[#8e8e93]">{lang === 'de' ? 'Boss-Mechanik' : 'Boss Mechanic'}</span>
            <span className="font-semibold" style={{ color: mechInfo.accent }}>
              {mechInfo.title} · {mechInfo.shortHint}
            </span>
          </div>
        )}
        <div className="flex justify-between">
          <span className="text-[#8e8e93]">{lang === 'de' ? 'Boss-Schaden bereit' : 'Queued Boss Damage'}</span>
          <span className="font-mono-num inline-flex items-center gap-1 font-semibold text-[#e8b84b]">
            <RewardValue kind="dmg" value={save.damageQueued + cleanOathBonus} iconClassName="h-3.5 w-3.5" />
            {cleanOathBonus > 0 ? <span>(+{cleanOathBonus} Oath)</span> : null}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-[#8e8e93]">{lang === 'de' ? 'Standhaft geblieben' : 'Resisted Bad Habits'} ({cleanBad.length})</span>
          <span className="font-mono-num font-semibold text-[#30d158]">
            <RewardList
              iconClassName="h-3.5 w-3.5"
              items={[
                { kind: 'xp', value: `+${cleanBad.length * 12}` },
                { kind: 'gold', value: `+${cleanBad.length * 3}` },
              ]}
            />
          </span>
        </div>
        {forgivenMisses.length > 0 && (
          <div className="flex justify-between">
            <span className="text-[#8e8e93]">
              {lang === 'de' ? '1× verpasst (Never Miss Twice)' : '1st Miss Forgiven (Never Miss Twice)'} ({forgivenMisses.length})
            </span>
            <span className="font-mono-num font-semibold text-[#30d158]">
              <RewardValue kind="hp" value={0} iconClassName="h-3.5 w-3.5" /> · 0 Boss
            </span>
          </div>
        )}
        <div className="flex justify-between">
          <span className="text-[#8e8e93]">
            {lang === 'de' ? '2× in Folge verpasst' : 'Missed 2+ Days in a Row'} ({doubleMisses.length})
          </span>
          <span className={`font-mono-num font-semibold ${incomingDmg > 0 || rankXpPenalty > 0 ? 'text-[#ff6961]' : 'text-[#30d158]'}`}>
            {doubleMisses.length > 0 ? (
              <span className="inline-flex flex-wrap items-center gap-1.5">
                <RewardValue kind="hp" value={`-${incomingDmg}`} iconClassName="h-3.5 w-3.5" />
                <span>·</span>
                <RewardValue kind="rankxp" value={`-${rankXpPenalty}`} iconClassName="h-3.5 w-3.5" />
                <span>· +{doubleMisses.length * 18} Boss{totalBlock > 0 ? ` (${totalBlock} blocked)` : ''}</span>
              </span>
            ) : (
              <RewardValue kind="hp" value={0} iconClassName="h-3.5 w-3.5" />
            )}
          </span>
        </div>
      </div>

      <div className="mt-5 flex justify-end gap-2.5">
        <button
          type="button"
          onClick={onClose}
          className="min-h-[42px] rounded-full border border-white/[0.08] bg-[#202024] px-5 py-2 text-xs font-semibold text-[#f5f5f7] hover:bg-[#2a2a30]"
        >
          {t.keepQuesting}
        </button>
        <button
          type="button"
          onClick={onConfirm}
          className="min-h-[42px] rounded-full bg-[#f5f5f7] px-6 py-2 text-xs font-semibold text-[#111113] hover:bg-white"
        >
          {t.resolveStrikeBtn}
        </button>
      </div>
    </div>
  );
}

function ResolutionSummaryModal({
  lang,
  summary,
  onClose,
  onOpenRankDetail,
  onOpenCutscene,
}: {
  lang: 'en' | 'de';
  summary: DayResolutionSummary;
  onClose: () => void;
  onOpenRankDetail?: () => void;
  onOpenCutscene?: (arcId: WorldMapId, stageId?: string, mode?: 'stage' | 'victory') => void;
}) {
  const t = getT(lang);
  const [animatedHp, setAnimatedHp] = useState(summary.bossHpBefore);

  useEffect(() => {
    setAnimatedHp(summary.bossHpBefore);
    const timer = window.setTimeout(() => {
      setAnimatedHp(summary.bossHpAfter);
    }, 140);
    return () => window.clearTimeout(timer);
  }, [summary]);

  const bossMax = Math.max(1, summary.bossMaxHpBefore);
  const hpPct = Math.max(0, Math.min(100, (100 * animatedHp) / bossMax));
  const trophyDef = summary.storyTrophyUnlocked ? HOME_TROPHIES[summary.storyTrophyUnlocked] : null;

  return (
    <div>
      <ModalHeader title={lang === 'de' ? 'Tages- & Kampfbericht' : 'Battle & Day Summary'} onClose={onClose} />
      <div className="space-y-3 text-sm">
        {(summary.damageDealt > 0 || summary.bossDefeated) && (
          <div className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#111114] p-4">
            <div className="flex flex-col items-center gap-3 sm:flex-row">
              <div className="relative grid h-24 w-28 shrink-0 place-items-center">
                <BossSprite
                  wins={summary.bossRotationBefore}
                  art={summary.bossArtBefore}
                  className={`h-full w-full ${summary.damageDealt > 0 ? 'animate-boss-hit' : ''}`}
                />
                {summary.damageDealt > 0 && (
                  <>
                    <svg
                      viewBox="0 0 64 64"
                      className="animate-slash-sweep pointer-events-none absolute inset-0 h-full w-full"
                      aria-hidden="true"
                    >
                      <path
                        d="M10 50 L54 12 L48 10 L14 42 Z"
                        fill="#fde047"
                        stroke="#ffffff"
                        strokeWidth="1.5"
                      />
                    </svg>
                    <span className="animate-damage-float font-mono-num pointer-events-none absolute top-0 right-0 rounded-full bg-[#ff453a] px-2 py-0.5 text-xs font-extrabold text-white shadow-lg">
                      −{summary.damageDealt}
                    </span>
                  </>
                )}
              </div>

              <div className="w-full flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-bold tracking-wide text-[#f5f5f7]">
                    {summary.bossNameBefore}
                  </p>
                  <span className="font-mono-num inline-flex items-center gap-1 text-xs font-semibold text-[#e8b84b]">
                    <RewardValue
                      kind="hp"
                      value={`${animatedHp} / ${summary.bossMaxHpBefore}`}
                      iconClassName="h-3.5 w-3.5"
                    />
                  </span>
                </div>
                <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-[#202024]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#ff453a] to-[#ff6961] transition-all duration-700 ease-out"
                    style={{ width: `${hpPct}%` }}
                  />
                </div>
                <p className="mt-2 text-xs text-[#8e8e93]">
                  {summary.bossDefeated
                    ? lang === 'de'
                      ? 'Volltreffer! Der Boss wurde bezwungen.'
                      : 'Direct strike! Boss vanquished.'
                    : lang === 'de'
                      ? `Du hast ${summary.damageDealt} Schaden verursacht.`
                      : `Your quests landed ${summary.damageDealt} damage.`}
                </p>
              </div>
            </div>
          </div>
        )}

        {summary.bossDefeated && (
          <div className="rounded-xl border border-[#e5be6b]/45 bg-[#292214] p-4 text-[#fff3d6]">
            <p className="text-base font-semibold text-[#e8b84b]">
              {lang === 'de' ? `Sieg! ${summary.bossDefeated} besiegt` : `Victory! ${summary.bossDefeated} Vanquished`}
            </p>
            <p className="mt-1 flex flex-wrap items-center gap-1.5 text-xs">
              <span>{lang === 'de' ? 'Erhalten:' : 'Earned'}</span>
              <RewardList
                iconClassName="h-3.5 w-3.5"
                items={[
                  { kind: 'xp', value: '+65' },
                  { kind: 'gold', value: '+55' },
                  { kind: 'egg', value: '+1' },
                ]}
              />
            </p>
          </div>
        )}

        {trophyDef && (
          <div className="rounded-xl border border-[#c084fc]/40 bg-[#1e172a] p-4 text-[#f3e8ff]">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#d8b4fe]">
              {lang === 'de' ? 'Kampagnen-Trophäe für dein Zuhause!' : 'Campaign Trophy Unlocked for Home!'}
            </p>
            <p className="mt-1 text-sm font-semibold text-white">
              {lang === 'de' ? trophyDef.nameDe || trophyDef.name : trophyDef.name}
            </p>
            <p className="mt-0.5 text-xs text-[#d4c5eb]">
              {lang === 'de' ? trophyDef.descDe || trophyDef.desc : trophyDef.desc}
            </p>
          </div>
        )}

        {summary.storyCutsceneId && summary.storyCutsceneArcId && onOpenCutscene && (
          <button
            type="button"
            onClick={() => {
              const cid = summary.storyCutsceneId!;
              const arcId = summary.storyCutsceneArcId!;
              if (cid.startsWith('victory:')) {
                onOpenCutscene(arcId, undefined, 'victory');
              } else {
                onOpenCutscene(arcId, cid, 'stage');
              }
            }}
            className="min-h-[42px] w-full rounded-xl border border-[#eab949]/40 bg-[#211b10] px-4 py-2 text-xs font-bold text-[#fde68a] transition hover:bg-[#2b2314]"
          >
            {lang === 'de'
              ? '✨ Merlins nächste Story-Zwischensequenz öffnen'
              : '✨ View Merlin’s Next Story Chapter Cutscene'}
          </button>
        )}

        {(summary.bossHealedAmount > 0 || summary.bossFortifiedAmount > 0) && (
          <div className="rounded-xl border border-[#ff453a]/35 bg-[#2a1719] p-4 text-[#fecaca]">
            <p className="font-semibold text-[#ff6961]">
              {lang === 'de' ? 'Der Raid-Boss hat reagiert!' : 'The Raid Boss Grew Stronger!'}
            </p>
            <p className="mt-1 text-xs">
              {summary.bossHealedAmount > 0 && (
                <span>
                  <FormattedRewardText
                    text={
                      lang === 'de'
                        ? `+${summary.bossHealedAmount} HP geheilt`
                        : `Regenerated +${summary.bossHealedAmount} HP`
                    }
                    iconClassName="h-3.5 w-3.5"
                  />
                </span>
              )}
              {summary.bossHealedAmount > 0 && summary.bossFortifiedAmount > 0 ? ' · ' : ''}
              {summary.bossFortifiedAmount > 0 && (
                <span>
                  <FormattedRewardText
                    text={
                      lang === 'de'
                        ? `+${summary.bossFortifiedAmount} HP Max-Bonus`
                        : `Fortified +${summary.bossFortifiedAmount} HP Max`
                    }
                    iconClassName="h-3.5 w-3.5"
                  />
                </span>
              )}
              {' '}
              {lang === 'de'
                ? 'durch offene Gewohnheiten.'
                : 'from unfinished daily habits.'}
            </p>
          </div>
        )}

        {summary.bossVanished && (
          <div className="rounded-xl border border-[#c084fc]/35 bg-[#20192b] p-4 text-[#e9d5ff]">
            <p className="font-semibold text-[#c084fc]">
              {lang === 'de'
                ? `${summary.bossVanished} ist verschwunden!`
                : `${summary.bossVanished} Vanished!`}
            </p>
            <p className="mt-1 text-xs">
              {lang === 'de'
                ? 'Die Woche ist vorbei — ein neuer wöchentlicher Raid-Boss erwartet dich.'
                : 'The week ended before defeat. A new weekly Raid Boss has appeared!'}
            </p>
          </div>
        )}

        {summary.milestoneChestLoot && (
          <div className="rounded-xl border border-[#a78bfa]/45 bg-[#211b2e] p-4 text-[#ede9fe]">
            <p className="text-xs font-bold uppercase tracking-wider text-[#c4b5fd]">
              {lang === 'de' ? 'Boss-Meilenstein-Truhe!' : 'Boss Milestone Chest!'}
            </p>
            <p className="mt-1 text-sm font-semibold text-white">
              <FormattedRewardText text={summary.milestoneChestLoot} iconClassName="h-3.5 w-3.5" />
            </p>
          </div>
        )}

        {summary.fainted && (
          <div className="rounded-xl border border-[#ff453a]/45 bg-[#2b1719] p-4 text-[#ffe3e8]">
            <p className="font-semibold">{lang === 'de' ? 'Vor Erschöpfung zusammengebrochen' : 'Collapsed from Exhaustion'}</p>
            <p className="mt-1 text-xs">
              <FormattedRewardText
                text={
                  lang === 'de'
                    ? 'Du wurdest im Lager mit vollen HP wiederbelebt (bis zu 15 Gold verloren).'
                    : 'You were revived at camp with full HP (lost up to 15 Gold). Tomorrow is a fresh start.'
                }
                iconClassName="h-3.5 w-3.5"
              />
            </p>
          </div>
        )}

        <div className="space-y-2 rounded-xl border border-white/[0.07] bg-[#111114] p-4">
          <div className="flex justify-between">
            <span className="text-[#8e8e93]">{lang === 'de' ? 'Ausgewertete Tage' : 'Days Resolved'}</span>
            <span className="font-mono-num font-semibold text-[#f5f5f7]">{summary.daysProcessed}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#8e8e93]">{lang === 'de' ? 'Boss-Schaden' : 'Boss Damage Dealt'}</span>
            <span className="font-mono-num font-semibold text-[#e8b84b]">
              <RewardValue kind="dmg" value={summary.damageDealt} iconClassName="h-3.5 w-3.5" />
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#8e8e93]">{lang === 'de' ? 'HP-Verlust' : 'HP Lost to Missed Quests'}</span>
            <span className="font-mono-num font-semibold text-[#ff6961]">
              <RewardValue kind="hp" value={summary.damageTaken} iconClassName="h-3.5 w-3.5" />
            </span>
          </div>
          {summary.firstMissForgivenCount > 0 && (
            <div className="flex justify-between">
              <span className="text-[#8e8e93]">
                {lang === 'de' ? 'Never Miss Twice (1. Aussetzen)' : 'Never Miss Twice (1st Miss)'}
              </span>
              <span className="font-mono-num font-semibold text-[#30d158]">
                {summary.firstMissForgivenCount} · <RewardValue kind="hp" value={0} iconClassName="h-3.5 w-3.5" />
              </span>
            </div>
          )}
          {summary.cleanXpEarned > 0 && (
            <div className="flex justify-between">
              <span className="text-[#8e8e93]">{lang === 'de' ? 'Standhaftigkeit' : 'Resisted Bad Habits'}</span>
              <span className="font-mono-num font-semibold text-[#30d158]">
                <RewardValue kind="xp" value={`+${summary.cleanXpEarned}`} iconClassName="h-3.5 w-3.5" />
              </span>
            </div>
          )}
          {summary.cleanBonusGold > 0 && (
            <div className="flex justify-between">
              <span className="text-[#8e8e93]">{lang === 'de' ? 'Bonus (Standhaftigkeit)' : 'Resisted Bonus'}</span>
              <span className="font-mono-num font-semibold text-[#e8b84b]">
                <RewardValue kind="gold" value={`+${summary.cleanBonusGold}`} iconClassName="h-3.5 w-3.5" />
              </span>
            </div>
          )}
          {summary.healed > 0 && (
            <div className="flex justify-between">
              <span className="text-[#8e8e93]">{lang === 'de' ? 'Heilgarten-Regeneration' : 'Healing Garden Regen'}</span>
              <span className="font-mono-num font-semibold text-[#30d158]">
                <RewardValue kind="hp" value={`+${summary.healed}`} iconClassName="h-3.5 w-3.5" />
              </span>
            </div>
          )}
          {summary.rankXpLost > 0 && (
            <div className="flex justify-between">
              <span className="text-[#8e8e93]">{lang === 'de' ? 'Rang verloren (2× verpasst)' : 'Rank Lost (2+ Misses)'}</span>
              <span className="font-mono-num font-semibold text-[#ff6961]">
                <RewardValue kind="rankxp" value={`−${summary.rankXpLost}`} iconClassName="h-3.5 w-3.5" />
              </span>
            </div>
          )}
          {summary.todosResetCount > 0 && (
            <div className="flex justify-between">
              <span className="text-[#8e8e93]">{lang === 'de' ? 'To-Dos für heute zurückgesetzt' : 'To-Dos Refreshed for New Day'}</span>
              <span className="font-mono-num font-semibold text-[#d1d1d6]">{summary.todosResetCount}</span>
            </div>
          )}
        </div>

        {summary.rankUpToIndex !== null && RANKS[summary.rankUpToIndex] && (
          <div className="flex items-center justify-between gap-3 rounded-xl border border-[#eab949]/40 bg-[#241c0d] p-3.5">
            <div className="flex items-center gap-3 min-w-0">
              <RankEmblem rank={RANKS[summary.rankUpToIndex]} size="sm" />
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#eab949]">
                  {lang === 'de' ? 'Neuer Rang erreicht!' : 'Rank Promoted!'}
                </p>
                <p className="truncate text-sm font-semibold text-[#f5f5f7]">
                  {lang === 'de' ? RANKS[summary.rankUpToIndex].nameDe : RANKS[summary.rankUpToIndex].nameEn} ({RANKS[summary.rankUpToIndex].tierNumeral})
                </p>
              </div>
            </div>
            {onOpenRankDetail && (
              <button
                type="button"
                onClick={onOpenRankDetail}
                className="min-h-[34px] shrink-0 whitespace-nowrap rounded-full bg-[#eab949] px-3.5 py-1 text-xs font-semibold text-[#111113] hover:brightness-110"
              >
                {lang === 'de' ? 'Rang ansehen' : 'View Rank'}
              </button>
            )}
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={onClose}
        className="mt-5 min-h-[44px] w-full rounded-full bg-[#f5f5f7] px-5 py-2.5 text-sm font-semibold text-[#111113] hover:bg-white"
      >
        {t.continueAdventure}
      </button>
    </div>
  );
}

function formatRankPerkList(rank: RankDef, lang: 'en' | 'de'): { label: string; value: string }[] {
  const rows: { label: string; value: string }[] = [];
  if (rank.perks.xpMult > 1) {
    rows.push({
      label: lang === 'de' ? 'Quest-Erfahrung' : 'Quest EXP Bonus',
      value: `+${Math.round((rank.perks.xpMult - 1) * 100)}%`,
    });
  }
  if (rank.perks.goldBonus > 0) {
    rows.push({
      label: lang === 'de' ? 'Gold pro Quest' : 'Bonus Gold / Quest',
      value: `+${rank.perks.goldBonus}`,
    });
  }
  if (rank.perks.bossDmgMult > 1) {
    rows.push({
      label: lang === 'de' ? 'Raid-Boss-Schaden' : 'Boss Attack Power',
      value: `+${Math.round((rank.perks.bossDmgMult - 1) * 100)}%`,
    });
  }
  if (rank.perks.focusXpMult > 1) {
    rows.push({
      label: lang === 'de' ? 'Fokus-Sitzungs-XP' : 'Focus Session EXP',
      value: `+${Math.round((rank.perks.focusXpMult - 1) * 100)}%`,
    });
  }
  if (rank.perks.rolloverBlock > 0) {
    rows.push({
      label: lang === 'de' ? 'Schadens-Schild (Tageswechsel)' : 'Rollover Damage Shield',
      value: `-${rank.perks.rolloverBlock} HP`,
    });
  }
  if (rank.perks.cleanHealHp > 0) {
    rows.push({
      label: lang === 'de' ? 'Heilung bei starkem Tag' : 'Clean-Day Recovery',
      value: `+${rank.perks.cleanHealHp} HP`,
    });
  }
  return rows;
}

function formatPromoRewardParts(rank: RankDef, lang: 'en' | 'de'): string[] {
  const parts: string[] = [];
  const s = rank.promotionReward.stats;
  const statEntries = (
    [
      ['STR', s.str],
      ['DEF', s.def],
      ['INT', s.int],
      ['AGI', s.agi],
    ] as const
  ).filter(([, v]) => Boolean(v && v > 0));
  if (statEntries.length > 0) {
    parts.push(statEntries.map(([k, v]) => `+${v} ${k}`).join(' · '));
  }
  if (rank.promotionReward.gold > 0) {
    parts.push(`+${rank.promotionReward.gold} Gold`);
  }
  if (rank.promotionReward.xp > 0) {
    parts.push(`+${rank.promotionReward.xp} ${lang === 'de' ? 'Bonus-EXP' : 'Bonus EXP'}`);
  }
  return parts;
}

function RankDetailModal({ save, onClose }: { save: HeroSave; onClose: () => void }) {
  const lang = save.language || 'en';
  const prog = getRankProgress(save);
  const [selectedIdx, setSelectedIdx] = useState<number>(prog.index);
  const previewRank = RANKS[selectedIdx] || prog.rank;
  const previewName = lang === 'de' ? previewRank.nameDe : previewRank.nameEn;
  const previewDesc = lang === 'de' ? previewRank.descDe : previewRank.descEn;
  const nextName = prog.nextRank ? (lang === 'de' ? prog.nextRank.nameDe : prog.nextRank.nameEn) : null;
  const highestUnlockedIdx = Math.max(prog.index, save.highestRankIndex ?? prog.index);
  const activePerks = formatRankPerkList(previewRank, lang);
  const promoParts = formatPromoRewardParts(previewRank, lang);
  const slipLoss = getRankSlipPenalty(save);

  return (
    <div className="space-y-6">
      {/* Top Bar: Back Button + Centered "RANK" Title */}
      <div className="grid grid-cols-[44px_1fr_44px] items-center">
        <button
          type="button"
          onClick={onClose}
          aria-label={lang === 'de' ? 'Schließen' : 'Close'}
          className="grid h-10 w-10 place-items-center rounded-full border border-white/[0.1] bg-[#16161c] text-[#f5f5f7] transition-colors hover:bg-[#22222b]"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <h2 className="text-center text-sm font-bold tracking-[0.22em] text-[#f5f5f7] uppercase">
          RANK
        </h2>
        <div aria-hidden="true" />
      </div>

      {/* Sculpted Shield Emblem Centerpiece */}
      <div className="flex flex-col items-center pt-1 text-center">
        <RankEmblem rank={previewRank} size="xl" animated locked={selectedIdx > prog.index} />
        <p
          className="mt-2 text-[11px] font-bold tracking-[0.22em] uppercase"
          style={{ color: previewRank.accentHex }}
        >
          {lang === 'de' ? `Rang ${previewRank.tierNumeral} von XIV` : `Rank ${previewRank.tierNumeral} of XIV`}
          {selectedIdx === prog.index
            ? lang === 'de'
              ? ' · Aktuell'
              : ' · Current'
            : selectedIdx < prog.index
              ? lang === 'de'
                ? ' · Erreicht'
                : ' · Cleared'
              : ` · ${previewRank.minXp.toLocaleString()}`}
        </p>
        <h3 className="mt-1 text-2xl font-bold tracking-[-0.02em] text-[#f5f5f7]">{previewName}</h3>
        <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-[#9c9cb0]">{previewDesc}</p>
      </div>

      {/* Current XP Block (clean, no Global Rank) */}
      <div className="rounded-2xl border border-white/[0.08] bg-[#111116] p-4">
        <div className="flex items-baseline justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.14em] text-[#8e8e93] uppercase">
              RANK SCORE
            </p>
            <p className="font-mono-num mt-0.5 text-3xl font-bold tracking-tight text-[#f5f5f7]">
              <RewardValue kind="rankxp" value={prog.currentXp.toLocaleString()} iconClassName="h-5 w-5" />
            </p>
          </div>
          <p className="font-mono-num text-right text-xs font-semibold text-[#8e8e93]">
            {prog.isMax
              ? lang === 'de'
                ? 'Höchster Rang'
                : 'Apex Reached'
              : `${Math.round(prog.pct)}%`}
          </p>
        </div>

        <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-[#1e1e26]">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: `${prog.pct}%`,
              background: `linear-gradient(90deg, ${prog.rank.coreHex}, #eab949)`,
              boxShadow: `0 0 12px ${prog.rank.coreHex}88`,
            }}
          />
        </div>

        <p className="font-mono-num mt-2 flex items-center gap-1 text-xs text-[#8e8e93]">
          {prog.isMax ? (
            lang === 'de' ? (
              'Du hast den höchsten Rang des Ordens gemeistert.'
            ) : (
              'You have mastered the highest rank of the Order.'
            )
          ) : (
            <>
              <RewardValue kind="rankxp" value={prog.xpToGo.toLocaleString()} iconClassName="h-3.5 w-3.5" />
              <span>{lang === 'de' ? `bis ${nextName}` : `to ${nextName}`}</span>
            </>
          )}
        </p>

        <p className="mt-2.5 flex flex-wrap items-center gap-1 border-t border-white/[0.06] pt-2 text-[11px] leading-relaxed text-[#6e6e7a]">
          {lang === 'de' ? (
            <>
              <span>Schlechte Gewohnheiten oder 2× verpasste Aufgaben ziehen deinen Rang um</span>
              <RewardValue kind="rankxp" value={`−${slipLoss}`} iconClassName="h-3 w-3" />
              <span>zurück.</span>
            </>
          ) : (
            <>
              <span>Bad habit slips or 2+ missed days pull your rank bar down by</span>
              <RewardValue kind="rankxp" value={`−${slipLoss}`} iconClassName="h-3 w-3" />
              <span>.</span>
            </>
          )}
        </p>
      </div>

      {/* Selected Rank Perks & Benefits */}
      <div className="space-y-3 rounded-2xl border border-white/[0.08] bg-[#111116] p-4">
        <div className="flex items-center justify-between gap-2">
          <h4 className="text-xs font-bold tracking-[0.12em] text-[#f5f5f7] uppercase">
            {selectedIdx === prog.index
              ? lang === 'de'
                ? 'Aktive Rang-Vorteile'
                : 'Active Rank Perks'
              : lang === 'de'
                ? `Vorteile: ${previewName}`
                : `Perks: ${previewName}`}
          </h4>
          <span className="font-mono-num text-[11px] font-semibold" style={{ color: previewRank.accentHex }}>
            <RewardValue kind="rankxp" value={previewRank.minXp.toLocaleString()} iconClassName="h-3.5 w-3.5" />
          </span>
        </div>

        {activePerks.length > 0 ? (
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {activePerks.map((perk) => (
              <div
                key={perk.label}
                className="flex items-center justify-between gap-2 rounded-xl border border-white/[0.06] bg-[#17171e] px-3 py-2 text-xs"
              >
                <span className="text-[#a1a1aa]">{perk.label}</span>
                <span className="font-mono-num font-bold text-[#f5f5f7]">{perk.value}</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-[#8e8e93]">
            {lang === 'de'
              ? 'Erreiche 300 für Novize, um erste dauerhafte Boni und Stats freizuschalten.'
              : 'Reach 300 for Novice to unlock your first permanent bonuses and stat gains.'}
          </p>
        )}

        {promoParts.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] pt-2.5 text-xs">
            <span className="text-[#8e8e93]">
              {selectedIdx <= highestUnlockedIdx
                ? lang === 'de'
                  ? 'Aufstiegsbelohnung (erhalten)'
                  : 'Promotion Reward (claimed)'
                : lang === 'de'
                  ? 'Aufstiegsbelohnung'
                  : 'Promotion Reward'}
            </span>
            <span className="font-mono-num font-semibold text-[#eab949]">
              <FormattedRewardText text={promoParts.join(' · ')} iconClassName="h-3.5 w-3.5" />
            </span>
          </div>
        )}
      </div>

      {/* All 14 Ranks Progression Selector */}
      <div>
        <div className="mb-2.5 flex items-center justify-between">
          <h4 className="text-xs font-bold tracking-[0.12em] text-[#8e8e93] uppercase">
            {lang === 'de' ? 'Alle 14 Ränge antippen' : 'Tap any Rank to Inspect'}
          </h4>
          <span className="font-mono-num text-[11px] text-[#6e6e7a]">I – XIV</span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {RANKS.map((r, i) => {
            const isCurrent = i === prog.index;
            const isSelected = i === selectedIdx;
            const unlocked = i <= prog.index;
            const rName = lang === 'de' ? r.nameDe : r.nameEn;

            return (
              <button
                key={r.id}
                type="button"
                onClick={() => setSelectedIdx(i)}
                className={`flex min-h-[56px] items-center gap-2.5 rounded-2xl border p-2.5 text-left transition-colors ${
                  isSelected
                    ? 'border-white/30 bg-[#1a1a24]'
                    : isCurrent
                      ? 'border-[#eab949]/40 bg-[#181612]'
                      : unlocked
                        ? 'border-white/[0.08] bg-[#121217] hover:bg-[#181820]'
                        : 'border-white/[0.05] bg-[#0e0e13] opacity-70 hover:opacity-95'
                }`}
              >
                <RankEmblem rank={r} size="sm" locked={!unlocked} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1">
                    <span className="truncate text-xs font-semibold text-[#f5f5f7]">{rName}</span>
                    <span
                      className="font-mono-num shrink-0 text-[10px] font-bold"
                      style={{ color: unlocked ? r.accentHex : '#636369' }}
                    >
                      {r.tierNumeral}
                    </span>
                  </div>
                  <p className="font-mono-num mt-0.5 flex items-center gap-1 text-[10px] text-[#8e8e93]">
                    <RewardValue kind="rankxp" value={r.minXp.toLocaleString()} iconClassName="h-3 w-3" />
                    {isCurrent ? <span>{lang === 'de' ? '· Aktiv' : '· Active'}</span> : null}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function RankUpModal({
  save,
  rankIndex,
  onClose,
  onViewRank,
}: {
  save: HeroSave;
  rankIndex: number;
  onClose: () => void;
  onViewRank?: () => void;
}) {
  const lang = save.language || 'en';
  const rank = RANKS[rankIndex] || RANKS[0];
  const rankName = lang === 'de' ? rank.nameDe : rank.nameEn;
  const rankDesc = lang === 'de' ? rank.descDe : rank.descEn;
  const promoParts = formatPromoRewardParts(rank, lang);
  const perks = formatRankPerkList(rank, lang);

  return (
    <div className="space-y-5 text-center">
      <p className="text-[11px] font-bold tracking-[0.26em] text-[#eab949] uppercase">
        {lang === 'de' ? 'Rangaufstieg' : 'Rank Promotion'}
      </p>

      <div className="flex flex-col items-center">
        <RankEmblem rank={rank} size="xl" animated />
        <p
          className="mt-2 text-xs font-bold tracking-[0.2em] uppercase"
          style={{ color: rank.accentHex }}
        >
          {lang === 'de' ? `Rang ${rank.tierNumeral}` : `Rank ${rank.tierNumeral}`}
        </p>
        <h2 className="mt-1 text-3xl font-bold tracking-[-0.02em] text-[#f5f5f7]">{rankName}</h2>
        <p className="mt-2 max-w-sm text-xs leading-relaxed text-[#a1a1aa]">{rankDesc}</p>
      </div>

      {promoParts.length > 0 && (
        <div className="rounded-2xl border border-[#eab949]/35 bg-[#1b170e] p-4">
          <p className="text-[11px] font-bold tracking-wider text-[#eab949] uppercase">
            {lang === 'de' ? 'Aufstiegs-Belohnung erhalten' : 'Promotion Rewards Claimed'}
          </p>
          <p className="font-mono-num mt-1.5 text-sm font-bold text-[#f5f5f7]">
            <FormattedRewardText text={promoParts.join(' · ')} iconClassName="h-4 w-4" />
          </p>
        </div>
      )}

      {perks.length > 0 && (
        <div className="rounded-2xl border border-white/[0.08] bg-[#111116] p-4 text-left">
          <p className="mb-2.5 text-center text-[11px] font-bold tracking-wider text-[#8e8e93] uppercase">
            {lang === 'de' ? 'Neue Rang-Vorteile aktiv' : 'Active Rank Benefits'}
          </p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {perks.map((p) => (
              <div
                key={p.label}
                className="flex items-center justify-between gap-2 rounded-xl border border-white/[0.06] bg-[#17171e] px-3 py-2 text-xs"
              >
                <span className="text-[#a1a1aa]">{p.label}</span>
                <span className="font-mono-num font-bold text-[#f5f5f7]">{p.value}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="flex flex-col gap-2.5 sm:flex-row">
        {onViewRank && (
          <button
            type="button"
            onClick={onViewRank}
            className="min-h-[44px] flex-1 rounded-full border border-white/[0.12] bg-[#17171e] px-5 py-2.5 text-sm font-semibold text-[#f5f5f7] hover:bg-[#22222b] whitespace-nowrap"
          >
            {lang === 'de' ? 'Rang & Vorteile ansehen' : 'Inspect Rank'}
          </button>
        )}
        <button
          type="button"
          onClick={onClose}
          className="min-h-[44px] flex-1 rounded-full bg-[#f5f5f7] px-5 py-2.5 text-sm font-semibold text-[#111113] hover:bg-white whitespace-nowrap"
        >
          {lang === 'de' ? 'Weiter' : 'Continue'}
        </button>
      </div>
    </div>
  );
}

function MerlinCutsceneModal({
  save,
  arcId,
  stageId,
  mode,
  onClose,
}: {
  save: HeroSave;
  arcId: WorldMapId;
  stageId?: string;
  mode: 'stage' | 'victory';
  onClose: () => void;
}) {
  const lang = save.language || 'en';
  const de = lang === 'de';
  const arc = getStoryArcDef(arcId);
  const mapDef = WORLD_MAPS.find((m) => m.id === arc.id) || WORLD_MAPS[0];
  const stageIdx = stageId
    ? Math.max(0, arc.stages.findIndex((st) => st.id === stageId))
    : Math.min(arc.stages.length - 1, save.storyArc?.stageByArc?.[arc.id] ?? 0);
  const stage = arc.stages[stageIdx] || arc.stages[0];
  const region = WORLD_REGIONS.find((r) => r.id === stage.regionId);
  const trophy = HOME_TROPHIES[arc.rewardTrophyId];

  if (mode === 'victory') {
    return (
      <div className="space-y-5 text-center">
        <p className="text-[11px] font-bold tracking-[0.26em] text-[#eab949] uppercase">
          {de ? `Kapitel ${arc.chapterNumeral} Abgeschlossen` : `Chapter ${arc.chapterNumeral} Complete`}
        </p>

        <div className="mx-auto grid h-24 w-20 place-items-center rounded-2xl border border-[#eab949]/35 bg-[#15131c] p-2">
          <MerlinAvatar speaking includeBackground={false} classNameWrapper="h-20 w-16" />
        </div>

        <div>
          <h2 className="text-2xl font-bold tracking-[-0.02em] text-[#f5f5f7]">
            {de ? arc.victoryTitleDe : arc.victoryTitleEn}
          </h2>
          <p className="mt-1 text-xs font-semibold" style={{ color: mapDef.accent }}>
            {de ? mapDef.nameDe : mapDef.name}
          </p>
        </div>

        <div className="rounded-2xl border border-white/[0.08] bg-[#121218] p-4 text-left">
          <p className="mb-1 text-[11px] font-bold uppercase tracking-wider text-[#eab949]">Merlin</p>
          <p className="text-sm leading-relaxed text-[#e4e4ec]">
            {de ? arc.victoryMerlinDe : arc.victoryMerlinEn}
          </p>
        </div>

        {trophy && (
          <div className="rounded-2xl border border-[#eab949]/40 bg-[#1c170e] p-4 text-left">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#eab949]">
              {de ? 'Zuhause-Trophäe & Kapitel-Belohnung' : 'Home Trophy & Chapter Rewards'}
            </p>
            <p className="mt-1 text-sm font-bold text-white">
              {de ? trophy.nameDe || trophy.name : trophy.name}
            </p>
            <p className="mt-0.5 text-xs text-[#d4c5eb]">
              {de ? trophy.descDe || trophy.desc : trophy.desc}
            </p>
            <p className="font-mono-num mt-2 text-xs font-semibold text-[#5ce09e]">
              <RewardList
                iconClassName="h-3.5 w-3.5"
                items={[
                  { kind: 'xp', value: `+${arc.rewardXp}` },
                  { kind: 'gold', value: `+${arc.rewardGold}` },
                  { kind: 'egg', value: `+${arc.rewardEggs}` },
                ]}
              />
            </p>
          </div>
        )}

        <button
          type="button"
          onClick={onClose}
          className="min-h-[44px] w-full rounded-full bg-[#f5f5f7] px-5 py-2.5 text-sm font-semibold text-[#111113] hover:bg-white"
        >
          {de ? 'Abenteuer fortsetzen' : 'Continue Adventure'}
        </button>
      </div>
    );
  }

  const mech = getBossMechanicInfo(stage.mechanic, stage.mechanicDomain, lang);

  return (
    <div className="space-y-5">
      <div className="text-center">
        <p className="text-[11px] font-bold tracking-[0.24em] uppercase" style={{ color: mapDef.accent }}>
          {de ? `Kapitel ${arc.chapterNumeral} · Etappe ${stageIdx + 1} / ${arc.stages.length}` : `Chapter ${arc.chapterNumeral} · Stage ${stageIdx + 1} / ${arc.stages.length}`}
        </p>
        <h2 className="mt-1 text-xl font-bold tracking-[-0.02em] text-[#f5f5f7]">
          {de ? stage.cutsceneTitleDe : stage.cutsceneTitleEn}
        </h2>
        {region && (
          <p className="mt-0.5 text-xs text-[#8e8e93]">
            {de ? `Schauplatz: ${region.name}` : `Region: ${region.name}`}
          </p>
        )}
      </div>

      {/* Dramatic Boss Showcase */}
      <div
        className="relative flex flex-col items-center rounded-2xl border border-white/[0.08] p-4"
        style={{
          background: `radial-gradient(circle at 50% 42%, ${stage.color}22 0%, #0d0d12 72%)`,
        }}
      >
        <div className="h-32 w-40">
          <BossSprite wins={stageIdx} art={stage.art} className="h-full w-full" />
        </div>
        <p className="mt-2 text-sm font-extrabold tracking-wide text-[#f5f5f7]">{stage.bossName}</p>
        <p className="text-xs text-[#9c9cb0]">
          {de ? stage.bossSubtitleDe : stage.bossSubtitleEn} ·{' '}
          <span className="font-mono-num font-semibold text-[#f5f5f7]">
            <RewardValue kind="hp" value={stage.hp} iconClassName="h-3.5 w-3.5" />
          </span>
        </p>
      </div>

      {/* Merlin Story Dialogue */}
      <div className="flex items-start gap-3.5 rounded-2xl border border-white/[0.08] bg-[#121218] p-4">
        <div className="grid h-16 w-12 shrink-0 place-items-center rounded-xl border border-white/[0.08] bg-[#0a0a0f] p-1">
          <MerlinAvatar speaking includeBackground={false} classNameWrapper="h-14 w-10" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#eab949]">Merlin</p>
          <p className="mt-1 text-xs leading-relaxed text-[#e4e4ec]">
            {de ? stage.merlinTextDe : stage.merlinTextEn}
          </p>
        </div>
      </div>

      {/* Boss Special Mechanic Callout */}
      <div className="rounded-2xl border border-white/[0.08] bg-[#121218] p-3.5">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="font-bold uppercase tracking-wider text-[#8e8e93]">
            {de ? 'Spezial-Mechanik' : 'Special Mechanic'}
          </span>
          <span className="font-bold" style={{ color: mech.accent }}>
            {mech.title} · {mech.shortHint}
          </span>
        </div>
        <p className="mt-1 text-xs leading-relaxed text-[#a1a1aa]">{mech.detail}</p>
      </div>

      <button
        type="button"
        onClick={onClose}
        className="min-h-[44px] w-full rounded-full bg-[#f5f5f7] px-5 py-2.5 text-sm font-semibold text-[#111113] hover:bg-white"
      >
        {de ? 'In die Schlacht ziehen' : 'Enter Campaign Battle'}
      </button>
    </div>
  );
}
