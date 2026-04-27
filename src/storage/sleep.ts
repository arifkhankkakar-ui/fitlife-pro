import { loadJson, saveJson } from './index';

export interface SleepEntry {
  id: string;
  bedTimeISO: string;
  wakeTimeISO: string;
  quality: 1 | 2 | 3 | 4 | 5;
  note?: string;
  loggedAt: number;
}

const ENTRIES_KEY = 'fitlife.sleep.entries';

export const getEntries = (): Promise<SleepEntry[]> => loadJson(ENTRIES_KEY, []);
export const saveEntries = (e: SleepEntry[]): Promise<void> => saveJson(ENTRIES_KEY, e);

export const addEntry = async (
  entry: Omit<SleepEntry, 'id' | 'loggedAt'>,
): Promise<SleepEntry> => {
  const list = await getEntries();
  const next: SleepEntry = {
    ...entry,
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

export const durationHours = (entry: SleepEntry): number => {
  const bed = new Date(entry.bedTimeISO).getTime();
  const wake = new Date(entry.wakeTimeISO).getTime();
  return Math.max(0, (wake - bed) / (1000 * 60 * 60));
};

export const entryDateKey = (entry: SleepEntry): string => {
  const wake = new Date(entry.wakeTimeISO);
  const y = wake.getFullYear();
  const m = String(wake.getMonth() + 1).padStart(2, '0');
  const day = String(wake.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};
