import { useEffect, useState } from 'react';
import {
  getActiveSeason,
  type AmbientSoundscapeId,
  type AppLanguage,
  type AtmosphereOverride,
  type SeasonTheme,
} from '../types/arcana';

export type TimePhase = 'dawn' | 'day' | 'dusk' | 'night';
export type WeatherKind = 'clear' | 'rain' | 'storm' | 'snow';

export interface AtmosphereState {
  mode: AtmosphereOverride;
  timePhase: TimePhase;
  weather: WeatherKind;
  season: SeasonTheme;
  litWindows: boolean;
  skyBands: [string, string, string, string];
  horizonMist: string;
  sunMoonKind: 'sun' | 'dawn-sun' | 'moon' | 'none';
  sunMoonColor: string;
  starsVisible: boolean;
  cloudsVisible: boolean;
  rainDrops: number;
  snowFlakes: number;
  lightningAccent: boolean;
  avatarWashColor: string;
  avatarWashOpacity: number;
  mapTintColor: string;
  mapTintOpacity: number;
  recommendedTrack: AmbientSoundscapeId;
  labelEn: string;
  labelDe: string;
  shortEn: string;
  shortDe: string;
}

function deterministicWeather(now: Date, season: SeasonTheme): WeatherKind {
  // Stable across each 3-hour block so mood shifts naturally during the day
  const slot = Math.floor(now.getTime() / (3 * 60 * 60 * 1000));
  const hash = Math.abs((slot * 2654435761) ^ (now.getDate() * 97)) % 100;
  if (season === 'christmas') {
    if (hash < 36) return 'snow';
    if (hash < 50) return 'rain';
    return 'clear';
  }
  if (hash < 22) return 'rain';
  if (hash < 36) return 'storm';
  return 'clear';
}

function resolveTimePhase(hour: number): TimePhase {
  if (hour >= 5 && hour <= 8) return 'dawn';
  if (hour >= 9 && hour <= 16) return 'day';
  if (hour >= 17 && hour <= 19) return 'dusk';
  return 'night';
}

export function getAtmosphereState(
  mode: AtmosphereOverride = 'auto',
  now: Date = new Date()
): AtmosphereState {
  const season = getActiveSeason(now);
  let timePhase: TimePhase = resolveTimePhase(now.getHours());
  let weather: WeatherKind = deterministicWeather(now, season);

  if (mode === 'dawn') {
    timePhase = 'dawn';
    weather = 'clear';
  } else if (mode === 'day') {
    timePhase = 'day';
    weather = 'clear';
  } else if (mode === 'dusk') {
    timePhase = 'dusk';
    weather = 'clear';
  } else if (mode === 'night') {
    timePhase = 'night';
    weather = 'clear';
  } else if (mode === 'rain') {
    if (timePhase === 'day') timePhase = 'dusk';
    weather = 'rain';
  } else if (mode === 'storm') {
    timePhase = 'night';
    weather = 'storm';
  } else if (mode === 'snow') {
    if (timePhase === 'day') timePhase = 'dusk';
    weather = 'snow';
  }

  const litWindows =
    timePhase === 'dusk' ||
    timePhase === 'night' ||
    weather === 'rain' ||
    weather === 'storm' ||
    weather === 'snow';

  let skyBands: [string, string, string, string] = ['#0d1122', '#131932', '#1b2442', '#23304f'];
  let horizonMist = '#2a3a57';
  let sunMoonKind: AtmosphereState['sunMoonKind'] = 'moon';
  let sunMoonColor = '#f7df94';
  let starsVisible = false;
  let cloudsVisible = false;
  let avatarWashColor = '#0f172a';
  let avatarWashOpacity = 0.08;
  let mapTintColor = '#0f172a';
  let mapTintOpacity = 0.08;

  if (weather === 'storm') {
    skyBands = ['#0d111b', '#141a28', '#1d2436', '#283146'];
    horizonMist = '#334155';
    sunMoonKind = 'none';
    cloudsVisible = true;
    avatarWashColor = '#1e293b';
    avatarWashOpacity = 0.24;
    mapTintColor = '#0f172a';
    mapTintOpacity = 0.24;
  } else if (weather === 'rain') {
    if (timePhase === 'night') {
      skyBands = ['#0d1320', '#141e30', '#1c2a40', '#273852'];
      avatarWashColor = '#172554';
      avatarWashOpacity = 0.22;
      mapTintColor = '#0f172a';
      mapTintOpacity = 0.22;
    } else {
      skyBands = ['#2b3648', '#39465c', '#4b5a73', '#60708a'];
      avatarWashColor = '#334155';
      avatarWashOpacity = 0.18;
      mapTintColor = '#1e293b';
      mapTintOpacity = 0.16;
    }
    sunMoonKind = 'none';
    cloudsVisible = true;
    horizonMist = '#475569';
  } else if (weather === 'snow') {
    if (timePhase === 'night') {
      skyBands = ['#10182b', '#19243d', '#243252', '#33456b'];
      starsVisible = true;
      sunMoonKind = 'moon';
    } else {
      skyBands = ['#344663', '#495f82', '#647ca1', '#88a1c4'];
      sunMoonKind = 'none';
    }
    cloudsVisible = true;
    horizonMist = '#94a3b8';
    avatarWashColor = '#93c5fd';
    avatarWashOpacity = 0.12;
    mapTintColor = '#dbeafe';
    mapTintOpacity = 0.1;
  } else if (timePhase === 'dawn') {
    skyBands = ['#2b2240', '#63375a', '#b35c59', '#e69f66'];
    horizonMist = '#f2b872';
    sunMoonKind = 'dawn-sun';
    sunMoonColor = '#fde047';
    avatarWashColor = '#fb923c';
    avatarWashOpacity = 0.13;
    mapTintColor = '#f59e0b';
    mapTintOpacity = 0.1;
  } else if (timePhase === 'day') {
    skyBands = ['#245282', '#3574ad', '#569cd6', '#8ec7eb'];
    horizonMist = '#bae6fd';
    sunMoonKind = 'sun';
    sunMoonColor = '#fef08a';
    cloudsVisible = true;
    avatarWashColor = '#fef3c7';
    avatarWashOpacity = 0.04;
    mapTintColor = '#fde68a';
    mapTintOpacity = 0.03;
  } else if (timePhase === 'dusk') {
    skyBands = ['#1d1938', '#442654', '#853858', '#cf6e53'];
    horizonMist = '#ea7b57';
    sunMoonKind = 'dawn-sun';
    sunMoonColor = '#fb923c';
    starsVisible = true;
    avatarWashColor = '#c084fc';
    avatarWashOpacity = 0.13;
    mapTintColor = '#9333ea';
    mapTintOpacity = 0.12;
  } else {
    // Clear Starry Night
    skyBands = ['#0a0d1d', '#111730', '#182140', '#212d52'];
    horizonMist = '#2a3a5c';
    sunMoonKind = 'moon';
    sunMoonColor = '#f7df94';
    starsVisible = true;
    avatarWashColor = '#1e1b4b';
    avatarWashOpacity = 0.18;
    mapTintColor = '#090d1f';
    mapTintOpacity = 0.22;
  }

  let recommendedTrack: AmbientSoundscapeId = 'guild-hall';
  if (weather === 'storm') recommendedTrack = 'dark-castle';
  else if (weather === 'rain') recommendedTrack = 'arcane-study';
  else if (weather === 'snow') recommendedTrack = 'nordic-fjord';
  else if (timePhase === 'dawn' || timePhase === 'day') recommendedTrack = 'forest-path';
  else if (timePhase === 'dusk') recommendedTrack = 'guild-hall';
  else recommendedTrack = 'starlight-observatory';

  const phaseEn =
    timePhase === 'dawn'
      ? 'Golden Dawn'
      : timePhase === 'day'
        ? 'Sunlit Day'
        : timePhase === 'dusk'
          ? 'Amber Dusk'
          : 'Starry Night';
  const phaseDe =
    timePhase === 'dawn'
      ? 'Goldene Morgenröte'
      : timePhase === 'day'
        ? 'Sonniger Tag'
        : timePhase === 'dusk'
          ? 'Abendröte'
          : 'Sternenhimmel';

  const wxEn =
    weather === 'storm'
      ? 'Thunderstorm'
      : weather === 'rain'
        ? 'Gentle Rain'
        : weather === 'snow'
          ? 'Winter Snow'
          : 'Clear Sky';
  const wxDe =
    weather === 'storm'
      ? 'Gewitterregen'
      : weather === 'rain'
        ? 'Sanfter Regen'
        : weather === 'snow'
          ? 'Winterschnee'
          : 'Klarer Himmel';

  return {
    mode,
    timePhase,
    weather,
    season,
    litWindows,
    skyBands,
    horizonMist,
    sunMoonKind,
    sunMoonColor,
    starsVisible,
    cloudsVisible,
    rainDrops: weather === 'storm' ? 28 : weather === 'rain' ? 16 : 0,
    snowFlakes: weather === 'snow' ? 24 : 0,
    lightningAccent: weather === 'storm',
    avatarWashColor,
    avatarWashOpacity,
    mapTintColor,
    mapTintOpacity,
    recommendedTrack,
    labelEn: `${phaseEn} · ${wxEn}`,
    labelDe: `${phaseDe} · ${wxDe}`,
    shortEn: weather === 'clear' ? phaseEn : wxEn,
    shortDe: weather === 'clear' ? phaseDe : wxDe,
  };
}

export function getAtmosphereLabel(state: AtmosphereState, lang: AppLanguage = 'en'): string {
  return lang === 'de' ? state.labelDe : state.labelEn;
}

export function useAtmosphere(mode: AtmosphereOverride = 'auto'): AtmosphereState {
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => setTick((t) => t + 1), 60_000);
    return () => window.clearInterval(id);
  }, []);

  void tick;
  return getAtmosphereState(mode, new Date());
}

export const ATMOSPHERE_PRESETS: {
  id: AtmosphereOverride;
  labelEn: string;
  labelDe: string;
}[] = [
  { id: 'auto', labelEn: 'Auto (Live)', labelDe: 'Auto (Echtzeit)' },
  { id: 'dawn', labelEn: 'Dawn', labelDe: 'Morgenröte' },
  { id: 'day', labelEn: 'Day', labelDe: 'Tag' },
  { id: 'dusk', labelEn: 'Dusk', labelDe: 'Abendrot' },
  { id: 'storm', labelEn: 'Storm', labelDe: 'Gewitter' },
  { id: 'night', labelEn: 'Night', labelDe: 'Sternennacht' },
  { id: 'snow', labelEn: 'Snow', labelDe: 'Schnee' },
];
