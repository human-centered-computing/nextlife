import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it } from 'vitest';
import { I18nService } from './i18n.service';

describe('I18nService', () => {
  afterEach(() => {
    localStorage.removeItem('nextlife.language');
    document.documentElement.lang = 'tr';
    document.documentElement.dir = 'ltr';
  });

  it('uses Turkish by default and persists language changes', () => {
    const service = TestBed.inject(I18nService);

    expect(service.language()).toBe('tr');
    service.setLanguage('en');
    expect(service.translate('landing.platform')).toBe('Platform');
    expect(localStorage.getItem('nextlife.language')).toBe('en');
  });

  it('enables right-to-left document direction for Arabic', () => {
    const service = TestBed.inject(I18nService);

    service.setLanguage('ar');

    expect(service.translate('landing.services')).toBe('الخدمات');
    expect(document.documentElement.lang).toBe('ar');
    expect(document.documentElement.dir).toBe('rtl');
  });
});
