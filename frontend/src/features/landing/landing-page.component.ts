import { Component, computed, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { I18nService } from '../../core/i18n/i18n.service';
import { TranslatePipe } from '../../core/i18n/translate.pipe';
import { LanguageSwitcherComponent } from '../../shared/ui/language-switcher/language-switcher.component';
import { PlatformOverviewComponent } from './platform-overview.component';
import { FRAMEWORK_URL, LANDING_COPY, MODULES } from './landing-copy';

@Component({
  selector: 'nl-landing-page',
  standalone: true,
  imports: [RouterLink, TranslatePipe, LanguageSwitcherComponent, PlatformOverviewComponent],
  template: `
    <div class="landing-page framework-page">
      <header class="landing-header">
        <a class="landing-brand landing-header-logo" routerLink="/" [attr.aria-label]="'landing.homeAria' | translate">
          <img src="assets/logos/logo.svg" alt="NextLife" />
        </a>
        <button type="button" class="mobile-nav-toggle" [attr.aria-expanded]="mobileMenuOpen"
          aria-controls="landing-navigation" [attr.aria-label]="'landing.menuToggle' | translate"
          (click)="mobileMenuOpen = !mobileMenuOpen"><span></span><span></span><span></span></button>
        <nav id="landing-navigation" class="landing-nav" [class.open]="mobileMenuOpen"
          [attr.aria-label]="'landing.mainMenu' | translate" (keydown.escape)="closeMobileMenu()">
          @for (section of sections; track section; let i = $index) {
            <a [href]="'#' + section" (click)="closeMobileMenu()">{{ copy().nav[i] }}</a>
          }
          <nl-language-switcher />
          <a class="nav-login" routerLink="/home" (click)="closeMobileMenu()">{{ 'landing.applications' | translate }}</a>
        </nav>
      </header>

      <main>
        <section class="framework-hero" aria-labelledby="hero-title">
          <div class="framework-wrap hero-layout">
            <div>
              <p class="framework-eyebrow"><span class="live-dot"></span>{{ copy().eyebrow }}</p>
              <h1 id="hero-title">{{ copy().title }}<br /><em>{{ copy().accent }}</em></h1>
              <p class="framework-lead">{{ copy().lead }}</p>
              <div class="framework-actions">
                <a class="framework-button primary" href="#platform">{{ copy().explore }} <span aria-hidden="true">↗</span></a>
                <button type="button" class="framework-button ghost" (click)="login()">{{ 'landing.login' | translate }} <span aria-hidden="true">→</span></button>
              </div>
              <ul class="framework-principles">
                @for (principle of copy().principles; track principle) { <li>{{ principle }}</li> }
              </ul>
            </div>
            <div class="journey-panel">
              <div class="journey-heading"><img src="assets/logos/nextlife-mark.svg" alt="" /><span>{{ copy().diagramLabel }}</span></div>
              <ol class="journey-list">
                @for (step of copy().diagram; track step; let i = $index) {
                  <li><span aria-hidden="true">0{{ i + 1 }}</span><strong>{{ step }}</strong></li>
                }
              </ol>
              <p>{{ copy().diagramNote }}</p>
            </div>
          </div>
          <div class="framework-wrap framework-facts">
            <div><strong>03</strong><span>{{ copy().facts[0] }}</span></div>
            <div><strong>{{ modules.length }}</strong><span>{{ copy().facts[1] }}</span></div>
            <div><strong>Core</strong><span>{{ copy().facts[2] }}</span></div>
          </div>
        </section>

        <section id="platform" class="framework-wrap framework-section vision-layout" aria-labelledby="vision-title">
          <div><p class="framework-eyebrow">{{ copy().visionKicker }}</p><h2 id="vision-title">{{ copy().visionTitle }}</h2></div>
          <div class="vision-copy"><p>{{ copy().vision }}</p><p>{{ copy().framework }}</p>
            <a class="framework-button outline" href="#platform-overview">{{ 'landing.platform' | translate }} · {{ 'landing.services' | translate }} · {{ 'developer.nav' | translate }} <span aria-hidden="true">↓</span></a>
          </div>
        </section>

        <section id="workspaces" class="framework-wrap framework-section workspace-section" aria-labelledby="workspace-title">
          <h2 id="workspace-title">{{ copy().workspacesTitle }}</h2>
          <p class="section-lead">{{ copy().workspacesLead }}</p>
          <div class="workspace-grid">
            @for (name of workspaces; track name; let i = $index) {
              <article class="workspace-card">
                <span class="workspace-index" aria-hidden="true">0{{ i + 1 }} /</span>
                <h3>{{ name }}</h3><p>{{ copy().workspaces[i] }}</p>
                <a [href]="docUrl(name)" target="_blank" rel="noopener noreferrer">{{ copy().read }} <span aria-hidden="true">↗</span></a>
              </article>
            }
          </div>
          <aside class="research-note"><span aria-hidden="true">↔</span><p>{{ copy().research }}</p></aside>
          <details class="framework-video">
            <summary>{{ copy().video }}</summary>
            <video controls preload="none" playsinline poster="assets/videos/nextlife-intro-poster.png" [attr.aria-label]="copy().video">
              <source src="assets/videos/nextlife-intro.mp4" type="video/mp4" />
            </video>
          </details>
        </section>

        <section id="impact" class="impact-section" aria-labelledby="impact-title">
          <div class="framework-wrap framework-section">
            <p class="framework-eyebrow">{{ copy().impactKicker }}</p>
            <h2 id="impact-title">{{ copy().impactTitle }}</h2>
            <p class="section-lead">{{ copy().impactLead }}</p>
            <ol class="impact-grid">
              @for (step of copy().steps; track step.title; let i = $index) {
                <li><span class="impact-number" aria-hidden="true">0{{ i + 1 }}</span><h3>{{ step.title }}</h3><p>{{ step.text }}</p></li>
              }
            </ol>
            <div class="result-panel"><span class="result-label">NextResult</span><div><h3>{{ copy().resultTitle }}</h3><p>{{ copy().result }}</p></div></div>
            <p class="impact-note">{{ copy().impactNote }}</p>
          </div>
        </section>

        <section id="services" class="framework-wrap framework-section" aria-labelledby="catalog-title">
          <p class="framework-eyebrow">{{ copy().catalogKicker }}</p>
          <h2 id="catalog-title">{{ copy().catalogTitle }}</h2>
          <p class="section-lead">{{ copy().catalogLead }}</p>
          <div class="catalog-status"><strong>{{ copy().status }}</strong><p>{{ copy().statusText }}</p></div>
          <ul class="module-grid" [attr.aria-label]="copy().documentation">
            @for (name of modules; track name) {
              <li><a [href]="docUrl(name)" target="_blank" rel="noopener noreferrer"><span>{{ name }}</span><span aria-hidden="true">↗</span></a></li>
            }
          </ul>
          <div class="core-panel"><div><span class="core-mark" aria-hidden="true">Core /</span><h3>{{ copy().coreTitle }}</h3><p>{{ copy().coreText }}</p></div>
            <a [href]="docUrl('Core')" target="_blank" rel="noopener noreferrer">{{ copy().coreRead }} <span aria-hidden="true">↗</span></a>
          </div>
          <p class="repository-access">{{ copy().access }}</p>
        </section>

        <nl-platform-overview />

        <section class="framework-cta" aria-labelledby="cta-title"><div class="framework-wrap">
          <p class="framework-eyebrow">NEXTLIFE × HUMAN-CENTERED COMPUTING</p><h2 id="cta-title">{{ copy().ctaTitle }}</h2><p>{{ copy().ctaText }}</p>
          <div class="framework-actions"><a class="framework-button primary" [href]="frameworkUrl" target="_blank" rel="noopener noreferrer">{{ copy().frameworkLink }} <span aria-hidden="true">↗</span></a>
            <button type="button" class="framework-button outline" (click)="login()">{{ 'landing.login' | translate }} <span aria-hidden="true">→</span></button></div>
        </div></section>
      </main>

      <footer class="framework-wrap framework-footer">
        <a routerLink="/" aria-label="NextLife"><img src="assets/logos/nextlife-mark.svg" alt="NextLife" /></a>
        <div><p>{{ copy().founder }} <a [href]="frameworkUrl + '/blob/main/docs/attribution/ORIGIN.md'" target="_blank" rel="noopener noreferrer">Murat Delen</a></p>
          <a [href]="frameworkUrl + '/blob/main/docs/attribution/CONTRIBUTORS.md'" target="_blank" rel="noopener noreferrer">{{ copy().contributors }} ↗</a></div>
        <small>© {{ currentYear }} NextLife</small>
      </footer>
    </div>
  `,
  styleUrl: './landing-page.component.scss'
})
export class LandingPageComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly i18n = inject(I18nService);
  readonly copy = computed(() => LANDING_COPY[this.i18n.language()]);
  readonly modules = MODULES;
  readonly workspaces = ['NextAgora', 'NextCode', 'NextContribution'];
  readonly sections = ['platform', 'workspaces', 'impact', 'services'];
  readonly frameworkUrl = FRAMEWORK_URL;
  readonly currentYear = new Date().getFullYear();
  mobileMenuOpen = false;

  docUrl(name: string): string {
    const file = this.i18n.language() === 'tr' ? 'README.tr.md' : 'README.md';
    return `${FRAMEWORK_URL}/blob/main/${name}/${file}`;
  }

  async login(): Promise<void> {
    this.closeMobileMenu();
    if (await this.auth.initialize().catch(() => false)) {
      void this.router.navigate(['/home']);
      return;
    }
    await this.auth.login('/home');
  }

  closeMobileMenu(): void { this.mobileMenuOpen = false; }
}
