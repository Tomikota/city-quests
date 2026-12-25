import { Component, inject } from '@angular/core';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-toasts',
  imports: [],
  templateUrl: './toasts.html',
})
export class Toasts {
  public readonly toastService = inject(ToastService);
}
