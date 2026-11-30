import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { LandingPageComponent } from './landing-page.component';
import { AuthService } from '../../core/auth/auth.service';
import { I18nService } from '../../core/i18n/i18n.service';

describe('LandingPageComponent', () => {
  const auth = { initialize: vi.fn(), login: vi.fn() };

  beforeEach(async () => {
    localStorage.clear();
    vi.resetAllMocks();
    auth.initialize.mockResolvedValue(false);
    auth.login.mockResolvedValue(undefined);
    await TestBed.configureTestingModule({
      imports: [LandingPageComponent],
      providers: [provideRouter([]), { provide: AuthService, useValue: auth }]
    }).compileComponents();
  });

  it('explains the framework status without requiring authentication', () => {
    const fixture = TestBed.createComponent(LandingPageComponent);
    fixture.detectChanges();
    const page: HTMLElement = fixture.nativeElement;
    expect(page.querySelector('h1')?.textContent).toContain('merkezinde insan.');
    expect(page.textContent).toContain('Tasarım ve belgelendirme aşamasında');
    expect(page.textContent).toContain('insan onayı gerektirir');
    expect(page.textContent).toContain('Kurucu fikir ve tasarım yönü:');
    expect(page.querySelectorAll('.module-grid a')).toHaveLength(28);
    expect(page.textContent).toContain('Kurumunuzun dijital yaşam platformu.');
    expect(page.textContent).toContain('Kimlikten sürece, veriden karara tek platform.');
    expect(page.textContent).toContain('NextCollect');
    expect(page.textContent).toContain('NextConfig');
    expect(page.textContent).toContain('Geliştirme yaşam döngüsünü tek platformda yönetin.');
    expect(page.textContent).toContain('Güvenli erişim, merkezi denetim');
    const ids = Array.from(page.querySelectorAll('[id]'), (element) => element.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(auth.initialize).not.toHaveBeenCalled();
  });

  it('updates content, document links and direction when the language changes', () => {
    const fixture = TestBed.createComponent(LandingPageComponent);
    const i18n = TestBed.inject(I18nService);
    fixture.detectChanges();
    const page: HTMLElement = fixture.nativeElement;
    expect(page.querySelector('.module-grid a')?.getAttribute('href')).toMatch(/README.tr.md$/);

    i18n.setLanguage('en');
    fixture.detectChanges();
    expect(page.querySelector('h1')?.textContent).toContain('People at its heart.');
    expect(page.querySelector('#platform-overview-title')?.textContent).toContain("Your institution's digital life platform.");
    expect(page.querySelector('.module-grid a')?.getAttribute('href')).toMatch(/README.md$/);

    i18n.setLanguage('ar');
    fixture.detectChanges();
    expect(page.querySelector('h1')?.textContent).toContain('الإنسان في قلبها.');
    expect(document.documentElement.dir).toBe('rtl');
    i18n.setLanguage('tr');
  });

  it('starts NextID login with the existing application return path', async () => {
    const fixture = TestBed.createComponent(LandingPageComponent);
    fixture.componentInstance.mobileMenuOpen = true;
    await fixture.componentInstance.login();
    expect(auth.login).toHaveBeenCalledWith('/home');
    expect(fixture.componentInstance.mobileMenuOpen).toBe(false);
  });

  it('routes an authenticated visitor directly to the application', async () => {
    auth.initialize.mockResolvedValue(true);
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    const fixture = TestBed.createComponent(LandingPageComponent);
    await fixture.componentInstance.login();
    expect(navigate).toHaveBeenCalledWith(['/home']);
    expect(auth.login).not.toHaveBeenCalled();
  });
});
