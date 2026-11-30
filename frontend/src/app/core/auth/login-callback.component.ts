import { Component, OnInit, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from './auth.service';
import { TranslatePipe } from '../i18n/translate.pipe';

@Component({
  selector: 'nl-login-callback',
  standalone: true,
  imports: [RouterLink, TranslatePipe],
  template: `
    <main class="auth-callback">
      <section>
        @if (error()) {
          <h1>{{ 'auth.errorTitle' | translate }}</h1>
          <p>{{ error() | translate }}</p>
          <a routerLink="/">{{ 'auth.back' | translate }}</a>
        } @else {
          <span class="auth-spinner" aria-hidden="true"></span>
          <h1>{{ 'auth.verifyingTitle' | translate }}</h1>
          <p>{{ 'auth.verifyingText' | translate }}</p>
        }
      </section>
    </main>
  `
})
export class LoginCallbackComponent implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly error = signal('');

  async ngOnInit(): Promise<void> {
    try {
      const authenticated = await this.auth.initialize();
      if (!authenticated) {
        await this.auth.login(this.auth.consumeReturnUrl());
        return;
      }

      await this.router.navigateByUrl(this.auth.consumeReturnUrl(), { replaceUrl: true });
    } catch {
      this.error.set('auth.errorText');
    }
  }
}
