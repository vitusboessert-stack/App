import type { AmbientSoundscapeId } from '../types/arcana';

// Gentle 16-bit style Web Audio API sound effects + looping lo-fi fantasy soundscapes
let audioCtx: AudioContext | null = null;
let desiredAmbient: { enabled: boolean; trackId: AmbientSoundscapeId; volume: number } = {
  enabled: false,
  trackId: 'guild-hall',
  volume: 0.45,
};
let gestureUnlockBound = false;

function setPlaybackAudioSession() {
  if (typeof navigator === 'undefined') return;
  try {
    const nav = navigator as unknown as { audioSession?: { type: string } };
    if (nav.audioSession && nav.audioSession.type !== 'playback') {
      nav.audioSession.type = 'playback';
    }
  } catch {
    // Ignore on browsers without navigator.audioSession
  }
}

export function unlockAudio() {
  if (typeof window === 'undefined') return;
  setPlaybackAudioSession();
  const AudioContextClass =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioContextClass) return;
  if (!audioCtx) {
    audioCtx = new AudioContextClass();
  }
  const ctx = audioCtx;
  if (ctx.state === 'suspended' || (ctx.state as string) === 'interrupted') {
    ctx
      .resume()
      .then(() => {
        if (desiredAmbient.enabled && (!activeAmbient || activeAmbient.trackId !== desiredAmbient.trackId)) {
          startAmbientSoundscape(desiredAmbient.trackId, desiredAmbient.volume);
        } else if (desiredAmbient.enabled && activeAmbient) {
          setAmbientVolume(desiredAmbient.volume);
        }
      })
      .catch(() => {});
  }
  // Wake iOS Safari hardware audio output synchronously inside user gesture
  try {
    const silent = ctx.createBuffer(1, 1, ctx.sampleRate || 22050);
    const src = ctx.createBufferSource();
    src.buffer = silent;
    src.connect(ctx.destination);
    src.start(0);
  } catch {
    // Ignore
  }
}

function ensureGestureUnlockListener() {
  if (typeof window === 'undefined' || gestureUnlockBound) return;
  gestureUnlockBound = true;
  const onGesture = () => {
    if (!audioCtx || audioCtx.state !== 'running') {
      unlockAudio();
    }
  };
  window.addEventListener('touchstart', onGesture, { passive: true, capture: true });
  window.addEventListener('pointerdown', onGesture, { passive: true, capture: true });
  window.addEventListener('click', onGesture, { passive: true, capture: true });
}

ensureGestureUnlockListener();

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  setPlaybackAudioSession();
  ensureGestureUnlockListener();
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && (audioCtx.state === 'suspended' || (audioCtx.state as string) === 'interrupted')) {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  freq: number,
  duration: number,
  type: OscillatorType = 'triangle',
  gainVal = 0.06,
  delay = 0
) {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playSfx(
  kind: 'quest' | 'level' | 'hit' | 'hatch' | 'slip' | 'equip',
  enabled: boolean
) {
  if (!enabled) return;
  try {
    if (kind === 'quest') {
      playTone(523.25, 0.1, 'triangle', 0.06, 0);
      playTone(659.25, 0.14, 'triangle', 0.06, 0.07);
    } else if (kind === 'level') {
      playTone(523.25, 0.1, 'square', 0.04, 0);
      playTone(659.25, 0.1, 'square', 0.04, 0.08);
      playTone(783.99, 0.12, 'square', 0.04, 0.16);
      playTone(1046.5, 0.25, 'triangle', 0.06, 0.24);
    } else if (kind === 'hit') {
      playTone(220, 0.09, 'sawtooth', 0.05, 0);
      playTone(146.83, 0.15, 'sawtooth', 0.05, 0.06);
    } else if (kind === 'hatch') {
      playTone(440, 0.1, 'triangle', 0.05, 0);
      playTone(554.37, 0.1, 'triangle', 0.05, 0.08);
      playTone(880, 0.2, 'triangle', 0.06, 0.16);
    } else if (kind === 'slip') {
      playTone(260, 0.12, 'sawtooth', 0.04, 0);
      playTone(196, 0.18, 'sawtooth', 0.04, 0.09);
    } else if (kind === 'equip') {
      playTone(392, 0.08, 'triangle', 0.04, 0);
      playTone(587.33, 0.1, 'triangle', 0.05, 0.05);
    }
  } catch {
    // Ignore audio context restriction errors
  }
}

// ============================================================
// LO-FI FANTASY AMBIENT SOUNDSCAPE ENGINE (10 THEMES)
// ============================================================

export interface AmbientSoundscapeDef {
  id: AmbientSoundscapeId;
  name: string;
  nameDe: string;
  subtitle: string;
  subtitleDe: string;
  accent: string;
}

export const AMBIENT_SOUNDSCAPES: AmbientSoundscapeDef[] = [
  {
    id: 'guild-hall',
    name: 'Guild Hall',
    nameDe: 'Gildenhalle',
    subtitle: 'Crackling hearth & warm lute',
    subtitleDe: 'Kaminfeuer & warme Laute',
    accent: '#fb923c',
  },
  {
    id: 'forest-path',
    name: 'Forest Path',
    nameDe: 'Waldpfad',
    subtitle: 'Pine breeze & woodland flute',
    subtitleDe: 'Kiefernwind & Waldflöte',
    accent: '#30d158',
  },
  {
    id: 'boss-arena',
    name: 'Boss Arena',
    nameDe: 'Boss-Arena',
    subtitle: 'Deep war drums & cavern drone',
    subtitleDe: 'Tiefe Trommeln & Höhlenklang',
    accent: '#ef4444',
  },
  {
    id: 'arcane-study',
    name: 'Arcane Study',
    nameDe: 'Arkanum-Studie',
    subtitle: 'Tower rain & soft Rhodes chords',
    subtitleDe: 'Turmregen & sanfte Akkorde',
    accent: '#c084fc',
  },
  {
    id: 'dark-castle',
    name: 'Dark Castle',
    nameDe: 'Dunkles Schloss',
    subtitle: 'Obsidian wind, organ & distant bell',
    subtitleDe: 'Nachtwind, Orgel & Turmglocke',
    accent: '#94a3b8',
  },
  {
    id: 'hide-drift',
    name: 'Hide · Analog Drift',
    nameDe: 'Hide · Analog-Drift',
    subtitle: 'Dorian Concept inspired tape synth',
    subtitleDe: 'Dorian-Concept-inspirierter Synth',
    accent: '#f472b6',
  },
  {
    id: 'sunken-temple',
    name: 'Sunken Temple',
    nameDe: 'Versunkener Tempel',
    subtitle: 'Abyssal shimmer & crystal chimes',
    subtitleDe: 'Tiefsee-Hall & Kristallklänge',
    accent: '#38bdf8',
  },
  {
    id: 'starlight-observatory',
    name: 'Starlight Observatory',
    nameDe: 'Sternenwarte',
    subtitle: 'Celestial glass harp & cosmic drift',
    subtitleDe: 'Glasharfe & kosmisches Rauschen',
    accent: '#818cf8',
  },
  {
    id: 'alchemist-cellar',
    name: "Alchemist's Cellar",
    nameDe: 'Alchemisten-Keller',
    subtitle: 'Bubbling potions & odd pizzicato',
    subtitleDe: 'Blubbernde Tränke & Zupfklänge',
    accent: '#4ade80',
  },
  {
    id: 'nordic-fjord',
    name: 'Frostfang Fjord',
    nameDe: 'Frostzahn-Fjord',
    subtitle: 'Glacial wind & bowed tagelharpa',
    subtitleDe: 'Eiswind & nordische Streicher',
    accent: '#67e8f9',
  },
];

interface ActiveAmbientGraph {
  trackId: AmbientSoundscapeId;
  masterGain: GainNode;
  lowpass: BiquadFilterNode;
  stopNodes: (() => void)[];
  intervalId: number | null;
}

let activeAmbient: ActiveAmbientGraph | null = null;
let cachedNoiseBuffer: AudioBuffer | null = null;

function getPinkNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (cachedNoiseBuffer && cachedNoiseBuffer.sampleRate === ctx.sampleRate) {
    return cachedNoiseBuffer;
  }
  const length = ctx.sampleRate * 4;
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  let b3 = 0;
  let b4 = 0;
  let b5 = 0;
  let b6 = 0;
  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1;
    b0 = 0.99886 * b0 + white * 0.0555179;
    b1 = 0.99332 * b1 + white * 0.0750759;
    b2 = 0.96900 * b2 + white * 0.1538520;
    b3 = 0.86650 * b3 + white * 0.3104856;
    b4 = 0.55000 * b4 + white * 0.5329522;
    b5 = -0.7616 * b5 - white * 0.0168980;
    data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.045;
    b6 = white * 0.115926;
  }
  cachedNoiseBuffer = buffer;
  return buffer;
}

function scheduleLofiVoice(
  ctx: AudioContext,
  dest: AudioNode,
  opts: {
    freq: number;
    startTime: number;
    duration: number;
    attack?: number;
    gain: number;
    type?: OscillatorType;
    detuneCents?: number;
    cutoff?: number;
    sweepToCutoff?: number;
  }
) {
  const osc = ctx.createOscillator();
  const filt = ctx.createBiquadFilter();
  const env = ctx.createGain();
  osc.type = opts.type || 'triangle';
  osc.frequency.setValueAtTime(opts.freq, opts.startTime);
  if (opts.detuneCents) {
    osc.detune.setValueAtTime(opts.detuneCents, opts.startTime);
  }
  filt.type = 'lowpass';
  filt.frequency.setValueAtTime(opts.cutoff ?? 1650, opts.startTime);
  if (opts.sweepToCutoff) {
    filt.frequency.exponentialRampToValueAtTime(
      Math.max(120, opts.sweepToCutoff),
      opts.startTime + opts.duration * 0.85
    );
  }

  const att = Math.min(opts.attack ?? 0.04, opts.duration * 0.45);
  env.gain.setValueAtTime(0.0001, opts.startTime);
  env.gain.linearRampToValueAtTime(opts.gain, opts.startTime + att);
  env.gain.exponentialRampToValueAtTime(0.0001, opts.startTime + opts.duration);

  osc.connect(filt);
  filt.connect(env);
  env.connect(dest);

  osc.start(opts.startTime);
  osc.stop(opts.startTime + opts.duration + 0.05);
}

function scheduleNoiseBurst(
  ctx: AudioContext,
  dest: AudioNode,
  startTime: number,
  duration: number,
  filterFreq: number,
  q: number,
  gainVal: number
) {
  const src = ctx.createBufferSource();
  src.buffer = getPinkNoiseBuffer(ctx);
  src.loop = true;
  const filt = ctx.createBiquadFilter();
  filt.type = 'bandpass';
  filt.frequency.setValueAtTime(filterFreq, startTime);
  filt.Q.setValueAtTime(q, startTime);
  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, startTime);
  env.gain.linearRampToValueAtTime(gainVal, startTime + 0.008);
  env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  src.connect(filt);
  filt.connect(env);
  env.connect(dest);

  src.start(startTime, Math.random() * 3.2);
  src.stop(startTime + duration + 0.02);
}

function teardownGraph(graph: ActiveAmbientGraph, immediate = false) {
  if (graph.intervalId !== null) {
    window.clearInterval(graph.intervalId);
    graph.intervalId = null;
  }
  const ctx = audioCtx;
  if (ctx && !immediate) {
    try {
      const now = ctx.currentTime;
      graph.masterGain.gain.cancelScheduledValues(now);
      graph.masterGain.gain.setValueAtTime(Math.max(0.0001, graph.masterGain.gain.value), now);
      graph.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.3);
    } catch {
      // Ignore fade error
    }
    window.setTimeout(() => {
      graph.stopNodes.forEach((fn) => fn());
    }, 340);
  } else {
    graph.stopNodes.forEach((fn) => fn());
  }
}

export function stopAmbientSoundscape() {
  desiredAmbient = { ...desiredAmbient, enabled: false };
  if (!activeAmbient) return;
  const prev = activeAmbient;
  activeAmbient = null;
  teardownGraph(prev, false);
}

export function setAmbientVolume(volume: number) {
  const clamped = Math.max(0, Math.min(1, volume));
  desiredAmbient = { ...desiredAmbient, volume: clamped };
  if (!activeAmbient || !audioCtx) return;
  try {
    const now = audioCtx.currentTime;
    const target = Math.max(0.0001, clamped * 0.42);
    activeAmbient.masterGain.gain.setTargetAtTime(target, now, 0.06);
  } catch {
    // Ignore
  }
}

export function startAmbientSoundscape(trackId: AmbientSoundscapeId, volume = 0.45) {
  desiredAmbient = { enabled: true, trackId, volume };
  const ctx = getCtx();
  if (!ctx) return;

  // On iOS Safari, wait until AudioContext is actually running before spawning loops/gains
  if (ctx.state !== 'running') {
    if (activeAmbient) {
      const prev = activeAmbient;
      activeAmbient = null;
      teardownGraph(prev, true);
    }
    ctx
      .resume()
      .then(() => {
        if (desiredAmbient.enabled && desiredAmbient.trackId === trackId) {
          startAmbientSoundscape(trackId, desiredAmbient.volume);
        }
      })
      .catch(() => {});
    return;
  }

  if (activeAmbient && activeAmbient.trackId === trackId) {
    setAmbientVolume(volume);
    return;
  }

  if (activeAmbient) {
    const prev = activeAmbient;
    activeAmbient = null;
    teardownGraph(prev, false);
  }

  const clampedVol = Math.max(0, Math.min(1, volume));
  const masterGain = ctx.createGain();
  const lowpass = ctx.createBiquadFilter();
  lowpass.type = 'lowpass';
  lowpass.frequency.setValueAtTime(
    trackId === 'boss-arena' || trackId === 'sunken-temple'
      ? 1450
      : trackId === 'forest-path' || trackId === 'starlight-observatory'
        ? 2900
        : 2250,
    ctx.currentTime
  );
  lowpass.Q.setValueAtTime(0.6, ctx.currentTime);

  masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);
  masterGain.gain.linearRampToValueAtTime(Math.max(0.0001, clampedVol * 0.42), ctx.currentTime + 0.45);

  lowpass.connect(masterGain);
  masterGain.connect(ctx.destination);

  const stopNodes: (() => void)[] = [];

  const addDrone = (
    freqs: number[],
    type: OscillatorType,
    gainVal: number,
    cutoff: number,
    lfoRate = 0.14
  ) => {
    const droneFilter = ctx.createBiquadFilter();
    droneFilter.type = 'lowpass';
    droneFilter.frequency.setValueAtTime(cutoff, ctx.currentTime);
    const droneGain = ctx.createGain();
    droneGain.gain.setValueAtTime(gainVal, ctx.currentTime);

    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.setValueAtTime(lfoRate, ctx.currentTime);
    lfoGain.gain.setValueAtTime(cutoff * 0.2, ctx.currentTime);
    lfo.connect(lfoGain);
    lfoGain.connect(droneFilter.frequency);
    lfo.start();

    const oscs = freqs.map((f, idx) => {
      const o = ctx.createOscillator();
      o.type = type;
      o.frequency.setValueAtTime(f, ctx.currentTime);
      o.detune.setValueAtTime(idx % 2 === 0 ? -5 : 5, ctx.currentTime);
      o.connect(droneFilter);
      o.start();
      return o;
    });

    droneFilter.connect(droneGain);
    droneGain.connect(lowpass);

    stopNodes.push(() => {
      try {
        lfo.stop();
        oscs.forEach((o) => o.stop());
        droneGain.disconnect();
      } catch {
        // Ignore already stopped
      }
    });
  };

  const addNoiseBed = (
    filterType: BiquadFilterType,
    freq: number,
    q: number,
    gainVal: number,
    lfoSpeed = 0.09
  ) => {
    const src = ctx.createBufferSource();
    src.buffer = getPinkNoiseBuffer(ctx);
    src.loop = true;

    const filt = ctx.createBiquadFilter();
    filt.type = filterType;
    filt.frequency.setValueAtTime(freq, ctx.currentTime);
    filt.Q.setValueAtTime(q, ctx.currentTime);

    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.setValueAtTime(lfoSpeed, ctx.currentTime);
    lfoGain.gain.setValueAtTime(freq * 0.3, ctx.currentTime);
    lfo.connect(lfoGain);
    lfoGain.connect(filt.frequency);
    lfo.start();

    const g = ctx.createGain();
    g.gain.setValueAtTime(gainVal, ctx.currentTime);

    src.connect(filt);
    filt.connect(g);
    g.connect(lowpass);
    src.start();

    stopNodes.push(() => {
      try {
        src.stop();
        lfo.stop();
        g.disconnect();
      } catch {
        // Ignore
      }
    });
  };

  let step = 0;
  let tickMs = 700;

  if (trackId === 'guild-hall') {
    addNoiseBed('lowpass', 420, 0.7, 0.24, 0.16);
    addDrone([146.83, 220.0], 'triangle', 0.08, 420);
    tickMs = 680;
  } else if (trackId === 'forest-path') {
    addNoiseBed('bandpass', 640, 0.9, 0.22, 0.08);
    addDrone([196.0, 293.66], 'sine', 0.08, 600);
    tickMs = 760;
  } else if (trackId === 'boss-arena') {
    addNoiseBed('lowpass', 300, 1.1, 0.28, 0.12);
    addDrone([65.41, 98.0, 155.56], 'sawtooth', 0.055, 290);
    tickMs = 620;
  } else if (trackId === 'arcane-study') {
    addNoiseBed('bandpass', 1200, 0.55, 0.18, 0.07);
    addDrone([110.0, 164.81], 'sine', 0.07, 480);
    tickMs = 950;
  } else if (trackId === 'dark-castle') {
    // Howling battlement wind + brooding cathedral organ drone (D minor)
    addNoiseBed('bandpass', 360, 1.4, 0.28, 0.06);
    addDrone([73.42, 110.0, 174.61], 'sawtooth', 0.048, 340, 0.09);
    tickMs = 880;
  } else if (trackId === 'hide-drift') {
    // Warm analog tape hiss + lush detuned saw-triangle pad inspired by Dorian Concept's Hide
    addNoiseBed('bandpass', 950, 0.45, 0.1, 0.05);
    addDrone([130.81, 196.0, 246.94], 'triangle', 0.06, 620, 0.18);
    tickMs = 460;
  } else if (trackId === 'sunken-temple') {
    // Deep muffled ocean currents + abyssal sub hum
    addNoiseBed('lowpass', 250, 0.9, 0.26, 0.05);
    addDrone([87.31, 130.81], 'sine', 0.09, 320, 0.08);
    tickMs = 780;
  } else if (trackId === 'starlight-observatory') {
    // High airy space hush + celestial harmonic shimmer
    addNoiseBed('bandpass', 1650, 0.65, 0.09, 0.04);
    addDrone([164.81, 246.94], 'sine', 0.06, 740, 0.11);
    tickMs = 640;
  } else if (trackId === 'alchemist-cellar') {
    // Damp cellar air + subtle cauldron hum
    addNoiseBed('lowpass', 380, 1.0, 0.2, 0.14);
    addDrone([82.41, 123.47], 'triangle', 0.065, 360, 0.2);
    tickMs = 540;
  } else {
    // Frostfang Fjord: crisp arctic wind + bowed tagelharpa fifth drone
    addNoiseBed('bandpass', 520, 1.2, 0.25, 0.07);
    addDrone([98.0, 146.83], 'sawtooth', 0.042, 380, 0.1);
    tickMs = 820;
  }

  const runStep = () => {
    if (!activeAmbient || activeAmbient.trackId !== trackId) return;
    const now = ctx.currentTime + 0.05;

    if (trackId === 'guild-hall') {
      if (Math.random() < 0.65) {
        scheduleNoiseBurst(ctx, lowpass, now + Math.random() * 0.4, 0.045, 1300 + Math.random() * 900, 2.2, 0.07);
      }
      if (Math.random() < 0.35) {
        scheduleNoiseBurst(ctx, lowpass, now + 0.2 + Math.random() * 0.35, 0.03, 1900 + Math.random() * 700, 2.8, 0.05);
      }
      const luteNotes = [293.66, 440.0, 523.25, 440.0, 349.23, 392.0, 440.0, 329.63, 293.66, 392.0, 587.33, 440.0];
      const freq = luteNotes[step % luteNotes.length];
      if (step % 2 === 0 || Math.random() < 0.55) {
        scheduleLofiVoice(ctx, lowpass, {
          freq,
          startTime: now,
          duration: 1.15,
          attack: 0.015,
          gain: 0.11,
          type: 'triangle',
          detuneCents: (Math.random() - 0.5) * 10,
          cutoff: 1350,
        });
      }
    } else if (trackId === 'forest-path') {
      const forestNotes = [392.0, 440.0, 493.88, 587.33, 659.25, 587.33, 493.88, 440.0];
      if (step % 3 === 0 || Math.random() < 0.42) {
        const note = forestNotes[(step + Math.floor(Math.random() * 2)) % forestNotes.length];
        scheduleLofiVoice(ctx, lowpass, {
          freq: note,
          startTime: now,
          duration: 1.5,
          attack: 0.16,
          gain: 0.085,
          type: 'sine',
          detuneCents: (Math.random() - 0.5) * 8,
          cutoff: 1800,
        });
      }
      if (step % 7 === 4 && Math.random() < 0.6) {
        scheduleLofiVoice(ctx, lowpass, { freq: 1174.66, startTime: now + 0.18, duration: 0.11, attack: 0.02, gain: 0.028, type: 'sine', cutoff: 2200 });
        scheduleLofiVoice(ctx, lowpass, { freq: 1318.51, startTime: now + 0.31, duration: 0.14, attack: 0.02, gain: 0.024, type: 'sine', cutoff: 2200 });
      }
    } else if (trackId === 'boss-arena') {
      if (step % 2 === 0) {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(step % 4 === 0 ? 86 : 70, now);
        osc.frequency.exponentialRampToValueAtTime(34, now + 0.32);
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(step % 4 === 0 ? 0.24 : 0.14, now + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
        osc.connect(g);
        g.connect(lowpass);
        osc.start(now);
        osc.stop(now + 0.45);
      }
      const darkScale = [130.81, 155.56, 196.0, 233.08, 261.63, 196.0];
      if (step % 4 === 1 || step % 6 === 5) {
        scheduleLofiVoice(ctx, lowpass, {
          freq: darkScale[step % darkScale.length],
          startTime: now,
          duration: 1.4,
          attack: 0.05,
          gain: 0.075,
          type: 'sawtooth',
          detuneCents: -6,
          cutoff: 680,
        });
      }
    } else if (trackId === 'arcane-study') {
      const chords: number[][] = [
        [220.0, 261.63, 329.63, 392.0],
        [293.66, 349.23, 440.0, 523.25],
        [174.61, 220.0, 261.63, 329.63],
        [164.81, 246.94, 293.66, 392.0],
      ];
      if (step % 4 === 0) {
        const chord = chords[Math.floor(step / 4) % chords.length];
        chord.forEach((f, idx) => {
          scheduleLofiVoice(ctx, lowpass, {
            freq: f,
            startTime: now + idx * 0.05,
            duration: 3.3,
            attack: 0.14,
            gain: 0.048,
            type: 'triangle',
            detuneCents: (Math.random() - 0.5) * 14,
            cutoff: 1100,
          });
        });
      }
      if (step % 2 === 1 && Math.random() < 0.5) {
        const bells = [659.25, 587.33, 523.25, 440.0];
        scheduleLofiVoice(ctx, lowpass, { freq: bells[step % bells.length], startTime: now + 0.1, duration: 0.9, attack: 0.02, gain: 0.032, type: 'sine', cutoff: 1550 });
      }
    } else if (trackId === 'dark-castle') {
      // Slow gothic organ chords + distant deep bell toll
      const gothicChords: number[][] = [
        [146.83, 174.61, 220.0, 277.18],
        [130.81, 164.81, 196.0, 261.63],
        [116.54, 146.83, 174.61, 220.0],
        [110.0, 138.59, 164.81, 220.0],
      ];
      if (step % 4 === 0) {
        const ch = gothicChords[Math.floor(step / 4) % gothicChords.length];
        ch.forEach((f, idx) => {
          scheduleLofiVoice(ctx, lowpass, {
            freq: f,
            startTime: now + idx * 0.06,
            duration: 3.1,
            attack: 0.25,
            gain: 0.042,
            type: 'sawtooth',
            detuneCents: idx % 2 === 0 ? -7 : 7,
            cutoff: 720,
          });
        });
      }
      // Deep distant cathedral bell every 6 steps
      if (step % 6 === 2) {
        scheduleLofiVoice(ctx, lowpass, {
          freq: 293.66,
          startTime: now,
          duration: 2.6,
          attack: 0.015,
          gain: 0.065,
          type: 'triangle',
          cutoff: 1450,
          sweepToCutoff: 340,
        });
        scheduleLofiVoice(ctx, lowpass, {
          freq: 440.0,
          startTime: now,
          duration: 1.9,
          attack: 0.015,
          gain: 0.03,
          type: 'sine',
          cutoff: 1200,
        });
      }
    } else if (trackId === 'hide-drift') {
      // Dorian Concept "Hide" inspired floating analog synth swells + syncopated major9 arpeggio
      const progressions: { bass: number; pad: number[]; arp: number[] }[] = [
        { bass: 130.81, pad: [261.63, 329.63, 392.0, 493.88, 587.33], arp: [523.25, 659.25, 783.99, 987.77, 783.99, 587.33] },
        { bass: 110.0, pad: [220.0, 261.63, 329.63, 392.0, 493.88], arp: [493.88, 659.25, 783.99, 659.25, 523.25, 440.0] },
        { bass: 174.61, pad: [261.63, 349.23, 440.0, 523.25, 659.25], arp: [523.25, 698.46, 880.0, 659.25, 523.25, 440.0] },
        { bass: 146.83, pad: [220.0, 293.66, 349.23, 440.0, 523.25], arp: [587.33, 659.25, 880.0, 698.46, 587.33, 440.0] },
      ];
      const bar = progressions[Math.floor(step / 8) % progressions.length];
      if (step % 8 === 0) {
        // Warm analog brass-pad swell
        bar.pad.forEach((f, idx) => {
          scheduleLofiVoice(ctx, lowpass, {
            freq: f,
            startTime: now + idx * 0.03,
            duration: 3.4,
            attack: 0.45,
            gain: 0.036,
            type: 'sawtooth',
            detuneCents: (idx % 2 === 0 ? -9 : 9) + (Math.random() - 0.5) * 6,
            cutoff: 1400,
            sweepToCutoff: 520,
          });
        });
        scheduleLofiVoice(ctx, lowpass, {
          freq: bar.bass,
          startTime: now,
          duration: 3.2,
          attack: 0.12,
          gain: 0.09,
          type: 'triangle',
          cutoff: 450,
        });
      }
      // Syncopated dreamy synth keys / Rhodes shimmer
      if (step % 2 === 0 || step % 8 === 5 || step % 8 === 7) {
        const arpFreq = bar.arp[(step + Math.floor(step / 8)) % bar.arp.length];
        scheduleLofiVoice(ctx, lowpass, {
          freq: arpFreq,
          startTime: now + (step % 2 === 1 ? 0.08 : 0),
          duration: 0.85,
          attack: 0.02,
          gain: 0.055,
          type: 'triangle',
          detuneCents: (Math.random() - 0.5) * 16,
          cutoff: 1750,
          sweepToCutoff: 750,
        });
      }
    } else if (trackId === 'sunken-temple') {
      // Crystal underwater marimba drops in F Lydian
      const lydian = [349.23, 440.0, 493.88, 523.25, 659.25, 698.46, 523.25, 392.0];
      if (Math.random() < 0.72) {
        const f = lydian[(step + Math.floor(Math.random() * 3)) % lydian.length];
        scheduleLofiVoice(ctx, lowpass, {
          freq: f,
          startTime: now + Math.random() * 0.15,
          duration: 1.65,
          attack: 0.015,
          gain: 0.07,
          type: 'sine',
          cutoff: 1350,
          sweepToCutoff: 420,
        });
      }
      if (step % 5 === 0) {
        scheduleLofiVoice(ctx, lowpass, {
          freq: 174.61,
          startTime: now,
          duration: 2.6,
          attack: 0.4,
          gain: 0.06,
          type: 'sine',
          cutoff: 420,
        });
      }
    } else if (trackId === 'starlight-observatory') {
      // Celestial twinkling glass harp & cosmic arpeggios
      const stars = [659.25, 783.99, 987.77, 1174.66, 987.77, 880.0, 783.99, 587.33];
      scheduleLofiVoice(ctx, lowpass, {
        freq: stars[step % stars.length],
        startTime: now,
        duration: 1.8,
        attack: 0.08,
        gain: 0.042,
        type: 'sine',
        detuneCents: (Math.random() - 0.5) * 6,
        cutoff: 2400,
      });
      if (step % 4 === 0) {
        scheduleLofiVoice(ctx, lowpass, {
          freq: stars[(step + 2) % stars.length] / 2,
          startTime: now + 0.12,
          duration: 2.4,
          attack: 0.25,
          gain: 0.05,
          type: 'triangle',
          cutoff: 1200,
        });
      }
    } else if (trackId === 'alchemist-cellar') {
      // Quirky potion bubbles + plucked E Phrygian cellar bass
      if (Math.random() < 0.6) {
        const bubbleStart = 320 + Math.random() * 480;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        const bNow = now + Math.random() * 0.28;
        osc.frequency.setValueAtTime(bubbleStart, bNow);
        osc.frequency.exponentialRampToValueAtTime(bubbleStart * 1.9, bNow + 0.09);
        g.gain.setValueAtTime(0.001, bNow);
        g.gain.linearRampToValueAtTime(0.045, bNow + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, bNow + 0.11);
        osc.connect(g);
        g.connect(lowpass);
        osc.start(bNow);
        osc.stop(bNow + 0.13);
      }
      const phrygian = [164.81, 174.61, 220.0, 246.94, 261.63, 246.94, 196.0, 174.61];
      if (step % 2 === 0 || step % 5 === 3) {
        scheduleLofiVoice(ctx, lowpass, {
          freq: phrygian[step % phrygian.length],
          startTime: now,
          duration: 0.55,
          attack: 0.01,
          gain: 0.075,
          type: 'triangle',
          cutoff: 950,
          sweepToCutoff: 320,
        });
      }
    } else {
      // Frostfang Fjord: resonant Nordic bowed motifs & icy horn fifths
      const nordic = [196.0, 220.0, 261.63, 293.66, 349.23, 293.66, 261.63, 196.0];
      if (step % 3 === 0) {
        scheduleLofiVoice(ctx, lowpass, {
          freq: nordic[step % nordic.length],
          startTime: now,
          duration: 2.2,
          attack: 0.32,
          gain: 0.065,
          type: 'sawtooth',
          detuneCents: -4,
          cutoff: 880,
        });
      }
      if (step % 6 === 4) {
        scheduleLofiVoice(ctx, lowpass, {
          freq: 587.33,
          startTime: now,
          duration: 1.7,
          attack: 0.08,
          gain: 0.036,
          type: 'sine',
          cutoff: 1600,
        });
      }
    }

    step++;
  };

  const graph: ActiveAmbientGraph = {
    trackId,
    masterGain,
    lowpass,
    stopNodes,
    intervalId: null,
  };
  activeAmbient = graph;
  runStep();
  graph.intervalId = window.setInterval(runStep, tickMs);
}

export function syncAmbientAudio(
  enabled: boolean,
  trackId: AmbientSoundscapeId,
  volume: number
) {
  desiredAmbient = { enabled, trackId, volume };
  if (!enabled) {
    stopAmbientSoundscape();
    return;
  }
  startAmbientSoundscape(trackId, volume);
}
