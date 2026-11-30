import { Component } from '@angular/core';
import { PageHeaderComponent } from '../../shared/ui/page-header/page-header.component';
import { StatusBadgeComponent } from '../../shared/ui/status-badge/status-badge.component';

@Component({
  selector: 'nl-nextdeveloper-page',
  standalone: true,
  imports: [PageHeaderComponent, StatusBadgeComponent],
  template: `
    <section class="nextdeveloper-page">
      <nl-page-header
        eyebrow="NextDeveloper"
        title="Document and Storage Integration Guide"
        description="NextLife uygulamalarının NextDocs, NextStorage, NextID ve NextLog ile güvenli dosya akışları kurması için merkezi rehber."
      >
        <nl-status-badge label="Geliştirici dokümantasyonu" tone="success" />
      </nl-page-header>

      <section class="developer-guide-grid">
        <article>
          <span>01</span>
          <h2>NextDocs</h2>
          <p>Kullanıcı belge yönetimi, OCR, arama, görüntüleme, indirme, silme, paylaşma ve arşivleme ekranıdır.</p>
        </article>
        <article>
          <span>02</span>
          <h2>NextStorage API</h2>
          <p>Uygulamaların dosya saklama, görüntüleme, indirme, silme ve paylaşma işlemleri için ortak API adresidir.</p>
        </article>
        <article>
          <span>03</span>
          <h2>NextStorage Console</h2>
          <p>Sadece storage yöneticileri ve sistem süper yöneticileri için ayrılmış yönetim panelidir.</p>
        </article>
      </section>

      <article class="developer-doc-panel">
        <h2>Entegrasyon sırası</h2>
        <ol>
          <li>Token içindeki <code>nextstorage.object.*</code> rollerini kontrol et.</li>
          <li>Backend tarafında NextStorage servis hesabı veya OIDC/STS modeliyle dosya işlemini yap.</li>
          <li>Başarılı veya reddedilen işlemi NextLog event standardıyla gönder.</li>
          <li>Uygulama metadata kaydında bucket, object key ve resource id bilgisini tut.</li>
        </ol>
        <a href="/docs/nextdeveloper-storage-integration.md" target="_blank" rel="noreferrer">Doküman dosyası: docs/nextdeveloper-storage-integration.md</a>
      </article>
    </section>
  `
})
export class NextDeveloperPageComponent {}
