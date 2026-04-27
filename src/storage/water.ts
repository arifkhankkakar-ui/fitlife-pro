import { loadJson, saveJson } from './index';
import { todayKey } from '../utils/date';

export interface WaterDay {
  date: string;
  glassesMl: number[];
}

export interface WaterSettings {
  goalLiters: number;
  glassMl: number;
  remindersEnabled: boolean;
}

const DAYS_KEY = 'fitlife.water.days';
const SETTINGS_KEY = 'fitlife.water.settings';

const defaultSettings: WaterSettings = {
  goalLiters: 2.5,
  glassMl: 250,
  remindersEnabled: false,
};

export const getSettings = (): Promise<WaterSettings> => loadJson(SETTINGS_KEY, defaultSettings);
export const saveSettings = (s: WaterSettings): Promise<void> => saveJson(SETTINGS_KEY, s);

export const getDays = (): Promise<WaterDay[]> => loadJson(DAYS_KEY, []);
export const saveDays = (d: WaterDay[]): Promise<void> => saveJson(DAYS_KEY, d);

export const getDay = async (date: string = todayKey()): Promise<WaterDay> => {
  const days = await getDays();
  return days.find((d) => d.date === date) ?? { date, glassesMl: [] };
};

export const addGlass = async (ml: number): Promise<WaterDay> => {
  const days = await getDays();
  const date = todayKey();
  const existing = days.find((d) => d.date === date);
  let updated: WaterDay;
  let next: WaterDay[];
  if (existing) {
    updated = { ...existing, glassesMl: [...existing.glassesMl, ml] };
    next = days.map((d) => (d.date === date ? updated : d));
  } else {
    updated = { date, glassesMl: [ml] };
    next = [updated, ...days];
  }
  await saveDays(next);
  return updated;
};

export const removeLastGlass = async (): Promise<WaterDay> => {
  const days = await getDays();
  const date = todayKey();
  const existing = days.find((d) => d.date === date);
  if (!existing || existing.glassesMl.length === 0) {
    return existing ?? { date, glassesMl: [] };
  }
  const updated = { ...existing, glassesMl: existing.glassesMl.slice(0, -1) };
  const next = days.map((d) => (d.date === date ? updated : d));
  await saveDays(next);
  return updated;
};

export const totalMlForDay = (day: WaterDay): number =>
  day.glassesMl.reduce((sum, ml) => sum + ml, 0);
