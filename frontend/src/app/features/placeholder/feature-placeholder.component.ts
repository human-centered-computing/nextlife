import { Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { EmptyStateComponent } from '../../shared/ui/empty-state/empty-state.component';
import { PageHeaderComponent } from '../../shared/ui/page-header/page-header.component';
import { StatusBadgeComponent } from '../../shared/ui/status-badge/status-badge.component';

@Component({
  selector: 'nl-feature-placeholder',
  standalone: true,
  imports: [PageHeaderComponent, EmptyStateComponent, StatusBadgeComponent],
  template: `
    <section class="feature-page">
      <nl-page-header
        eyebrow="NextLife modülü"
        [title]="title"
        description="Bu alan ortak frontend altyapısı üzerinden geliştirilmeye hazırdır."
      >
        <nl-status-badge label="Hazırlanıyor" tone="info" />
      </nl-page-header>

      <nl-empty-state
        icon="NX"
        title="Modül geliştirme alanı hazır"
        description="API istemcisi, yetki kontrolü, bildirimler, yüklenme durumu ve ortak UI bileşenleri kullanılabilir."
      />
    </section>
  `
})
export class FeaturePlaceholderComponent {
  private readonly route = inject(ActivatedRoute);
  readonly title = this.route.snapshot.data['title'] ?? 'NextLife Modülü';
}
