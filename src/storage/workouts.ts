import { loadJson, saveJson } from './index';

export interface WorkoutTemplate {
  id: string;
  name: string;
  sets: number;
  reps: number;
  weight: number;
  createdAt: number;
}

export interface WorkoutLog {
  id: string;
  templateId: string;
  name: string;
  sets: number;
  reps: number;
  weight: number;
  date: string;
  loggedAt: number;
}

const TEMPLATES_KEY = 'fitlife.workouts.templates';
const LOGS_KEY = 'fitlife.workouts.logs';

export const getTemplates = (): Promise<WorkoutTemplate[]> => loadJson(TEMPLATES_KEY, []);
export const saveTemplates = (t: WorkoutTemplate[]): Promise<void> => saveJson(TEMPLATES_KEY, t);

export const getLogs = (): Promise<WorkoutLog[]> => loadJson(LOGS_KEY, []);
export const saveLogs = (l: WorkoutLog[]): Promise<void> => saveJson(LOGS_KEY, l);

export const addTemplate = async (
  template: Omit<WorkoutTemplate, 'id' | 'createdAt'>,
): Promise<WorkoutTemplate> => {
  const list = await getTemplates();
  const next: WorkoutTemplate = {
    ...template,
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    createdAt: Date.now(),
  };
  await saveTemplates([next, ...list]);
  return next;
};

export const removeTemplate = async (id: string): Promise<void> => {
  const list = await getTemplates();
  await saveTemplates(list.filter((t) => t.id !== id));
};

export const addLog = async (
  log: Omit<WorkoutLog, 'id' | 'loggedAt'>,
): Promise<WorkoutLog> => {
  const list = await getLogs();
  const next: WorkoutLog = {
    ...log,
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    loggedAt: Date.now(),
  };
  await saveLogs([next, ...list]);
  return next;
};

export const removeLog = async (id: string): Promise<void> => {
  const list = await getLogs();
  await saveLogs(list.filter((l) => l.id !== id));
};
