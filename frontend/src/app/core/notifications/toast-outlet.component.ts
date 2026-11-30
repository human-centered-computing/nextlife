import { Component, inject } from '@angular/core';
import { ToastService } from './toast.service';

@Component({
  selector: 'nl-toast-outlet',
  standalone: true,
  template: `
    <aside class="toast-outlet" aria-label="Sistem bildirimleri" aria-live="polite">
      @for (toast of toasts.messages(); track toast.id) {
        <article class="toast-message" [class]="toast.tone">
          <span class="toast-tone" aria-hidden="true">
            @switch (toast.tone) {
              @case ('success') { ✓ }
              @case ('warning') { ! }
              @case ('error') { × }
              @default { i }
            }
          </span>
          <div>
            <strong>{{ toast.title }}</strong>
            @if (toast.message) {
              <p>{{ toast.message }}</p>
            }
          </div>
          <button type="button" aria-label="Bildirimi kapat" (click)="toasts.dismiss(toast.id)">×</button>
        </article>
      }
    </aside>
  `
})
export class ToastOutletComponent {
  readonly toasts = inject(ToastService);
}
