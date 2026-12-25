export type UserRole = 'admin' | 'user';

export type QuestCategory = 'history' | 'adventure' | 'family' | 'night' | 'mystery';
export type QuestDifficulty = 'easy' | 'medium' | 'hard';
export type BookingStatus = 'new' | 'confirmed' | 'cancelled' | 'completed';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: string;
}

export interface Quest {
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

export type SaveQuest = Omit<
  Quest,
  'id' | 'rating' | 'reviewsCount' | 'createdAt'
>;

export interface Booking {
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

export interface CreateBookingPayload {
  questId: string;
  date: string;
  time: string;
  participants: number;
  phone: string;
  comment?: string;
}

export interface AdminStats {
  users: number;
  quests: number;
  activeQuests: number;
  bookings: number;
  activeBookings: number;
  completedBookings: number;
  revenue: number;
  popularQuests: { title: string; bookings: number }[];
}

export interface CategoryOption {
  value: QuestCategory;
  label: string;
  description: string;
}

export const CATEGORY_OPTIONS: CategoryOption[] = [
  {
    value: 'history',
    label: 'История',
    description: 'Кремль, Покровка, купеческие улицы и ключевые события города.',
  },
  {
    value: 'adventure',
    label: 'Приключение',
    description: 'Набережные, лестницы, смотровые площадки и активные маршруты.',
  },
  {
    value: 'family',
    label: 'Семейный',
    description: 'Спокойный темп и задания, понятные детям и взрослым.',
  },
  {
    value: 'night',
    label: 'Ночной',
    description: 'Вечерние огни, легенды и длинный маршрут по центру.',
  },
  {
    value: 'mystery',
    label: 'Детектив',
    description: 'Загадки, шифры, скрытые дворы и поиск подсказок.',
  },
];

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

export const STATUS_LABELS: Record<BookingStatus, string> = {
  new: 'Новая',
  confirmed: 'Подтверждена',
  cancelled: 'Отменена',
  completed: 'Завершена',
};

export const DIFFICULTY_OPTIONS: QuestDifficulty[] = ['easy', 'medium', 'hard'];
export const CATEGORY_VALUES: QuestCategory[] = [
  'history',
  'adventure',
  'family',
  'night',
  'mystery',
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
