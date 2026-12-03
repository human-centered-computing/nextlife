import { NextNotifyService } from '../../features/nextnotify/nextnotify.service';
import { APP_CONFIG } from '../../core/config/app-config';
import { Component, ElementRef, HostListener, inject, signal, viewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { LayoutStateService } from '../../core/layout/layout-state.service';
import { GlobalSearchScope, GlobalSearchService } from '../../core/search/global-search.service';
import { I18nService } from '../../core/i18n/i18n.service';
import { ModuleRegistryService } from '../../core/navigation/module-registry.service';
import { TranslatePipe } from '../../core/i18n/translate.pipe';
import { LanguageSwitcherComponent } from '../../shared/ui/language-switcher/language-switcher.component';

@Component({
  selector: 'nl-topbar',
  standalone: true,
  imports: [FormsModule, RouterLink, TranslatePipe, LanguageSwitcherComponent],
  template: `
    <header class="nl-topbar">
      <button
        type="button"
        class="icon-button menu-toggle"
        [attr.aria-label]="'landing.menuToggle' | translate"
        [attr.aria-pressed]="layout.leftSidebarMode() === 'collapsed'"
        (click)="layout.toggleLeftSidebar()"
      >
        <span aria-hidden="true">☰</span>
      </button>

      <a class="landing-brand landing-header-logo topbar-brand" [href]="portal.homeUrl" [attr.aria-label]="'landing.homeAria' | translate">
        <img src="assets/logos/logo.svg" alt="NextLife" />
      </a>

      <div class="global-search-wrap" [class.open]="searchOpen()">
        <form class="global-search" role="search" (submit)="submitSearch($event)">
          <span class="search-symbol" aria-hidden="true">⌕</span>
          <select [(ngModel)]="searchScope" name="searchScope" [attr.aria-label]="'topbar.searchScope' | translate">
            <option value="all">{{ 'topbar.searchAll' | translate }}</option>
            <option value="apps">{{ 'topbar.apps' | translate }}</option>
            <option value="actions">{{ 'topbar.actions' | translate }}</option>
            <option value="help">{{ 'topbar.help' | translate }}</option>
          </select>
          <span class="search-divider"></span>
          <input
            #searchInput
            type="search"
            name="globalSearch"
            autocomplete="off"
            [placeholder]="'topbar.searchPlaceholder' | translate"
            [attr.aria-label]="'topbar.searchPlaceholder' | translate"
            aria-controls="global-search-results"
            [attr.aria-expanded]="searchOpen()"
            [(ngModel)]="searchQuery"
            (focus)="openSearch()"
            (input)="openSearch()"
          />
          <kbd>⌘ K</kbd>
        </form>

        @if (searchOpen()) {
          <section id="global-search-results" class="search-results-panel" aria-label="Arama sonuçları">
            <header>
              <div>
                <strong>{{ (searchQuery.trim() ? 'topbar.searchResults' : 'topbar.quickAccess') | translate }}</strong>
                <small>{{ scopeLabel }}</small>
              </div>
              <span>{{ 'common.results' | translate: { count: filteredResults().length } }}</span>
            </header>

            <div class="search-results-list">
              @for (item of filteredResults(); track item.title) {
                <a [routerLink]="item.route" (click)="closeSearch()">
                  <span class="search-result-icon">{{ item.icon }}</span>
                  <span>
                    <strong>{{ item.title }}</strong>
                    <small>{{ item.description }}</small>
                  </span>
                  <em>{{ typeLabels[item.type] }}</em>
                  <b aria-hidden="true">→</b>
                </a>
              } @empty {
                <div class="search-empty">
                  <span>⌕</span>
                  <strong>{{ 'common.noResults' | translate }}</strong>
                  <small>Başka bir ifade veya arama kapsamı deneyin.</small>
                </div>
              }
            </div>

            <footer>
              <span><kbd>Enter</kbd> ilk sonucu aç</span>
              <span><kbd>Esc</kbd> kapat</span>
              <small>Merkezi arama altyapısına hazır</small>
            </footer>
          </section>
        }
      </div>

      <nav class="top-actions" aria-label="Global işlemler">
        <nl-language-switcher />
        <button
          type="button"
          class="action-button mobile-search-button"
          aria-label="Genel aramayı aç"
          title="Genel arama"
          (click)="focusSearch()"
        >
          <span class="action-icon" aria-hidden="true">⌕</span>
        </button>
        <button type="button" class="quick-action" aria-label="Yeni kayıt oluştur" title="Yeni kayıt oluştur">
          <span aria-hidden="true">+</span>
        </button>
        <button
          type="button"
          class="action-button help-action"
          [attr.aria-label]="'topbar.help' | translate"
          [attr.title]="'topbar.help' | translate"
          (click)="layout.openRightPanel('help')"
        >
          <span class="action-icon" aria-hidden="true">?</span>
          <span class="action-label">{{ 'topbar.help' | translate }}</span>
        </button>
        <button
          type="button"
          class="action-button notification-action"
          [class.active]="layout.rightPanelMode() === 'notifications'"
          [attr.aria-label]="'topbar.notifications' | translate"
          [attr.title]="'topbar.notifications' | translate"
          (click)="layout.openRightPanel('notifications')"
        >
          <span class="action-icon" aria-hidden="true">!</span>
          <span class="action-label">{{ 'topbar.notifications' | translate }}</span>
          @if(notify.unread(); as count){<span class="action-badge" aria-live="polite">{{count}}</span>}
        </button>
        <button
          type="button"
          class="action-button message-action"
          [class.active]="layout.rightPanelMode() === 'messages'"
          [attr.aria-label]="'topbar.messages' | translate"
          [attr.title]="'topbar.messages' | translate"
          (click)="layout.openRightPanel('messages')"
        >
          <span class="action-icon" aria-hidden="true">✉</span>
          <span class="action-label">{{ 'topbar.messages' | translate }}</span>
          @if(demo){<span class="action-badge">5</span>}
        </button>
        <div class="profile-menu">
          <button
            type="button"
            class="profile-button"
            [attr.aria-label]="'topbar.profile' | translate"
            [attr.title]="'topbar.profile' | translate"
            [attr.aria-expanded]="profileOpen()"
            (click)="toggleProfile()"
          >
            <span class="avatar">{{ userInitials }}</span>
            <span class="profile-copy">
              <strong>{{ auth.user()?.displayName || ('common.user' | translate) }}</strong>
              <small>{{ primaryRole }}</small>
            </span>
            <span class="profile-chevron" aria-hidden="true">⌄</span>
          </button>

          @if (profileOpen()) {
            <section class="profile-popover" aria-label="Kullanıcı hesabı">
              <header>
                <span class="avatar">{{ userInitials }}</span>
                <div>
                  <strong>{{ auth.user()?.displayName }}</strong>
                  <small>{{ auth.user()?.email || auth.user()?.username }}</small>
                </div>
              </header>
              <div class="profile-summary">
                <span>{{ 'topbar.verified' | translate }}</span>
                <small>{{ auth.user()?.groups?.[0] || ('common.corporateUser' | translate) }}</small>
              </div>
              <button type="button" class="profile-logout" (click)="logout()">{{ 'topbar.logout' | translate }}</button>
            </section>
          }
        </div>
      </nav>
    </header>
  `
})
export class TopbarComponent {
  readonly notify = inject(NextNotifyService);
  readonly demo = inject(APP_CONFIG).features.localUser;
  readonly portal = inject(ModuleRegistryService);
  readonly layout = inject(LayoutStateService);
  readonly auth = inject(AuthService);
  readonly i18n = inject(I18nService);

  private readonly router = inject(Router);
  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly globalSearch = inject(GlobalSearchService);
  private readonly searchInput = viewChild<ElementRef<HTMLInputElement>>('searchInput');

  readonly searchOpen = signal(false);
  readonly profileOpen = signal(false);
  searchQuery = '';
  searchScope: GlobalSearchScope = 'all';

  get typeLabels(): Record<Exclude<GlobalSearchScope, 'all'>, string> {
    return {
      apps: this.i18n.translate('topbar.apps'),
      actions: this.i18n.translate('topbar.actions'),
      help: this.i18n.translate('topbar.help')
    };
  }

  filteredResults() {
    return this.globalSearch.search(this.searchQuery, this.searchScope, (permission) =>
      this.auth.hasPermission(permission)
    );
  }

  get scopeLabel(): string {
    const labels: Record<GlobalSearchScope, string> = {
      all: this.i18n.translate('topbar.searchAll'),
      apps: this.i18n.translate('topbar.apps'),
      actions: this.i18n.translate('topbar.actions'),
      help: this.i18n.translate('topbar.help')
    };

    return labels[this.searchScope];
  }

  get userInitials(): string {
    const name = this.auth.user()?.displayName?.trim() || 'NextLife Kullanıcısı';
    return name
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0).toLocaleUpperCase('tr-TR'))
      .join('');
  }

  get primaryRole(): string {
    const roles = this.auth.user()?.roles ?? [];
    if (roles.includes('NEXTID_SUPERADMIN')) return this.i18n.translate('role.superAdmin');
    if (roles.includes('NEXTID_ADMIN')) return this.i18n.translate('role.admin');
    if (roles.includes('NEXTID_DEVELOPER')) return this.i18n.translate('role.developer');
    if (roles.includes('NEXTID_AUDITOR')) return this.i18n.translate('role.auditor');
    return this.i18n.translate('role.user');
  }

  @HostListener('document:keydown', ['$event'])
  handleKeyboardShortcut(event: KeyboardEvent): void {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      this.searchOpen.set(true);
      queueMicrotask(() => this.searchInput()?.nativeElement.focus());
      return;
    }

    if (event.key === 'Escape') {
      this.closeSearch();
    }
  }

  @HostListener('document:click', ['$event'])
  closeOnOutsideClick(event: MouseEvent): void {
    if (!this.host.nativeElement.contains(event.target as Node)) {
      this.closeSearch();
      this.profileOpen.set(false);
    }
  }

  openSearch(): void {
    this.searchOpen.set(true);
  }

  focusSearch(): void {
    this.searchOpen.set(true);
    queueMicrotask(() => this.searchInput()?.nativeElement.focus());
  }

  closeSearch(): void {
    this.searchOpen.set(false);
  }

  toggleProfile(): void {
    this.closeSearch();
    this.profileOpen.update((open) => !open);
  }

  async logout(): Promise<void> {
    this.profileOpen.set(false);
    await this.auth.logout();
  }

  submitSearch(event: Event): void {
    event.preventDefault();
    const [firstResult] = this.filteredResults();

    if (firstResult) {
      this.closeSearch();
      void this.router.navigateByUrl(firstResult.route);
    }
  }
}
