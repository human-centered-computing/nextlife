import { DatePipe } from '@angular/common';
import { Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { ModuleRegistryService } from '../../core/navigation/module-registry.service';
import { NextLogService } from '../nextlog/nextlog.service';
import { AuditEvent, DeveloperIncident } from '../nextlog/nextlog.models';

interface MetricCard {
  label: string;
  value: string;
  status: string;
  icon: string;
  tone: 'info' | 'success' | 'warning' | 'danger';
}

@Component({
  selector: 'nl-dashboard-page',
  standalone: true,
  imports: [RouterLink, DatePipe],
  template: `
    <section class="dashboard-page">
      <header class="dashboard-hero">
        <div>
          <p class="eyebrow">Hoş geldiniz</p>
          <h1>{{ auth.user()?.displayName || 'NextLife Kullanıcısı' }} <span>👋</span></h1>
          <p>NextLife platformundaki güncel durum ve özet bilgiler aşağıda yer almaktadır.</p>
        </div>

        <aside class="date-card" aria-live="polite">
          <span>📅</span>
          <strong>{{ currentDate() }}</strong>
          <b>{{ currentTime() }}</b>
        </aside>
      </header>

      <section class="metrics-grid" aria-label="Platform özeti">
        @for (metric of metrics(); track metric.label) {
          <article class="metric-card" [class]="metric.tone">
            <span class="metric-icon">{{ metric.icon }}</span>
            <div>
              <small>{{ metric.label }}</small>
              <strong>{{ metric.value }}</strong>
              <em>{{ metric.status }}</em>
            </div>
          </article>
        }
      </section>

      <section class="section-card quick-access" aria-label="Hızlı erişim">
        <h2>Hızlı Erişim</h2>
        <div class="module-grid">
          @for (module of modules(); track module.route) {
            @if (module.url) {
            <a class="module-card" [href]="module.url">
              <span class="module-icon">{{ module.icon }}</span>
              <span>
                <strong>{{ module.label }}</strong>
                <small>{{ module.description }}</small>
              </span>
              <b>→</b>
            </a>
            } @else {
            <a class="module-card" [routerLink]="module.route">
              <span class="module-icon">{{ module.icon }}</span>
              <span>
                <strong>{{ module.label }}</strong>
                <small>{{ module.description }}</small>
              </span>
              <b>→</b>
            </a>
            }
          } @empty {
            <p>Hesabınıza atanmış bir NextLife uygulaması bulunmuyor.</p>
          }
        </div>
      </section>

      <section class="activity-grid">
        <article class="section-card system-health">
          <header>
            <h2>Sistem Durumu</h2>
            <span class="status-pill">{{ modules().length }} erişilebilir modül</span>
          </header>
          <ul>
            @for (module of modules(); track module.route) {
              <li><span>● {{ module.label }}</span><strong>Erişilebilir</strong></li>
            } @empty {
              <li>Şu anda erişilebilir modül bulunmuyor.</li>
            }
          </ul>
          <a routerLink="/nextlog">Tüm sistem durumunu görüntüle →</a>
        </article>

        <article class="section-card user-activity">
          <header>
            <h2>Kullanıcı Aktivitesi</h2>
            <button type="button">Son 7 gün⌄</button>
          </header>
          <div class="chart-mock" aria-label="Kullanıcı aktivitesi grafiği">
            <svg viewBox="0 0 520 220" role="img">
              <defs>
                <linearGradient id="activityFill" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0" stop-color="#0b8f94" stop-opacity="0.22" />
                  <stop offset="1" stop-color="#0b8f94" stop-opacity="0.02" />
                </linearGradient>
              </defs>
              <path d="M20 170 L90 150 L160 55 L230 118 L300 118 L380 78 L500 118 L500 200 L20 200 Z" fill="url(#activityFill)" />
              <path d="M20 170 L90 150 L160 55 L230 118 L300 118 L380 78 L500 118" fill="none" stroke="#0b8f94" stroke-width="4" stroke-linecap="round" />
              <g fill="#0b8f94">
                <circle cx="20" cy="170" r="6"/><circle cx="90" cy="150" r="6"/><circle cx="160" cy="55" r="6"/><circle cx="230" cy="118" r="6"/><circle cx="300" cy="118" r="6"/><circle cx="380" cy="78" r="6"/><circle cx="500" cy="118" r="6"/>
              </g>
            </svg>
          </div>
          <small>● Aktif Kullanıcı</small>
        </article>
      </section>

      <section class="section-card system-events">
        <header>
          <h2>Son Sistem Olayları</h2>
          <a routerLink="/nextlog">Tümünü görüntüle →</a>
        </header>
        <ul>
          @for (event of systemEvents(); track event.id) {
            <li>
              <span [class]="eventTone(event)">!</span>
              <time>{{ eventTime(event) | date:'HH:mm' }}</time>
              <strong>{{ eventTitle(event) }}</strong>
              <p>{{ eventMessage(event) }}</p>
              <b>{{ event.module }}</b>
            </li>
          } @empty {
            <li><span class="event-info">i</span><strong>Olay bulunamadı</strong><p>NextLog henüz bir sistem olayı üretmedi.</p><b>NextLog</b></li>
          }
        </ul>
      </section>
    </section>
  `
})
export class DashboardPageComponent implements OnInit, OnDestroy {
  readonly auth = inject(AuthService);
  private readonly nextlog = inject(NextLogService);
  private readonly now = signal(new Date());
  private readonly clockTimer = window.setInterval(() => this.now.set(new Date()), 1000);

  readonly currentDate = computed(() => {
    const date = this.now();
    const dayAndMonth = new Intl.DateTimeFormat('tr-TR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: 'Europe/Istanbul'
    }).format(date);
    const weekday = new Intl.DateTimeFormat('tr-TR', {
      weekday: 'long',
      timeZone: 'Europe/Istanbul'
    }).format(date);

    return `${dayAndMonth}, ${weekday}`;
  });

  readonly currentTime = computed(() =>
    new Intl.DateTimeFormat('tr-TR', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
      timeZone: 'Europe/Istanbul'
    }).format(this.now())
  );

  readonly metrics = signal<MetricCard[]>([
    { label: 'Aktif Kullanıcı', value: '15.432', status: '+8.2% bu ay', icon: '👥', tone: 'success' },
    { label: 'Açık Görev', value: '126', status: '+12 bu hafta', icon: '📋', tone: 'info' },
    { label: 'Bekleyen Onay', value: '23', status: '+5 bugün', icon: '⌛', tone: 'warning' },
    { label: 'Kritik Uyarı', value: '8', status: '+2 yeni', icon: '!', tone: 'danger' }
  ]);
  readonly systemEvents = signal<Array<AuditEvent | DeveloperIncident>>([]);

  private readonly registry = inject(ModuleRegistryService);
  readonly modules = computed(() =>
    this.registry.applications().filter((application) => this.auth.hasPermission(application.permission))
  );

  ngOnInit(): void {
    this.nextlog.summary().subscribe((summary) => {
      this.metrics.set([
        { label: 'Bugünkü Olay', value: summary.todayEventCount.toLocaleString('tr-TR'), status: 'NextLog canlı verisi', icon: 'LG', tone: 'info' },
        { label: 'Açık Hata', value: summary.openIncidentCount.toLocaleString('tr-TR'), status: 'İşlem bekliyor', icon: '!', tone: 'warning' },
        { label: 'Çözülen Hata', value: summary.resolvedIncidentCount.toLocaleString('tr-TR'), status: 'Toplam çözülen', icon: 'OK', tone: 'success' },
        { label: 'Kritik Uyarı', value: summary.criticalIncidentCount.toLocaleString('tr-TR'), status: 'Anlık kritik kayıt', icon: '!', tone: 'danger' }
      ]);
    });
    this.nextlog.recentEvents().subscribe((events) => this.systemEvents.set(events.slice(0, 5)));
  }

  eventTime(event: AuditEvent | DeveloperIncident): string {
    return 'incidentTime' in event ? event.incidentTime : event.eventTime;
  }

  eventTitle(event: AuditEvent | DeveloperIncident): string {
    return 'incidentTime' in event ? event.title || 'Developer hatası' : event.action;
  }

  eventMessage(event: AuditEvent | DeveloperIncident): string {
    return event.message || ('incidentTime' in event ? 'Yeni incident kaydı' : 'Audit olayı');
  }

  eventTone(event: AuditEvent | DeveloperIncident): string {
    return event.severity === 'ERROR' || event.severity === 'CRITICAL'
      ? 'event-danger' : event.severity === 'WARN' ? 'event-warn' : 'event-info';
  }

  ngOnDestroy(): void {
    window.clearInterval(this.clockTimer);
  }
}
