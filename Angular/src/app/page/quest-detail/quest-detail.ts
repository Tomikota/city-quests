import { Component, OnInit, computed, inject, signal } from '@angular/core';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import {
  BOOKING_TIME_SLOTS,
  Booking,
  CATEGORY_LABELS,
  DIFFICULTY_LABELS,
  Quest,
  STATUS_LABELS,
} from '../../shared/interfaces/interfaces';
import { ApiService } from '../../shared/services/api.service';
import { AuthService } from '../../shared/services/auth.service';
import { BookingService } from '../../shared/services/booking.service';
import { QuestService } from '../../shared/services/quest.service';
import { ToastService } from '../../shared/services/toast.service';
import {
  addDays,
  extractErrorMessage,
  formatDateRu,
  formatDateTimeRu,
  formatDuration,
  formatPrice,
  integerValidator,
  toIsoDate,
} from '../../shared/utils/format.util';

@Component({
  selector: 'app-quest-detail',
  imports: [RouterLink, ReactiveFormsModule],
  templateUrl: './quest-detail.html',
})
export class QuestDetail implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly api = inject(ApiService);
  private readonly toast = inject(ToastService);
  public readonly router = inject(Router);
  public readonly auth = inject(AuthService);
  public readonly questService = inject(QuestService);
  private readonly bookingService = inject(BookingService);

  public readonly quest = signal<Quest | null>(null);
  public readonly loading = signal(true);
  public readonly loadError = signal('');
  public readonly submitting = signal(false);
  public readonly formError = signal('');
  public readonly bookingSuccess = signal<Booking | null>(null);

  public readonly timeSlots = BOOKING_TIME_SLOTS;
  public readonly statusLabels = STATUS_LABELS;
  public readonly today = toIsoDate(new Date());
  public readonly maxDate = toIsoDate(addDays(new Date(), 90));
  public readonly defaultDate = toIsoDate(addDays(new Date(), 1));

  public readonly bookingForm = new FormGroup({
    date: new FormControl(this.defaultDate, {
      nonNullable: true,
      validators: [Validators.required],
    }),
    time: new FormControl('12:00', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    participants: new FormControl(1, {
      nonNullable: true,
      validators: [Validators.required, Validators.min(1), integerValidator],
    }),
    phone: new FormControl('', {
      nonNullable: true,
      validators: [
        Validators.required,
        Validators.pattern(/^\+?[0-9][0-9\s\-()]{9,17}$/),
      ],
    }),
    comment: new FormControl('', {
      nonNullable: true,
      validators: [Validators.maxLength(500)],
    }),
  });

  private readonly formValue = toSignal(this.bookingForm.valueChanges, {
    initialValue: this.bookingForm.getRawValue(),
  });

  public readonly total = computed(() => {
    const quest = this.quest();
    const participants = Number(this.formValue().participants);
    if (!quest || !Number.isFinite(participants) || participants < 0) {
      return 0;
    }
    return quest.price * participants;
  });

  public ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) {
      this.loading.set(false);
      this.loadError.set('Квест не найден');
      return;
    }
    this.loadQuest(id);
  }

  private loadQuest(id: string): void {
    this.loading.set(true);
    this.api.getQuest(id).subscribe({
      next: (quest) => {
        this.quest.set(quest);
        this.loading.set(false);
        this.bookingForm.controls.participants.setValidators([
          Validators.required,
          Validators.min(1),
          Validators.max(quest.maxParticipants),
          integerValidator,
        ]);
        this.bookingForm.controls.participants.updateValueAndValidity();
        this.questService.loadFavorites();
      },
      error: (error) => {
        this.loading.set(false);
        this.loadError.set(
          error?.status === 404
            ? 'Квест не найден или снят с публикации'
            : extractErrorMessage(error),
        );
      },
    });
  }

  public categoryLabel(quest: Quest): string {
    return CATEGORY_LABELS[quest.category] ?? quest.category;
  }

  public difficultyLabel(quest: Quest): string {
    return DIFFICULTY_LABELS[quest.difficulty] ?? quest.difficulty;
  }

  public duration(minutes: number): string {
    return formatDuration(minutes);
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

  public isFavorite(id: string): boolean {
    return this.questService.favorites().has(id);
  }

  public toggleFavorite(id: string): void {
    this.questService.toggleFavorite(id);
  }

  public startNewBooking(): void {
    this.bookingSuccess.set(null);
    this.formError.set('');
  }

  public submitBooking(): void {
    const quest = this.quest();
    if (!quest) {
      return;
    }

    this.formError.set('');
    this.bookingForm.markAllAsTouched();
    if (this.bookingForm.invalid) {
      this.formError.set('Проверьте правильность заполнения полей формы');
      return;
    }

    const raw = this.bookingForm.getRawValue();
    const comment = raw.comment.trim();
    this.submitting.set(true);

    this.bookingService
      .createBooking({
        questId: quest.id,
        date: raw.date,
        time: raw.time,
        participants: Number(raw.participants),
        phone: raw.phone.trim(),
        ...(comment ? { comment } : {}),
      })
      .subscribe({
        next: (booking) => {
          this.submitting.set(false);
          this.bookingSuccess.set(booking);
          this.toast.show('Бронирование создано. Ожидайте подтверждения.', 'success');
          this.bookingForm.reset({
            date: this.defaultDate,
            time: '12:00',
            participants: 1,
            phone: raw.phone,
            comment: '',
          });
        },
        error: (error) => {
          this.submitting.set(false);
          this.formError.set(extractErrorMessage(error));
        },
      });
  }

  private touchedError(control: AbstractControl | null): boolean {
    return Boolean(control && control.invalid && (control.touched || control.dirty));
  }

  public dateError(): string {
    const control = this.bookingForm.controls.date;
    if (!this.touchedError(control)) {
      return '';
    }
    if (control.hasError('required')) {
      return 'Выберите дату';
    }
    return 'Укажите корректную дату';
  }

  public timeError(): string {
    const control = this.bookingForm.controls.time;
    if (!this.touchedError(control)) {
      return '';
    }
    return 'Выберите время из списка';
  }

  public participantsError(): string {
    const control = this.bookingForm.controls.participants;
    if (!this.touchedError(control)) {
      return '';
    }
    if (control.hasError('required')) {
      return 'Укажите количество участников';
    }
    if (control.hasError('integer')) {
      return 'Количество участников должно быть целым числом';
    }
    if (control.hasError('min')) {
      return 'Минимум 1 участник';
    }
    if (control.hasError('max')) {
      return `Для этого квеста максимум ${this.quest()?.maxParticipants ?? 1} участников`;
    }
    return '';
  }

  public phoneError(): string {
    const control = this.bookingForm.controls.phone;
    if (!this.touchedError(control)) {
      return '';
    }
    if (control.hasError('required')) {
      return 'Укажите телефон для связи';
    }
    return 'Укажите корректный телефон, например +7 999 123-45-67';
  }

  public commentError(): string {
    const control = this.bookingForm.controls.comment;
    if (!this.touchedError(control)) {
      return '';
    }
    return 'Комментарий не должен превышать 500 символов';
  }
}
