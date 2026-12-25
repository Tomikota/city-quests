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
  passwordMatchValidator,
  sanitizeReturnUrl,
} from '../../shared/utils/format.util';

@Component({
  selector: 'app-register',
  imports: [RouterLink, ReactiveFormsModule],
  templateUrl: './register.html',
})
export class Register implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly toast = inject(ToastService);

  public readonly submitting = signal(false);
  public readonly serverError = signal('');
  public returnUrl = '/';

  public readonly registerForm = new FormGroup(
    {
      name: new FormControl('', {
        nonNullable: true,
        validators: [
          Validators.required,
          Validators.minLength(2),
          Validators.maxLength(50),
        ],
      }),
      email: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, Validators.email, Validators.maxLength(100)],
      }),
      password: new FormControl('', {
        nonNullable: true,
        validators: [
          Validators.required,
          Validators.minLength(6),
          Validators.maxLength(72),
          Validators.pattern(/^(?=.*[A-Za-zА-Яа-я])(?=.*\d).+$/),
        ],
      }),
      confirmPassword: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required],
      }),
      agree: new FormControl(false, {
        nonNullable: true,
        validators: [Validators.requiredTrue],
      }),
    },
    { validators: [passwordMatchValidator] },
  );

  public ngOnInit(): void {
    this.returnUrl = sanitizeReturnUrl(
      this.route.snapshot.queryParamMap.get('returnUrl'),
      '/',
    );
    if (this.auth.isAuthenticated()) {
      void this.router.navigateByUrl(this.returnUrl);
    }
  }

  private showError(control: FormControl, fallback = 'Проверьте поле'): boolean {
    return control.invalid && (control.touched || control.dirty);
  }

  public nameError(): string {
    const control = this.registerForm.controls.name;
    if (!this.showError(control)) {
      return '';
    }
    if (control.hasError('required')) {
      return 'Введите имя';
    }
    if (control.hasError('minlength')) {
      return 'Имя должно содержать минимум 2 символа';
    }
    if (control.hasError('maxlength')) {
      return 'Имя не должно превышать 50 символов';
    }
    return 'Проверьте имя';
  }

  public emailError(): string {
    const control = this.registerForm.controls.email;
    if (!this.showError(control)) {
      return '';
    }
    if (control.hasError('required')) {
      return 'Введите email';
    }
    if (control.hasError('email')) {
      return 'Укажите корректный email, например name@example.ru';
    }
    if (control.hasError('maxlength')) {
      return 'Email слишком длинный';
    }
    return 'Проверьте email';
  }

  public passwordError(): string {
    const control = this.registerForm.controls.password;
    if (!this.showError(control)) {
      return '';
    }
    if (control.hasError('required')) {
      return 'Введите пароль';
    }
    if (control.hasError('minlength')) {
      return 'Пароль должен содержать минимум 6 символов';
    }
    if (control.hasError('maxlength')) {
      return 'Пароль не должен превышать 72 символа';
    }
    if (control.hasError('pattern')) {
      return 'Пароль должен содержать хотя бы одну букву и одну цифру';
    }
    return 'Проверьте пароль';
  }

  public confirmError(): string {
    const control = this.registerForm.controls.confirmPassword;
    if (!control.touched && !control.dirty) {
      return '';
    }
    if (control.hasError('required')) {
      return 'Повторите пароль';
    }
    if (this.registerForm.hasError('passwordMismatch')) {
      return 'Пароли не совпадают';
    }
    return '';
  }

  public agreeError(): string {
    const control = this.registerForm.controls.agree;
    if (!this.showError(control)) {
      return '';
    }
    return 'Необходимо согласие на обработку данных';
  }

  public onSubmit(): void {
    this.serverError.set('');
    this.registerForm.markAllAsTouched();
    if (this.registerForm.invalid) {
      return;
    }

    const raw = this.registerForm.getRawValue();
    this.submitting.set(true);
    this.auth.register(raw.name.trim(), raw.email.trim(), raw.password).subscribe({
      next: (user) => {
        this.submitting.set(false);
        this.toast.show(`Аккаунт создан. Добро пожаловать, ${user.name}!`, 'success');
        void this.router.navigateByUrl(this.returnUrl);
      },
      error: (error) => {
        this.submitting.set(false);
        this.serverError.set(extractErrorMessage(error));
      },
    });
  }
}
