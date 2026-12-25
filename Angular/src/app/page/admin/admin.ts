import { Component, OnInit, computed, inject, signal } from '@angular/core';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { RouterLink } from '@angular/router';
import {
  Booking,
  CATEGORY_LABELS,
  CATEGORY_OPTIONS,
  DIFFICULTY_LABELS,
  DIFFICULTY_OPTIONS,
  Quest,
  QuestCategory,
  QuestDifficulty,
  STATUS_LABELS,
  SaveQuest,
} from '../../shared/interfaces/interfaces';
import { ApiService } from '../../shared/services/api.service';
import { BookingService } from '../../shared/services/booking.service';
import { QuestService } from '../../shared/services/quest.service';
import { ToastService } from '../../shared/services/toast.service';
import {
  extractErrorMessage,
  formatDateRu,
  formatDateTimeRu,
  formatDuration,
  formatPrice,
  integerValidator,
} from '../../shared/utils/format.util';

type AdminTab = 'overview' | 'quests' | 'bookings';

const EMPTY_QUEST_FORM = {
  title: '',
  category: 'history' as QuestCategory,
  difficulty: 'easy' as QuestDifficulty,
  durationMin: 90,
  distanceKm: 2.5,
  price: 600,
  ageLimit: 6,
  maxParticipants: 12,
  shortDesc: '',
  description: '',
  meetingPoint: '',
  route: '',
  includes: '',
  requirements: '',
  isFeatured: false,
  isActive: true,
};

@Component({
  selector: 'app-admin',
  imports: [RouterLink, ReactiveFormsModule],
  templateUrl: './admin.html',
})
export class Admin implements OnInit {
  private readonly api = inject(ApiService);
  private readonly toast = inject(ToastService);
  public readonly questService = inject(QuestService);
  public readonly bookingService = inject(BookingService);

  public readonly categories = CATEGORY_OPTIONS;
  public readonly difficulties = DIFFICULTY_OPTIONS;
  public readonly categoryLabels = CATEGORY_LABELS;
  public readonly difficultyLabels = DIFFICULTY_LABELS;
  public readonly statusLabels = STATUS_LABELS;

  public readonly tab = signal<AdminTab>('overview');
  public readonly showForm = signal(false);
  public readonly editingQuest = signal<Quest | null>(null);
  public readonly saving = signal(false);
  public readonly formError = signal('');
  public readonly pendingDelete = signal<Quest | null>(null);
  public readonly deleting = signal(false);
  public readonly statusUpdating = signal<string | null>(null);

  public readonly quests = computed(() => this.questService.allQuests());
  public readonly bookings = computed(() => this.bookingService.allBookings());
  public readonly stats = computed(() => this.bookingService.stats());
  public readonly activeQuestsCount = computed(
    () => this.quests().filter((quest) => quest.isActive).length,
  );

  public readonly questForm = new FormGroup({
    title: new FormControl(EMPTY_QUEST_FORM.title, {
      nonNullable: true,
      validators: [
        Validators.required,
        Validators.minLength(3),
        Validators.maxLength(80),
      ],
    }),
    category: new FormControl(EMPTY_QUEST_FORM.category, {
      nonNullable: true,
      validators: [Validators.required],
    }),
    difficulty: new FormControl(EMPTY_QUEST_FORM.difficulty, {
      nonNullable: true,
      validators: [Validators.required],
    }),
    durationMin: new FormControl(EMPTY_QUEST_FORM.durationMin, {
      nonNullable: true,
      validators: [
        Validators.required,
        Validators.min(30),
        Validators.max(600),
        integerValidator,
      ],
    }),
    distanceKm: new FormControl(EMPTY_QUEST_FORM.distanceKm, {
      nonNullable: true,
      validators: [Validators.required, Validators.min(0.5), Validators.max(100)],
    }),
    price: new FormControl(EMPTY_QUEST_FORM.price, {
      nonNullable: true,
      validators: [
        Validators.required,
        Validators.min(0),
        Validators.max(100000),
        integerValidator,
      ],
    }),
    ageLimit: new FormControl(EMPTY_QUEST_FORM.ageLimit, {
      nonNullable: true,
      validators: [
        Validators.required,
        Validators.min(0),
        Validators.max(18),
        integerValidator,
      ],
    }),
    maxParticipants: new FormControl(EMPTY_QUEST_FORM.maxParticipants, {
      nonNullable: true,
      validators: [
        Validators.required,
        Validators.min(1),
        Validators.max(30),
        integerValidator,
      ],
    }),
    shortDesc: new FormControl(EMPTY_QUEST_FORM.shortDesc, {
      nonNullable: true,
      validators: [
        Validators.required,
        Validators.minLength(10),
        Validators.maxLength(220),
      ],
    }),
    description: new FormControl(EMPTY_QUEST_FORM.description, {
      nonNullable: true,
      validators: [
        Validators.required,
        Validators.minLength(30),
        Validators.maxLength(4000),
      ],
    }),
    meetingPoint: new FormControl(EMPTY_QUEST_FORM.meetingPoint, {
      nonNullable: true,
      validators: [
        Validators.required,
        Validators.minLength(3),
        Validators.maxLength(200),
      ],
    }),
    route: new FormControl(EMPTY_QUEST_FORM.route, {
      nonNullable: true,
      validators: [Validators.required],
    }),
    includes: new FormControl(EMPTY_QUEST_FORM.includes, {
      nonNullable: true,
      validators: [Validators.required],
    }),
    requirements: new FormControl(EMPTY_QUEST_FORM.requirements, {
      nonNullable: true,
    }),
    isFeatured: new FormControl(EMPTY_QUEST_FORM.isFeatured, { nonNullable: true }),
    isActive: new FormControl(EMPTY_QUEST_FORM.isActive, { nonNullable: true }),
  });

  public ngOnInit(): void {
    this.reloadAll();
  }

  private reloadAll(): void {
    this.questService.loadAllQuests(true);
    this.bookingService.loadAllBookings();
    this.bookingService.loadStats();
  }

  public setTab(tab: AdminTab): void {
    this.tab.set(tab);
  }

  public reloadBookings(): void {
    this.bookingService.loadAllBookings();
  }

  public price(value: number): string {
    return formatPrice(value);
  }

  public duration(minutes: number): string {
    return formatDuration(minutes);
  }

  public dateRu(value: string): string {
    return formatDateRu(value);
  }

  public dateTimeRu(value: string): string {
    return formatDateTimeRu(value);
  }

  public openCreate(): void {
    this.editingQuest.set(null);
    this.formError.set('');
    this.questForm.reset({ ...EMPTY_QUEST_FORM });
    this.showForm.set(true);
  }

  public openEdit(quest: Quest): void {
    this.editingQuest.set(quest);
    this.formError.set('');
    this.questForm.reset({
      title: quest.title,
      category: quest.category,
      difficulty: quest.difficulty,
      durationMin: quest.durationMin,
      distanceKm: quest.distanceKm,
      price: quest.price,
      ageLimit: quest.ageLimit,
      maxParticipants: quest.maxParticipants,
      shortDesc: quest.shortDesc,
      description: quest.description,
      meetingPoint: quest.meetingPoint,
      route: quest.route.join('\n'),
      includes: quest.includes.join('\n'),
      requirements: quest.requirements.join('\n'),
      isFeatured: quest.isFeatured,
      isActive: quest.isActive,
    });
    this.showForm.set(true);
  }

  public closeForm(): void {
    if (this.saving()) {
      return;
    }
    this.showForm.set(false);
    this.editingQuest.set(null);
    this.formError.set('');
  }

  public errorFor(name: keyof typeof EMPTY_QUEST_FORM, label: string): string {
    const control = this.questForm.get(name);
    if (!control || !control.invalid || !(control.touched || control.dirty)) {
      return '';
    }
    if (control.hasError('required')) {
      return `Заполните поле «${label}»`;
    }
    if (control.hasError('minlength')) {
      return `Минимум ${control.getError('minlength').requiredLength} символов`;
    }
    if (control.hasError('maxlength')) {
      return `Максимум ${control.getError('maxlength').requiredLength} символов`;
    }
    if (control.hasError('min')) {
      return `Минимальное значение: ${control.getError('min').min}`;
    }
    if (control.hasError('max')) {
      return `Максимальное значение: ${control.getError('max').max}`;
    }
    if (control.hasError('integer')) {
      return 'Введите целое число';
    }
    return 'Проверьте значение поля';
  }

  private parseLines(value: string): string[] {
    return value
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);
  }

  public submitQuest(): void {
    this.formError.set('');
    this.questForm.markAllAsTouched();
    if (this.questForm.invalid) {
      this.formError.set('Проверьте правильность заполнения всех полей формы');
      return;
    }

    const raw = this.questForm.getRawValue();
    const route = this.parseLines(raw.route);
    const includes = this.parseLines(raw.includes);
    const requirements = this.parseLines(raw.requirements);

    if (route.length < 2) {
      this.formError.set('Добавьте минимум 2 этапа маршрута (по одному на строку)');
      return;
    }
    if (route.length > 12) {
      this.formError.set('Маршрут не должен содержать больше 12 этапов');
      return;
    }
    if (route.some((step) => step.length < 3 || step.length > 300)) {
      this.formError.set('Каждый этап маршрута должен содержать от 3 до 300 символов');
      return;
    }
    if (includes.length < 1) {
      this.formError.set('Добавьте хотя бы один пункт в «Что входит»');
      return;
    }
    if (includes.length > 15) {
      this.formError.set('Список «Что входит» не должен превышать 15 пунктов');
      return;
    }
    if (includes.some((item) => item.length < 2 || item.length > 200)) {
      this.formError.set('Каждый пункт «Что входит» должен содержать от 2 до 200 символов');
      return;
    }
    if (requirements.length > 15) {
      this.formError.set('Список «Что взять с собой» не должен превышать 15 пунктов');
      return;
    }
    if (requirements.some((item) => item.length > 200)) {
      this.formError.set('Каждый пункт «Что взять с собой» не должен превышать 200 символов');
      return;
    }

    const payload: SaveQuest = {
      title: raw.title.trim(),
      category: raw.category,
      difficulty: raw.difficulty,
      durationMin: Number(raw.durationMin),
      distanceKm: Number(raw.distanceKm),
      price: Number(raw.price),
      ageLimit: Number(raw.ageLimit),
      maxParticipants: Number(raw.maxParticipants),
      shortDesc: raw.shortDesc.trim(),
      description: raw.description.trim(),
      meetingPoint: raw.meetingPoint.trim(),
      route,
      includes,
      requirements,
      isFeatured: Boolean(raw.isFeatured),
      isActive: Boolean(raw.isActive),
    };

    const editing = this.editingQuest();
    this.saving.set(true);
    const request$ = editing
      ? this.api.updateQuest(editing.id, payload)
      : this.api.createQuest(payload);

    request$.subscribe({
      next: () => {
        this.saving.set(false);
        this.showForm.set(false);
        this.editingQuest.set(null);
        this.toast.show(
          editing ? 'Изменения квеста сохранены' : 'Новый квест добавлен в каталог',
          'success',
        );
        this.questService.loadAllQuests(true);
        this.bookingService.loadStats();
      },
      error: (error) => {
        this.saving.set(false);
        this.formError.set(extractErrorMessage(error));
      },
    });
  }

  public askDelete(quest: Quest): void {
    this.pendingDelete.set(quest);
  }

  public cancelDelete(): void {
    if (this.deleting()) {
      return;
    }
    this.pendingDelete.set(null);
  }

  public confirmDelete(): void {
    const quest = this.pendingDelete();
    if (!quest || this.deleting()) {
      return;
    }
    this.deleting.set(true);
    this.api.deleteQuest(quest.id).subscribe({
      next: () => {
        this.deleting.set(false);
        this.pendingDelete.set(null);
        this.toast.show('Квест удалён', 'success');
        this.questService.loadAllQuests(true);
        this.bookingService.loadStats();
      },
      error: (error) => {
        this.deleting.set(false);
        this.pendingDelete.set(null);
        this.toast.show(extractErrorMessage(error), 'error');
      },
    });
  }

  public changeStatus(
    booking: Booking,
    status: 'confirmed' | 'cancelled' | 'completed',
  ): void {
    if (this.statusUpdating()) {
      return;
    }
    const key = `${booking.id}:${status}`;
    this.statusUpdating.set(key);
    this.bookingService.updateStatus(booking.id, status).subscribe({
      next: () => {
        this.statusUpdating.set(null);
        this.toast.show(
          `Статус бронирования изменён: ${this.statusLabels[status]}`,
          'success',
        );
      },
      error: (error) => {
        this.statusUpdating.set(null);
        this.toast.show(extractErrorMessage(error), 'error');
      },
    });
  }

  public isUpdating(booking: Booking, status: string): boolean {
    return this.statusUpdating() === `${booking.id}:${status}`;
  }
}
