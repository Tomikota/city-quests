import { Component, OnInit, inject, signal } from '@angular/core';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../shared/services/auth.service';
import { ToastService } from '../../shared/services/toast.service';
import {
  extractErrorMessage,
  sanitizeReturnUrl,
} from '../../shared/utils/format.util';

@Component({
  selector: 'app-login',
  imports: [RouterLink, ReactiveFormsModule],
  templateUrl: './login.html',
})
export class Login implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly toast = inject(ToastService);

  public readonly submitting = signal(false);
  public readonly serverError = signal('');
  public returnUrl = '/';

  public readonly demoAccounts = [
    { label: 'Войти как игрок', email: 'user@quests.ru', password: 'User123' },
    { label: 'Войти как администратор', email: 'admin@quests.ru', password: 'Admin123' },
  ];

  public readonly loginForm = new FormGroup({
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email],
    }),
    password: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
  });

  public ngOnInit(): void {
    this.returnUrl = sanitizeReturnUrl(
      this.route.snapshot.queryParamMap.get('returnUrl'),
      '/',
    );
    if (this.auth.isAuthenticated()) {
      void this.router.navigateByUrl(this.returnUrl);
    }
  }

  public emailError(): string {
    const control = this.loginForm.controls.email;
    if (!control.invalid || !(control.touched || control.dirty)) {
      return '';
    }
    if (control.hasError('required')) {
      return 'Введите email';
    }
    if (control.hasError('email')) {
      return 'Укажите корректный email, например name@example.ru';
    }
    return '';
  }

  public passwordError(): string {
    const control = this.loginForm.controls.password;
    if (!control.invalid || !(control.touched || control.dirty)) {
      return '';
    }
    return control.hasError('required') ? 'Введите пароль' : '';
  }

  public onSubmit(): void {
    this.serverError.set('');
    this.loginForm.markAllAsTouched();
    if (this.loginForm.invalid) {
      return;
    }
    this.login(
      this.loginForm.controls.email.value.trim(),
      this.loginForm.controls.password.value,
    );
  }

  public loginAs(email: string, password: string): void {
    this.serverError.set('');
    this.loginForm.setValue({ email, password });
    this.login(email, password);
  }

  private login(email: string, password: string): void {
    this.submitting.set(true);
    this.auth.login(email, password).subscribe({
      next: (user) => {
        this.submitting.set(false);
        this.toast.show(`Вы вошли как ${user.name}`, 'success');
        const fallback = user.role === 'admin' ? '/admin' : '/';
        const target =
          this.returnUrl === '/' && user.role === 'admin' ? fallback : this.returnUrl;
        void this.router.navigateByUrl(target);
      },
      error: (error) => {
        this.submitting.set(false);
        this.serverError.set(extractErrorMessage(error));
      },
    });
  }
}
