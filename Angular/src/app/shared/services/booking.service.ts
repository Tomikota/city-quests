import { Injectable, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import {
  AdminStats,
  Booking,
  CreateBookingPayload,
} from '../interfaces/interfaces';
import { extractErrorMessage } from '../utils/format.util';
import { ApiService } from './api.service';
import { ToastService } from './toast.service';

@Injectable({ providedIn: 'root' })
export class BookingService {
  private readonly api = inject(ApiService);
  private readonly toast = inject(ToastService);

  readonly myBookings = signal<Booking[]>([]);
  readonly allBookings = signal<Booking[]>([]);
  readonly stats = signal<AdminStats | null>(null);
  readonly loadingMy = signal(false);
  readonly loadingAll = signal(false);

  loadMyBookings(): void {
    this.loadingMy.set(true);
    this.api.getMyBookings().subscribe({
      next: (bookings) => {
        this.myBookings.set(bookings);
        this.loadingMy.set(false);
      },
      error: (error) => {
        this.loadingMy.set(false);
        this.toast.show(extractErrorMessage(error), 'error');
      },
    });
  }

  createBooking(payload: CreateBookingPayload): Observable<Booking> {
    return this.api
      .createBooking(payload)
      .pipe(tap(() => this.loadMyBookings()));
  }

  cancelBooking(id: string): Observable<Booking> {
    return this.api
      .cancelBooking(id)
      .pipe(tap(() => this.loadMyBookings()));
  }

  loadAllBookings(): void {
    this.loadingAll.set(true);
    this.api.getAllBookings().subscribe({
      next: (bookings) => {
        this.allBookings.set(bookings);
        this.loadingAll.set(false);
      },
      error: (error) => {
        this.loadingAll.set(false);
        this.toast.show(extractErrorMessage(error), 'error');
      },
    });
  }

  loadStats(): void {
    this.api.getStats().subscribe({
      next: (stats) => this.stats.set(stats),
      error: (error) => this.toast.show(extractErrorMessage(error), 'error'),
    });
  }

  updateStatus(
    id: string,
    status: 'confirmed' | 'cancelled' | 'completed',
  ): Observable<Booking> {
    return this.api.updateBookingStatus(id, status).pipe(
      tap(() => {
        this.loadAllBookings();
        this.loadStats();
      }),
    );
  }
}
