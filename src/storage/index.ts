import AsyncStorage from '@react-native-async-storage/async-storage';

export const loadJson = async <T>(key: string, fallback: T): Promise<T> => {
  try {
    const raw = await AsyncStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
};

export const saveJson = async <T>(key: string, value: T): Promise<void> => {
  await AsyncStorage.setItem(key, JSON.stringify(value));
};

export const removeKey = async (key: string): Promise<void> => {
  await AsyncStorage.removeItem(key);
};
