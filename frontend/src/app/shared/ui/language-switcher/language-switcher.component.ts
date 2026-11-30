import { Component, inject } from '@angular/core';
import { AppLanguage, I18nService } from '../../../core/i18n/i18n.service';
import { TranslatePipe } from '../../../core/i18n/translate.pipe';

@Component({
  selector: 'nl-language-switcher',
  standalone: true,
  imports: [TranslatePipe],
  template: `
    <div class="language-switcher" role="group" [attr.aria-label]="'common.language' | translate">
      @for (language of i18n.languages; track language.code) {
        <button
          type="button"
          [class.active]="i18n.language() === language.code"
          [attr.aria-pressed]="i18n.language() === language.code"
          [attr.title]="language.label"
          (click)="select(language.code)"
        >
          {{ language.shortLabel }}
        </button>
      }
    </div>
  `
})
export class LanguageSwitcherComponent {
  readonly i18n = inject(I18nService);

  select(language: AppLanguage): void {
    this.i18n.setLanguage(language);
  }
}
