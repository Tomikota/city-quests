import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { QuestCard } from '../../shared/components/quest-card/quest-card';
import {
  Booking,
  STATUS_LABELS,
} from '../../shared/interfaces/interfaces';
import { AuthService } from '../../shared/services/auth.service';
import { BookingService } from '../../shared/services/booking.service';
import { QuestService } from '../../shared/services/quest.service';
import { ToastService } from '../../shared/services/toast.service';
import {
  extractErrorMessage,
  formatDateRu,
  formatDateTimeRu,
  formatPrice,
} from '../../shared/utils/format.util';

@Component({
  selector: 'app-profile',
  imports: [RouterLink, QuestCard],
  templateUrl: './profile.html',
})
export class Profile implements OnInit {
  public readonly auth = inject(AuthService);
  public readonly questService = inject(QuestService);
  public readonly bookingService = inject(BookingService);
  private readonly toast = inject(ToastService);

  public readonly statusLabels = STATUS_LABELS;
  public readonly confirmCancelId = signal<string | null>(null);
  public readonly cancellingId = signal<string | null>(null);

  public readonly favoriteQuests = computed(() => {
    const favorites = this.questService.favorites();
    return this.questService.quests().filter((quest) => favorites.has(quest.id));
  });

  public readonly activeBookingsCount = computed(
    () =>
      this.bookingService
        .myBookings()
        .filter((booking) => booking.status === 'new' || booking.status === 'confirmed')
        .length,
  );

  public ngOnInit(): void {
    this.questService.loadQuests();
    this.questService.loadFavorites(true);
    this.bookingService.loadMyBookings();
  }

  public price(value: number): string {
    return formatPrice(value);
  }

  public dateRu(value: string): string {
    return formatDateRu(value);
  }

  public dateTimeRu(value: string): string {
    return formatDateTimeRu(value);
  }

  public canCancel(booking: Booking): boolean {
    return booking.status === 'new' || booking.status === 'confirmed';
  }

  public askCancel(id: string): void {
    this.confirmCancelId.set(id);
  }

  public closeConfirm(): void {
    this.confirmCancelId.set(null);
  }

  public cancelBooking(id: string): void {
    if (this.cancellingId()) {
      return;
    }
    this.cancellingId.set(id);
    this.bookingService.cancelBooking(id).subscribe({
      next: () => {
        this.cancellingId.set(null);
        this.confirmCancelId.set(null);
        this.toast.show('Бронирование отменено', 'success');
      },
      error: (error) => {
        this.cancellingId.set(null);
        this.toast.show(extractErrorMessage(error), 'error');
      },
    });
  }
}
