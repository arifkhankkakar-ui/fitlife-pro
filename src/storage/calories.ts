import { loadJson, saveJson } from './index';
import { todayKey } from '../utils/date';

export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export interface FoodEntry {
  id: string;
  name: string;
  calories: number;
  carbsG: number;
  proteinG: number;
  fatG: number;
  servingG: number;
  meal: MealType;
  date: string;
  loggedAt: number;
}

export interface CalorieSettings {
  dailyGoal: number;
}

const ENTRIES_KEY = 'fitlife.calories.entries';
const SETTINGS_KEY = 'fitlife.calories.settings';

const defaultSettings: CalorieSettings = { dailyGoal: 2000 };

export const getSettings = (): Promise<CalorieSettings> => loadJson(SETTINGS_KEY, defaultSettings);
export const saveSettings = (s: CalorieSettings): Promise<void> => saveJson(SETTINGS_KEY, s);

export const getEntries = (): Promise<FoodEntry[]> => loadJson(ENTRIES_KEY, []);
export const saveEntries = (e: FoodEntry[]): Promise<void> => saveJson(ENTRIES_KEY, e);

export const addEntry = async (
  entry: Omit<FoodEntry, 'id' | 'loggedAt' | 'date'> & { date?: string },
): Promise<FoodEntry> => {
  const list = await getEntries();
  const next: FoodEntry = {
    ...entry,
    date: entry.date ?? todayKey(),
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    loggedAt: Date.now(),
  };
  await saveEntries([next, ...list]);
  return next;
};

export const removeEntry = async (id: string): Promise<void> => {
  const list = await getEntries();
  await saveEntries(list.filter((e) => e.id !== id));
};

export const entriesForDate = async (date: string = todayKey()): Promise<FoodEntry[]> => {
  const list = await getEntries();
  return list.filter((e) => e.date === date);
};

export interface DayTotals {
  calories: number;
  carbsG: number;
  proteinG: number;
  fatG: number;
}

export const totalsFor = (entries: FoodEntry[]): DayTotals =>
  entries.reduce(
    (acc, e) => ({
      calories: acc.calories + e.calories,
      carbsG: acc.carbsG + e.carbsG,
      proteinG: acc.proteinG + e.proteinG,
      fatG: acc.fatG + e.fatG,
    }),
    { calories: 0, carbsG: 0, proteinG: 0, fatG: 0 },
  );
