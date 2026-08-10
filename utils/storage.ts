import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FileSystem from 'expo-file-system/legacy';

const KEYS = {
  NOTES: '@your_time/notes',
  AUDIOS: '@your_time/audios',
  MEDIA: '@your_time/media',
  ROUTINES: '@your_time/routines',
};

const MEDIA_DIR = FileSystem.documentDirectory + 'media/';

export async function ensureMediaDir() {
  const info = await FileSystem.getInfoAsync(MEDIA_DIR);
  if (!info.exists) {
    await FileSystem.makeDirectoryAsync(MEDIA_DIR, { intermediates: true });
  }
}

export async function saveJson<T>(key: string, data: T) {
  await AsyncStorage.setItem(key, JSON.stringify(data));
}

export async function loadJson<T>(key: string, fallback: T): Promise<T> {
  const raw = await AsyncStorage.getItem(key);
  return raw ? JSON.parse(raw) : fallback;
}

// helpers específicos
export const notesStorage = {
  load: () => loadJson(KEYS.NOTES, [] as any[]),
  save: (data: any[]) => saveJson(KEYS.NOTES, data),
};

export const audiosStorage = {
  load: () => loadJson(KEYS.AUDIOS, [] as any[]),
  save: (data: any[]) => saveJson(KEYS.AUDIOS, data),
};

export const mediaStorage = {
  load: () => loadJson(KEYS.MEDIA, [] as any[]),
  save: (data: any[]) => saveJson(KEYS.MEDIA, data),
};

export const routinesStorage = {
  load: () => loadJson(KEYS.ROUTINES, [] as any[]),
  save: (data: any[]) => saveJson(KEYS.ROUTINES, data),
};