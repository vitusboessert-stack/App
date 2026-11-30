import { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Calendar,
  CalendarCheck2,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  Compass,
  Flame,
  GripVertical,
  ListChecks,
  Menu,
  Minus,
  Moon,
  Pencil,
  Pin,
  PinOff,
  Plus,
  RotateCcw,
  Sparkles,
  Sun,
  Sunrise,
  Sword,
  Trash2,
  X,
} from 'lucide-react';
import {
  DOMAIN_META,
  PRIORITY_CONFIG,
  STORE_KEY,
  type AvatarConfig,
  type ClassName,
  type EquipSlot,
  type HeroSave,
  type HomeRoomId,
  type RealmSection,
  type TabId,
  type TaskPriority,
  type TimeOfDay,
  type TodoResetMode,
  type WorldMapId,
} from './types/arcana';
import {
  activateCosmetic,
  addHabit,
  addLog,
  ascendHome,
  buyCosmetic,
  buyHomeFurniture,
  buyHomeMasterwork,
  buyItem,
  buyPetTreats,
  buyQuestItemWithDetail,
  calcStats,
  cancelFocusSession,
  claimDailyBoardBonus,
  claimDailyChallenge,
  claimOnboardingWishPet,
  claimWeeklyChallenge,
  cloneSave,
  completeFocusSession,
  completeHabit,
  completeTodo,
  defaultSave,
  dismissMerlinWeeklyTip,
  ensureValidClassWeapon,
  equipGear,
  evaluateWeeklyBoss,
  exploreRegion,
  exportSaveJson,
  feedPet,
  getBossMechanicInfo,
  getBossRemainingDays,
  getCurrentBossDef,
  getCurrentBossMaxHp,
  getHabitRewardPreview,
  getIsoWeekKey,
  getMerlinWeeklyInsight,
  getOnboardingTasks,
  getRankProgress,
  getTodoRewardPreview,
  getWeeklyBossAffinity,
  hatchEgg,
  hydrate,
  inferDomain,
  isHabitDue,
  isSunday,
  joinDailyChallenge,
  joinWeeklyChallenge,
  loadSave,
  markCutsceneSeen,
  maxHp,
  maxMp,
  migrateV1,
  persistSave,
  recordSlip,
  renameHome,
  renamePet,
  reorderOrMoveHabit,
  reorderOrMoveTodo,
  resolveDays,
  selectClassSpecialization,
  selectStoryArc,
  setHabitPriority,
  setTodoPriority,
  setTodoResetMode,
  startFocusSession,
  submitWeeklyReview,
  switchHeroClass,
  syncDailyQuestBoard,
  today,
  toggleQuestPin,
  travelToRegion,
  uid,
  unequipSlot,
  unlockSkillNode,
  updateHabit,
  upgradeHomeRoom,
  useClassSkill,
  xpNeeded,
  type DayResolutionSummary,
} from './engine/game';
import { useAtmosphere } from './engine/atmosphere';
import { generateMerlinSpeech, type MerlinSpeech } from './engine/merlin';
import { playSfx, setAmbientVolume, stopAmbientSoundscape, syncAmbientAudio } from './engine/sound';
import { getDomainLabel, getT, getTimeOfDayLabel } from './i18n/translations';
import { FocusDungeonView, type FocusClaimResult } from './components/FocusDungeonView';
import { Modals, type ActiveModal } from './components/Modals';
import { OnboardingFlow } from './components/OnboardingFlow';
import { BossSprite, HeroAvatar, MerlinAvatar, QuestBoardIcon } from './components/PixelSprite';
import { OfflineIndicator, PWAInstallButton } from './components/PwaControls';
import { RankEmblem } from './components/RankBadgeArt';
import { RealmViews } from './components/RealmViews';
import {
  DomainBadgeIcon,
  FormattedRewardText,
  RewardIcon,
  RewardList,
  RewardValue,
} from './components/RewardIcons';

type AppScreen = 'splash' | 'start' | 'onboarding' | 'game';

interface DragItemState {
  kind: 'habit' | 'todo';
  id: string;
  title: string;
  sourceSlot: TimeOfDay;
  overId: string | null;
  overSlot: TimeOfDay;
  x: number;
  y: number;
}

const TIME_SLOT_ORDER: TimeOfDay[] = ['morning', 'day', 'evening', 'any'];

export default function App() {
  const pendingRolloverRef = useRef<DayResolutionSummary | null>(null);
  const [save, setSave] = useState<HeroSave | null>(() => {
    const loaded = loadSave();
    if (loaded) {
      const summary = resolveDays(loaded);
      if (summary) {
        pendingRolloverRef.current = summary;
      }
      persistSave(loaded);
    }
    return loaded;
  });
  const [screen, setScreen] = useState<AppScreen>(() => (save ? 'splash' : 'start'));
  const [tab, setTab] = useState<TabId>('habits');
  const [realmSection, setRealmSection] = useState<RealmSection>('');
  const [timeFilter, setTimeFilter] = useState<'all' | TimeOfDay>('all');
  const [todoTimeFilter, setTodoTimeFilter] = useState<'all' | TimeOfDay>('all');
  const [modal, setModal] = useState<ActiveModal>(null);
  const [merlinSpeech, setMerlinSpeech] = useState<MerlinSpeech | null>(null);
  const [toast, setToast] = useState<string>('');
  const [undoSnapshot, setUndoSnapshot] = useState<HeroSave | null>(null);
  const [focusNowMs, setFocusNowMs] = useState(() => Date.now());
  const [lastFocusResult, setLastFocusResult] = useState<FocusClaimResult | null>(null);
  const [dragState, setDragState] = useState<DragItemState | null>(null);
  const toastTimer = useRef<number | null>(null);
  const pendingDragRef = useRef<{
    kind: 'habit' | 'todo';
    id: string;
    title: string;
    sourceSlot: TimeOfDay;
    startX: number;
    startY: number;
    pointerId: number;
    timerId: number;
  } | null>(null);
  const dragPointerIdRef = useRef<number | null>(null);
  const dragPointerPosRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const dragLatestRef = useRef<DragItemState | null>(null);
  const justDraggedRef = useRef(false);
  const [autoCollapseDone, setAutoCollapseDone] = useState<boolean>(() => {
    try {
      const savedPref = window.localStorage.getItem('arcana_auto_collapse_done');
      return savedPref === null ? true : savedPref === 'true';
    } catch {
      return true;
    }
  });
  const [slotOpenOverrides, setSlotOpenOverrides] = useState<Record<string, boolean>>({});
  const [shimmerSlots, setShimmerSlots] = useState<Record<string, boolean>>({});
  const [holdingOpenSlots, setHoldingOpenSlots] = useState<Record<string, boolean>>({});
  const prevSlotCompleteRef = useRef<Record<string, boolean> | null>(null);
  const slotTimersRef = useRef<Record<string, number>>({});

  const atmos = useAtmosphere(save?.atmosphereMode || 'auto');

  const notify = (msg: string, undoTarget: HeroSave | null = null) => {
    setToast(msg);
    setUndoSnapshot(undoTarget);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(
      () => {
        setToast('');
        setUndoSnapshot(null);
      },
      undoTarget ? 5000 : 2800
    );
  };

  useEffect(() => {
    return () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
      Object.values(slotTimersRef.current).forEach((tid) => window.clearTimeout(tid));
      stopAmbientSoundscape();
    };
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem('arcana_auto_collapse_done', String(autoCollapseDone));
    } catch {
      // ignore storage errors
    }
  }, [autoCollapseDone]);

  useEffect(() => {
    if (!save) return;
    const todayKey = today();
    const dueList = save.habits.filter((h) => isHabitDue(h));
    const nextStatus: Record<string, boolean> = {};

    for (const slot of TIME_SLOT_ORDER) {
      const slotGood = dueList.filter((h) => (h.timeOfDay || 'any') === slot && h.kind === 'good');
      nextStatus[`habit:${slot}`] =
        slotGood.length > 0 && slotGood.every((h) => h.doneDates.includes(todayKey));

      const slotTodos = save.todos.filter((td) => (td.timeOfDay || 'any') === slot);
      nextStatus[`todo:${slot}`] =
        slotTodos.length > 0 && slotTodos.every((td) => td.done);
    }

    const prev = prevSlotCompleteRef.current;
    if (prev !== null) {
      const newlyDone: string[] = [];
      const reopened: string[] = [];

      for (const key of Object.keys(nextStatus)) {
        if (nextStatus[key] && !prev[key]) newlyDone.push(key);
        else if (!nextStatus[key] && prev[key]) reopened.push(key);
      }

      if (newlyDone.length > 0) {
        setShimmerSlots((curr) => {
          const copy = { ...curr };
          newlyDone.forEach((k) => {
            copy[k] = true;
          });
          return copy;
        });
        setHoldingOpenSlots((curr) => {
          const copy = { ...curr };
          newlyDone.forEach((k) => {
            copy[k] = true;
          });
          return copy;
        });
        setSlotOpenOverrides((curr) => {
          const copy = { ...curr };
          newlyDone.forEach((k) => {
            delete copy[k];
          });
          return copy;
        });

        newlyDone.forEach((k) => {
          const sTimerKey = `shimmer:${k}`;
          if (slotTimersRef.current[sTimerKey]) window.clearTimeout(slotTimersRef.current[sTimerKey]);
          slotTimersRef.current[sTimerKey] = window.setTimeout(() => {
            setShimmerSlots((curr) => {
              if (!curr[k]) return curr;
              const copy = { ...curr };
              delete copy[k];
              return copy;
            });
          }, 1450);

          const hTimerKey = `hold:${k}`;
          if (slotTimersRef.current[hTimerKey]) window.clearTimeout(slotTimersRef.current[hTimerKey]);
          slotTimersRef.current[hTimerKey] = window.setTimeout(() => {
            setHoldingOpenSlots((curr) => {
              if (!curr[k]) return curr;
              const copy = { ...curr };
              delete copy[k];
              return copy;
            });
          }, 780);
        });
      }

      if (reopened.length > 0) {
        setSlotOpenOverrides((curr) => {
          const copy = { ...curr };
          reopened.forEach((k) => {
            delete copy[k];
          });
          return copy;
        });
      }
    }

    prevSlotCompleteRef.current = nextStatus;
  }, [save]);

  useEffect(() => {
    if (!save || screen !== 'game') {
      stopAmbientSoundscape();
      return;
    }
    const effectiveTrack = save.ambientAutoWeather
      ? atmos.recommendedTrack
      : save.ambientTrack || 'guild-hall';
    syncAmbientAudio(
      Boolean(save.ambientEnabled),
      effectiveTrack,
      typeof save.ambientVolume === 'number' ? save.ambientVolume : 0.45
    );
  }, [
    screen,
    save?.ambientEnabled,
    save?.ambientTrack,
    save?.ambientVolume,
    save?.ambientAutoWeather,
    atmos.recommendedTrack,
  ]);

  useEffect(() => {
    if (screen !== 'game' || !save?.focus?.active) return;
    setFocusNowMs(Date.now());
    const id = window.setInterval(() => setFocusNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [screen, Boolean(save?.focus?.active)]);

  // Auto-rollover check when app regains focus or midnight passes while open
  useEffect(() => {
    if (screen !== 'game') return;
    const checkRollover = () => {
      setSave((prev) => {
        if (!prev || prev.lastDay === today()) return prev;
        const draft = cloneSave(prev);
        const summary = resolveDays(draft);
        persistSave(draft);
        if (summary) {
          setModal({ type: 'resolution-summary', summary });
        }
        return draft;
      });
    };
    const onVisibility = () => {
      if (document.visibilityState === 'visible') checkRollover();
    };
    window.addEventListener('focus', checkRollover);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('focus', checkRollover);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [screen]);

  const clearPendingDrag = () => {
    if (pendingDragRef.current) {
      window.clearTimeout(pendingDragRef.current.timerId);
      pendingDragRef.current = null;
    }
  };

  useEffect(() => {
    dragLatestRef.current = dragState;
  }, [dragState]);

  useEffect(() => {
    if (!dragState) return;
    const activeKind = dragState.kind;
    const prevBodyTouchAction = document.body.style.touchAction;
    const prevBodyUserSelect = document.body.style.userSelect;
    document.body.style.touchAction = 'none';
    document.body.style.userSelect = 'none';

    let rafId = 0;
    const stepAutoScroll = () => {
      const y = dragPointerPosRef.current.y;
      const vh = window.innerHeight;
      const edge = 76;
      if (y > 0 && y < edge) {
        const strength = (edge - y) / edge;
        window.scrollBy(0, -Math.max(1, Math.round(strength * 4.5)));
      } else if (y > vh - edge) {
        const strength = (y - (vh - edge)) / edge;
        window.scrollBy(0, Math.max(1, Math.round(strength * 4.5)));
      }
      rafId = window.requestAnimationFrame(stepAutoScroll);
    };
    rafId = window.requestAnimationFrame(stepAutoScroll);

    const resolveTargetAtPoint = (clientX: number, clientY: number) => {
      const els = document.elementsFromPoint(clientX, clientY);
      let foundId: string | null = null;
      let foundSlot: TimeOfDay | null = null;
      for (const el of els) {
        const dndKind = el.getAttribute('data-dnd-kind');
        if (!foundId) {
          const itemId = el.getAttribute('data-dnd-item-id');
          if (itemId && dndKind === activeKind) {
            const rect = el.getBoundingClientRect();
            const inset = Math.min(10, rect.height * 0.16);
            if (clientY >= rect.top + inset && clientY <= rect.bottom - inset) {
              foundId = itemId;
            }
          }
        }
        if (!foundSlot) {
          const slotAttr = el.getAttribute('data-dnd-slot') as TimeOfDay | null;
          if (slotAttr && dndKind === activeKind) {
            foundSlot = slotAttr;
          }
        }
        if (foundId && foundSlot) break;
      }
      return { foundId, foundSlot };
    };

    const handleMove = (e: PointerEvent) => {
      if (dragPointerIdRef.current !== null && e.pointerId !== dragPointerIdRef.current) return;
      if (e.cancelable) e.preventDefault();
      dragPointerPosRef.current = { x: e.clientX, y: e.clientY };
      const { foundId, foundSlot } = resolveTargetAtPoint(e.clientX, e.clientY);
      setDragState((prev) => {
        if (!prev) return null;
        return {
          ...prev,
          x: e.clientX,
          y: e.clientY,
          overId: foundId ?? (foundSlot && foundSlot !== prev.overSlot ? null : prev.overId),
          overSlot: foundSlot || prev.overSlot,
        };
      });
    };

    const preventTouchScroll = (e: TouchEvent) => {
      if (e.cancelable) e.preventDefault();
      const t0 = e.touches[0];
      if (!t0) return;
      dragPointerPosRef.current = { x: t0.clientX, y: t0.clientY };
      const { foundId, foundSlot } = resolveTargetAtPoint(t0.clientX, t0.clientY);
      setDragState((prev) => {
        if (!prev) return null;
        return {
          ...prev,
          x: t0.clientX,
          y: t0.clientY,
          overId: foundId ?? (foundSlot && foundSlot !== prev.overSlot ? null : prev.overId),
          overSlot: foundSlot || prev.overSlot,
        };
      });
    };

    const finishDrag = (e?: PointerEvent | TouchEvent) => {
      if (e && 'pointerId' in e && dragPointerIdRef.current !== null && e.pointerId !== dragPointerIdRef.current) {
        return;
      }
      dragPointerIdRef.current = null;
      const latest = dragLatestRef.current;
      clearPendingDrag();
      setDragState(null);
      if (!latest) return;
      justDraggedRef.current = true;
      window.setTimeout(() => {
        justDraggedRef.current = false;
      }, 240);

      setSave((prev) => {
        if (!prev) return prev;
        const draft = cloneSave(prev);
        const res =
          latest.kind === 'habit'
            ? reorderOrMoveHabit(draft, latest.id, latest.overId, latest.overSlot)
            : reorderOrMoveTodo(draft, latest.id, latest.overId, latest.overSlot);
        if (!res.ok) return prev;
        persistSave(draft);
        return draft;
      });
    };

    window.addEventListener('pointermove', handleMove, { passive: false });
    window.addEventListener('touchmove', preventTouchScroll, { passive: false });
    window.addEventListener('pointerup', finishDrag);
    window.addEventListener('touchend', finishDrag);
    window.addEventListener('pointercancel', finishDrag);
    return () => {
      window.cancelAnimationFrame(rafId);
      document.body.style.touchAction = prevBodyTouchAction;
      document.body.style.userSelect = prevBodyUserSelect;
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('touchmove', preventTouchScroll);
      window.removeEventListener('pointerup', finishDrag);
      window.removeEventListener('touchend', finishDrag);
      window.removeEventListener('pointercancel', finishDrag);
    };
  }, [Boolean(dragState)]);

  const mutate = <T,>(
    fn: (draft: HeroSave) => T,
    opts?: { suppressRankModal?: boolean }
  ): T | undefined => {
    if (!save) return undefined;
    const prevHighestRank = save.highestRankIndex ?? 0;
    const draft = cloneSave(save);
    const result = fn(draft);
    persistSave(draft);
    setSave(draft);
    if (!opts?.suppressRankModal && (draft.highestRankIndex ?? 0) > prevHighestRank) {
      const reachedIdx = draft.highestRankIndex ?? 0;
      playSfx('level', draft.soundEnabled);
      setModal({ type: 'rank-up', rankIndex: reachedIdx });
    }
    return result;
  };

  const finishSplash = () => {
    setScreen('game');
    if (pendingRolloverRef.current) {
      setModal({ type: 'resolution-summary', summary: pendingRolloverRef.current });
      pendingRolloverRef.current = null;
    }
  };

  useEffect(() => {
    if (screen !== 'splash') return;
    if (!save) {
      setScreen('start');
      return;
    }
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const timer = window.setTimeout(finishSplash, reduced ? 150 : 1250);
    return () => window.clearTimeout(timer);
  }, [screen, save]);

  const lang = save?.language || 'en';
  const t = getT(lang);

  const handleUndo = () => {
    if (!undoSnapshot) return;
    const restored = cloneSave(undoSnapshot);
    persistSave(restored);
    setSave(restored);
    setUndoSnapshot(null);
    setMerlinSpeech(null);
    notify(t.undone);
  };

  if (screen === 'splash' && save) {
    const splashPet = save.pets.find((p) => p.id === save.activePetId) || null;
    return (
      <div
        onClick={finishSplash}
        className="flex min-h-dvh cursor-pointer flex-col items-center justify-center bg-[#0d0d0f] px-6 text-center select-none"
      >
        <OfflineIndicator lang={lang} />
        <div className="animate-splash-hero flex flex-col items-center">
          <div className="relative rounded-3xl border border-white/[0.1] bg-[#18181b] p-2 shadow-2xl">
            <HeroAvatar
              avatar={save.avatar}
              className={save.className}
              equipped={save.equipped}
              costume={save.costume}
              costumeMode={save.costumeMode}
              activeCosmetics={save.activeCosmetics}
              activePet={splashPet}
              classNameWrapper="h-32 w-24 rounded-2xl"
            />
          </div>

          <p className="mt-6 text-xs font-bold tracking-[0.35em] text-[#8e8e93]">ARCANA</p>
          <h1 className="mt-1.5 text-2xl font-semibold tracking-[-0.02em] text-[#f5f5f7]">
            {lang === 'de' ? `Willkommen zurück, ${save.name}` : `Welcome back, ${save.name}`}
          </h1>
          <p className="font-mono-num mt-1 text-xs font-medium text-[#8e8e93]">
            Lv. {save.level} · {save.className}
          </p>

          <div className="mt-6 h-1 w-44 overflow-hidden rounded-full bg-[#1e1e24]">
            <div className="animate-splash-bar h-full rounded-full bg-gradient-to-r from-[#8e8e93] via-[#f5f5f7] to-[#eab949]" />
          </div>
        </div>
      </div>
    );
  }

  if (screen === 'start' || screen === 'onboarding' || !save) {
    return (
      <>
        <OfflineIndicator lang={lang} />
        <OnboardingFlow
          mode={screen === 'onboarding' ? 'onboarding' : 'start'}
          hasExistingSave={Boolean(save)}
          existingHeroName={save?.name}
          initialAvatar={save?.avatar}
          initialClass={save?.className}
          onStartNew={() => setScreen('onboarding')}
          onContinueExisting={() => {
            if (save) {
              const summary = mutate((d) => resolveDays(d)) || pendingRolloverRef.current;
              pendingRolloverRef.current = null;
              setScreen('game');
              if (summary) {
                setModal({ type: 'resolution-summary', summary });
              }
            }
          }}
          onBackToStart={() => setScreen('start')}
          onComplete={(heroName: string, avatar: AvatarConfig, className: ClassName) => {
            if (save) {
              mutate((d) => {
                d.name = heroName;
                d.avatar = avatar;
                d.className = className;
                ensureValidClassWeapon(d);
                addLog(d, 'Updated hero via Merlin onboarding');
              });
            } else {
              const fresh = defaultSave(heroName, className, avatar);
              persistSave(fresh);
              setSave(fresh);
            }
            setScreen('game');
            setTab('habits');
            setRealmSection('');
            notify(lang === 'de' ? 'Dein Abenteuer beginnt!' : 'Your adventure begins!');
          }}
        />
        <ToastBanner message={toast} />
      </>
    );
  }

  const completeHabitWithUndo = (habitId: string) => {
    const snapshot = cloneSave(save);
    const out = mutate((d) => {
      const res = completeHabit(d, habitId);
      if (!res.ok) return null;
      const h = d.habits.find((x) => x.id === habitId);
      const speech = generateMerlinSpeech(d, 'good-habit', {
        title: h?.title || 'Habit',
        streak: h?.streak,
        priority: h?.priority,
        timeOfDay: h?.timeOfDay,
        leveledUp: res.leveledUp,
        bossHpAfter: d.bossHp,
        bossName: getCurrentBossDef(d).name,
      });
      return { res, speech };
    });
    if (out) {
      const { res, speech } = out;
      setMerlinSpeech(speech);
      playSfx(res.leveledUp ? 'level' : 'quest', save.soundEnabled);
      const extras = [
        res.specialStrike ? (lang === 'de' ? 'Spezialangriff!' : 'Special Attack!') : '',
        res.mechanicImpact === 'weakness'
          ? lang === 'de'
            ? 'Mechanik-Schwachstelle!'
            : 'Mechanic Weakness!'
          : res.affinityHit
            ? lang === 'de'
              ? 'Boss-Schwäche +35%!'
              : 'Boss Weakness +35%!'
            : '',
        res.routineCombo ? (lang === 'de' ? 'Routine-Combo +10 XP!' : 'Routine Combo +10 XP!') : '',
        res.domainLeveled ? '+1 SP!' : '',
      ]
        .filter(Boolean)
        .join(' · ');
      notify(
        `${res.leveledUp ? 'Level Up! ' : ''}+${res.xp} XP · +${res.gold} Gold${extras ? ` (${extras})` : ''}`,
        snapshot
      );
    }
  };

  const completeTodoWithUndo = (todoId: string) => {
    const snapshot = cloneSave(save);
    const res = mutate((d) => completeTodo(d, todoId));
    if (res?.ok) {
      playSfx(res.leveledUp ? 'level' : 'quest', save.soundEnabled);
      const extras = [
        res.specialStrike ? (lang === 'de' ? 'Spezialangriff!' : 'Special Attack!') : '',
        res.mechanicImpact === 'weakness'
          ? lang === 'de'
            ? 'Mechanik-Schwachstelle!'
            : 'Mechanic Weakness!'
          : res.affinityHit
            ? lang === 'de'
              ? 'Boss-Schwäche +35%!'
              : 'Boss Weakness +35%!'
            : '',
        res.domainLeveled ? '+1 SP!' : '',
      ]
        .filter(Boolean)
        .join(' · ');
      notify(
        `${res.leveledUp ? 'Level Up! ' : ''}+${res.xp} XP · +${res.gold} Gold${extras ? ` (${extras})` : ''}`,
        snapshot
      );
    }
  };

  const activePet = save.pets.find((p) => p.id === save.activePetId) || null;
  const currentBoss = getCurrentBossDef(save);
  const currentBossMax = getCurrentBossMaxHp(save);
  const bossDaysLeft = getBossRemainingDays();
  const bossRotIdx = save.bossRotationIndex ?? save.bossWins;
  const bossAffinity = getWeeklyBossAffinity(save);
  const heroStats = calcStats(save);
  const rankProg = getRankProgress(save);
  const rankName = lang === 'de' ? rankProg.rank.nameDe : rankProg.rank.nameEn;
  const dueGoodCount = save.habits.filter((h) => isHabitDue(h) && h.kind === 'good').length;
  const doneGoodCount = save.habits.filter(
    (h) => isHabitDue(h) && h.kind === 'good' && h.doneDates.includes(today())
  ).length;
  const dueHabits = save.habits.filter((h) => isHabitDue(h));
  const filteredDueHabits =
    timeFilter === 'all'
      ? dueHabits
      : dueHabits.filter((h) => (h.timeOfDay || 'any') === timeFilter);
  const filteredTodos =
    todoTimeFilter === 'all'
      ? save.todos
      : save.todos.filter((td) => (td.timeOfDay || 'any') === todoTimeFilter);
  const beginCardDrag = (
    kind: 'habit' | 'todo',
    id: string,
    title: string,
    sourceSlot: TimeOfDay,
    x: number,
    y: number,
    immediate: boolean,
    pointerId = -1,
    captureEl?: HTMLElement | null
  ) => {
    clearPendingDrag();
    dragPointerPosRef.current = { x, y };
    if (immediate) {
      dragPointerIdRef.current = pointerId >= 0 ? pointerId : null;
      if (captureEl && pointerId >= 0) {
        try {
          captureEl.setPointerCapture(pointerId);
        } catch {
          // ignore
        }
      }
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        try {
          navigator.vibrate(10);
        } catch {
          // ignore
        }
      }
      setDragState({ kind, id, title, sourceSlot, overId: id, overSlot: sourceSlot, x, y });
      return;
    }
    const timerId = window.setTimeout(() => {
      pendingDragRef.current = null;
      dragPointerIdRef.current = pointerId >= 0 ? pointerId : null;
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        try {
          navigator.vibrate(12);
        } catch {
          // ignore
        }
      }
      setDragState({ kind, id, title, sourceSlot, overId: id, overSlot: sourceSlot, x, y });
    }, 260);
    pendingDragRef.current = { kind, id, title, sourceSlot, startX: x, startY: y, pointerId, timerId };
  };

  const trackCardHoldMove = (x: number, y: number) => {
    const p = pendingDragRef.current;
    if (!p) return;
    if (Math.hypot(x - p.startX, y - p.startY) > 16) {
      clearPendingDrag();
    }
  };

  const renderSlotIcon = (slot: TimeOfDay) => {
    if (slot === 'morning') return <Sunrise className="h-3.5 w-3.5 text-[#eab949]" strokeWidth={1.8} />;
    if (slot === 'day') return <Sun className="h-3.5 w-3.5 text-[#f59e0b]" strokeWidth={1.8} />;
    if (slot === 'evening') return <Moon className="h-3.5 w-3.5 text-[#a78bfa]" strokeWidth={1.8} />;
    return <Clock className="h-3.5 w-3.5 text-[#8e8e93]" strokeWidth={1.8} />;
  };

  const onboardingTasks = getOnboardingTasks(save);
  const onboardingDoneCount = onboardingTasks.filter((ot) => ot.done).length;
  const onboardingAllDone = onboardingDoneCount === onboardingTasks.length;

  const dailyBoard =
    save.dailyBoard?.date === today()
      ? save.dailyBoard
      : syncDailyQuestBoard(cloneSave(save));
  const boardDoneCount = dailyBoard.quests.filter((q) => q.done).length;
  const boardAllDone = dailyBoard.quests.length > 0 && boardDoneCount === dailyBoard.quests.length;
  const needsSundayReview =
    isSunday() && save.weeklyReview?.lastReviewedWeek !== getIsoWeekKey();

  const cyclePriority = (p?: TaskPriority): TaskPriority =>
    p === 'A' ? 'B' : p === 'B' ? 'C' : 'A';

  const navItems: { id: TabId; label: string; icon: typeof ListChecks }[] = [
    { id: 'habits', label: t.navHabits, icon: ListChecks },
    { id: 'todos', label: t.navTodos, icon: CheckCircle2 },
    { id: 'focus', label: t.navFocus, icon: Compass },
    { id: 'realm', label: t.navRealm, icon: Menu },
  ];

  const handleTabSwitch = (nextTab: TabId) => {
    setTab(nextTab);
    setRealmSection('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const pageTitle =
    tab === 'habits'
      ? t.navHabits
      : tab === 'todos'
        ? t.navTodos
        : tab === 'focus'
          ? t.navFocus
          : t.navRealm;

  const handleQuickAdd = () => {
    if (tab === 'habits') setModal({ type: 'habit-add' });
    else if (tab === 'todos') setModal({ type: 'todo-add' });
    else setModal({ type: 'avatar-edit' });
  };

  return (
    <div className="min-h-dvh w-full max-w-full overflow-x-clip pb-[calc(env(safe-area-inset-bottom)+6.5rem)] lg:pb-14">
      <OfflineIndicator lang={lang} />

      {/* Desktop Top Navigation — Apple Dark Glass */}
      <header className="hidden border-b border-white/[0.07] bg-[#121215]/90 backdrop-blur-xl lg:block">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-6 px-6 py-4">
          <button
            type="button"
            onClick={() => handleTabSwitch('habits')}
            className="shrink-0 whitespace-nowrap text-base font-bold tracking-[0.2em] text-[#f5f5f7]"
          >
            ARCANA
          </button>

          <nav className="flex items-center gap-1 rounded-full border border-white/[0.07] bg-[#18181b] p-1 text-xs font-semibold">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleTabSwitch(item.id)}
                className={`shrink-0 whitespace-nowrap rounded-full px-4 py-1.5 transition-colors ${
                  tab === item.id
                    ? 'bg-[#f5f5f7] font-semibold text-[#111113]'
                    : 'text-[#8e8e93] hover:text-[#f5f5f7]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <PWAInstallButton lang={lang} variant="compact" />
            <button
              type="button"
              onClick={() => setModal({ type: 'resolve-preview' })}
              className="min-h-[36px] shrink-0 whitespace-nowrap rounded-full border border-white/[0.08] bg-[#18181b] px-4 py-1.5 text-xs font-semibold text-[#f5f5f7] transition-colors hover:bg-[#242429]"
            >
              {t.resolveDay}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Top Header (safe-area aware for notched/Dynamic Island devices) */}
      {tab !== 'realm' && (
        <header className="sticky top-0 z-20 grid grid-cols-[1fr_auto_1fr] items-center gap-2 border-b border-white/[0.06] bg-[#0d0d0f]/92 px-4 pt-[calc(env(safe-area-inset-top)+0.75rem)] pb-3.5 backdrop-blur-xl lg:hidden">
          <button
            type="button"
            onClick={() => setModal({ type: 'rank-detail' })}
            aria-label={`${lang === 'de' ? 'Rang' : 'Rank'}: ${rankName}`}
            className="inline-flex min-h-[40px] max-w-[140px] items-center gap-1.5 justify-self-start text-left transition-opacity hover:opacity-80"
          >
            <RankEmblem rank={rankProg.rank} size="sm" />
            <span className="truncate text-xs font-semibold text-[#f5f5f7]">{rankName}</span>
          </button>

          <h1 className="text-center text-[15px] font-semibold tracking-[-0.01em] text-[#f5f5f7]">{pageTitle}</h1>

          <button
            type="button"
            onClick={handleQuickAdd}
            aria-label="Quick Add"
            className="grid h-10 w-10 justify-self-end place-items-center rounded-full border border-white/[0.1] bg-[#18181b] text-[#f5f5f7] transition-colors hover:bg-[#242429]"
          >
            <Plus className="h-4 w-4" strokeWidth={2.2} />
          </button>
        </header>
      )}

      <div
        className={`mx-auto max-w-4xl space-y-7 px-4 sm:px-6 lg:pt-8 ${
          tab === 'realm'
            ? 'pt-[calc(env(safe-area-inset-top)+1.25rem)]'
            : 'pt-5'
        }`}
      >
        {/* Top Profile & HP / EXP / MP Header */}
        {tab !== 'realm' && (
          <section className="rounded-2xl border border-white/[0.07] bg-[#18181b] p-4 shadow-sm">
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => setModal({ type: 'avatar-edit' })}
                title="Customize Hero Appearance"
                className="shrink-0 overflow-hidden rounded-2xl border border-white/[0.1] bg-[#111114]"
              >
                <HeroAvatar
                  avatar={save.avatar}
                  className={save.className}
                  equipped={save.equipped}
                  costume={save.costume}
                  costumeMode={save.costumeMode}
                  activeCosmetics={save.activeCosmetics}
                  activePet={activePet}
                  classNameWrapper="h-28 w-[84px] sm:h-32 sm:w-24"
                />
              </button>

              <div className="min-w-0 flex-1 space-y-2.5">
                <StatGauge
                  icon={<HpCrystalIcon />}
                  label="HP"
                  value={save.hp}
                  max={maxHp(save.level)}
                  valueColor="text-[#ff6961]"
                  barClass="bg-gradient-to-r from-[#ff453a] to-[#ff6961]"
                />
                <StatGauge
                  icon={<ExpStarIcon />}
                  label="EXP"
                  value={save.xp}
                  max={xpNeeded(save.level)}
                  valueColor="text-[#f0c05e]"
                  barClass="bg-gradient-to-r from-[#d49b2a] to-[#f5c249]"
                />
                <StatGauge
                  icon={<MpDiamondIcon />}
                  label="MP"
                  value={save.level < 10 ? 0 : save.mp}
                  max={maxMp(save.level)}
                  subtitle={save.level < 10 ? t.unlocksLv10 : undefined}
                  valueColor="text-[#64d2ff]"
                  barClass="bg-gradient-to-r from-[#0a84ff] to-[#64d2ff]"
                />
              </div>
            </div>

            <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] pt-3 text-xs">
              <div className="flex items-center gap-2.5">
                <span className="rounded-full border border-white/[0.08] bg-[#202024] px-2.5 py-0.5 font-semibold tracking-wide text-[#f5f5f7]">
                  LVL {save.level}
                </span>
                <span className="font-semibold text-[#f5f5f7]">{save.name}</span>
                <span className="text-[#8e8e93]">· {save.className}</span>
              </div>

              <div className="flex items-center gap-3">
                <span className="font-mono-num hidden text-[#8e8e93] sm:inline">
                  STR {heroStats.str} · DEF {heroStats.def} · INT {heroStats.int} · AGI {heroStats.agi}
                </span>
                <span className="font-mono-num inline-flex items-center gap-1 rounded-full border border-[#eab949]/25 bg-[#202024] px-3 py-0.5 font-semibold text-[#eab949]">
                  <RewardIcon kind="gold" className="h-3.5 w-3.5" />
                  <span>{save.gold}</span>
                </span>
              </div>
            </div>
          </section>
        )}

        {/* Active Tab Workspace */}
        <main className="min-w-0">
          {tab === 'habits' && (
            <section className="space-y-6">
              <div className="flex flex-col items-center gap-3 py-1 sm:grid sm:grid-cols-[1fr_auto_1fr] sm:items-center sm:gap-4">
                <div className="hidden sm:block">
                  <button
                    type="button"
                    onClick={() => setModal({ type: 'rank-detail' })}
                    aria-label={`${lang === 'de' ? 'Rang' : 'Rank'}: ${rankName}`}
                    className="hidden min-h-[44px] items-center gap-2 text-left transition-opacity hover:opacity-80 lg:inline-flex"
                  >
                    <RankEmblem rank={rankProg.rank} size="sm" />
                    <span className="truncate text-sm font-semibold text-[#f5f5f7]">{rankName}</span>
                  </button>
                </div>
                <div className="text-center">
                  <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[#f5f5f7]">{t.navHabits}</h1>
                  <p className="font-mono-num mt-0.5 text-xs text-[#8e8e93]">
                    {doneGoodCount}/{dueGoodCount} {t.doneToday}
                  </p>
                </div>
                <div className="flex justify-center sm:justify-end">
                  <button
                    type="button"
                    onClick={() => setModal({ type: 'habit-add' })}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#f5f5f7] px-5 py-2 text-xs font-semibold text-[#111113] transition-colors hover:bg-white whitespace-nowrap"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    {t.newHabit}
                  </button>
                </div>
              </div>

              {/* Sunday Weekly Review Prompt */}
              {needsSundayReview && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/[0.1] bg-[#18181b] p-4">
                  <div className="flex items-center gap-3">
                    <CalendarCheck2 className="h-5 w-5 shrink-0 text-[#f5f5f7]" />
                    <div>
                      <p className="text-sm font-semibold text-[#f5f5f7]">{t.sundayReviewReady}</p>
                      <p className="text-xs text-[#8e8e93]">{t.sundayReviewDesc}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setTab('realm');
                      setRealmSection('Weekly Review');
                    }}
                    className="min-h-[36px] rounded-full bg-[#f5f5f7] px-4 py-1.5 text-xs font-semibold text-[#111113] hover:bg-white"
                  >
                    {t.openReview}
                  </button>
                </div>
              )}

              {/* Tactile RPG Notice Board — Intentionally elevated from the minimalist grey UI */}
              <div className="relative overflow-hidden rounded-2xl border-2 border-[#6e4c2d] bg-gradient-to-b from-[#2b1e14] via-[#21170f] to-[#19120c] p-4 shadow-[0_14px_30px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,222,173,0.16)] sm:p-5">
                {/* Brass Corner Rivets */}
                <span className="pointer-events-none absolute top-2.5 left-2.5 h-2 w-2 rounded-full border border-[#5e4116] bg-gradient-to-br from-[#f6d983] to-[#b5842a]" aria-hidden="true" />
                <span className="pointer-events-none absolute top-2.5 right-2.5 h-2 w-2 rounded-full border border-[#5e4116] bg-gradient-to-br from-[#f6d983] to-[#b5842a]" aria-hidden="true" />
                <span className="pointer-events-none absolute bottom-2.5 left-2.5 h-2 w-2 rounded-full border border-[#5e4116] bg-gradient-to-br from-[#f6d983] to-[#b5842a]" aria-hidden="true" />
                <span className="pointer-events-none absolute bottom-2.5 right-2.5 h-2 w-2 rounded-full border border-[#5e4116] bg-gradient-to-br from-[#f6d983] to-[#b5842a]" aria-hidden="true" />

                {/* Carved Wooden Header Plaque */}
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#735032]/75 bg-[#150f0a]/80 px-3.5 py-2.5">
                  <div className="flex items-center gap-2.5">
                    <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-[#8c643b]/60 bg-[#2c1f14]">
                      <QuestBoardIcon className="h-6 w-6" />
                    </div>
                    <div>
                      <h2 className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#f5deb3]">
                        {t.dailyBoardTitle}
                      </h2>
                      <p className="text-[11px] text-[#baa284]">
                        {t.dailyBoardSubtitle}
                      </p>
                    </div>
                  </div>
                </div>

                {dailyBoard.quests.length > 0 ? (
                  <div className="mt-4 space-y-3">
                    <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                      {dailyBoard.quests.map((q) => {
                        const pCfg = PRIORITY_CONFIG[q.priority];
                        const dMeta = DOMAIN_META[q.domain];
                        const priorityLetterColor =
                          q.priority === 'A'
                            ? '#ea580c'
                            : q.priority === 'B'
                              ? '#2563eb'
                              : '#52525b';
                        return (
                          <div
                            key={q.id}
                            className={`relative flex flex-col justify-between rounded-xl border p-3.5 pt-5 transition-all ${
                              q.done
                                ? 'border-[#6fa885] bg-gradient-to-b from-[#e1ece2] to-[#d2dfd4] text-[#111113] shadow-[0_4px_12px_rgba(0,0,0,0.3)]'
                                : 'border-[#cbb792] bg-gradient-to-b from-[#f5edd9] to-[#e8dcc2] text-[#111113] shadow-[0_6px_14px_rgba(0,0,0,0.42)]'
                            }`}
                          >
                            {/* Thumbtack / Brass Pin */}
                            <span
                              className={`pointer-events-none absolute -top-1.5 left-1/2 h-3.5 w-3.5 -translate-x-1/2 rounded-full border shadow-sm ${
                                q.done
                                  ? 'border-[#1d5e3a] bg-gradient-to-br from-[#4fd987] to-[#268c50]'
                                  : 'border-[#691c18] bg-gradient-to-br from-[#eb574d] to-[#99231b]'
                              }`}
                              aria-hidden="true"
                            />

                            <div>
                              <div className="flex items-center justify-between gap-2 text-[11px]">
                                <span className="font-bold uppercase tracking-wide text-[#111113]">
                                  {t.priorityShort}{' '}
                                  <span
                                    className="text-[12px] font-black"
                                    style={{ color: pCfg ? priorityLetterColor : '#111113' }}
                                  >
                                    {q.priority}
                                  </span>
                                  {q.pinned ? ' · 📌' : ''}
                                </span>
                                <span
                                  className="font-extrabold"
                                  style={{
                                    color: dMeta.color,
                                    filter: 'brightness(0.72) saturate(1.25)',
                                  }}
                                >
                                  {getDomainLabel(q.domain, lang)}
                                </span>
                              </div>

                              <p
                                className={`mt-2 line-clamp-2 text-[14px] leading-snug font-bold text-[#111113] ${
                                  q.done ? 'line-through opacity-75' : ''
                                }`}
                              >
                                {q.title}
                              </p>
                            </div>

                            <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#7a6448]/20 pt-2.5">
                              <span className="font-mono-num text-[11px] font-bold text-[#111113]">
                                <RewardList
                                  iconClassName="h-3.5 w-3.5"
                                  items={[
                                    { kind: 'xp', value: `+${q.xpReward}` },
                                    { kind: 'gold', value: `+${q.goldReward}` },
                                  ]}
                                />
                              </span>

                              <button
                                type="button"
                                disabled={q.done}
                                onClick={() => {
                                  if (q.refType === 'habit') {
                                    completeHabitWithUndo(q.refId);
                                  } else {
                                    completeTodoWithUndo(q.refId);
                                  }
                                }}
                                aria-label={`Complete Daily Quest ${q.title}`}
                                className={`inline-flex min-h-[30px] items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold transition-colors ${
                                  q.done
                                    ? 'bg-[#268c50] text-white'
                                    : 'bg-[#2b1f14] text-[#f5deb3] hover:bg-[#3c2b1c]'
                                }`}
                              >
                                {q.done ? (
                                  <>
                                    <Check className="h-3 w-3 stroke-[3]" />
                                    {t.dailyBoardSealed}
                                  </>
                                ) : (
                                  t.dailyBoardComplete
                                )}
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {boardAllDone && (
                      <button
                        type="button"
                        disabled={dailyBoard.bonusClaimed}
                        onClick={() => {
                          const res = mutate((d) => claimDailyBoardBonus(d));
                          if (res?.ok) {
                            playSfx('level', save.soundEnabled);
                            notify(`${t.dailyBoardClaimed} +${res.xp} XP · +${res.gold} Gold`);
                          }
                        }}
                        className={`min-h-[42px] w-full rounded-xl px-4 py-2 text-xs font-bold transition-colors ${
                          dailyBoard.bonusClaimed
                            ? 'border border-[#3b6e4d] bg-[#192b20] text-[#5ce09e]'
                            : 'bg-gradient-to-r from-[#e0ab43] to-[#f4c763] text-[#241606] shadow-md hover:brightness-105'
                        }`}
                      >
                        {dailyBoard.bonusClaimed ? t.dailyBoardClaimed : <FormattedRewardText text={t.dailyBoardClaimBtn} />}
                      </button>
                    )}
                  </div>
                ) : (
                  <p className="mt-3 rounded-xl border border-dashed border-[#735032]/60 bg-[#150f0a]/50 px-4 py-4 text-center text-xs text-[#cbb89e]">
                    {t.dailyBoardEmpty}
                  </p>
                )}
              </div>

              {/* Time-of-Day Filter + Auto-Collapse Toggle */}
              {dueHabits.length > 0 && (
                <div className="flex w-full flex-wrap items-center justify-between gap-2">
                  <div className="grid w-full grid-cols-5 gap-1 rounded-2xl border border-white/[0.07] bg-[#18181b] p-1 sm:inline-flex sm:w-auto">
                    {(['all', 'morning', 'day', 'evening', 'any'] as const).map((slot) => {
                      const active = timeFilter === slot;
                      return (
                        <button
                          key={slot}
                          type="button"
                          onClick={() => setTimeFilter(slot)}
                          className={`min-h-[34px] truncate rounded-xl px-1.5 py-1 text-[11px] font-semibold whitespace-nowrap transition-colors sm:px-3 ${
                            active
                              ? 'bg-[#f5f5f7] text-[#111113]'
                              : 'text-[#8e8e93] hover:text-[#f5f5f7]'
                          }`}
                        >
                          {slot === 'all' ? t.timeAll : getTimeOfDayLabel(slot, lang)}
                        </button>
                      );
                    })}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setAutoCollapseDone((v) => !v);
                      setSlotOpenOverrides({});
                    }}
                    title={
                      lang === 'de'
                        ? 'Erledigte Tageszeiten automatisch einklappen'
                        : 'Automatically collapse finished time sections'
                    }
                    className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-xl border px-3 py-1 text-[11px] font-semibold transition-colors ${
                      autoCollapseDone
                        ? 'border-[#eab949]/35 bg-[#eab949]/10 text-[#eab949]'
                        : 'border-white/[0.07] bg-[#18181b] text-[#8e8e93] hover:text-[#f5f5f7]'
                    }`}
                  >
                    <ChevronDown className={`h-3.5 w-3.5 transition-transform ${autoCollapseDone ? '' : '-rotate-90'}`} />
                    <span>{lang === 'de' ? 'Auto-Einklappen' : 'Auto-Collapse'}</span>
                  </button>
                </div>
              )}

              {/* Weekly Focus Goals Card */}
              {save.weeklyReview?.nextWeekGoals?.length > 0 && (
                <div className="rounded-2xl border border-white/[0.07] bg-[#18181b] p-4 sm:p-5">
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <h3 className="truncate text-[15px] font-semibold tracking-[-0.01em] text-[#f5f5f7] sm:text-base">
                      {t.weeklyFocusGoals}
                    </h3>
                    <button
                      type="button"
                      onClick={() => {
                        setTab('realm');
                        setRealmSection('Weekly Review');
                      }}
                      className="min-h-[32px] shrink-0 rounded-full border border-white/[0.08] bg-[#202024] px-3.5 py-1 text-xs font-semibold text-[#f5f5f7] transition-colors hover:bg-[#2a2a30]"
                    >
                      {isSunday() ? (lang === 'de' ? 'Bearbeiten' : 'Edit') : t.view}
                    </button>
                  </div>

                  <div className="space-y-2">
                    {save.weeklyReview.nextWeekGoals.map((g, i) => {
                      const GoalIcon =
                        /kalender|calendar|termin|plan|woche|donnerstag|montag|freitag|schedule/i.test(g)
                          ? Calendar
                          : /lern|mathe|buch|lesen|study|read|learn|üben/i.test(g)
                            ? BookOpen
                            : /journal|schreib|tagebuch|write|notiz/i.test(g)
                              ? Pencil
                              : [Calendar, BookOpen, Pencil][i % 3];
                      return (
                        <div
                          key={`${g}-${i}`}
                          className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.06] bg-[#111114] px-3.5 py-3"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <span className="font-mono-num shrink-0 text-[11px] font-semibold text-[#8e8e93]">
                              {i + 1}.
                            </span>
                            <p className="min-w-0 text-[13px] leading-snug font-medium text-[#f5f5f7]">
                              {g}
                            </p>
                          </div>
                          <GoalIcon className="h-4 w-4 shrink-0 text-[#8e8e93]" strokeWidth={1.75} />
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Monday Login Merlin Weekly Insight Card (once per week until dismissed) */}
              {new Date().getDay() === 1 &&
                save.merlinWeeklyTipDismissedWeek !== getIsoWeekKey() &&
                save.habits.length > 0 &&
                (() => {
                  const insight = getMerlinWeeklyInsight(save, lang);
                  return (
                    <div className="flex items-start gap-3.5 rounded-2xl border border-[#9b7bf0]/35 bg-[#1a1822] p-4 shadow-lg">
                      <div className="grid h-16 w-12 shrink-0 place-items-center rounded-xl border border-white/[0.08] bg-[#111114] p-1">
                        <MerlinAvatar speaking includeBackground={false} classNameWrapper="h-14 w-10" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-xs font-bold tracking-wide text-[#c4b5fd]">
                              {lang === 'de' ? 'Merlins Montags-Tipp' : "Merlin's Monday Insight"}
                              {insight.hasData && insight.weakestDayName
                                ? ` · ${insight.weakestDayName} (${insight.weakestDayRate}%)`
                                : ''}
                            </p>
                            <p className="mt-1 text-sm font-semibold text-[#f5f5f7]">{insight.headline}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => mutate((d) => dismissMerlinWeeklyTip(d))}
                            aria-label={lang === 'de' ? 'Tipp schließen' : 'Dismiss insight'}
                            className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-[#8e8e93] hover:bg-white/[0.08] hover:text-[#f5f5f7]"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-[#d4d4d8]">{insight.analysis}</p>
                        <p className="mt-1.5 text-xs leading-relaxed text-[#eab949]">{insight.actionTip}</p>
                      </div>
                    </div>
                  );
                })()}

              {/* Merlin Accountability & Motivation Card */}
              {merlinSpeech && (
                <div
                  className={`flex items-start gap-3.5 rounded-2xl border p-4 shadow-lg ${
                    merlinSpeech.kind === 'bad-habit-slip'
                      ? 'border-[#e8b84b]/35 bg-[#1e1a14]'
                      : 'border-[#9b7bf0]/35 bg-[#1a1822]'
                  }`}
                >
                  <div className="grid h-16 w-12 shrink-0 place-items-center rounded-xl border border-white/[0.08] bg-[#111114] p-1">
                    <MerlinAvatar speaking includeBackground={false} classNameWrapper="h-14 w-10" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-bold tracking-wide text-[#e8b84b]">
                        Merlin · {merlinSpeech.title}
                      </p>
                      <button
                        type="button"
                        onClick={() => setMerlinSpeech(null)}
                        aria-label="Dismiss Merlin"
                        className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-[#8e8e93] hover:bg-white/[0.08] hover:text-[#f5f5f7]"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <p className="mt-1 text-sm leading-relaxed text-[#f5f5f7]">{merlinSpeech.text}</p>
                    <p className="mt-1.5 text-xs text-[#a1a1aa]">{merlinSpeech.tip}</p>
                  </div>
                </div>
              )}

              {/* Habit Cards Grouped by Morning / Afternoon / Evening / Flexible with Drag-and-Drop */}
              {dueHabits.length > 0 ? (
                <div className="space-y-5">
                  {TIME_SLOT_ORDER.filter((slot) => {
                    if (dragState?.kind === 'habit') return true;
                    if (timeFilter !== 'all') return slot === timeFilter;
                    return filteredDueHabits.some((h) => (h.timeOfDay || 'any') === slot);
                  }).map((slot) => {
                    const slotHabits = filteredDueHabits.filter((h) => (h.timeOfDay || 'any') === slot);
                    const slotGood = slotHabits.filter((h) => h.kind === 'good');
                    const slotDoneCount = slotGood.filter((h) => h.doneDates.includes(today())).length;
                    const isSlotComplete = slotGood.length > 0 && slotDoneCount === slotGood.length;
                    const slotKey = `habit:${slot}`;
                    const isShimmering = Boolean(shimmerSlots[slotKey]);
                    const isHoldingOpen = Boolean(holdingOpenSlots[slotKey]);
                    const defaultCollapsed = isSlotComplete && autoCollapseDone && !isHoldingOpen;
                    const isCollapsed =
                      dragState?.kind === 'habit'
                        ? false
                        : slotKey in slotOpenOverrides
                          ? !slotOpenOverrides[slotKey]
                          : defaultCollapsed;
                    const isSlotDropTarget = dragState?.kind === 'habit' && dragState.overSlot === slot;

                    return (
                      <div
                        key={slot}
                        data-dnd-kind="habit"
                        data-dnd-slot={slot}
                        className={`relative overflow-hidden rounded-2xl transition-all duration-500 ${
                          isSlotDropTarget
                            ? 'bg-[#eab949]/[0.05] p-2 ring-1 ring-[#eab949]/50'
                            : dragState?.kind === 'habit'
                              ? 'border border-dashed border-white/[0.1] p-2'
                              : isSlotComplete
                                ? 'border border-[#eab949]/30 bg-gradient-to-br from-[#eab949]/[0.07] via-[#18181b]/70 to-[#eab949]/[0.02] p-2.5 shadow-[0_0_24px_rgba(234,185,73,0.06)]'
                                : ''
                        }`}
                      >
                        {isShimmering && (
                          <div
                            aria-hidden="true"
                            className="animate-section-gold-shimmer pointer-events-none absolute inset-0 z-10"
                          />
                        )}
                        <div className={`flex items-center justify-between px-1 ${isCollapsed ? 'py-0.5' : 'mb-2'}`}>
                          {isSlotComplete ? (
                            <button
                              type="button"
                              aria-expanded={!isCollapsed}
                              onClick={() =>
                                setSlotOpenOverrides((curr) => ({
                                  ...curr,
                                  [slotKey]: isCollapsed,
                                }))
                              }
                              className="flex w-full items-center justify-between gap-2 text-left"
                            >
                              <div className="flex min-w-0 items-center gap-2">
                                {renderSlotIcon(slot)}
                                <h3 className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#f4d786]">
                                  {getTimeOfDayLabel(slot, lang)}
                                </h3>
                                <span className="inline-flex items-center gap-1 rounded-full border border-[#eab949]/30 bg-[#eab949]/10 px-2 py-0.5 text-[10px] font-semibold text-[#eab949]">
                                  <Check className="h-2.5 w-2.5 stroke-[2.8]" />
                                  {lang === 'de' ? 'Fertig für heute' : 'Done for today'}
                                </span>
                              </div>
                              <span className="flex shrink-0 items-center gap-1.5 font-mono-num text-[11px] font-semibold text-[#eab949]">
                                <span>{`${slotDoneCount}/${slotGood.length}`}</span>
                                <ChevronDown
                                  className={`h-3.5 w-3.5 transition-transform duration-300 ${
                                    isCollapsed ? '-rotate-90' : 'rotate-0'
                                  }`}
                                />
                              </span>
                            </button>
                          ) : (
                            <>
                              <div className="flex items-center gap-2">
                                {renderSlotIcon(slot)}
                                <h3 className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#a1a1aa]">
                                  {getTimeOfDayLabel(slot, lang)}
                                </h3>
                              </div>
                              <span className="font-mono-num text-[11px] font-semibold text-[#636369]">
                                {slotGood.length > 0 ? `${slotDoneCount}/${slotGood.length}` : slotHabits.length}
                              </span>
                            </>
                          )}
                        </div>

                        {slotHabits.length > 0 ? (
                          <div
                            className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
                              isCollapsed ? 'grid-rows-[0fr] opacity-0' : 'grid-rows-[1fr] opacity-100'
                            }`}
                          >
                            <div className="overflow-hidden">
                              <div className="space-y-2">
                                {slotHabits.map((h) => {
                                  const isGood = h.kind === 'good';
                                  const done = h.doneDates.includes(today());
                                  const slipped = h.slips.includes(today());
                                  const priority = h.priority || 'B';
                                  const pCfg = PRIORITY_CONFIG[priority];
                                  const domain = h.domain || inferDomain(h.title);
                                  const isBossWeakness = isGood && domain === bossAffinity;
                                  const scaledReward = getHabitRewardPreview(save, priority);
                                  const isDraggingThis = dragState?.kind === 'habit' && dragState.id === h.id;
                                  const isDropHover =
                                    dragState?.kind === 'habit' &&
                                    dragState.id !== h.id &&
                                    dragState.overId === h.id;

                              return (
                                <div
                                  key={h.id}
                                  data-dnd-kind="habit"
                                  data-dnd-item-id={h.id}
                                  data-dnd-slot={slot}
                                  onPointerDown={(e) => {
                                    if (e.button !== 0 && e.pointerType === 'mouse') return;
                                    const targetEl = e.target as HTMLElement;
                                    if (targetEl.closest('[data-no-hold-drag]')) return;
                                    beginCardDrag('habit', h.id, h.title, slot, e.clientX, e.clientY, false, e.pointerId);
                                  }}
                                  onPointerMove={(e) => trackCardHoldMove(e.clientX, e.clientY)}
                                  onPointerUp={clearPendingDrag}
                                  onPointerCancel={clearPendingDrag}
                                  className={`flex min-h-[68px] select-none items-stretch overflow-hidden rounded-2xl border bg-[#18181b] transition-all ${
                                    isDraggingThis
                                      ? 'scale-[0.98] border-[#eab949]/60 opacity-45'
                                      : isDropHover
                                        ? 'border-[#eab949] ring-2 ring-[#eab949]/40'
                                        : 'border-white/[0.07]'
                                  }`}
                                >
                                  <button
                                    type="button"
                                    data-no-hold-drag="true"
                                    disabled={!isGood || done}
                                    onClick={() => {
                                      if (justDraggedRef.current) return;
                                      if (isGood) completeHabitWithUndo(h.id);
                                    }}
                                    aria-label={isGood ? `Complete ${h.title}` : h.title}
                                    className={`grid w-14 shrink-0 place-items-center transition-colors ${
                                      isGood
                                        ? done
                                          ? 'bg-[#30d158] text-[#092110]'
                                          : 'bg-[#202024] text-[#8e8e93] hover:bg-[#2a2a30] hover:text-[#f5f5f7]'
                                        : 'cursor-default bg-[#1c1c20] text-[#636369]'
                                    }`}
                                  >
                                    <span
                                      className={`grid h-7 w-7 place-items-center rounded-lg border transition-colors ${
                                        isGood
                                          ? done
                                            ? 'animate-check-pop border-white/40 bg-white/20 text-white'
                                            : 'border-white/20 bg-white/[0.04]'
                                          : 'border-white/10 bg-transparent'
                                      }`}
                                    >
                                      {done ? (
                                        <Check className="h-4 w-4 stroke-[3]" />
                                      ) : isGood ? (
                                        <Plus className="h-4 w-4 stroke-[2.2]" />
                                      ) : (
                                        <Plus className="h-4 w-4 opacity-40" />
                                      )}
                                    </span>
                                  </button>

                                  <div className="flex min-w-0 flex-1 flex-col justify-center px-3.5 py-3">
                                    <div className="flex items-start justify-between gap-2">
                                      <button
                                        type="button"
                                        onClick={() => {
                                          if (justDraggedRef.current) return;
                                          setModal({ type: 'habit-edit', habit: h });
                                        }}
                                        className="min-w-0 flex-1 text-left"
                                      >
                                        <p
                                          className={`text-[15px] ${
                                            done ? 'font-bold text-[#ffffff]' : 'font-normal text-[#e8e8f2]'
                                          }`}
                                        >
                                          {h.title}
                                        </p>
                                      </button>

                                      {isGood && (
                                        <div data-no-hold-drag="true" className="flex shrink-0 items-center gap-1.5">
                                          <button
                                            type="button"
                                            onClick={() => {
                                              const res = mutate((d) => toggleQuestPin(d, 'habit', h.id));
                                              if (res?.limitReached) {
                                                notify(
                                                  lang === 'de'
                                                    ? 'Maximal 3 Quests können angepinnt werden'
                                                    : 'Max 3 quests can be pinned to the board'
                                                );
                                              } else if (res?.ok) {
                                                notify(
                                                  res.pinned
                                                    ? t.pinnedOnBoard
                                                    : lang === 'de'
                                                      ? 'Vom Tagesbrett gelöst'
                                                      : 'Unpinned from Board'
                                                );
                                              }
                                            }}
                                            title={h.pinnedToBoard ? t.pinnedOnBoard : t.pinToBoard}
                                            aria-label={h.pinnedToBoard ? t.pinnedOnBoard : t.pinToBoard}
                                            className={`grid h-6 w-6 place-items-center rounded-md border transition-colors ${
                                              h.pinnedToBoard
                                                ? 'border-[#eab949]/50 bg-[#2a2113] text-[#eab949]'
                                                : 'border-white/[0.07] bg-[#202024] text-[#636369] hover:text-[#f5f5f7]'
                                            }`}
                                          >
                                            {h.pinnedToBoard ? <Pin className="h-3 w-3" /> : <PinOff className="h-3 w-3" />}
                                          </button>
                                          <button
                                            type="button"
                                            onClick={() => {
                                              const nextP = cyclePriority(priority);
                                              mutate((d) => setHabitPriority(d, h.id, nextP));
                                              notify(`${t.priorityShort}: ${nextP}`);
                                            }}
                                            title="Cycle Priority A / B / C"
                                            style={{ color: pCfg.color, backgroundColor: pCfg.bg }}
                                            className="shrink-0 rounded-md px-2 py-0.5 text-[11px] font-extrabold transition-opacity hover:opacity-85"
                                          >
                                            {priority}
                                          </button>
                                        </div>
                                      )}
                                    </div>

                                    <div className="mt-1 flex items-center justify-between gap-2 text-xs text-[#9c9cb0]">
                                      <div className="flex min-w-0 items-center gap-2 truncate">
                                        {isGood ? (
                                          <>
                                            <DomainBadgeIcon domain={domain} label={getDomainLabel(domain, lang)} />
                                            {isBossWeakness && (
                                              <span className="inline-flex items-center gap-0.5 rounded bg-[#fb923c]/15 px-1.5 py-0.5 text-[10px] font-bold text-[#fb923c]">
                                                <Flame className="h-2.5 w-2.5" />
                                                <FormattedRewardText text={t.bossWeaknessBonus} iconClassName="h-3 w-3" />
                                              </span>
                                            )}
                                            {!done && (h.consecutiveMisses || 0) >= 1 && (
                                              <span className="text-[11px] font-semibold text-[#fb923c]">
                                                {lang === 'de' ? '⚠ Nicht 2× verpassen' : '⚠ Never Miss Twice'}
                                              </span>
                                            )}
                                            {done && <span>· {t.completed}</span>}
                                          </>
                                        ) : (
                                          <span className="truncate">
                                            {slipped ? (
                                              <span className="inline-flex items-center gap-1">
                                                <span>{lang === 'de' ? 'Heute ausgerutscht ·' : 'Slip logged today ·'}</span>
                                                <RewardValue kind="hp" value="−5" iconClassName="h-3 w-3" />
                                              </span>
                                            ) : (
                                              "Don't tap · rewards next login"
                                            )}
                                          </span>
                                        )}
                                      </div>
                                      <div className="ml-auto flex shrink-0 items-center gap-2 font-mono-num">
                                        <span className="font-semibold text-[#9c9cb0]">» {h.streak}</span>
                                        <span
                                          className={`font-semibold ${
                                            isGood
                                              ? done
                                                ? 'text-[#45ba93]'
                                                : 'text-[#e8b84b]'
                                              : slipped
                                                ? 'text-[#78778c] opacity-60'
                                                : 'text-[#e8b84b]'
                                          }`}
                                        >
                                          <RewardList
                                            iconClassName="h-3.5 w-3.5"
                                            items={
                                              isGood
                                                ? [
                                                    { kind: 'xp', value: `+${scaledReward.xp}` },
                                                    { kind: 'gold', value: `+${scaledReward.gold}` },
                                                  ]
                                                : [
                                                    { kind: 'xp', value: '+12' },
                                                    { kind: 'gold', value: '+3' },
                                                  ]
                                            }
                                          />
                                        </span>
                                      </div>
                                    </div>
                                  </div>

                                  <button
                                    type="button"
                                    data-no-hold-drag="true"
                                    onPointerDown={(e) => {
                                      e.stopPropagation();
                                      if (e.button !== 0 && e.pointerType === 'mouse') return;
                                      beginCardDrag('habit', h.id, h.title, slot, e.clientX, e.clientY, true, e.pointerId, e.currentTarget);
                                    }}
                                    style={{ touchAction: 'none' }}
                                    aria-label={t.dragReorderHint}
                                    title={t.dragReorderHint}
                                    className="grid w-11 shrink-0 cursor-grab place-items-center text-[#71717a] transition-colors hover:text-[#f5f5f7] active:cursor-grabbing"
                                  >
                                    <GripVertical className="h-4 w-4" strokeWidth={1.75} />
                                  </button>

                                  {isGood ? (
                                    <button
                                      type="button"
                                      data-no-hold-drag="true"
                                      onClick={() => setModal({ type: 'habit-edit', habit: h })}
                                      aria-label={`Edit ${h.title}`}
                                      className="grid w-12 shrink-0 place-items-center bg-[#1c1c20] text-[#8e8e93] transition-colors hover:bg-[#27272c] hover:text-[#f5f5f7]"
                                    >
                                      <Pencil className="h-4 w-4" strokeWidth={1.75} />
                                    </button>
                                  ) : (
                                    <button
                                      type="button"
                                      data-no-hold-drag="true"
                                      disabled={slipped}
                                      onClick={() => {
                                        const out = mutate((d) => {
                                          const slipRes = recordSlip(d, h.id);
                                          if (!slipRes.ok) return null;
                                          const speech = generateMerlinSpeech(d, 'bad-habit-slip', {
                                            title: h.title,
                                            bossHpAfter: d.bossHp,
                                            bossName: getCurrentBossDef(d).name,
                                          });
                                          return { slipRes, speech };
                                        });
                                        if (out?.slipRes.ok) {
                                          setMerlinSpeech(out.speech);
                                          playSfx('slip', save.soundEnabled);
                                          notify(
                                            lang === 'de'
                                              ? `Ausrutscher · −${out.slipRes.rankXpLost} Rang-XP · Boss gestärkt`
                                              : `Slip logged · −${out.slipRes.rankXpLost} Rank XP · Boss strengthened`
                                          );
                                        }
                                      }}
                                      aria-label={`Log slip on ${h.title}`}
                                      className={`grid w-12 shrink-0 place-items-center transition-colors ${
                                        slipped
                                          ? 'bg-[#7d5e24] text-[#fce8be]'
                                          : 'bg-[#cc962e] text-[#ffffff] hover:bg-[#dba335]'
                                      }`}
                                    >
                                      <span className="grid h-7 w-7 place-items-center rounded-lg bg-white/20">
                                        <Minus className="h-4 w-4 stroke-[3]" />
                                      </span>
                                    </button>
                                  )}
                                </div>
                              );
                            })}
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className="rounded-xl border border-dashed border-white/[0.12] px-4 py-3 text-center text-xs text-[#8e8e93]">
                            {lang === 'de'
                              ? `Hier ablegen → ${getTimeOfDayLabel(slot, lang)}`
                              : `Drop here → ${getTimeOfDayLabel(slot, lang)}`}
                          </div>
                        )}
                      </div>
                    );
                  })}

                  {filteredDueHabits.length === 0 && dragState?.kind !== 'habit' && (
                    <div className="rounded-2xl border border-dashed border-white/[0.1] bg-[#18181b] p-6 text-center text-xs text-[#8e8e93]">
                      {t.noHabitsTitle}
                    </div>
                  )}

                  {filteredDueHabits.length > 1 && (
                    <p className="text-center text-[11px] text-[#636369]">{t.dragReorderHint}</p>
                  )}
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-white/[0.1] bg-[#18181b] p-8 text-center">
                  <h3 className="text-lg font-semibold text-[#f5f5f7]">{t.noHabitsTitle}</h3>
                  <p className="mt-1 text-sm text-[#8e8e93]">{t.noHabitsDesc}</p>
                  <button
                    type="button"
                    onClick={() => setModal({ type: 'habit-add' })}
                    className="mt-4 min-h-[40px] rounded-full bg-[#f5f5f7] px-5 py-2 text-xs font-semibold text-[#111113] hover:bg-white"
                  >
                    {t.createHabitBtn}
                  </button>
                </div>
              )}

              {/* Weekly Raid Boss Bar */}
              <div className="rounded-2xl border border-white/[0.07] bg-[#18181b] p-4">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <button
                    type="button"
                    onClick={() => {
                      setTab('realm');
                      setRealmSection('Boss');
                    }}
                    className="flex min-w-0 flex-1 items-center gap-3 text-left"
                  >
                    <div className="h-14 w-18 shrink-0">
                      <BossSprite wins={bossRotIdx} art={currentBoss.art} className="h-full w-full" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[11px] font-semibold text-[#8e8e93]">
                        {currentBoss.arcChapter
                          ? `${lang === 'de' ? 'Kap.' : 'Ch.'} ${currentBoss.arcChapter}`
                          : `${lang === 'de' ? 'Wochen-Boss' : 'Weekly Boss'} · ${bossDaysLeft}d`}
                        {' · '}
                        <span style={{ color: getBossMechanicInfo(currentBoss.mechanic, currentBoss.mechanicDomain, lang).accent }}>
                          {getBossMechanicInfo(currentBoss.mechanic, currentBoss.mechanicDomain, lang).shortHint}
                        </span>
                        {' · '}
                        <RewardValue kind="dmg" value={save.damageQueued} iconClassName="h-3 w-3" />
                        {(save.bossBonusMaxHp || 0) > 0 ? ` · +${save.bossBonusMaxHp} Fortified` : ''}
                      </p>
                      <p className="truncate text-sm font-semibold text-[#f5f5f7]">
                        {currentBoss.name}
                      </p>
                      <div className="mt-1.5 flex items-center gap-2">
                        <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#111114]">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-[#ff453a] to-[#ff6961]"
                            style={{
                              width: `${Math.max(0, Math.min(100, (100 * save.bossHp) / Math.max(1, currentBossMax)))}%`,
                            }}
                          />
                        </div>
                        <span className="font-mono-num text-[11px] text-[#8e8e93]">
                          {save.bossHp}/{currentBossMax}
                        </span>
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setModal({ type: 'resolve-preview' })}
                    className="flex min-h-[38px] w-full items-center justify-center gap-2 rounded-full border border-white/[0.08] bg-[#202024] px-4 py-1.5 text-xs font-semibold text-[#f5f5f7] transition-colors hover:bg-[#2a2a30] sm:w-auto"
                  >
                    <Sword className="h-3.5 w-3.5 text-[#f5f5f7]" />
                    {t.endDayStrike}
                  </button>
                </div>
              </div>
            </section>
          )}

          {tab === 'todos' && (
            <section className="space-y-6">
              <div className="flex flex-col items-center gap-3 py-1 sm:grid sm:grid-cols-[1fr_auto_1fr] sm:items-center sm:gap-4">
                <div className="hidden sm:block">
                  <button
                    type="button"
                    onClick={() => setModal({ type: 'rank-detail' })}
                    aria-label={`${lang === 'de' ? 'Rang' : 'Rank'}: ${rankName}`}
                    className="hidden min-h-[44px] items-center gap-2 text-left transition-opacity hover:opacity-80 lg:inline-flex"
                  >
                    <RankEmblem rank={rankProg.rank} size="sm" />
                    <span className="truncate text-sm font-semibold text-[#f5f5f7]">{rankName}</span>
                  </button>
                </div>
                <h1 className="text-center text-2xl font-semibold tracking-[-0.02em] text-[#f5f5f7]">{t.navTodos}</h1>
                <div className="flex justify-center sm:justify-end">
                  <button
                    type="button"
                    onClick={() => setModal({ type: 'todo-add' })}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#f5f5f7] px-5 py-2 text-xs font-semibold text-[#111113] hover:bg-white whitespace-nowrap"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    {t.newTodo}
                  </button>
                </div>
              </div>

              {/* Daily To-Do Reset Info & Mode Switcher */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/[0.07] bg-[#18181b] px-4 py-3">
                <div className="flex items-center gap-2.5 text-xs text-[#8e8e93]">
                  <RotateCcw className="h-3.5 w-3.5 shrink-0 text-[#d1d1d6]" />
                  <span>
                    {lang === 'de'
                      ? 'To-Dos werden täglich beim Tageswechsel zurückgesetzt:'
                      : 'To-Dos reset automatically after each day:'}
                  </span>
                </div>
                <div className="grid w-full grid-cols-3 gap-1 rounded-2xl border border-white/[0.07] bg-[#111114] p-1 sm:inline-grid sm:w-auto">
                  {(
                    [
                      ['clear-done', lang === 'de' ? 'Erledigte entfernen' : 'Clear Done'],
                      ['uncheck-all', lang === 'de' ? 'Täglich zurücksetzen' : 'Uncheck Daily'],
                      ['clear-all', lang === 'de' ? 'Alle leeren' : 'Clear All'],
                    ] as [TodoResetMode, string][]
                  ).map(([mode, label]) => {
                    const active = (save.todoResetMode || 'clear-done') === mode;
                    return (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => {
                          mutate((d) => setTodoResetMode(d, mode));
                          notify(label);
                        }}
                        className={`min-h-[34px] truncate rounded-xl px-2 py-1 text-[11px] font-semibold whitespace-nowrap transition-colors sm:px-3 ${
                          active ? 'bg-[#f5f5f7] text-[#111113]' : 'text-[#8e8e93] hover:text-[#f5f5f7]'
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Onboarding Tasks */}
              {!save.onboardingRewardClaimed && (
                <div className="rounded-2xl border border-white/[0.08] bg-[#18181b] p-4 sm:p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8e8e93]">Onboarding Quests</p>
                      <h2 className="flex flex-wrap items-center gap-1.5 text-base font-semibold text-[#f5f5f7]">
                        <span>Complete 5 tasks for a Wish Pet</span>
                        <RewardValue kind="xp" value="+100" iconClassName="h-4 w-4" />
                      </h2>
                    </div>
                    <span className="font-mono-num rounded-full border border-white/[0.08] bg-[#202024] px-3 py-1 text-xs font-semibold text-[#e8b84b]">
                      {onboardingDoneCount} / {onboardingTasks.length}
                    </span>
                  </div>

                  <div className="mt-3.5 space-y-2">
                    {onboardingTasks.map((ot) => (
                      <div
                        key={ot.id}
                        className="flex items-center gap-3 overflow-hidden rounded-xl border border-white/[0.06] bg-[#111114] pr-3"
                      >
                        <div
                          className={`grid h-12 w-12 shrink-0 place-items-center ${
                            ot.done ? 'bg-[#30d158] text-[#092110]' : 'bg-[#202024] text-[#8e8e93]'
                          }`}
                        >
                          <span
                            className={`grid h-6 w-6 place-items-center rounded-md border ${
                              ot.done ? 'border-black/20 bg-black/10 text-[#092110]' : 'border-white/20'
                            }`}
                          >
                            {ot.done && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                          </span>
                        </div>
                        <div className="min-w-0 flex-1 py-2">
                          <p
                            className={`text-sm ${
                              ot.done ? 'font-semibold text-[#f5f5f7]' : 'font-normal text-[#e5e5ea]'
                            }`}
                          >
                            {ot.title}
                          </p>
                          <p className="text-[11px] text-[#8e8e93]">{ot.hint}</p>
                        </div>
                      </div>
                    ))}
                  </div>

                  {onboardingAllDone && (
                    <button
                      type="button"
                      onClick={() => setModal({ type: 'wish-pet' })}
                      className="mt-4 min-h-[42px] w-full rounded-full bg-[#f5f5f7] px-5 py-2 text-sm font-semibold text-[#111113] hover:bg-white"
                    >
                      <span className="inline-flex items-center justify-center gap-1.5">
                        <span>Claim Your Wish Pet</span>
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
                      </span>
                    </button>
                  )}
                </div>
              )}

              {/* Time-of-Day Filter for To-Dos + Auto-Collapse Toggle */}
              {save.todos.length > 0 && (
                <div className="flex w-full flex-wrap items-center justify-between gap-2">
                  <div className="grid w-full grid-cols-5 gap-1 rounded-2xl border border-white/[0.07] bg-[#18181b] p-1 sm:inline-flex sm:w-auto">
                    {(['all', 'morning', 'day', 'evening', 'any'] as const).map((slot) => {
                      const active = todoTimeFilter === slot;
                      return (
                        <button
                          key={slot}
                          type="button"
                          onClick={() => setTodoTimeFilter(slot)}
                          className={`min-h-[34px] truncate rounded-xl px-1.5 py-1 text-[11px] font-semibold whitespace-nowrap transition-colors sm:px-3 ${
                            active
                              ? 'bg-[#f5f5f7] text-[#111113]'
                              : 'text-[#8e8e93] hover:text-[#f5f5f7]'
                          }`}
                        >
                          {slot === 'all' ? t.timeAll : getTimeOfDayLabel(slot, lang)}
                        </button>
                      );
                    })}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setAutoCollapseDone((v) => !v);
                      setSlotOpenOverrides({});
                    }}
                    title={
                      lang === 'de'
                        ? 'Erledigte Tageszeiten automatisch einklappen'
                        : 'Automatically collapse finished time sections'
                    }
                    className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-xl border px-3 py-1 text-[11px] font-semibold transition-colors ${
                      autoCollapseDone
                        ? 'border-[#eab949]/35 bg-[#eab949]/10 text-[#eab949]'
                        : 'border-white/[0.07] bg-[#18181b] text-[#8e8e93] hover:text-[#f5f5f7]'
                    }`}
                  >
                    <ChevronDown className={`h-3.5 w-3.5 transition-transform ${autoCollapseDone ? '' : '-rotate-90'}`} />
                    <span>{lang === 'de' ? 'Auto-Einklappen' : 'Auto-Collapse'}</span>
                  </button>
                </div>
              )}

              {/* To-Dos Grouped by Morning / Afternoon / Evening / Flexible with Drag-and-Drop */}
              {save.todos.length > 0 ? (
                <div className="space-y-5">
                  {TIME_SLOT_ORDER.filter((slot) => {
                    if (dragState?.kind === 'todo') return true;
                    if (todoTimeFilter !== 'all') return slot === todoTimeFilter;
                    return filteredTodos.some((td) => (td.timeOfDay || 'any') === slot);
                  }).map((slot) => {
                    const slotTodos = filteredTodos.filter((td) => (td.timeOfDay || 'any') === slot);
                    const slotDone = slotTodos.filter((td) => td.done).length;
                    const isSlotComplete = slotTodos.length > 0 && slotDone === slotTodos.length;
                    const slotKey = `todo:${slot}`;
                    const isShimmering = Boolean(shimmerSlots[slotKey]);
                    const isHoldingOpen = Boolean(holdingOpenSlots[slotKey]);
                    const defaultCollapsed = isSlotComplete && autoCollapseDone && !isHoldingOpen;
                    const isCollapsed =
                      dragState?.kind === 'todo'
                        ? false
                        : slotKey in slotOpenOverrides
                          ? !slotOpenOverrides[slotKey]
                          : defaultCollapsed;
                    const isSlotDropTarget = dragState?.kind === 'todo' && dragState.overSlot === slot;

                    return (
                      <div
                        key={slot}
                        data-dnd-kind="todo"
                        data-dnd-slot={slot}
                        className={`relative overflow-hidden rounded-2xl transition-all duration-500 ${
                          isSlotDropTarget
                            ? 'bg-[#eab949]/[0.05] p-2 ring-1 ring-[#eab949]/50'
                            : dragState?.kind === 'todo'
                              ? 'border border-dashed border-white/[0.1] p-2'
                              : isSlotComplete
                                ? 'border border-[#eab949]/30 bg-gradient-to-br from-[#eab949]/[0.07] via-[#18181b]/70 to-[#eab949]/[0.02] p-2.5 shadow-[0_0_24px_rgba(234,185,73,0.06)]'
                                : ''
                        }`}
                      >
                        {isShimmering && (
                          <div
                            aria-hidden="true"
                            className="animate-section-gold-shimmer pointer-events-none absolute inset-0 z-10"
                          />
                        )}
                        <div className={`flex items-center justify-between px-1 ${isCollapsed ? 'py-0.5' : 'mb-2'}`}>
                          {isSlotComplete ? (
                            <button
                              type="button"
                              aria-expanded={!isCollapsed}
                              onClick={() =>
                                setSlotOpenOverrides((curr) => ({
                                  ...curr,
                                  [slotKey]: isCollapsed,
                                }))
                              }
                              className="flex w-full items-center justify-between gap-2 text-left"
                            >
                              <div className="flex min-w-0 items-center gap-2">
                                {renderSlotIcon(slot)}
                                <h3 className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#f4d786]">
                                  {getTimeOfDayLabel(slot, lang)}
                                </h3>
                                <span className="inline-flex items-center gap-1 rounded-full border border-[#eab949]/30 bg-[#eab949]/10 px-2 py-0.5 text-[10px] font-semibold text-[#eab949]">
                                  <Check className="h-2.5 w-2.5 stroke-[2.8]" />
                                  {lang === 'de' ? 'Fertig für heute' : 'Done for today'}
                                </span>
                              </div>
                              <span className="flex shrink-0 items-center gap-1.5 font-mono-num text-[11px] font-semibold text-[#eab949]">
                                <span>{`${slotDone}/${slotTodos.length}`}</span>
                                <ChevronDown
                                  className={`h-3.5 w-3.5 transition-transform duration-300 ${
                                    isCollapsed ? '-rotate-90' : 'rotate-0'
                                  }`}
                                />
                              </span>
                            </button>
                          ) : (
                            <>
                              <div className="flex items-center gap-2">
                                {renderSlotIcon(slot)}
                                <h3 className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#a1a1aa]">
                                  {getTimeOfDayLabel(slot, lang)}
                                </h3>
                              </div>
                              <span className="font-mono-num text-[11px] font-semibold text-[#636369]">
                                {slotTodos.length > 0 ? `${slotDone}/${slotTodos.length}` : '0'}
                              </span>
                            </>
                          )}
                        </div>

                        {slotTodos.length > 0 ? (
                          <div
                            className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
                              isCollapsed ? 'grid-rows-[0fr] opacity-0' : 'grid-rows-[1fr] opacity-100'
                            }`}
                          >
                            <div className="overflow-hidden">
                              <div className="space-y-2">
                                {slotTodos.map((todo) => {
                                  const priority = todo.priority || 'B';
                                  const pCfg = PRIORITY_CONFIG[priority];
                                  const domain = todo.domain || inferDomain(todo.title);
                                  const todoReward = getTodoRewardPreview(save, priority);
                                  const isBossWeakness = !todo.done && domain === bossAffinity;
                                  const isDraggingThis = dragState?.kind === 'todo' && dragState.id === todo.id;
                                  const isDropHover =
                                    dragState?.kind === 'todo' &&
                                    dragState.id !== todo.id &&
                                    dragState.overId === todo.id;

                              return (
                                <div
                                  key={todo.id}
                                  data-dnd-kind="todo"
                                  data-dnd-item-id={todo.id}
                                  data-dnd-slot={slot}
                                  onPointerDown={(e) => {
                                    if (e.button !== 0 && e.pointerType === 'mouse') return;
                                    const targetEl = e.target as HTMLElement;
                                    if (targetEl.closest('[data-no-hold-drag]')) return;
                                    beginCardDrag('todo', todo.id, todo.title, slot, e.clientX, e.clientY, false, e.pointerId);
                                  }}
                                  onPointerMove={(e) => trackCardHoldMove(e.clientX, e.clientY)}
                                  onPointerUp={clearPendingDrag}
                                  onPointerCancel={clearPendingDrag}
                                  className={`flex min-h-[68px] select-none items-stretch overflow-hidden rounded-2xl border bg-[#18181b] transition-all ${
                                    isDraggingThis
                                      ? 'scale-[0.98] border-[#eab949]/60 opacity-45'
                                      : isDropHover
                                        ? 'border-[#eab949] ring-2 ring-[#eab949]/40'
                                        : 'border-white/[0.07]'
                                  }`}
                                >
                                  <button
                                    type="button"
                                    data-no-hold-drag="true"
                                    disabled={todo.done}
                                    onClick={() => {
                                      if (justDraggedRef.current) return;
                                      completeTodoWithUndo(todo.id);
                                    }}
                                    aria-label={todo.done ? `${todo.title} completed` : `Complete ${todo.title}`}
                                    className={`grid w-14 shrink-0 place-items-center transition-colors ${
                                      todo.done
                                        ? 'bg-[#30d158] text-[#092110]'
                                        : 'bg-[#202024] text-[#8e8e93] hover:bg-[#2a2a30] hover:text-[#f5f5f7]'
                                    }`}
                                  >
                                    <span
                                      className={`grid h-7 w-7 place-items-center rounded-lg border transition-colors ${
                                        todo.done
                                          ? 'animate-check-pop border-black/20 bg-black/10 text-[#092110]'
                                          : 'border-white/20 bg-white/[0.04]'
                                      }`}
                                    >
                                      {todo.done && <Check className="h-4 w-4 stroke-[3]" />}
                                    </span>
                                  </button>

                                  <div className="flex min-w-0 flex-1 flex-col justify-center px-3.5 py-3">
                                    <div className="flex items-start justify-between gap-2">
                                      <button
                                        type="button"
                                        onClick={() => {
                                          if (justDraggedRef.current || todo.done) return;
                                          setModal({ type: 'todo-edit', todo });
                                        }}
                                        className="min-w-0 flex-1 text-left"
                                      >
                                        <p
                                          className={`text-[15px] ${
                                            todo.done ? 'font-semibold text-[#f5f5f7]' : 'font-normal text-[#e5e5ea]'
                                          }`}
                                        >
                                          {todo.title}
                                        </p>
                                      </button>
                                      {!todo.done && (
                                        <div data-no-hold-drag="true" className="flex shrink-0 items-center gap-1.5">
                                          <button
                                            type="button"
                                            onClick={() => {
                                              const res = mutate((d) => toggleQuestPin(d, 'todo', todo.id));
                                              if (res?.limitReached) {
                                                notify(
                                                  lang === 'de'
                                                    ? 'Maximal 3 Quests können angepinnt werden'
                                                    : 'Max 3 quests can be pinned to the board'
                                                );
                                              } else if (res?.ok) {
                                                notify(
                                                  res.pinned
                                                    ? t.pinnedOnBoard
                                                    : lang === 'de'
                                                      ? 'Vom Tagesbrett gelöst'
                                                      : 'Unpinned from Board'
                                                );
                                              }
                                            }}
                                            title={todo.pinnedToBoard ? t.pinnedOnBoard : t.pinToBoard}
                                            aria-label={todo.pinnedToBoard ? t.pinnedOnBoard : t.pinToBoard}
                                            className={`grid h-6 w-6 place-items-center rounded-md border transition-colors ${
                                              todo.pinnedToBoard
                                                ? 'border-[#eab949]/50 bg-[#2a2113] text-[#eab949]'
                                                : 'border-white/[0.07] bg-[#202024] text-[#636369] hover:text-[#f5f5f7]'
                                            }`}
                                          >
                                            {todo.pinnedToBoard ? <Pin className="h-3 w-3" /> : <PinOff className="h-3 w-3" />}
                                          </button>
                                          <button
                                            type="button"
                                            onClick={() => {
                                              const nextP = cyclePriority(priority);
                                              mutate((d) => setTodoPriority(d, todo.id, nextP));
                                              notify(`${t.priorityShort}: ${nextP}`);
                                            }}
                                            title="Cycle Priority A / B / C"
                                            style={{ color: pCfg.color, backgroundColor: pCfg.bg }}
                                            className="shrink-0 rounded-md px-2 py-0.5 text-[11px] font-bold transition-opacity hover:opacity-85"
                                          >
                                            {priority}
                                          </button>
                                        </div>
                                      )}
                                    </div>
                                    <div className="mt-1 flex items-center justify-between gap-2 text-xs text-[#8e8e93]">
                                      <span className="flex items-center gap-1.5 truncate">
                                        <DomainBadgeIcon domain={domain} label={getDomainLabel(domain, lang)} />
                                        {isBossWeakness && (
                                          <span className="inline-flex items-center gap-0.5 rounded bg-[#fb923c]/15 px-1.5 py-0.5 text-[10px] font-bold text-[#fb923c]">
                                            <Flame className="h-2.5 w-2.5" />
                                            <FormattedRewardText text={t.bossWeaknessBonus} iconClassName="h-3 w-3" />
                                          </span>
                                        )}
                                        {todo.dueDate ? ` · Due ${todo.dueDate}` : ''}
                                      </span>
                                      <span className={`font-mono-num shrink-0 font-semibold ${todo.done ? 'text-[#30d158]' : 'text-[#e8b84b]'}`}>
                                        {todo.done ? (
                                          t.completed
                                        ) : (
                                          <RewardList
                                            iconClassName="h-3.5 w-3.5"
                                            items={[
                                              { kind: 'xp', value: `+${todoReward.xp}` },
                                              { kind: 'gold', value: `+${todoReward.gold}` },
                                            ]}
                                          />
                                        )}
                                      </span>
                                    </div>
                                  </div>

                                  <button
                                    type="button"
                                    data-no-hold-drag="true"
                                    onPointerDown={(e) => {
                                      e.stopPropagation();
                                      if (e.button !== 0 && e.pointerType === 'mouse') return;
                                      beginCardDrag('todo', todo.id, todo.title, slot, e.clientX, e.clientY, true, e.pointerId, e.currentTarget);
                                    }}
                                    style={{ touchAction: 'none' }}
                                    aria-label={t.dragReorderHint}
                                    title={t.dragReorderHint}
                                    className="grid w-11 shrink-0 cursor-grab place-items-center text-[#71717a] transition-colors hover:text-[#f5f5f7] active:cursor-grabbing"
                                  >
                                    <GripVertical className="h-4 w-4" strokeWidth={1.75} />
                                  </button>

                                  {!todo.done && (
                                    <button
                                      type="button"
                                      data-no-hold-drag="true"
                                      onClick={() => setModal({ type: 'todo-edit', todo })}
                                      aria-label={`Edit ${todo.title}`}
                                      className="grid w-10 shrink-0 place-items-center text-[#8e8e93] hover:bg-[#242429] hover:text-[#f5f5f7]"
                                    >
                                      <Pencil className="h-4 w-4" strokeWidth={1.75} />
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    data-no-hold-drag="true"
                                    onClick={() =>
                                      mutate((d) => {
                                        d.todos = d.todos.filter((x) => x.id !== todo.id);
                                        syncDailyQuestBoard(d);
                                      })
                                    }
                                    aria-label={`Delete ${todo.title}`}
                                    className="grid w-10 shrink-0 place-items-center text-[#8e8e93] hover:bg-[#2c1c20] hover:text-[#ff6961]"
                                  >
                                    <Trash2 className="h-4 w-4" strokeWidth={1.75} />
                                  </button>
                                </div>
                              );
                            })}
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className="rounded-xl border border-dashed border-white/[0.12] px-4 py-3 text-center text-xs text-[#8e8e93]">
                            {lang === 'de'
                              ? `Hier ablegen → ${getTimeOfDayLabel(slot, lang)}`
                              : `Drop here → ${getTimeOfDayLabel(slot, lang)}`}
                          </div>
                        )}
                      </div>
                    );
                  })}

                  {filteredTodos.length === 0 && dragState?.kind !== 'todo' && (
                    <div className="rounded-2xl border border-dashed border-white/[0.1] bg-[#18181b] p-6 text-center text-xs text-[#8e8e93]">
                      {t.emptyTodos}
                    </div>
                  )}

                  {filteredTodos.length > 1 && (
                    <p className="text-center text-[11px] text-[#636369]">{t.dragReorderHint}</p>
                  )}
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-white/[0.1] bg-[#18181b] p-7 text-center text-sm text-[#8e8e93]">
                  {t.emptyTodos}
                </div>
              )}
            </section>
          )}

          {tab === 'focus' && (
            <FocusDungeonView
              save={save}
              nowMs={focusNowMs}
              lastResult={lastFocusResult}
              onStartFocus={(durationMin, questRefType, questRefId, questTitle, domain, pomodoroMode) => {
                mutate((d) =>
                  startFocusSession(
                    d,
                    durationMin,
                    questRefType,
                    questRefId,
                    questTitle,
                    domain,
                    Boolean(pomodoroMode)
                  )
                );
                setFocusNowMs(Date.now());
                playSfx('equip', save.soundEnabled);
                notify(
                  lang === 'de'
                    ? `${pomodoroMode ? 'Pomodoro-' : ''}Dungeon-Run gestartet (${durationMin} Min)`
                    : `Entered ${pomodoroMode ? 'Pomodoro ' : ''}Dungeon (${durationMin} min)`
                );
              }}
              onCompleteFocus={() => {
                const res = mutate((d) => completeFocusSession(d));
                if (res?.ok) {
                  playSfx(res.leveledUp ? 'level' : 'hatch', save.soundEnabled);
                  setLastFocusResult({
                    xp: res.xp,
                    gold: res.gold,
                    domainXp: res.domainXp,
                    roomsCleared: res.roomsCleared,
                    bossDmg: res.bossDmg,
                    bonusTreats: res.bonusTreats,
                    questCompleted: res.questCompleted,
                    leveledUp: res.leveledUp,
                    petBonusGold: res.petBonusGold,
                    petBonusDmg: res.petBonusDmg,
                    petHealHp: res.petHealHp,
                    petName: res.petName,
                  });
                  notify(
                    lang === 'de'
                      ? `Schatztruhe geöffnet! +${res.xp} XP · +${res.gold} Gold · +${res.bossDmg} DMG`
                      : `Chest opened! +${res.xp} XP · +${res.gold} Gold · +${res.bossDmg} DMG`
                  );
                }
              }}
              onCancelFocus={() => {
                mutate((d) => cancelFocusSession(d));
                notify(lang === 'de' ? 'Dungeon-Run abgebrochen' : 'Dungeon run abandoned');
              }}
              onDismissResult={() => setLastFocusResult(null)}
              ambientEnabled={Boolean(save.ambientEnabled)}
              ambientTrackId={
                save.ambientAutoWeather
                  ? atmos.recommendedTrack
                  : save.ambientTrack || 'guild-hall'
              }
              onToggleAmbient={(enabled) => {
                const track = save.ambientAutoWeather
                  ? atmos.recommendedTrack
                  : save.ambientTrack || 'guild-hall';
                const vol = typeof save.ambientVolume === 'number' ? save.ambientVolume : 0.45;
                syncAmbientAudio(enabled, track, vol);
                mutate((d) => {
                  d.ambientEnabled = enabled;
                  if (d.ambientAutoWeather) d.ambientTrack = track;
                });
              }}
              onSelectAmbientTrack={(trackId) => {
                const vol = typeof save.ambientVolume === 'number' ? save.ambientVolume : 0.45;
                syncAmbientAudio(true, trackId, vol);
                mutate((d) => {
                  d.ambientTrack = trackId;
                  d.ambientEnabled = true;
                  d.ambientAutoWeather = false;
                });
              }}
            />
          )}

          {tab === 'realm' && (
            <RealmViews
              save={save}
              section={realmSection}
              onBack={() => setRealmSection('')}
              onOpenSection={(sec) => setRealmSection(sec)}
              onOpenAvatarEdit={() => setModal({ type: 'avatar-edit' })}
              onOpenClassSwitch={() => setModal({ type: 'class-switch' })}
              onSelectClassSpec={(specId) => {
                const res = mutate((d) => selectClassSpecialization(d, specId));
                if (res?.ok) {
                  playSfx('level', save.soundEnabled);
                }
                if (res?.msg) notify(res.msg);
              }}
              onCastSkill={(idx) => {
                const res = mutate((d) => useClassSkill(d, idx));
                if (res?.ok) {
                  playSfx('quest', save.soundEnabled);
                  notify(res.msg);
                } else {
                  notify(res?.msg || 'Cannot cast skill');
                }
              }}
              onToggleCostumeMode={(enabled) =>
                mutate((d) => {
                  d.costumeMode = enabled;
                })
              }
              onOpenEquipSelect={(slot) => setModal({ type: 'equip-select', slot })}
              onEquipItem={(id) => {
                mutate((d) => equipGear(d, id, d.costumeMode));
                playSfx('equip', save.soundEnabled);
                notify('Gear equipped onto avatar');
              }}
              onHatchEgg={() => {
                const pet = mutate((d) => hatchEgg(d));
                if (pet) {
                  playSfx('hatch', save.soundEnabled);
                  notify(
                    (pet.level || 1) >= 2
                      ? `Hatched ${pet.name} (${pet.rarity} · Lv. 2 Bond)!`
                      : `Hatched ${pet.name} (${pet.rarity})!`
                  );
                }
                return pet;
              }}
              onFeedPet={(petId) => {
                const res = mutate((d) => feedPet(d, petId));
                if (res?.ok) {
                  playSfx(res.leveledUp || res.petLeveledUp ? 'level' : 'quest', save.soundEnabled);
                  notify(
                    res.petLeveledUp
                      ? `${res.petName} leveled up! +6 XP`
                      : `Fed ${res.petName}! +6 XP · +2 Gold`
                  );
                } else {
                  notify('No pet treats left! Buy more above.');
                }
              }}
              onBuyPetTreats={() => {
                if (mutate((d) => buyPetTreats(d))) {
                  playSfx('equip', save.soundEnabled);
                  notify(lang === 'de' ? '+3 Leckerli gekauft!' : 'Bought +3 Treats!');
                } else {
                  notify(lang === 'de' ? 'Nicht genug Gold (15 Gold nötig)' : 'Not enough Gold (15 Gold needed)');
                }
              }}
              onSetActivePet={(petId) => {
                mutate((d) => {
                  d.activePetId = petId;
                });
                notify(petId ? 'Companion summoned!' : 'Companion rested');
              }}
              onRenamePet={(petId, nickname) => {
                if (mutate((d) => renamePet(d, petId, nickname))) {
                  notify(lang === 'de' ? 'Gefährte umbenannt' : 'Companion renamed');
                }
              }}
              onOpenResolveDay={() => setModal({ type: 'resolve-preview' })}
              onJoinWeeklyChallenge={(id) => {
                if (mutate((d) => joinWeeklyChallenge(d, id))) {
                  playSfx('quest', save.soundEnabled);
                  notify(lang === 'de' ? 'Wochen-Challenge angenommen · +25 Gold' : 'Weekly challenge joined · +25 Gold');
                }
              }}
              onClaimWeeklyChallenge={(id) => {
                const res = mutate((d) => claimWeeklyChallenge(d, id));
                if (res?.ok) {
                  playSfx(res.leveledUp ? 'level' : 'quest', save.soundEnabled);
                  notify(
                    lang === 'de'
                      ? `Wochen-Challenge & Siegel erhalten!${res.bonusTreats > 0 ? ` +${res.bonusTreats} Leckerli` : ''}`
                      : `Weekly Challenge & Badge claimed!${res.bonusTreats > 0 ? ` +${res.bonusTreats} Treats` : ''}`
                  );
                }
              }}
              onJoinDailyChallenge={(id) => {
                if (mutate((d) => joinDailyChallenge(d, id))) {
                  playSfx('quest', save.soundEnabled);
                  notify(lang === 'de' ? 'Tages-Challenge angenommen · +15 Gold' : 'Daily challenge joined · +15 Gold');
                }
              }}
              onClaimDailyChallenge={(id) => {
                const res = mutate((d) => claimDailyChallenge(d, id));
                if (res?.ok) {
                  playSfx(res.leveledUp ? 'level' : 'quest', save.soundEnabled);
                  notify(
                    lang === 'de'
                      ? `Tages-Challenge belohnt!${res.bonusTreats > 0 ? ` +${res.bonusTreats} Leckerli` : ''}`
                      : `Daily Challenge claimed!${res.bonusTreats > 0 ? ` +${res.bonusTreats} Treats` : ''}`
                  );
                }
              }}
              onUnlockSkillNode={(nodeId) => {
                const res = mutate((d) => unlockSkillNode(d, nodeId));
                if (res?.ok) {
                  playSfx('level', save.soundEnabled);
                }
                if (res?.msg) notify(res.msg);
              }}
              onTravelRegion={(regionId) => {
                const res = mutate((d) => travelToRegion(d, regionId));
                if (res?.msg) notify(res.msg);
              }}
              onExploreRegion={(regionId, mode) => {
                const res = mutate((d) => exploreRegion(d, regionId, mode));
                if (res?.ok) {
                  playSfx(res.leveledUp ? 'level' : 'quest', save.soundEnabled);
                }
                if (res?.msg) notify(res.msg);
                return res?.encounter;
              }}
              onUpgradeHomeRoom={(roomId: HomeRoomId) => {
                const res = mutate((d) => upgradeHomeRoom(d, roomId));
                if (res?.ok) playSfx('level', save.soundEnabled);
                if (res?.msg) notify(res.msg);
              }}
              onBuyHomeFurniture={(id) => {
                const res = mutate((d) => buyHomeFurniture(d, id));
                if (res?.ok) playSfx('equip', save.soundEnabled);
                if (res?.msg) notify(res.msg);
              }}
              onBuyHomeMasterwork={(id) => {
                const res = mutate((d) => buyHomeMasterwork(d, id));
                if (res?.ok) playSfx('level', save.soundEnabled);
                if (res?.msg) notify(res.msg);
              }}
              onAscendHome={() => {
                const res = mutate((d) => ascendHome(d));
                if (res?.ok) playSfx('level', save.soundEnabled);
                if (res?.msg) notify(res.msg);
              }}
              onRenameHome={(name) => {
                mutate((d) => renameHome(d, name));
                notify('Home renamed');
              }}
              onEvaluateWeeklyBoss={() => {
                const res = mutate((d) => evaluateWeeklyBoss(d));
                if (res?.ok) {
                  playSfx('level', save.soundEnabled);
                  notify(
                    `Weekly Boss ${res.victory ? 'Defeated' : 'Evaluated'}! +${res.xp} XP · +${res.gold} Gold${
                      res.egg ? ' · +1 Egg!' : ''
                    }`
                  );
                } else {
                  notify('Weekly Boss evaluates on Sunday or upon defeat');
                }
              }}
              onSaveWeeklyReview={(goals) => {
                const res = mutate((d) => submitWeeklyReview(d, goals));
                if (res?.ok) {
                  playSfx(res.leveledUp ? 'level' : 'quest', save.soundEnabled);
                  notify(
                    res.xp > 0
                      ? `Weekly Review saved! +${res.xp} XP · +${res.gold} Gold`
                      : 'Weekly goals updated!'
                  );
                } else {
                  notify(t.sundayOnlyGoalsNotice);
                }
              }}
              onBuyItem={(id) => {
                if (mutate((d) => buyItem(d, id))) {
                  playSfx('equip', save.soundEnabled);
                  notify('Gear purchased! Equip it in Equipment.');
                } else {
                  notify('Not enough Gold');
                }
              }}
              onBuyQuestItem={(id) => {
                const res = mutate((d) => buyQuestItemWithDetail(d, id));
                if (res?.ok) {
                  playSfx('quest', save.soundEnabled);
                  notify(res.msg);
                } else {
                  notify(res?.msg || 'Not enough Gold');
                }
              }}
              onBuyCosmetic={(id) => {
                if (mutate((d) => buyCosmetic(d, id))) {
                  playSfx('equip', save.soundEnabled);
                  notify('Cosmetic purchased & equipped');
                } else {
                  notify('Not enough Gold');
                }
              }}
              onActivateCosmetic={(id) => {
                mutate((d) => activateCosmetic(d, id));
                playSfx('equip', save.soundEnabled);
                notify('Cosmetic updated');
              }}
              onToggleSound={(enabled) =>
                mutate((d) => {
                  d.soundEnabled = enabled;
                })
              }
              onChangeLanguage={(nextLang) => {
                mutate((d) => {
                  d.language = nextLang;
                });
                notify(nextLang === 'de' ? 'Sprache auf Deutsch umgestellt' : 'Language set to English');
              }}
              onReplayOnboarding={() => setScreen('onboarding')}
              onExportSave={() => {
                exportSaveJson(save);
                notify('Save backup exported');
              }}
              onImportSave={async (file) => {
                try {
                  const parsed = JSON.parse(await file.text()) as Record<string, unknown>;
                  if (!parsed?.name || !Array.isArray(parsed.habits)) {
                    throw new Error('Invalid save');
                  }
                  const restored = parsed.version === 1 ? migrateV1(parsed) : hydrate(parsed);
                  persistSave(restored);
                  setSave(restored);
                  setTab('habits');
                  setRealmSection('');
                  notify(`Restored adventure of ${restored.name}`);
                } catch {
                  notify('Invalid or unsupported save file');
                }
              }}
              onGoStart={() => setScreen('start')}
              onOpenResetConfirm={() => setModal({ type: 'confirm-reset' })}
              onSelectStoryArc={(mapId: WorldMapId) => {
                const res = mutate((d) => selectStoryArc(d, mapId));
                if (!res) return;
                if (res.ok) {
                  playSfx('quest', save.soundEnabled);
                  notify(res.msg);
                  if (res.shouldShowCutscene) {
                    mutate((d) => markCutsceneSeen(d, res.cutsceneId));
                    setModal({
                      type: 'story-cutscene',
                      arcId: mapId,
                      stageId: res.cutsceneId.startsWith('victory:') ? undefined : res.cutsceneId,
                      mode: res.cutsceneId.startsWith('victory:') ? 'victory' : 'stage',
                    });
                  }
                } else {
                  notify(res.msg);
                }
              }}
              onOpenStoryCutscene={(arcId, stageId, mode = 'stage') => {
                const seenId = mode === 'victory' ? `victory:${arcId}` : stageId || '';
                if (seenId) {
                  mutate((d) => markCutsceneSeen(d, seenId));
                }
                setModal({ type: 'story-cutscene', arcId, stageId, mode });
              }}
              onToggleAmbient={(enabled) => {
                const track = save.ambientAutoWeather
                  ? atmos.recommendedTrack
                  : save.ambientTrack || 'guild-hall';
                const vol = typeof save.ambientVolume === 'number' ? save.ambientVolume : 0.45;
                syncAmbientAudio(enabled, track, vol);
                mutate((d) => {
                  d.ambientEnabled = enabled;
                  if (d.ambientAutoWeather) d.ambientTrack = track;
                });
              }}
              onSelectAmbientTrack={(trackId) => {
                const vol = typeof save.ambientVolume === 'number' ? save.ambientVolume : 0.45;
                syncAmbientAudio(true, trackId, vol);
                mutate((d) => {
                  d.ambientTrack = trackId;
                  d.ambientEnabled = true;
                  d.ambientAutoWeather = false;
                });
              }}
              onChangeAmbientVolume={(volume) => {
                const clamped = Math.max(0, Math.min(1, volume));
                setAmbientVolume(clamped);
                mutate((d) => {
                  d.ambientVolume = clamped;
                });
              }}
              onToggleAmbientAutoWeather={(enabled) => {
                const nextTrack = enabled
                  ? atmos.recommendedTrack
                  : save.ambientTrack || 'guild-hall';
                const vol = typeof save.ambientVolume === 'number' ? save.ambientVolume : 0.45;
                if (save.ambientEnabled || enabled) {
                  syncAmbientAudio(true, nextTrack, vol);
                }
                mutate((d) => {
                  d.ambientAutoWeather = enabled;
                  if (enabled) {
                    d.ambientTrack = nextTrack;
                    d.ambientEnabled = true;
                  }
                });
              }}
              onChangeAtmosphere={(mode) => {
                mutate((d) => {
                  d.atmosphereMode = mode;
                });
              }}
            />
          )}
        </main>
      </div>

      {/* Mobile Minimalist Floating Dock Navigation (4 clean Apple-style items) */}
      <nav className="fixed bottom-[calc(env(safe-area-inset-bottom)+0.75rem)] left-3 right-3 z-30 mx-auto max-w-md rounded-full border border-white/[0.08] bg-[#18181b]/92 px-2 py-1.5 shadow-2xl backdrop-blur-xl lg:hidden">
        <div className="grid grid-cols-4 items-center gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleTabSwitch(item.id)}
                aria-label={item.label}
                className={`flex min-h-[44px] flex-col items-center justify-center gap-1 rounded-full py-1 transition-colors ${
                  active ? 'bg-[#27272c] text-[#f5f5f7]' : 'text-[#8e8e93] hover:text-[#f5f5f7]'
                }`}
              >
                <Icon className="h-[18px] w-[18px]" strokeWidth={1.6} />
                <span className="text-[10px] font-semibold leading-none whitespace-nowrap">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      <Modals
        modal={modal}
        save={save}
        onClose={() => setModal(null)}
        onCreateHabit={(title, kind, rhythm, everyDays, weekdays, priority, domain, timeOfDay) => {
          mutate((d) => addHabit(d, title, kind, rhythm, everyDays, weekdays, priority, domain, timeOfDay));
          setModal(null);
          notify(lang === 'de' ? 'Gewohnheit hinzugefügt' : 'Habit added');
        }}
        onUpdateHabit={(id, title, kind, rhythm, everyDays, weekdays, priority, domain, timeOfDay) => {
          mutate((d) => updateHabit(d, id, title, kind, rhythm, everyDays, weekdays, priority, domain, timeOfDay));
          setModal(null);
          notify(lang === 'de' ? 'Gewohnheit aktualisiert' : 'Habit updated');
        }}
        onDeleteHabit={(id) => {
          mutate((d) => {
            d.habits = d.habits.filter((h) => h.id !== id);
            syncDailyQuestBoard(d);
          });
          setModal(null);
          notify('Habit removed');
        }}
        onCreateTodo={(title, dueDate, priority, domain, timeOfDay) => {
          mutate((d) => {
            d.todos.unshift({ id: uid(), title, dueDate, priority, domain, timeOfDay, done: false });
            syncDailyQuestBoard(d);
          });
          setModal(null);
          notify(lang === 'de' ? 'Aufgabe hinzugefügt' : 'To-Do added');
        }}
        onUpdateTodo={(id, title, dueDate, priority, domain, timeOfDay) => {
          mutate((d) => {
            const item = d.todos.find((t) => t.id === id);
            if (item) {
              item.title = title;
              item.dueDate = dueDate;
              item.priority = priority;
              item.domain = domain;
              item.timeOfDay = timeOfDay;
              syncDailyQuestBoard(d);
            }
          });
          setModal(null);
          notify(lang === 'de' ? 'Aufgabe aktualisiert' : 'To-Do updated');
        }}
        onSaveAvatar={(avatar) => {
          mutate((d) => {
            d.avatar = avatar;
            addLog(d, 'Customized hero appearance');
          });
          setModal(null);
          notify('Appearance saved');
        }}
        onEquipItem={(itemId) => {
          mutate((d) => equipGear(d, itemId, d.costumeMode));
          playSfx('equip', save.soundEnabled);
          setModal(null);
          notify('Gear equipped');
        }}
        onUnequipSlot={(slot: EquipSlot) => {
          mutate((d) => unequipSlot(d, slot, d.costumeMode));
          setModal(null);
          notify(`${slot} unequipped`);
        }}
        onGoMarket={() => {
          setModal(null);
          setTab('realm');
          setRealmSection('Market');
        }}
        onSwitchClass={(cls) => {
          if (save.level < 10 && save.className !== cls) return;
          mutate((d) => switchHeroClass(d, cls));
          setModal(null);
          notify(`Class changed to ${cls}`);
        }}
        onClaimWishPet={(petIndex) => {
          const res = mutate((d) => claimOnboardingWishPet(d, petIndex));
          if (res?.ok && res.pet) {
            playSfx('level', save.soundEnabled);
            setModal(null);
            notify(`Wish granted! ${res.pet.name} joined you (+100 XP · +75 Gold)`);
          }
        }}
        onConfirmResolveDay={() => {
          const summary = mutate((d) => resolveDays(d, today(), true), { suppressRankModal: true });
          if (summary) {
            playSfx(summary.bossDefeated ? 'level' : 'hit', save.soundEnabled);
            setModal({ type: 'resolution-summary', summary });
          } else {
            setModal(null);
          }
        }}
        onOpenRankDetail={() => setModal({ type: 'rank-detail' })}
        onOpenCutscene={(arcId, stageId, mode = 'stage') => {
          const seenId = mode === 'victory' ? `victory:${arcId}` : stageId || '';
          if (seenId) {
            mutate((d) => markCutsceneSeen(d, seenId));
          }
          setModal({ type: 'story-cutscene', arcId, stageId, mode });
        }}
        onConfirmResetGame={() => {
          localStorage.removeItem(STORE_KEY);
          setSave(null);
          setModal(null);
          setScreen('start');
          notify('Progress deleted');
        }}
      />

      {dragState && (
        <>
          {/* Sticky Time-of-Day Drop Dock while dragging so moving across slots is calm & effortless */}
          <div className="fixed inset-x-0 top-[calc(env(safe-area-inset-top)+0.5rem)] z-50 mx-auto max-w-xl px-3">
            <div className="rounded-2xl border border-[#eab949]/35 bg-[#131318]/95 p-2 shadow-2xl backdrop-blur-xl">
              <p className="mb-1.5 text-center text-[10px] font-bold uppercase tracking-wider text-[#a1a1aa]">
                {lang === 'de' ? 'In Zeitraum ziehen' : 'Slide onto a time of day'}
              </p>
              <div className="grid grid-cols-4 gap-1.5">
                {TIME_SLOT_ORDER.map((slot) => {
                  const activeSlot = dragState.overSlot === slot;
                  return (
                    <div
                      key={`dock-${slot}`}
                      data-dnd-kind={dragState.kind}
                      data-dnd-slot={slot}
                      className={`flex min-h-[42px] items-center justify-center gap-1 rounded-xl border px-1.5 py-1.5 text-[11px] font-bold transition-colors ${
                        activeSlot
                          ? 'border-[#eab949] bg-[#eab949]/20 text-[#fde047]'
                          : 'border-white/[0.08] bg-[#1b1b22] text-[#a1a1aa]'
                      }`}
                    >
                      {renderSlotIcon(slot)}
                      <span className="truncate">{getTimeOfDayLabel(slot, lang)}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div
            className="pointer-events-none fixed top-0 left-0 z-50 flex max-w-[260px] items-center gap-2 rounded-xl border border-[#eab949]/80 bg-[#1c1b22]/95 px-3.5 py-2 shadow-2xl backdrop-blur-md will-change-transform"
            style={{
              transform: `translate3d(${Math.round(dragState.x)}px, ${Math.round(Math.max(76, dragState.y - 28))}px, 0) translate(-50%, -100%)`,
            }}
          >
            <GripVertical className="h-3.5 w-3.5 shrink-0 text-[#eab949]" />
            <span className="truncate text-xs font-semibold text-[#f5f5f7]">{dragState.title}</span>
            <span className="shrink-0 rounded bg-[#eab949]/20 px-1.5 py-0.5 text-[10px] font-bold text-[#fde047]">
              {getTimeOfDayLabel(dragState.overSlot, lang)}
            </span>
          </div>
        </>
      )}

      <ToastBanner
        message={toast}
        onUndo={undoSnapshot ? handleUndo : undefined}
        undoLabel={t.undo}
      />
    </div>
  );
}

function HpCrystalIcon() {
  return (
    <svg className="h-[18px] w-[18px]" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="arcana-hp" x1="4" y1="4" x2="20" y2="21" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ff8b7b" />
          <stop offset="55%" stopColor="#eb4d63" />
          <stop offset="100%" stopColor="#a8263f" />
        </linearGradient>
      </defs>
      <path
        d="M12 20.6L4.2 12.8C2.4 10.9 2.4 7.7 4.4 5.8C6.3 4 9.3 4.1 11.1 6L12 7L12.9 6C14.7 4.1 17.7 4 19.6 5.8C21.6 7.7 21.6 10.9 19.8 12.8L12 20.6Z"
        fill="url(#arcana-hp)"
      />
      <path d="M12 7L12 18.8L5.3 12C4.2 10.8 4.2 8.8 5.4 7.6C6.6 6.4 8.5 6.4 9.8 7.6L12 7Z" fill="white" fillOpacity="0.18" />
    </svg>
  );
}

function ExpStarIcon() {
  return (
    <svg className="h-[18px] w-[18px]" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="arcana-exp" x1="4" y1="3" x2="20" y2="21" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffe587" />
          <stop offset="55%" stopColor="#f0b23a" />
          <stop offset="100%" stopColor="#b87314" />
        </linearGradient>
      </defs>
      <path
        d="M12 2.5L14.8 9.2L21.5 12L14.8 14.8L12 21.5L9.2 14.8L2.5 12L9.2 9.2L12 2.5Z"
        fill="url(#arcana-exp)"
      />
      <path d="M12 2.5L12 12L2.5 12L9.2 9.2L12 2.5Z" fill="white" fillOpacity="0.22" />
    </svg>
  );
}

function MpDiamondIcon() {
  return (
    <svg className="h-[18px] w-[18px]" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="arcana-mp" x1="5" y1="3" x2="19" y2="21" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#8ce0ff" />
          <stop offset="55%" stopColor="#4c8be0" />
          <stop offset="100%" stopColor="#264b8c" />
        </linearGradient>
      </defs>
      <path d="M12 2.4L19.2 12L12 21.6L4.8 12L12 2.4Z" fill="url(#arcana-mp)" />
      <path d="M12 2.4L12 21.6L4.8 12L12 2.4Z" fill="white" fillOpacity="0.2" />
    </svg>
  );
}

function StatGauge({
  icon,
  label,
  value,
  max,
  barClass,
  valueColor,
  subtitle,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  max: number;
  barClass: string;
  valueColor: string;
  subtitle?: string;
}) {
  const pct = Math.max(0, Math.min(100, (100 * value) / Math.max(1, max)));
  return (
    <div className="flex items-center gap-2.5">
      <div className="grid h-5 w-5 shrink-0 place-items-center">{icon}</div>
      <div className="min-w-0 flex-1">
        <div className="h-2 w-full overflow-hidden rounded-full bg-[#111114]">
          <div
            className={`h-full rounded-full transition-all duration-300 ${barClass}`}
            style={{ width: `${pct}%` }}
          />
        </div>
        <div className="mt-1 flex items-center justify-between text-[11px] leading-none">
          <span className={`font-semibold ${valueColor}`}>{label}</span>
          <span className={`font-mono-num font-semibold ${subtitle ? 'text-[#636369]' : valueColor}`}>
            {subtitle ? subtitle : `${value} / ${max}`}
          </span>
        </div>
      </div>
    </div>
  );
}

function ToastBanner({
  message,
  onUndo,
  undoLabel = 'Undo',
}: {
  message: string;
  onUndo?: () => void;
  undoLabel?: string;
}) {
  if (!message) return null;
  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed bottom-20 left-1/2 z-[70] flex max-w-[92vw] -translate-x-1/2 items-center gap-2.5 rounded-full border border-white/[0.12] bg-[#18181b]/95 px-4 py-2 text-xs font-semibold text-[#f5f5f7] shadow-2xl backdrop-blur-xl lg:bottom-8"
    >
      <span className="truncate">
        <FormattedRewardText text={message} iconClassName="h-3.5 w-3.5" />
      </span>
      {onUndo && (
        <button
          type="button"
          onClick={onUndo}
          className="pointer-events-auto inline-flex shrink-0 items-center gap-1 rounded-full bg-[#f5f5f7] px-2.5 py-1 text-[11px] font-bold text-[#111113] transition-colors hover:bg-white"
        >
          <RotateCcw className="h-3 w-3" />
          {undoLabel}
        </button>
      )}
    </div>
  );
}
