import { Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Toasts } from '../../shared/components/toasts/toasts';
import { AuthService } from '../../shared/services/auth.service';

@Component({
  selector: 'app-main-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, Toasts],
  templateUrl: './main-layout.html',
})
export class MainLayout {
  public readonly auth = inject(AuthService);
  public readonly menuOpen = signal(false);
  public readonly year = new Date().getFullYear();

  public closeMenu(): void {
    this.menuOpen.set(false);
  }

  public logout(): void {
    this.closeMenu();
    this.auth.logout();
  }
}
