import { Injectable, effect, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Quest } from '../interfaces/interfaces';
import { extractErrorMessage } from '../utils/format.util';
import { ApiService } from './api.service';
import { AuthService } from './auth.service';
import { ToastService } from './toast.service';

@Injectable({ providedIn: 'root' })
export class QuestService {
  private readonly api = inject(ApiService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);

  readonly quests = signal<Quest[]>([]);
  readonly allQuests = signal<Quest[]>([]);
  readonly favorites = signal<Set<string>>(new Set());
  readonly loading = signal(false);
  readonly loaded = signal(false);
  private favoritesLoaded = false;
  private readonly pendingFavorites = new Set<string>();

  constructor() {
    effect(() => {
      if (!this.auth.user()) {
        this.favorites.set(new Set());
        this.allQuests.set([]);
        this.favoritesLoaded = false;
        this.pendingFavorites.clear();
      }
    });
  }

  loadQuests(force = false): void {
    if (this.loading() || (this.loaded() && !force)) {
      return;
    }
    this.loading.set(true);
    this.api.getQuests().subscribe({
      next: ({ items }) => {
        this.quests.set(items);
        this.loaded.set(true);
        this.loading.set(false);
      },
      error: (error) => {
        this.loading.set(false);
        this.toast.show(extractErrorMessage(error), 'error');
      },
    });
  }

  loadAllQuests(force = false): void {
    if (this.loading() && force) {
      // A public request may be in flight; the admin request still runs.
    }
    this.api.getAllQuests().subscribe({
      next: ({ items }) => this.allQuests.set(items),
      error: (error) => this.toast.show(extractErrorMessage(error), 'error'),
    });
  }

  loadFavorites(force = false): void {
    if (!this.auth.isAuthenticated()) {
      this.favorites.set(new Set());
      return;
    }
    if (this.favoritesLoaded && !force) {
      return;
    }
    this.api.getFavorites().subscribe({
      next: ({ questIds }) => {
        this.favorites.set(new Set(questIds));
        this.favoritesLoaded = true;
      },
      error: (error) => {
        if (error?.status !== 401) {
          this.toast.show(extractErrorMessage(error), 'error');
        }
      },
    });
  }

  toggleFavorite(questId: string): void {
    if (!this.auth.isAuthenticated()) {
      this.toast.show('Войдите в аккаунт, чтобы добавлять квесты в избранное', 'info');
      void this.router.navigate(['/login'], {
        queryParams: { returnUrl: this.router.url },
      });
      return;
    }

    if (this.pendingFavorites.has(questId)) {
      return;
    }
    this.pendingFavorites.add(questId);
    const isFavorite = this.favorites().has(questId);
    const request$ = isFavorite
      ? this.api.removeFavorite(questId)
      : this.api.addFavorite(questId);

    request$.subscribe({
      next: ({ questIds }) => {
        this.favorites.set(new Set(questIds));
        this.pendingFavorites.delete(questId);
        this.toast.show(
          isFavorite ? 'Квест убран из избранного' : 'Квест добавлен в избранное',
          'success',
        );
      },
      error: (error) => {
        this.pendingFavorites.delete(questId);
        this.toast.show(extractErrorMessage(error), 'error');
      },
    });
  }
}
