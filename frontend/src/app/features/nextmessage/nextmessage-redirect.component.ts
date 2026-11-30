import { Component, inject } from '@angular/core';

import { APP_CONFIG } from '../../core/config/app-config';

@Component({
  selector: 'nl-nextmessage-redirect',
  standalone: true,
  template: `
    <section class="nextmessage-redirect">
      <div>
        <span>MSG</span>
        <h1>NextMessage</h1>
        <p>Kurumsal mesajlaşma servisi açılıyor.</p>
        <a [href]="nextMessageUrl">Mesajlaşmayı aç</a>
      </div>
    </section>
  `,
  styles: [`
    :host { display: block; }
    .nextmessage-redirect {
      display: grid;
      min-height: calc(100vh - 150px);
      place-items: center;
      padding: 24px;
    }
    .nextmessage-redirect div {
      display: grid;
      justify-items: center;
      gap: 12px;
      max-width: 420px;
      text-align: center;
    }
    .nextmessage-redirect span {
      display: grid;
      width: 64px;
      height: 64px;
      place-items: center;
      border-radius: 18px;
      background: #e5fbfa;
      color: var(--nl-primary);
      font-weight: 900;
    }
    .nextmessage-redirect h1 {
      margin: 0;
      color: var(--nl-text);
      font-size: 34px;
    }
    .nextmessage-redirect p {
      margin: 0;
      color: var(--nl-muted);
    }
    .nextmessage-redirect a {
      margin-top: 8px;
      border-radius: 8px;
      background: var(--nl-primary);
      color: #fff;
      padding: 12px 16px;
      font-weight: 900;
    }
  `]
})
export class NextMessageRedirectComponent {
  readonly nextMessageUrl = inject(APP_CONFIG).links?.['nextmessage'] ?? '';

  constructor() {
    if (this.nextMessageUrl) window.setTimeout(() => window.location.assign(this.nextMessageUrl), 400);
  }
}
