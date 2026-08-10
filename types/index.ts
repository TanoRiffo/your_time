export type MediaType = 'audio' | 'photo' | 'video' | 'note';

export interface BaseItem {
  id: string;
  title: string;
  createdAt: string;          // ISO
  updatedAt: string;
  tags?: string[];
}

export interface Note extends BaseItem {
  type: 'note';
  content: string;
  category?: string;
}

export interface AudioNote extends BaseItem {
  type: 'audio';
  uri: string;                // file://...
  durationMs: number;
}

export interface MediaItem extends BaseItem {
  type: 'photo' | 'video';
  uri: string;
  thumbnailUri?: string;
}

export interface ChecklistItem {
  id: string;
  text: string;
  done: boolean;
}

export interface Routine {
  id: string;
  title: string;
  date: string;               // YYYY-MM-DD
  items: ChecklistItem[];
  reminderTime?: string;      // HH:mm
  completed: boolean;
}

export type AppItem = Note | AudioNote | MediaItem;