export interface AudioNote {
  id: string;
  title: string;
  duration: string;
  audioUrl: string;
  createdAt: string;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  category: 'universidad' | 'personal' | 'proyectos';
  createdAt: string;
}

export interface HabitRoutine {
  id: string;
  title: string;
  frequency: 'daily' | 'weekly' | 'monthly';
  completed: boolean;
  streak: number;
}

export interface Reminder {
  id: string;
  title: string;
  date: string;
  time: string;
  completed: boolean;
}