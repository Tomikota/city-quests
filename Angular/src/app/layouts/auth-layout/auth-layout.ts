import { Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { Toasts } from '../../shared/components/toasts/toasts';

@Component({
  selector: 'app-auth-layout',
  imports: [RouterOutlet, RouterLink, Toasts],
  templateUrl: './auth-layout.html',
})
export class AuthLayout {
  public readonly year = new Date().getFullYear();
}
