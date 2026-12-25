export type UserRole = 'admin' | 'user';

export type QuestCategory = 'history' | 'adventure' | 'family' | 'night' | 'mystery';
export type QuestDifficulty = 'easy' | 'medium' | 'hard';
export type BookingStatus = 'new' | 'confirmed' | 'cancelled' | 'completed';

export interface UserDbRecord {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  createdAt: string;
}

export type SafeUser = Omit<UserDbRecord, 'passwordHash'>;

export interface QuestDbRecord {
  id: string;
  title: string;
  category: QuestCategory;
  difficulty: QuestDifficulty;
  durationMin: number;
  distanceKm: number;
  price: number;
  ageLimit: number;
  maxParticipants: number;
  rating: number;
  reviewsCount: number;
  isFeatured: boolean;
  isActive: boolean;
  shortDesc: string;
  description: string;
  meetingPoint: string;
  route: string[];
  includes: string[];
  requirements: string[];
  createdAt: string;
}

export interface BookingDbRecord {
  id: string;
  userId: string;
  questId: string;
  questTitle: string;
  userName: string;
  userEmail: string;
  date: string;
  time: string;
  participants: number;
  phone: string;
  comment?: string;
  status: BookingStatus;
  total: number;
  createdAt: string;
}

export interface FavoritesDbRecord {
  id?: string;
  userId: string;
  questIds: string[];
}

export const QUEST_CATEGORIES: QuestCategory[] = [
  'history',
  'adventure',
  'family',
  'night',
  'mystery',
];

export const QUEST_DIFFICULTIES: QuestDifficulty[] = [
  'easy',
  'medium',
  'hard',
];

export const BOOKING_STATUSES: BookingStatus[] = [
  'new',
  'confirmed',
  'cancelled',
  'completed',
];

export const BOOKING_TIME_SLOTS: string[] = (() => {
  const slots: string[] = [];
  for (let hour = 9; hour <= 20; hour++) {
    slots.push(`${String(hour).padStart(2, '0')}:00`);
    if (hour < 20) {
      slots.push(`${String(hour).padStart(2, '0')}:30`);
    }
  }
  return slots;
})();

export const CATEGORY_LABELS: Record<QuestCategory, string> = {
  history: 'История',
  adventure: 'Приключение',
  family: 'Семейный',
  night: 'Ночной',
  mystery: 'Детектив',
};

export const DIFFICULTY_LABELS: Record<QuestDifficulty, string> = {
  easy: 'Лёгкий',
  medium: 'Средний',
  hard: 'Сложный',
};

export const BOOKING_STATUS_LABELS: Record<BookingStatus, string> = {
  new: 'Новая',
  confirmed: 'Подтверждена',
  cancelled: 'Отменена',
  completed: 'Завершена',
};
