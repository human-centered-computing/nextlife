import { DatePipe } from '@angular/common';
import { Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { AuthService } from '../../core/auth/auth.service';
import { ToastService } from '../../core/notifications/toast.service';
import {
  ApplicationLog, AuditEvent, CountItem, DashboardSummary, DeveloperIncident,
  IncidentAction, OnlineUsers, SecuritySummary
} from './nextlog.models';
import { NextLogService } from './nextlog.service';

type Tab = 'summary' | 'audit' | 'incidents' | 'logs' | 'security';

@Component({
  selector: 'nl-nextlog-page',
  standalone: true,
  imports: [DatePipe, FormsModule],
  template: `
    <section class="nextlog-page">
      <header class="hero">
        <div><p>MERKEZİ GÖZLEMLENEBİLİRLİK</p><h1>NextLog</h1>
          <span>Denetim kayıtlarını, canlı hataları ve güvenlik olaylarını tek yerden yönetin.</span></div>
        <button type="button" (click)="refresh()">Yenile</button>
      </header>

      @if (liveAlert()) {
        <button class="live-alert" type="button" (click)="openLiveAlert()">
          <b>CANLI {{ liveAlert()!.severity }}</b>
          <span>{{ liveAlert()!.module }} · {{ liveAlert()!.title || liveAlert()!.message }}</span>
        </button>
      }

      <nav class="tabs" aria-label="NextLog bölümleri">
        @for (item of tabs; track item.id) {
          <button type="button" [class.active]="tab() === item.id" (click)="selectTab(item.id)">{{ item.label }}</button>
        }
      </nav>

      @if (tab() === 'summary') {
        <section class="metrics">
          <article class="online"><small><i></i>Çevrimiçi kullanıcı</small><strong>{{ onlineUsers()?.activeUserCount ?? 0 }}</strong><span>{{ onlineUsers()?.activeSessionCount ?? 0 }} aktif oturum</span></article>
          <article><small>Bugünkü olay</small><strong>{{ summary()?.todayEventCount ?? 0 }}</strong></article>
          <article><small>Açık hata</small><strong>{{ summary()?.openIncidentCount ?? 0 }}</strong></article>
          <article class="danger"><small>Kritik hata</small><strong>{{ summary()?.criticalIncidentCount ?? 0 }}</strong></article>
          <article class="warning"><small>Başarısız giriş</small><strong>{{ summary()?.failedLoginCount ?? 0 }}</strong></article>
          <article class="success"><small>Çözülen hata</small><strong>{{ summary()?.resolvedIncidentCount ?? 0 }}</strong></article>
        </section>
        <section class="summary-grid">
          <article class="panel online-panel wide"><header><div><h2>Çevrimiçi Kullanıcılar</h2><p>NextLife üzerinde aktif NextID oturumları</p></div>@if (onlineUsers()?.available) {<span class="live-status"><i></i>Canlı</span>}</header>
            @if (onlineUsers()?.available) {
              <div class="online-list">
                @for (user of onlineUsers()?.users ?? []; track user.userId || user.username) {
                  <div class="online-user"><span class="avatar">{{ initials(user.username) }}</span><span><b>{{ user.username || 'Bilinmeyen kullanıcı' }}</b><small>{{ user.ipAddress || 'IP bilinmiyor' }} · Son aktivite {{ user.lastAccessAt | date:'HH:mm:ss' }}</small></span><time>{{ user.sessionStartedAt | date:'dd.MM HH:mm' }} başlangıç</time></div>
                } @empty { <p class="empty">Şu anda çevrimiçi kullanıcı bulunmuyor.</p> }
              </div>
            } @else {
              <p class="empty">Çevrimiçi oturum bilgisi şu anda alınamıyor.</p>
            }
          </article>
          <article class="panel"><h2>Modül Bazlı Dağılım</h2>
            @for (item of modules(); track item.value) {
              <div class="bar-row"><span>{{ item.value || 'Bilinmiyor' }}</span><i><b [style.width.%]="barWidth(item.count)"></b></i><strong>{{ item.count }}</strong></div>
            } @empty { <p class="empty">Henüz modül verisi yok.</p> }
          </article>
          <article class="panel"><h2>Son Olaylar</h2>
            <div class="event-list">
              @for (event of recentEvents(); track event.id) {
                <button type="button" (click)="openEvent(event)">
                  <span [class]="'dot ' + severityOf(event).toLowerCase()"></span>
                  <span><b>{{ titleOf(event) }}</b><small>{{ event.module }} · {{ timeOf(event) | date:'dd.MM.yyyy HH:mm' }}</small></span>
                </button>
              } @empty { <p class="empty">Henüz olay yok.</p> }
            </div>
          </article>
        </section>
      }

      @if (tab() === 'audit') {
        <section class="panel">
          <div class="filters">
            <input [(ngModel)]="auditFilter.module" placeholder="Modül">
            <input [(ngModel)]="auditFilter.actorUsername" placeholder="Kullanıcı">
            <input [(ngModel)]="auditFilter.ipAddress" placeholder="IP adresi">
            <select [(ngModel)]="auditFilter.severity"><option value="">Tüm seviyeler</option>@for (s of severities; track s) {<option>{{ s }}</option>}</select>
            <select [(ngModel)]="auditFilter.status"><option value="">Tüm durumlar</option><option>SUCCESS</option><option>FAILED</option></select>
            <input type="date" [(ngModel)]="auditFilter.dateFrom"><input type="date" [(ngModel)]="auditFilter.dateTo">
            <button type="button" (click)="loadAudit()">Filtrele</button>
          </div>
          <div class="table-wrap"><table><thead><tr><th>Zaman</th><th>Modül</th><th>İşlem</th><th>Kullanıcı</th><th>IP</th><th>Seviye</th><th>Durum</th><th>Detay</th></tr></thead>
            <tbody>@for (event of audits(); track event.id) {<tr><td>{{ event.eventTime | date:'dd.MM.yy HH:mm:ss' }}</td><td>{{ event.module }}</td><td>{{ event.action }}</td><td>{{ event.actorUsername || '-' }}</td><td>{{ event.ipAddress || '-' }}</td><td><span [class]="'badge '+event.severity.toLowerCase()">{{ event.severity }}</span></td><td>{{ event.status }}</td><td><button class="link" (click)="selectedAudit.set(event)">Görüntüle</button></td></tr>}</tbody>
          </table></div>
        </section>
      }

      @if (tab() === 'incidents') {
        <section class="panel">
          <div class="filters">
            <input [(ngModel)]="incidentFilter.module" placeholder="Modül">
            <input [(ngModel)]="incidentFilter.username" placeholder="Kullanıcı">
            <input [(ngModel)]="incidentFilter.requestId" placeholder="Request ID">
            <select [(ngModel)]="incidentFilter.severity"><option value="">Tüm seviyeler</option>@for (s of severities; track s) {<option>{{ s }}</option>}</select>
            <select [(ngModel)]="incidentFilter.status"><option value="">Tüm durumlar</option>@for (s of statuses; track s) {<option>{{ s }}</option>}</select>
            <button type="button" (click)="loadIncidents()">Filtrele</button>
          </div>
          <div class="table-wrap"><table><thead><tr><th>Seviye</th><th>Durum</th><th>Modül</th><th>Başlık</th><th>Endpoint</th><th>Kullanıcı</th><th>Oluşma zamanı</th><th>Okuyan</th><th>Çözüm</th></tr></thead>
            <tbody>@for (incident of incidents(); track incident.id) {<tr class="selectable" (click)="selectIncident(incident)"><td><span [class]="'badge '+incident.severity.toLowerCase()">{{ incident.severity }}</span></td><td>{{ incident.status }}</td><td>{{ incident.module }}</td><td>{{ incident.title || incident.message }}</td><td>{{ incident.endpoint || '-' }}</td><td>{{ incident.username || '-' }}</td><td>{{ incident.incidentTime | date:'dd.MM.yy HH:mm' }}</td><td>{{ incident.firstReadByUsername || '-' }}</td><td>{{ incident.resolvedAt ? 'Çözüldü' : 'Bekliyor' }}</td></tr>}</tbody>
          </table></div>
        </section>
      }

      @if (tab() === 'logs') {
        <section class="panel"><div class="filters"><input [(ngModel)]="logFilter.module" placeholder="Modül"><input [(ngModel)]="logFilter.username" placeholder="Kullanıcı"><input [(ngModel)]="logFilter.requestId" placeholder="Request ID"><select [(ngModel)]="logFilter.level"><option value="">Tüm seviyeler</option>@for (s of severities; track s) {<option>{{ s }}</option>}</select><button (click)="loadLogs()">Filtrele</button></div>
          <div class="table-wrap"><table><thead><tr><th>Seviye</th><th>Modül</th><th>Logger</th><th>Mesaj</th><th>Kullanıcı</th><th>Request ID</th><th>Zaman</th></tr></thead><tbody>@for (log of logs(); track log.id) {<tr><td><span [class]="'badge '+log.level.toLowerCase()">{{ log.level }}</span></td><td>{{ log.module }}</td><td>{{ log.logger || '-' }}</td><td class="message">{{ log.message }}</td><td>{{ log.username || '-' }}</td><td>{{ log.requestId || '-' }}</td><td>{{ log.logTime | date:'dd.MM.yy HH:mm:ss' }}</td></tr>}</tbody></table></div>
        </section>
      }

      @if (tab() === 'security') {
        <section class="security-grid">
          <article class="panel"><h2>Başarısız Girişler</h2>@for (e of security()?.recentFailedLogins ?? []; track e.id) {<div class="security-row"><b>{{ e.actorUsername || 'Bilinmeyen' }}</b><span>{{ e.ipAddress || '-' }}</span><time>{{ e.eventTime | date:'dd.MM HH:mm' }}</time></div>}</article>
          <article class="panel"><h2>Şüpheli IP'ler</h2>@for (e of security()?.failedLoginsByIpAddress ?? []; track e.value) {<div class="security-row"><b>{{ e.value }}</b><span>{{ e.count }} başarısız deneme</span></div>}</article>
          <article class="panel"><h2>Admin İşlemleri</h2>@for (e of security()?.recentAdminActions ?? []; track e.id) {<div class="security-row"><b>{{ e.action }}</b><span>{{ e.actorUsername || '-' }}</span></div>}</article>
          <article class="panel"><h2>MFA Olayları</h2>@for (e of mfaEvents(); track e.id) {<div class="security-row"><b>{{ e.action }}</b><span>{{ e.actorUsername || '-' }}</span></div>}</article>
          <article class="panel wide"><h2>Son Girişler</h2>@for (e of security()?.recentSuccessfulLogins ?? []; track e.id) {<div class="security-row"><b>{{ e.actorUsername || '-' }}</b><span>{{ e.ipAddress || '-' }}</span><time>{{ e.eventTime | date:'dd.MM HH:mm' }}</time></div>}</article>
        </section>
      }
    </section>

    @if (selectedIncident(); as incident) {
      <div class="drawer-backdrop" (click)="closeDrawer()"></div><aside class="drawer">
        <header><div><span [class]="'badge '+incident.severity.toLowerCase()">{{ incident.severity }}</span><h2>{{ incident.title || 'Developer Hatası' }}</h2><p>{{ incident.module }} · {{ incident.status }}</p></div><button (click)="closeDrawer()">×</button></header>
        <section><h3>Hata mesajı</h3><p>{{ incident.message }}</p></section>
        @if (incident.stackTrace) {<section><h3>Stack trace</h3><pre>{{ incident.stackTrace }}</pre></section>}
        <dl><dt>Endpoint</dt><dd>{{ incident.httpMethod }} {{ incident.endpoint || '-' }}</dd><dt>Request ID</dt><dd>{{ incident.requestId || '-' }}</dd><dt>Correlation ID</dt><dd>{{ incident.correlationId || '-' }}</dd><dt>IP</dt><dd>{{ incident.ipAddress || '-' }}</dd><dt>User agent</dt><dd>{{ incident.userAgent || '-' }}</dd><dt>İlk okuyan</dt><dd>{{ incident.firstReadByUsername || '-' }}</dd><dt>Okunma zamanı</dt><dd>{{ incident.firstReadAt | date:'dd.MM.yyyy HH:mm:ss' }}</dd><dt>Çözüm notu</dt><dd>{{ incident.resolutionNote || '-' }}</dd><dt>Çözüm zamanı</dt><dd>{{ incident.resolvedAt | date:'dd.MM.yyyy HH:mm:ss' }}</dd></dl>
        <section><h3>Aksiyon geçmişi</h3>@for (a of actions(); track a.id) {<div class="action"><b>{{ a.actionType }}</b><span>{{ a.description }}</span><small>{{ a.actionByUsername || 'Sistem' }} · {{ a.createdAt | date:'dd.MM HH:mm' }}</small></div>}</section>
        <footer><button (click)="markRead()">Okundu işaretle</button><button (click)="addAction()">İşleme al</button><button class="success-btn" (click)="resolve()">Çözüldü</button><button (click)="reopen()">Yeniden aç</button><button class="danger-btn" (click)="ignore()">Yok say</button></footer>
      </aside>
    }

    @if (selectedAudit(); as audit) {
      <div class="drawer-backdrop" (click)="selectedAudit.set(null)"></div><aside class="drawer compact"><header><div><h2>Audit Detayı</h2><p>#{{ audit.id }} · {{ audit.module }}</p></div><button (click)="selectedAudit.set(null)">×</button></header><dl><dt>Zaman</dt><dd>{{ audit.eventTime | date:'dd.MM.yyyy HH:mm:ss' }}</dd><dt>İşlem</dt><dd>{{ audit.action }}</dd><dt>Kullanıcı</dt><dd>{{ audit.actorUsername || '-' }}</dd><dt>IP</dt><dd>{{ audit.ipAddress || '-' }}</dd><dt>Mesaj</dt><dd>{{ audit.message || '-' }}</dd><dt>Metadata</dt><dd><pre>{{ audit.metadataJson || '-' }}</pre></dd></dl></aside>
    }
  `,
  styles: [`
    :host{display:block}.nextlog-page{display:grid;gap:20px;padding:28px;max-width:1600px;margin:auto}.hero{display:flex;justify-content:space-between;align-items:center;padding:28px;border-radius:22px;color:#fff;background:linear-gradient(120deg,#092f49,#087f86);box-shadow:var(--nl-shadow)}.hero p{margin:0 0 7px;font-size:11px;letter-spacing:.16em;font-weight:800;color:#8ee7df}.hero h1{margin:0;font-size:34px}.hero span{display:block;margin-top:7px;color:#d7f4f2}.hero button,.filters button{border:0;border-radius:11px;padding:11px 17px;background:#fff;color:#087f86;font-weight:800}.tabs{display:flex;gap:6px;padding:5px;border:1px solid var(--nl-border);border-radius:14px;background:var(--nl-surface);overflow:auto}.tabs button{white-space:nowrap;border:0;border-radius:10px;padding:11px 18px;background:transparent;color:var(--nl-muted);font-weight:700}.tabs button.active{background:var(--nl-primary);color:#fff}.live-alert{display:flex;gap:18px;align-items:center;border:1px solid #fecaca;border-left:5px solid #ef4444;border-radius:14px;padding:15px;background:#fff1f2;color:#991b1b;text-align:left}.metrics{display:grid;grid-template-columns:repeat(6,1fr);gap:14px}.metrics article,.panel{border:1px solid var(--nl-border);border-radius:18px;background:var(--nl-surface);box-shadow:var(--nl-shadow)}.metrics article{padding:21px}.metrics small{display:block;color:var(--nl-muted)}.metrics strong{display:block;margin-top:8px;font-size:30px}.metrics article>span{display:block;margin-top:4px;color:var(--nl-muted);font-size:11px}.metrics .online{border-color:#a7f3d0;background:linear-gradient(145deg,#ecfdf5,var(--nl-surface))}.metrics .online strong{color:#059669}.metrics .online small i,.live-status i{display:inline-block;width:8px;height:8px;margin-right:7px;border-radius:50%;background:#10b981;box-shadow:0 0 0 4px rgba(16,185,129,.13)}.metrics .danger strong{color:#dc2626}.metrics .warning strong{color:#d97706}.metrics .success strong{color:#059669}.summary-grid,.security-grid{display:grid;grid-template-columns:1fr 1fr;gap:18px}.panel{padding:20px;min-width:0}.panel h2{margin:0 0 18px;font-size:17px}.online-panel header{display:flex;align-items:flex-start;justify-content:space-between;gap:16px;margin-bottom:14px}.online-panel header h2{margin:0 0 4px}.online-panel header p{margin:0;color:var(--nl-muted);font-size:12px}.live-status{color:#059669;font-size:12px;font-weight:800}.online-list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.online-user{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:11px;align-items:center;padding:12px;border:1px solid var(--nl-border);border-radius:13px;background:var(--nl-soft)}.online-user>span:nth-child(2){display:grid;gap:3px;min-width:0}.online-user b,.online-user small{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.online-user small,.online-user time{color:var(--nl-muted);font-size:11px}.avatar{display:grid;width:36px;height:36px;place-items:center;border-radius:50%;background:#d1fae5;color:#047857;font-size:12px;font-weight:900}.bar-row{display:grid;grid-template-columns:120px 1fr 45px;gap:12px;align-items:center;margin:13px 0}.bar-row i{height:9px;border-radius:9px;background:var(--nl-soft);overflow:hidden}.bar-row i b{display:block;height:100%;border-radius:inherit;background:linear-gradient(90deg,#087f86,#61d4cf)}.event-list{display:grid}.event-list button{display:flex;gap:12px;align-items:center;padding:12px 2px;border:0;border-bottom:1px solid var(--nl-border);background:transparent;text-align:left;color:var(--nl-text)}.event-list button>span:last-child{display:grid;gap:4px}.event-list small{color:var(--nl-muted)}.dot{width:10px;height:10px;border-radius:50%;background:#64748b}.dot.error,.dot.critical{background:#ef4444}.dot.warn{background:#f59e0b}.dot.info{background:#0ea5e9}.filters{display:flex;flex-wrap:wrap;gap:9px;margin-bottom:18px}.filters input,.filters select{min-width:135px;padding:10px 12px;border:1px solid var(--nl-border);border-radius:10px;background:var(--nl-surface);color:var(--nl-text)}.filters button{background:var(--nl-primary);color:#fff}.table-wrap{overflow:auto}table{width:100%;border-collapse:collapse;font-size:13px}th{text-align:left;padding:11px;color:var(--nl-muted);background:var(--nl-soft);white-space:nowrap}td{padding:12px 11px;border-bottom:1px solid var(--nl-border);vertical-align:top}td.message{min-width:320px}.selectable{cursor:pointer}.selectable:hover{background:var(--nl-soft)}.badge{display:inline-flex;padding:4px 8px;border-radius:20px;background:#e2e8f0;color:#334155;font-size:10px;font-weight:900}.badge.error,.badge.critical{background:#fee2e2;color:#b91c1c}.badge.warn{background:#fef3c7;color:#92400e}.badge.info,.badge.debug{background:#dbeafe;color:#1d4ed8}.badge.trace{background:#ede9fe;color:#6d28d9}.link{border:0;background:transparent;color:var(--nl-primary);font-weight:800}.security-row{display:grid;grid-template-columns:1fr auto auto;gap:12px;padding:11px 0;border-bottom:1px solid var(--nl-border);font-size:13px}.security-row span,.security-row time{color:var(--nl-muted)}.wide{grid-column:1/-1}.empty{color:var(--nl-muted)}.drawer-backdrop{position:fixed;inset:0;background:rgba(4,20,35,.45);z-index:110}.drawer{position:fixed;inset:0 0 0 auto;z-index:111;width:min(680px,94vw);padding:24px;overflow:auto;background:var(--nl-surface);box-shadow:-20px 0 60px rgba(0,0,0,.2)}.drawer.compact{width:min(520px,94vw)}.drawer header{display:flex;justify-content:space-between;gap:15px;border-bottom:1px solid var(--nl-border);padding-bottom:17px}.drawer header h2{margin:9px 0 4px}.drawer header p{margin:0;color:var(--nl-muted)}.drawer header>button{border:0;background:transparent;font-size:30px;color:var(--nl-muted)}.drawer section{padding:16px 0;border-bottom:1px solid var(--nl-border)}.drawer h3{margin:0 0 9px;font-size:14px}.drawer pre{max-height:300px;overflow:auto;padding:13px;border-radius:10px;background:#081b29;color:#d8f2ed;font-size:11px;white-space:pre-wrap}.drawer dl{display:grid;grid-template-columns:130px 1fr;gap:9px 14px}.drawer dt{color:var(--nl-muted)}.drawer dd{margin:0;overflow-wrap:anywhere}.action{display:grid;gap:3px;padding:10px 0}.action small{color:var(--nl-muted)}.drawer footer{position:sticky;bottom:-24px;display:flex;flex-wrap:wrap;gap:8px;padding:16px 0 0;background:var(--nl-surface)}.drawer footer button{border:1px solid var(--nl-border);border-radius:9px;padding:9px 12px;background:var(--nl-soft);color:var(--nl-text);font-weight:700}.drawer footer .success-btn{background:#059669;color:#fff}.drawer footer .danger-btn{background:#dc2626;color:#fff}@media(max-width:1200px){.metrics{grid-template-columns:repeat(3,1fr)}}@media(max-width:1000px){.metrics{grid-template-columns:repeat(2,1fr)}.summary-grid,.security-grid{grid-template-columns:1fr}.online-list{grid-template-columns:1fr}}@media(max-width:600px){.nextlog-page{padding:14px}.hero{align-items:flex-start;gap:15px}.hero span{display:none}.metrics{grid-template-columns:1fr 1fr}.online-user{grid-template-columns:auto minmax(0,1fr)}.online-user time{grid-column:2}.bar-row{grid-template-columns:90px 1fr 35px}}
  `]
})
export class NextLogPageComponent implements OnInit, OnDestroy {
  private readonly service = inject(NextLogService);
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);
  private liveSource?: AbortController;
  private onlineRefreshTimer?: number;

  readonly tab = signal<Tab>('summary');
  readonly summary = signal<DashboardSummary | null>(null);
  readonly onlineUsers = signal<OnlineUsers | null>(null);
  readonly modules = signal<CountItem[]>([]);
  readonly recentEvents = signal<Array<AuditEvent | DeveloperIncident>>([]);
  readonly audits = signal<AuditEvent[]>([]);
  readonly incidents = signal<DeveloperIncident[]>([]);
  readonly logs = signal<ApplicationLog[]>([]);
  readonly security = signal<SecuritySummary | null>(null);
  readonly mfaEvents = signal<AuditEvent[]>([]);
  readonly selectedIncident = signal<DeveloperIncident | null>(null);
  readonly selectedAudit = signal<AuditEvent | null>(null);
  readonly actions = signal<IncidentAction[]>([]);
  readonly liveAlert = signal<DeveloperIncident | null>(null);
  readonly severities = ['TRACE', 'DEBUG', 'INFO', 'WARN', 'ERROR', 'CRITICAL'];
  readonly statuses = ['OPEN', 'READ', 'IN_PROGRESS', 'FIXED', 'RESOLVED', 'IGNORED', 'REOPENED'];
  readonly tabs: Array<{ id: Tab; label: string }> = [
    { id: 'summary', label: 'Özet' }, { id: 'audit', label: 'Audit Kayıtları' },
    { id: 'incidents', label: 'Developer Hataları' }, { id: 'logs', label: 'Uygulama Logları' },
    { id: 'security', label: 'Güvenlik' }
  ];
  auditFilter = { module: '', actorUsername: '', ipAddress: '', severity: '', status: '', dateFrom: '', dateTo: '' };
  incidentFilter = { module: '', username: '', requestId: '', severity: '', status: '' };
  logFilter = { module: '', username: '', requestId: '', level: '' };

  ngOnInit(): void {
    this.refresh();
    this.liveSource = this.service.liveIncidents((incident) => {
      if (incident.severity === 'ERROR' || incident.severity === 'CRITICAL') {
        this.liveAlert.set(incident);
        this.toast.error(`Yeni ${incident.severity} hatası`, `${incident.module}: ${incident.title || incident.message}`);
      }
      this.loadIncidents();
    });
    this.onlineRefreshTimer = window.setInterval(() => this.loadOnlineUsers(), 30_000);
  }

  ngOnDestroy(): void {
    this.liveSource?.abort();
    if (this.onlineRefreshTimer) window.clearInterval(this.onlineRefreshTimer);
  }

  refresh(): void {
    forkJoin({
      summary: this.service.summary(), modules: this.service.moduleSummary(), events: this.service.recentEvents()
    }).subscribe(({ summary, modules, events }) => {
      this.summary.set(summary); this.modules.set(modules); this.recentEvents.set(events);
    });
    this.loadOnlineUsers(); this.loadAudit(); this.loadIncidents(); this.loadLogs(); this.loadSecurity();
  }

  selectTab(tab: Tab): void { this.tab.set(tab); }
  loadOnlineUsers(): void { this.service.onlineUsers().subscribe(value => this.onlineUsers.set(value)); }
  loadAudit(): void { this.service.auditEvents(this.params(this.auditFilter)).subscribe(p => this.audits.set(p.content)); }
  loadIncidents(): void { this.service.incidents(this.params(this.incidentFilter)).subscribe(p => this.incidents.set(p.content)); }
  loadLogs(): void { this.service.applicationLogs(this.params(this.logFilter)).subscribe(p => this.logs.set(p.content)); }
  loadSecurity(): void {
    forkJoin({ summary: this.service.securitySummary(), mfa: this.service.mfaEvents() })
      .subscribe(({ summary, mfa }) => { this.security.set(summary); this.mfaEvents.set(mfa); });
  }
  selectIncident(incident: DeveloperIncident): void {
    this.selectedIncident.set(incident);
    this.service.incidentActions(incident.id).subscribe(actions => this.actions.set(actions));
  }
  closeDrawer(): void { this.selectedIncident.set(null); this.actions.set([]); }
  openLiveAlert(): void { const incident = this.liveAlert(); if (incident) { this.tab.set('incidents'); this.selectIncident(incident); } }
  openEvent(event: AuditEvent | DeveloperIncident): void {
    if ('incidentTime' in event) { this.tab.set('incidents'); this.selectIncident(event); }
    else { this.tab.set('audit'); this.selectedAudit.set(event); }
  }
  markRead(): void {
    const incident = this.selectedIncident(); const user = this.auth.user(); if (!incident || !user) return;
    this.service.markRead(incident.id, user.id, user.username).subscribe(value => this.afterIncidentAction(value, 'Okundu olarak işaretlendi'));
  }
  addAction(): void {
    const incident = this.selectedIncident(); const user = this.auth.user(); if (!incident || !user) return;
    const description = window.prompt('Aksiyon açıklaması'); if (!description?.trim()) return;
    this.service.addAction(incident.id, user.id, user.username, description).subscribe(() => {
      this.toast.success('Aksiyon eklendi'); this.selectIncident(incident); this.loadIncidents();
    });
  }
  resolve(): void {
    const incident = this.selectedIncident(); const user = this.auth.user(); if (!incident || !user) return;
    const note = window.prompt('Çözüm notu'); if (!note?.trim()) return;
    this.service.resolve(incident.id, user.id, user.username, note).subscribe(value => this.afterIncidentAction(value, 'Hata çözüldü'));
  }
  reopen(): void { this.transition('reopen', 'Yeniden açma nedeni', 'Hata yeniden açıldı'); }
  ignore(): void { this.transition('ignore', 'Yok sayma nedeni', 'Hata yok sayıldı'); }
  barWidth(count: number): number { return Math.max(5, count / Math.max(...this.modules().map(x => x.count), 1) * 100); }
  severityOf(event: AuditEvent | DeveloperIncident): string { return event.severity || 'INFO'; }
  titleOf(event: AuditEvent | DeveloperIncident): string { return 'incidentTime' in event ? event.title || event.message : event.action; }
  timeOf(event: AuditEvent | DeveloperIncident): string { return 'incidentTime' in event ? event.incidentTime : event.eventTime; }
  initials(username: string): string {
    return (username || '?').split(/[._\-\s]+/).filter(Boolean).slice(0, 2).map(value => value[0]).join('').toUpperCase();
  }

  private transition(operation: 'reopen' | 'ignore', prompt: string, success: string): void {
    const incident = this.selectedIncident(); const user = this.auth.user(); if (!incident || !user) return;
    const description = window.prompt(prompt); if (!description?.trim()) return;
    this.service.transition(incident.id, operation, user.id, user.username, description)
      .subscribe(value => this.afterIncidentAction(value, success));
  }
  private afterIncidentAction(value: DeveloperIncident, message: string): void {
    this.selectedIncident.set(value); this.toast.success(message); this.loadIncidents();
    this.service.incidentActions(value.id).subscribe(actions => this.actions.set(actions));
  }
  private params(value: Record<string, string>): Record<string, string | undefined> {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [
      key, !item ? undefined : key === 'dateFrom' ? `${item}T00:00:00Z` : key === 'dateTo' ? `${item}T23:59:59Z` : item
    ]));
  }
}
