import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, catchError, finalize, map, of, tap } from 'rxjs';
import { User } from '../interfaces/interfaces';
import { ApiService } from './api.service';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly api = inject(ApiService);
  private readonly router = inject(Router);

  readonly user = signal<User | null>(null);
  readonly initialized = signal(false);

  readonly isAuthenticated = computed(() => this.user() !== null);
  readonly isAdmin = computed(() => this.user()?.role === 'admin');

  restoreSession(): Observable<User | null> {
    return this.api.me().pipe(
      map((response) => response.user),
      catchError(() => of(null)),
      tap((user) => this.user.set(user)),
      finalize(() => this.initialized.set(true)),
    );
  }

  login(email: string, password: string): Observable<User> {
    return this.api.login({ email, password }).pipe(
      map((response) => response.user),
      tap((user) => this.user.set(user)),
    );
  }

  register(name: string, email: string, password: string): Observable<User> {
    return this.api.register({ name, email, password }).pipe(
      map((response) => response.user),
      tap((user) => this.user.set(user)),
    );
  }

  logout(): void {
    this.api
      .logout()
      .pipe(
        catchError(() => of(null)),
        finalize(() => {
          this.user.set(null);
          void this.router.navigate(['/']);
        }),
      )
      .subscribe();
  }
}
