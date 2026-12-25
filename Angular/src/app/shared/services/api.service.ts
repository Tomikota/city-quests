import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  AdminStats,
  Booking,
  CreateBookingPayload,
  Quest,
  SaveQuest,
  User,
} from '../interfaces/interfaces';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.apiUrl;

  // Auth

  login(payload: { email: string; password: string }): Observable<{ user: User }> {
    return this.http.post<{ user: User }>(`${this.baseUrl}/auth/login`, payload);
  }

  register(payload: {
    name: string;
    email: string;
    password: string;
  }): Observable<{ user: User }> {
    return this.http.post<{ user: User }>(`${this.baseUrl}/auth/register`, payload);
  }

  logout(): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.baseUrl}/auth/logout`, {});
  }

  me(): Observable<{ user: User }> {
    return this.http.get<{ user: User }>(`${this.baseUrl}/auth/me`);
  }

  checkEmail(email: string): Observable<{ exists: boolean }> {
    return this.http.get<{ exists: boolean }>(
      `${this.baseUrl}/auth/check-email?email=${encodeURIComponent(email)}`,
    );
  }

  // Quests

  getQuests(): Observable<{ items: Quest[] }> {
    return this.http.get<{ items: Quest[] }>(`${this.baseUrl}/quests`);
  }

  getAllQuests(): Observable<{ items: Quest[] }> {
    return this.http.get<{ items: Quest[] }>(`${this.baseUrl}/quests?all=1`);
  }

  getQuest(id: string): Observable<Quest> {
    return this.http.get<Quest>(`${this.baseUrl}/quests/${encodeURIComponent(id)}`);
  }

  createQuest(quest: SaveQuest): Observable<Quest> {
    return this.http.post<Quest>(`${this.baseUrl}/quests`, quest);
  }

  updateQuest(id: string, quest: SaveQuest): Observable<Quest> {
    return this.http.put<Quest>(
      `${this.baseUrl}/quests/${encodeURIComponent(id)}`,
      quest,
    );
  }

  deleteQuest(id: string): Observable<{ message: string; id: string }> {
    return this.http.delete<{ message: string; id: string }>(
      `${this.baseUrl}/quests/${encodeURIComponent(id)}`,
    );
  }

  // Bookings

  createBooking(payload: CreateBookingPayload): Observable<Booking> {
    return this.http.post<Booking>(`${this.baseUrl}/bookings`, payload);
  }

  getMyBookings(): Observable<Booking[]> {
    return this.http.get<Booking[]>(`${this.baseUrl}/bookings/my`);
  }

  cancelBooking(id: string): Observable<Booking> {
    return this.http.patch<Booking>(
      `${this.baseUrl}/bookings/${encodeURIComponent(id)}/cancel`,
      {},
    );
  }

  getAllBookings(): Observable<Booking[]> {
    return this.http.get<Booking[]>(`${this.baseUrl}/bookings`);
  }

  updateBookingStatus(
    id: string,
    status: 'confirmed' | 'cancelled' | 'completed',
  ): Observable<Booking> {
    return this.http.patch<Booking>(
      `${this.baseUrl}/bookings/${encodeURIComponent(id)}/status`,
      { status },
    );
  }

  // Favorites

  getFavorites(): Observable<{ questIds: string[] }> {
    return this.http.get<{ questIds: string[] }>(`${this.baseUrl}/favorites`);
  }

  addFavorite(questId: string): Observable<{ questIds: string[] }> {
    return this.http.put<{ questIds: string[] }>(
      `${this.baseUrl}/favorites/${encodeURIComponent(questId)}`,
      {},
    );
  }

  removeFavorite(questId: string): Observable<{ questIds: string[] }> {
    return this.http.delete<{ questIds: string[] }>(
      `${this.baseUrl}/favorites/${encodeURIComponent(questId)}`,
    );
  }

  // Admin

  getStats(): Observable<AdminStats> {
    return this.http.get<AdminStats>(`${this.baseUrl}/admin/stats`);
  }
}
