import { Component, computed, inject } from '@angular/core';
import { APP_CONFIG } from '../../core/config/app-config';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { LayoutStateService } from '../../core/layout/layout-state.service';
import { navigationForApplications } from '../../core/navigation/navigation.config';
import { ModuleRegistryService } from '../../core/navigation/module-registry.service';
import { I18nService } from '../../core/i18n/i18n.service';

@Component({
  selector: 'nl-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <aside class="nl-sidebar" [class.collapsed]="layout.leftSidebarMode() === 'collapsed'">
      <div class="sidebar-tools">
        <button type="button" (click)="layout.toggleLeftPinned()">{{ layout.leftSidebarPinned() ? '📌' : '📍' }}</button>
      </div>

      @for (section of navigation(); track section.title) {
        <section class="nav-section">
          @if (layout.leftSidebarMode() !== 'collapsed') {
            <h2>{{ section.title }}</h2>
          }

          @for (item of section.items; track item.route) {
            @if (item.url) {
            <a
              [href]="item.url"
              [attr.aria-label]="layout.leftSidebarMode() === 'collapsed' ? item.label : null"
              [attr.title]="layout.leftSidebarMode() === 'collapsed' ? item.label : null"
            >
              <span class="nav-icon" aria-hidden="true">{{ item.icon }}</span>
              @if (layout.leftSidebarMode() !== 'collapsed') {
                <span>{{ item.label }}</span>
              }
            </a>
            } @else {
            <a
              [routerLink]="item.route"
              routerLinkActive="active"
              [routerLinkActiveOptions]="{ exact: item.route === '/home' }"
              [attr.aria-label]="layout.leftSidebarMode() === 'collapsed' ? item.label : null"
              [attr.title]="layout.leftSidebarMode() === 'collapsed' ? item.label : null"
            >
              <span class="nav-icon" aria-hidden="true">{{ item.icon }}</span>
              @if (layout.leftSidebarMode() !== 'collapsed') {
                <span>{{ item.label }}</span>
              }
            </a>
            }
          }
        </section>
      }
    </aside>
  `
})
export class SidebarComponent {
  private readonly config = inject(APP_CONFIG);
  readonly layout = inject(LayoutStateService);
  readonly auth = inject(AuthService);
  private readonly i18n = inject(I18nService);
  private readonly registry = inject(ModuleRegistryService);
  readonly navigation = computed(() =>
    navigationForApplications(this.registry.applications()).map((section) => ({
      ...section,
      title: this.translateSection(section.title),
      items: section.items.filter((item) => this.auth.hasPermission(item.permission) && (!this.config.moduleId || item.route === `/${this.config.moduleId}`))
    })).filter((section) => section.items.length > 0)
  );

  private translateSection(title: string): string {
    this.i18n.language();
    const keys: Record<string, string> = {
      'Kontrol Merkezi': 'nav.dashboard',
      'Kimlik ve Yetki': 'nav.identity',
      'Süreçler': 'nav.processes',
      'Veri ve Katılım': 'nav.data',
      'Analiz ve Sistem': 'nav.system'
    };
    return this.i18n.translate(keys[title] ?? title);
  }
}
