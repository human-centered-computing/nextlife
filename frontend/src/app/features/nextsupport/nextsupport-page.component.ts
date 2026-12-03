import { NextNotifyService } from '../nextnotify/nextnotify.service';
import { NOTIFY_TEXT } from '../nextnotify/notify-text';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { I18nService } from '../../core/i18n/i18n.service';
import { SUPPORT_HANDOFF_TEXT } from './support-handoff';
import { DatePipe } from '@angular/common';
import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { combineLatest, forkJoin } from 'rxjs';
import { PageHeaderComponent } from '../../shared/ui/page-header/page-header.component';
import { StatusBadgeComponent } from '../../shared/ui/status-badge/status-badge.component';
import { SupportCatalogItem, SupportPriority, SupportStatus, SupportTicket, SupportTicketDetail } from './nextsupport.models';
import { NextSupportService } from './nextsupport.service';

@Component({
  selector: 'nl-nextsupport-page',
  standalone: true,
  imports: [DatePipe, FormsModule, PageHeaderComponent, StatusBadgeComponent],
  template: `
    <section class="nextsupport-page">
      <nl-page-header
        eyebrow="Kurumsal teknik destek"
        title="NextSupport"
        description="Ticket, SLA, atama ve denetim kayıtlarını tek destek kuyruğunda yönetin."
      >
        <nl-status-badge label="NextID korumalı" tone="success" />
      </nl-page-header>

      <section class="support-metrics">
        <article><span>Açık ticket</span><strong>{{ openCount() }}</strong></article>
        <article><span>Kritik</span><strong>{{ priorityCount('P1_CRITICAL') }}</strong></article>
        <article><span>Atanmış</span><strong>{{ statusCount('ASSIGNED') + statusCount('IN_PROGRESS') }}</strong></article>
        <article><span>Çözülen</span><strong>{{ statusCount('RESOLVED') + statusCount('VERIFIED') }}</strong></article>
      </section>

      <section class="support-workspace">
        <aside class="support-create">
          <h2>{{ softwareErrorMode() ? reportText().title : 'Yeni talep' }}</h2>
          @if(softwareErrorMode()){<p role="status">{{ reportText().context }}: <strong>{{ draft.service }}</strong></p>}
          @if(contextNotice()){<p role="alert">{{ contextNotice() }}</p>}
          <form (ngSubmit)="create()">
            <label>Başlık <input name="title" [(ngModel)]="draft.title" required maxlength="180"></label>
            <label>Kategori
              <select name="category" [(ngModel)]="draft.category" required>
                @for (category of categories(); track category.code) {
                  <option [value]="category.code">{{ label(category.code) }}</option>
                }
              </select>
            </label>
            <label>Servis
              <select name="service" [(ngModel)]="draft.service" required>
                @for (service of services(); track service.code) {
                  <option [value]="service.code">{{ service.name }}</option>
                }
              </select>
            </label>
            <label>Öncelik
              <select name="priority" [(ngModel)]="draft.priority" required>
                <option value="P1_CRITICAL">P1 Kritik</option>
                <option value="P2_HIGH">P2 Yüksek</option>
                <option value="P3_NORMAL">P3 Normal</option>
                <option value="P4_LOW">P4 Düşük</option>
              </select>
            </label>
            <label>Açıklama <textarea name="description" [(ngModel)]="draft.description" required rows="5" [placeholder]="softwareErrorMode() ? reportPlaceholder() : ''"></textarea></label>
            <button type="submit" [disabled]="loading()">{{ softwareErrorMode() ? reportText().submit : 'Talep aç' }}</button>
          </form>
        </aside>

        <main class="support-queue">
          <header>
            <div>
              <h2>Ticket kuyruğu</h2>
              <p>{{ tickets().length }} kayıt listeleniyor</p>
            </div>
            <input type="search" [(ngModel)]="search" (ngModelChange)="refreshTickets()" placeholder="Ticket ara">
          </header>

          <div class="ticket-list">
            @for (ticket of tickets(); track ticket.ticketNo) {
              <button type="button" class="ticket-row" [class.active]="ticket.ticketNo === selected()?.ticketNo" (click)="select(ticket.ticketNo)">
                <span [class]="'priority ' + ticket.priority">{{ priorityLabel(ticket.priority) }}</span>
                <span>
                  <strong>{{ ticket.ticketNo }}</strong>
                  <b>{{ ticket.title }}</b>
                  <small>{{ label(ticket.category) }} · {{ ticket.service }}</small>
                </span>
                <em>{{ statusLabel(ticket.status) }}</em>
              </button>
            } @empty {
              <article class="support-empty">Görüntülenecek ticket yok.</article>
            }
          </div>
        </main>

        <aside class="support-detail">
          @if (selected(); as ticket) {
            <header>
              <span [class]="'priority ' + ticket.priority">{{ priorityLabel(ticket.priority) }}</span>
              <h2>{{ ticket.ticketNo }}</h2>
              <p>{{ ticket.title }}</p>
            </header>
            <dl>
              <div><dt>Durum</dt><dd>{{ statusLabel(ticket.status) }}</dd></div>
              <div><dt>Talep sahibi</dt><dd>{{ ticket.requesterDisplayName || ticket.requesterUsername }}</dd></div>
              <div><dt>Atanan</dt><dd>{{ ticket.assignedUsername || 'Henüz atanmadı' }}</dd></div>
              <div><dt>SLA ilk yanıt</dt><dd>{{ ticket.sla?.first_response_due_at | date:'short' }}</dd></div>
              <div><dt>SLA çözüm</dt><dd>{{ ticket.sla?.resolution_due_at ? (ticket.sla?.resolution_due_at | date:'short') : 'Planlı' }}</dd></div>
            </dl>
            <p class="description">{{ ticket.description }}</p>

            <div class="detail-actions">
              <select [(ngModel)]="nextStatus">
                <option value="TRIAGE">Triyaj</option>
                <option value="IN_PROGRESS">İşlemde</option>
                <option value="WAITING_FOR_REQUESTER">Kullanıcı bekleniyor</option>
                <option value="RESOLVED">Çözüldü</option>
                <option value="CLOSED">Kapalı</option>
              </select>
              <button type="button" (click)="changeStatus(ticket.ticketNo)">Durumu güncelle</button>
            </div>

            <section class="comments">
              <h3>Mesajlar</h3>
              @for (comment of ticket.comments; track comment.created_at + comment.author_username) {
                <article [class.internal]="comment.internal">
                  <strong>{{ comment.author_username }}</strong>
                  <p>{{ comment.body }}</p>
                  <time>{{ comment.created_at | date:'short' }}</time>
                </article>
              } @empty {
                <p class="muted">Henüz mesaj yok.</p>
              }
              <form (ngSubmit)="comment(ticket.ticketNo)">
                <textarea name="commentBody" [(ngModel)]="commentBody" rows="3" placeholder="Yanıt yaz"></textarea>
                <label class="inline"><input type="checkbox" name="internal" [(ngModel)]="internalComment"> İç not</label>
                <button type="submit">Gönder</button>
              </form>
            </section>
          } @else {
            <article class="support-empty">Detay görüntülemek için bir ticket seçin.</article>
          }
        </aside>
      </section>
    </section>
  `,
  styles: [`
    .nextsupport-page { display: grid; gap: 22px; }
    .support-metrics { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 14px; }
    .support-metrics article, .support-create, .support-queue, .support-detail { border: 1px solid var(--nl-border); border-radius: 8px; background: var(--nl-surface); box-shadow: var(--nl-shadow); }
    .support-metrics article { padding: 18px; display: grid; gap: 8px; }
    .support-metrics span, label, dt, small, time, .muted { color: var(--nl-muted); font-size: 12px; }
    .support-metrics strong { font-size: 30px; color: var(--nl-secondary); }
    .support-workspace { display: grid; grid-template-columns: 300px minmax(360px, 1fr) 360px; gap: 16px; align-items: start; }
    .support-create, .support-queue, .support-detail { padding: 18px; }
    h2, h3, p { margin: 0; }
    form, .support-create label, .comments form { display: grid; gap: 10px; }
    input, select, textarea { width: 100%; border: 1px solid var(--nl-border); border-radius: 8px; background: var(--nl-soft); color: var(--nl-text); padding: 10px 11px; }
    textarea { resize: vertical; }
    button { border: 0; border-radius: 8px; background: var(--nl-primary); color: #fff; padding: 10px 12px; font-weight: 800; }
    button:disabled { opacity: .55; }
    .support-queue header { display: grid; grid-template-columns: 1fr 220px; gap: 12px; align-items: center; margin-bottom: 14px; }
    .ticket-list { display: grid; gap: 9px; max-height: 650px; overflow: auto; }
    .ticket-row { display: grid; grid-template-columns: 78px 1fr auto; gap: 10px; align-items: center; width: 100%; text-align: left; border: 1px solid var(--nl-border); background: #fff; color: var(--nl-text); }
    .ticket-row.active, .ticket-row:hover { border-color: var(--nl-primary); background: var(--nl-soft); }
    .ticket-row span:nth-child(2) { display: grid; gap: 3px; min-width: 0; }
    .ticket-row b { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .ticket-row em { color: var(--nl-muted); font-size: 12px; font-style: normal; }
    .priority { display: inline-grid; place-items: center; min-height: 28px; border-radius: 7px; font-size: 11px; font-weight: 900; color: #fff; }
    .P1_CRITICAL { background: #dc2626; }
    .P2_HIGH { background: #d97706; }
    .P3_NORMAL { background: var(--nl-primary); }
    .P4_LOW { background: #64748b; }
    .support-detail header { display: grid; gap: 9px; margin-bottom: 14px; }
    .support-detail header .priority { width: 82px; }
    dl { display: grid; gap: 8px; margin: 0 0 14px; }
    dl div { display: grid; grid-template-columns: 110px 1fr; gap: 10px; padding-bottom: 8px; border-bottom: 1px solid var(--nl-border); }
    dd { margin: 0; font-weight: 700; }
    .description { padding: 12px; border-radius: 8px; background: var(--nl-soft); line-height: 1.55; }
    .detail-actions { display: grid; grid-template-columns: 1fr auto; gap: 8px; margin: 14px 0; }
    .comments { display: grid; gap: 10px; }
    .comments article { display: grid; gap: 4px; padding: 10px; border: 1px solid var(--nl-border); border-radius: 8px; }
    .comments article.internal { border-color: var(--nl-warning); background: #fff7ed; }
    .inline { display: flex; align-items: center; gap: 8px; }
    .inline input { width: auto; }
    .support-empty { padding: 24px; border: 1px dashed var(--nl-border); border-radius: 8px; color: var(--nl-muted); text-align: center; }
    @media (max-width: 1180px) {
      .support-workspace { grid-template-columns: 1fr; }
      .support-metrics { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    }
  `]
})
export class NextSupportPageComponent implements OnInit {
  private readonly api = inject(NextSupportService);
  private readonly notify=inject(NextNotifyService);
  readonly evaluationMode=signal(false);
  private readonly route=inject(ActivatedRoute);
  private readonly destroyRef=inject(DestroyRef);
  private readonly i18n=inject(I18nService);
  readonly softwareErrorMode=signal(false);
  readonly contextNotice=signal('');
  private catalogLoaded=false;
  reportText(){const base=SUPPORT_HANDOFF_TEXT[this.i18n.language()];return this.evaluationMode()?{...base,title:NOTIFY_TEXT[this.i18n.language()].help}:base;}
  reportPlaceholder(){const t=this.reportText();return t.steps+':\n1.\n\n'+t.expected+':\n\n'+t.actual+':\n\n'+t.environment+':';}
  applyReportContext(params:ParamMap){
    const module=params.get('module');
    if(!['software-error','software-evaluation'].includes(params.get('kind')??'')||!module)return;
    this.evaluationMode.set(params.get('kind')==='software-evaluation');
    const service=this.services().find(s=>s.code.toLowerCase()===module.toLowerCase());
    if(!service||!this.categories().some(c=>c.code==='TECHNICAL_INCIDENT')){this.contextNotice.set(this.reportText().invalid);return;}
    if((this.draft.title.trim()||this.draft.description.trim())&&this.draft.service!==service.code){this.contextNotice.set(this.reportText().pending);return;}
    this.contextNotice.set('');this.softwareErrorMode.set(true);this.draft.service=service.code;this.draft.category='TECHNICAL_INCIDENT';
  }

  readonly categories = signal<SupportCatalogItem[]>([]);
  readonly services = signal<SupportCatalogItem[]>([]);
  readonly tickets = signal<SupportTicket[]>([]);
  readonly selected = signal<SupportTicketDetail | null>(null);
  readonly loading = signal(false);
  readonly dashboard = signal<{ status: Record<string, number>; priority: Record<string, number>; openCount: number }>({ status: {}, priority: {}, openCount: 0 });

  search = '';
  commentBody = '';
  internalComment = false;
  nextStatus: SupportStatus = 'IN_PROGRESS';
  draft = {
    title: '',
    description: '',
    category: 'TECHNICAL_INCIDENT',
    service: 'NextLife',
    priority: 'P3_NORMAL' as SupportPriority
  };

  readonly openCount = computed(() => this.dashboard().openCount);

  ngOnInit(): void {
    combineLatest([forkJoin({ categories: this.api.categories(), services: this.api.services() }),this.route.queryParamMap]).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(([{categories,services},params])=>{
      this.categories.set(categories);this.services.set(services);
      if(!this.catalogLoaded){this.draft.category=categories[0]?.code??this.draft.category;this.draft.service=services[0]?.code??this.draft.service;this.catalogLoaded=true;}
      this.applyReportContext(params);
    });
    this.route.queryParamMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(params=>{const ticket=params.get('ticket');if(ticket&&/^[A-Za-z0-9-]{1,160}$/.test(ticket))this.select(ticket);});
    this.refresh();
  }

  refresh(): void {
    this.refreshTickets();
    this.api.dashboard().subscribe({
      next: (dashboard) => this.dashboard.set({
        openCount: dashboard.openCount,
        status: Object.fromEntries(dashboard.byStatus.map((item) => [item.status, item.count])),
        priority: Object.fromEntries(dashboard.byPriority.map((item) => [item.priority, item.count]))
      }),
      error: () => this.dashboard.set({ openCount: this.tickets().length, status: {}, priority: {} })
    });
  }

  refreshTickets(): void {
    this.api.tickets({ size: 50, search: this.search || undefined }).subscribe((page) => {
      this.tickets.set(page.items);
      if (!this.route.snapshot.queryParamMap.get('ticket') && !this.selected() && page.items.length) this.select(page.items[0].ticketNo);
    });
  }

  create(): void {
    this.loading.set(true);
    this.api.createTicket(this.draft).subscribe({
      next: (ticket) => {
        this.loading.set(false);
        this.draft.title = '';
        this.draft.description = '';
        this.refreshTickets();
        this.select(ticket.ticketNo);
      },
      error: () => this.loading.set(false)
    });
  }

  select(ticketNo: string): void {
    const id=this.route.snapshot.queryParamMap.get('ticket')===ticketNo ? this.route.snapshot.queryParamMap.get('notification')??undefined : undefined;
    this.api.ticket(ticketNo,id).subscribe({next:(ticket) => {
      this.selected.set(ticket);
      this.nextStatus = ticket.status === 'NEW' ? 'TRIAGE' : ticket.status;
      if(id&&ticket.notificationReceipt)void this.notify.acknowledge(id,ticket.notificationReceipt).catch(()=>this.contextNotice.set(NOTIFY_TEXT[this.i18n.language()].unavailable));
    },error:()=>{this.selected.set(null);this.contextNotice.set(NOTIFY_TEXT[this.i18n.language()].unavailable);}});
  }

  changeStatus(ticketNo: string): void {
    this.api.updateTicket(ticketNo, { status: this.nextStatus }).subscribe(() => {
      this.refreshTickets();
      this.select(ticketNo);
    });
  }

  comment(ticketNo: string): void {
    const body = this.commentBody.trim();
    if (!body) return;
    this.api.addComment(ticketNo, body, this.internalComment).subscribe(() => {
      this.commentBody = '';
      this.internalComment = false;
      this.select(ticketNo);
    });
  }

  statusCount(status: SupportStatus): number {
    return this.dashboard().status[status] ?? 0;
  }

  priorityCount(priority: SupportPriority): number {
    return this.dashboard().priority[priority] ?? 0;
  }

  label(code: string): string {
    return code.replaceAll('_', ' ').toLocaleLowerCase('tr-TR').replace(/(^|\s)\S/g, (letter) => letter.toLocaleUpperCase('tr-TR'));
  }

  priorityLabel(priority: SupportPriority): string {
    return priority.replace('_CRITICAL', '').replace('_HIGH', '').replace('_NORMAL', '').replace('_LOW', '');
  }

  statusLabel(status: SupportStatus): string {
    return this.label(status);
  }
}
