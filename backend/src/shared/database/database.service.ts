import {
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import {
  BookingDbRecord,
  FavoritesDbRecord,
  QuestDbRecord,
  UserDbRecord,
} from './models';

@Injectable()
export class DatabaseService {
  private readonly jsonServerUrl =
    process.env.JSON_SERVER_URL ?? 'http://127.0.0.1:3001';

  private async request<T>(
    path: string,
    init?: RequestInit,
    allowNotFound = false,
  ): Promise<T | null> {
    let response: Response;

    try {
      response = await fetch(`${this.jsonServerUrl}${path}`, {
        ...init,
        headers: {
          'Content-Type': 'application/json',
          ...(init?.headers ?? {}),
        },
      });
    } catch {
      throw new InternalServerErrorException('База данных недоступна');
    }

    if (response.status === 404) {
      if (allowNotFound) {
        return null;
      }
      throw new NotFoundException('Запись не найдена');
    }

    if (!response.ok) {
      throw new InternalServerErrorException(
        `Ошибка базы данных: ${response.status}`,
      );
    }

    if (response.status === 204) {
      return null;
    }

    return (await response.json()) as T;
  }

  // Users

  async getUsers(): Promise<UserDbRecord[]> {
    return (await this.request<UserDbRecord[]>('/users')) ?? [];
  }

  async getUserById(id: string): Promise<UserDbRecord | null> {
    return this.request<UserDbRecord>(
      `/users/${encodeURIComponent(id)}`,
      undefined,
      true,
    );
  }

  async getUserByEmail(email: string): Promise<UserDbRecord | null> {
    const users =
      (await this.request<UserDbRecord[]>(
        `/users?email=${encodeURIComponent(email)}`,
      )) ?? [];
    return users.length > 0 ? users[0] : null;
  }

  async createUser(user: UserDbRecord): Promise<UserDbRecord> {
    return (
      (await this.request<UserDbRecord>('/users', {
        method: 'POST',
        body: JSON.stringify(user),
      })) ?? user
    );
  }

  // Quests

  async getQuests(): Promise<QuestDbRecord[]> {
    return (await this.request<QuestDbRecord[]>('/quests')) ?? [];
  }

  async getQuestById(id: string): Promise<QuestDbRecord | null> {
    return this.request<QuestDbRecord>(
      `/quests/${encodeURIComponent(id)}`,
      undefined,
      true,
    );
  }

  async createQuest(quest: QuestDbRecord): Promise<QuestDbRecord> {
    return (
      (await this.request<QuestDbRecord>('/quests', {
        method: 'POST',
        body: JSON.stringify(quest),
      })) ?? quest
    );
  }

  async replaceQuest(
    id: string,
    quest: QuestDbRecord,
  ): Promise<QuestDbRecord> {
    const existing = await this.getQuestById(id);
    if (!existing) {
      throw new NotFoundException('Квест не найден');
    }

    const updated = { ...quest, id: existing.id };
    return (
      (await this.request<QuestDbRecord>(
        `/quests/${encodeURIComponent(id)}`,
        {
          method: 'PUT',
          body: JSON.stringify(updated),
        },
      )) ?? updated
    );
  }

  async deleteQuest(id: string): Promise<void> {
    const existing = await this.getQuestById(id);
    if (!existing) {
      throw new NotFoundException('Квест не найден');
    }
    await this.request(`/quests/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  }

  // Bookings

  async getBookings(): Promise<BookingDbRecord[]> {
    return (await this.request<BookingDbRecord[]>('/bookings')) ?? [];
  }

  async getBookingById(id: string): Promise<BookingDbRecord | null> {
    return this.request<BookingDbRecord>(
      `/bookings/${encodeURIComponent(id)}`,
      undefined,
      true,
    );
  }

  async createBooking(booking: BookingDbRecord): Promise<BookingDbRecord> {
    return (
      (await this.request<BookingDbRecord>('/bookings', {
        method: 'POST',
        body: JSON.stringify(booking),
      })) ?? booking
    );
  }

  async replaceBooking(
    id: string,
    booking: BookingDbRecord,
  ): Promise<BookingDbRecord> {
    const existing = await this.getBookingById(id);
    if (!existing) {
      throw new NotFoundException('Бронирование не найдено');
    }
    const updated = { ...booking, id: existing.id };
    return (
      (await this.request<BookingDbRecord>(
        `/bookings/${encodeURIComponent(id)}`,
        {
          method: 'PUT',
          body: JSON.stringify(updated),
        },
      )) ?? updated
    );
  }

  // Favorites

  async getFavorites(userId: string): Promise<FavoritesDbRecord | null> {
    const records =
      (await this.request<FavoritesDbRecord[]>(
        `/favorites?userId=${encodeURIComponent(userId)}`,
      )) ?? [];
    return records.length > 0 ? records[0] : null;
  }

  async saveFavorites(
    userId: string,
    questIds: string[],
  ): Promise<FavoritesDbRecord> {
    const existing = await this.getFavorites(userId);

    if (existing?.id) {
      const payload: FavoritesDbRecord = {
        ...existing,
        userId,
        questIds,
      };
      return (
        (await this.request<FavoritesDbRecord>(
          `/favorites/${encodeURIComponent(existing.id)}`,
          {
            method: 'PUT',
            body: JSON.stringify(payload),
          },
        )) ?? payload
      );
    }

    const payload: FavoritesDbRecord = { userId, questIds };
    const created = await this.request<FavoritesDbRecord>('/favorites', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return created ?? payload;
  }
}
