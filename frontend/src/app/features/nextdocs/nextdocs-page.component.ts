import { APP_CONFIG } from '../../core/config/app-config';
import { Component, computed, inject } from '@angular/core';
import { AuthService } from '../../core/auth/auth.service';
import { PageHeaderComponent } from '../../shared/ui/page-header/page-header.component';
import { StatusBadgeComponent } from '../../shared/ui/status-badge/status-badge.component';

interface AccessCard {
  title: string;
  description: string;
  href: string;
  icon: string;
  permissions: string[];
  groups?: string[];
}

const nextDocsRoles = ['nextdocs.viewer', 'nextdocs.uploader', 'nextdocs.manager', 'nextdocs.admin', 'nextdocs.auditor'];
const nextStorageApiRoles = [
  'nextstorage.api.admin',
  'nextstorage.admin',
  'nextstorage.operator',
  'nextstorage.readonly',
  'nextstorage.object.upload',
  'nextstorage.object.view',
  'nextstorage.object.download',
  'nextstorage.object.delete',
  'nextstorage.object.share'
];
const nextStorageConsoleRoles = ['nextstorage.console.admin', 'nextstorage.admin'];

@Component({
  selector: 'nl-nextdocs-page',
  standalone: true,
  imports: [PageHeaderComponent, StatusBadgeComponent],
  template: `
    <section class="nextdocs-page">
      <nl-page-header
        eyebrow="NextLife belge ve storage merkezi"
        title="NextDocs"
        description="Belge yönetimi, OCR, arama, arşivleme ve ortak NextStorage erişimleri bu sayfadan yönetilir."
      >
        <nl-status-badge label="NextID yetkileri" tone="info" />
      </nl-page-header>

      @if (isPending()) {
        <aside class="nextdocs-warning">
          <strong>Your account is pending verification.</strong>
          <span>Document and storage access is disabled until verification.</span>
        </aside>
      }

      <section class="nextdocs-card-grid" aria-label="NextDocs erişim kartları">
        @for (card of visibleCards(); track card.title) {
          <a class="nextdocs-access-card" [href]="card.href" target="_blank" rel="noreferrer">
            <span class="nextdocs-card-icon">{{ card.icon }}</span>
            <span>
              <strong>{{ card.title }}</strong>
              <small>{{ card.description }}</small>
            </span>
            <b>Open</b>
          </a>
        } @empty {
          <article class="nextdocs-empty">
            <strong>Belge ve storage erişimi görünmüyor</strong>
            <span>Hesabınız doğrulandıktan veya ilgili NextID rolleri atandıktan sonra erişim kartları burada görünecek.</span>
          </article>
        }
      </section>

      <section class="nextdocs-info-grid">
        <article class="nextdocs-panel">
          <header>
            <h2>Yetkilerim</h2>
            <span>{{ userRoles().length }} rol</span>
          </header>
          <div class="permission-list">
            @for (role of userRoles(); track role) {
              <code>{{ role }}</code>
            } @empty {
              <p>NextDocs veya NextStorage rolü bulunamadı.</p>
            }
          </div>
        </article>

        <article class="nextdocs-panel">
          <header>
            <h2>Grup Bağlantıları</h2>
            <span>{{ userGroups().length }} grup</span>
          </header>
          <div class="permission-list">
            @for (group of userGroups(); track group) {
              <code>{{ group }}</code>
            } @empty {
              <p>NextDocs veya NextStorage grubu bulunamadı.</p>
            }
          </div>
        </article>
      </section>
    </section>
  `
})
export class NextDocsPageComponent {
  private readonly config = inject(APP_CONFIG);
  private readonly auth = inject(AuthService);

  readonly cards: AccessCard[] = [
    {
      title: 'NextDocs',
      description: 'Belge yönetimi, OCR, arama ve arşivleme',
      href: this.config.serviceLinks?.['nextdocs'] ?? '',
      icon: 'DC',
      permissions: nextDocsRoles
    },
    {
      title: 'NextStorage API',
      description: 'Uygulamaların dosya saklama API adresi',
      href: this.config.serviceLinks?.['nextstorage'] ?? '',
      icon: 'ST',
      permissions: nextStorageApiRoles
    },
    {
      title: 'NextStorage Console',
      description: 'Storage yönetim paneli',
      href: this.config.serviceLinks?.['nextstorageConsole'] ?? '',
      icon: 'SC',
      permissions: nextStorageConsoleRoles,
      groups: ['/system/superadmins', '/apps/appsuperadmins']
    }
  ];

  readonly userRoles = computed(() =>
    (this.auth.user()?.roles ?? [])
      .filter((role) => role.startsWith('nextdocs.') || role.startsWith('nextstorage.'))
      .sort()
  );

  readonly userGroups = computed(() =>
    (this.auth.user()?.groups ?? [])
      .filter((group) => group.includes('/nextdocs') || group.includes('/nextstorage') || group === '/system/superadmins' || group === '/apps/appsuperadmins' || group === '/pending-users')
      .sort()
  );

  readonly isPending = computed(() => (this.auth.user()?.groups ?? []).includes('/pending-users'));

  readonly visibleCards = computed(() => {
    if (this.isPending()) {
      return [];
    }

    return this.cards.filter((card) => {
      const hasRole = card.permissions.some((permission) => this.auth.hasPermission(permission));
      const hasGroup = (card.groups ?? []).some((group) => this.auth.user()?.groups.includes(group));
      return hasRole || hasGroup;
    });
  });
}
