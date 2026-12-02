import { supportModuleId, SUPPORT_HANDOFF_TEXT } from '../../features/nextsupport/support-handoff';
import { Component, inject } from '@angular/core';
import { I18nService } from '../../core/i18n/i18n.service';
import { APP_CONFIG } from '../../core/config/app-config';
import { Router, RouterLink } from '@angular/router';
import { LayoutStateService } from '../../core/layout/layout-state.service';

@Component({
  selector: 'nl-right-panel',
  standalone: true,
  imports: [RouterLink],
  template: `
    <aside class="nl-right-panel">
      <section class="side-card notification-card">
        <header>
          <nav>
            <button type="button" [class.active]="layout.rightPanelMode() === 'notifications'" (click)="layout.openRightPanel('notifications')">Bildirimler @if(demo){<span>12</span>}</button>
            <button type="button" [class.active]="layout.rightPanelMode() === 'messages'" (click)="layout.openRightPanel('messages')">Mesajlar <span>Aktif</span></button>
            <button type="button" [class.active]="layout.rightPanelMode() === 'tasks'" (click)="layout.openRightPanel('tasks')">Görevler @if(demo){<span>3</span>}</button>
          </nav>
        </header>

        @switch (layout.rightPanelMode()) {
          @case ('messages') {
            <section class="nextmessage-panel">
              <div class="nextmessage-status">
                <span>MS</span>
                <div>
                  <strong>NextMessage aktif</strong>
                  <small>Mesajlaşma adresi kurum yapılandırmasından alınır.</small>
                </div>
              </div>

              <a class="nextmessage-open" [href]="nextMessageUrl">
                <span>✉</span>
                <b>Mesajlaşmayı aç</b>
                <em>{{ nextMessageUrl }}</em>
              </a>

              <ul class="compact-list message-list">
                <li><i class="dot green"></i><b>Operasyon koordinasyonu</b><small>Ekip içi anlık mesajlaşma için NextMessage kanalını kullanın.</small></li>
                <li><i class="dot amber"></i><b>Ticket bildirimleri</b><small>P1/P2, SLA riski ve atama olayları NextSupport outbox üzerinden bildirime hazır.</small></li>
                <li><i class="dot blue"></i><b>Resmî kayıt yeri</b><small>Destek talepleri ve çözüm notları NextSupport içinde tutulur.</small></li>
              </ul>
            </section>
          }
          @case ('tasks') {
            @if(demo){<ul class="compact-list">
              <li><i class="dot teal"></i><b>NextLog ekranını incele</b><small>Bugün</small></li>
              <li><i class="dot amber"></i><b>Yetki matrisini tamamla</b><small>Bekleyen</small></li>
              <li><i class="dot blue"></i><b>Dashboard testini yap</b><small>Yeni</small></li>
            </ul>}@else{<p class="help-box">{{ taskMessage() }}</p>}
          }
          @case ('help') {
            <div class="help-box">
              <h3>Hızlı Yardım</h3>
              <a>Kullanım kılavuzu <span>→</span></a>
              <a>Sıkça sorulan sorular <span>→</span></a>
              @if(config.moduleId){<a [href]="reportUrl()">{{ reportText().title }} <span>→</span></a>}@else{<a routerLink="/nextsupport" [queryParams]="reportQuery()">{{ reportText().title }} <span>→</span></a>}
            </div>
          }
          @default {
            @if(demo){<ul class="compact-list">
              <li><i class="dot red"></i><b>Kritik hata oluştu</b><small>NextLog servisinde bağlantı hatası oluştu.</small><time>2 dk önce</time></li>
              <li><i class="dot amber"></i><b>Rol talebi bekliyor</b><small>Proje Yöneticisi rolü için yeni talep onayınızı bekliyor.</small><time>15 dk önce</time></li>
              <li><i class="dot green"></i><b>Görev tamamlandı</b><small>Aylık rapor hazırlama görevi tamamlandı.</small><time>1 saat önce</time></li>
              <li><i class="dot blue"></i><b>Yeni mesajınız var</b><small>Ahmet Yılmaz size yeni bir mesaj gönderdi.</small><time>2 saat önce</time></li>
            </ul>}@else{<div class="help-box"><p>{{ statusMessage() }}</p><a routerLink="/nextlog">NextLog →</a></div>}
          }
        }
      </section>

      <section class="side-card help-card">
        <h3>Hızlı Yardım</h3>
        <a><span>📄</span><b>Kullanım kılavuzu</b><small>Platform kullanım dokümantasyonu</small><em>›</em></a>
        <a><span>💡</span><b>Sıkça sorulan sorular</b><small>Merak edilen sorulara hızlı cevaplar</small><em>›</em></a>
        @if(config.moduleId){<a [href]="reportUrl()"><span>💬</span><b>{{ reportText().title }}</b><small>{{ reportText().hint }}</small><em>›</em></a>}@else{<a routerLink="/nextsupport" [queryParams]="reportQuery()"><span>💬</span><b>{{ reportText().title }}</b><small>{{ reportText().hint }}</small><em>›</em></a>}
      </section>
    </aside>
  `
})
export class RightPanelComponent {
  readonly config=inject(APP_CONFIG);
  private readonly router=inject(Router);
  reportText(){return SUPPORT_HANDOFF_TEXT[this.i18n.language()];}
  reportQuery(){return {module:supportModuleId(this.router.url,this.config.moduleId),kind:'software-error'};}
  reportUrl(){const url=new URL('/nextsupport',this.config.portalHomeUrl||window.location.origin);for(const [key,value] of Object.entries(this.reportQuery()))url.searchParams.set(key,value);return url.href;}

  readonly demo = inject(APP_CONFIG).features.localUser;
  readonly i18n = inject(I18nService);
  statusMessage(){return {en:'Notifications are not connected. Open NextLog for live system events.',tr:'Bildirim akışı bağlı değil. Canlı sistem kayıtları için NextLog’u açın.',de:'Benachrichtigungen sind nicht verbunden. Aktuelle Systemereignisse finden Sie in NextLog.',ar:'الإشعارات غير متصلة. افتح NextLog لعرض أحداث النظام الفعلية.'}[this.i18n.language()];}
  taskMessage(){return {en:'The task feed is not connected.',tr:'Görev akışı bağlı değil.',de:'Der Aufgabenfeed ist nicht verbunden.',ar:'موجز المهام غير متصل.'}[this.i18n.language()];}

  readonly layout = inject(LayoutStateService);
  readonly nextMessageUrl = inject(APP_CONFIG).links?.['nextmessage'] ?? '';
}
