import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';
import {
  NextRoleApplicationAccess,
  NextRoleApplication,
  NextRoleAssignmentRequest,
  NextRoleAuditEvent,
  NextRoleGroupSummary,
  NextRolePermissionMap,
  NextRoleRole,
  NextRoleRoleAssignment,
  NextRoleSummary,
  NextRoleTargetType,
  NextRoleUserSummary
} from './nextrole.models';
import { NextRoleService } from './nextrole.service';

type Tab = 'users' | 'groups' | 'assign' | 'audit';

@Component({
  selector: 'nl-nextrole-page',
  standalone: true,
  imports: [DatePipe, FormsModule],
  template: `
    <section class="nextrole-page">
      <header class="hero">
        <div>
          <p>GÖRSEL YETKİ YÖNETİMİ</p>
          <h1>NextRole</h1>
          <span>Kimin hangi uygulamaya hangi rol, grup veya permission üzerinden eriştiğini tek ekranda görün.</span>
        </div>
        <button type="button" (click)="refresh()">Yenile</button>
      </header>

      @if (summary(); as item) {
        <section class="metrics">
          <article><small>Kullanıcı</small><b>{{ item.userCount.toLocaleString('tr-TR') }}</b></article>
          <article><small>Grup</small><b>{{ item.groupCount }}</b></article>
          <article><small>Rol</small><b>{{ item.roleCount }}</b></article>
          <article class="danger"><small>Riskli Yetki</small><b>{{ item.riskyAssignmentCount }}</b></article>
          <article class="warning"><small>Süreli Yetki</small><b>{{ item.expiringAssignmentCount }}</b></article>
        </section>
      }

      <nav class="tabs">
        <button type="button" [class.active]="tab() === 'users'" (click)="selectTab('users')">Kullanıcı Yetki Haritası</button>
        <button type="button" [class.active]="tab() === 'groups'" (click)="selectTab('groups')">Grup Yetki Haritası</button>
        <button type="button" [class.active]="tab() === 'assign'" (click)="selectTab('assign')">Yetki Ver / Kaldır</button>
        <button type="button" [class.active]="tab() === 'audit'" (click)="selectTab('audit')">Audit</button>
      </nav>

      @if (notice()) {
        <button class="notice" type="button" (click)="notice.set('')">{{ notice() }}</button>
      }

      @if (tab() === 'users') {
        <section class="workspace three">
          <aside class="panel">
            <h2>Kullanıcı Ara</h2>
            <div class="search-row"><input [(ngModel)]="userQuery" placeholder="Kullanıcı adı, ad soyad veya e-posta"><button type="button" (click)="searchUsers()">Ara</button></div>
            <div class="list">
              @for (user of users(); track user.id) {
                <button type="button" [class.active]="selectedUser()?.id === user.id" (click)="selectUser(user)"><b>{{ user.displayName }}</b><span>{{ user.username }} · {{ user.department }}</span></button>
              }
            </div>
          </aside>

          @if (userMap(); as map) {
            <main class="map">
              <article class="profile"><div>{{ initials(map.targetLabel) }}</div><span><small>Kullanıcı</small><h2>{{ map.targetLabel }}</h2><p>{{ map.targetSubtitle }}</p></span></article>
              <section class="panel"><h2>Uygulama Erişimleri</h2><div class="apps">
                @for (app of map.applications; track app.code) {
                  <button type="button" class="app" [class.off]="app.status === 'NO_ACCESS'" [class.selected]="selectedApplication()?.code === app.code" (click)="selectedApplication.set(app)"><i>{{ app.icon }}</i><b>{{ app.name }}</b><small>{{ app.accessLabel }}</small></button>
                }
              </div></section>
              <section class="roles">
                <article class="panel"><h2>Doğrudan Roller</h2>@for (role of map.directRoles; track role.id) {<div class="role direct"><b>{{ role.roleCode }}</b><span>{{ role.roleName }}</span><small>{{ role.sourceLabel }}</small></div>} @empty {<p class="empty">Doğrudan rol yok.</p>}</article>
                <article class="panel"><h2>Grup Üzerinden Gelenler</h2>@for (role of map.inheritedRoles; track role.id) {<div class="role group"><b>{{ role.roleCode }}</b><span>{{ role.roleName }}</span><small>{{ role.sourceLabel }}</small></div>} @empty {<p class="empty">Grup kaynaklı rol yok.</p>}</article>
              </section>
            </main>

            <aside class="panel detail">
              <h2>Yetki Kaynağı</h2>
              @if (selectedApplication(); as app) {
                <h3>{{ app.name }}</h3><p>{{ app.accessLabel }}</p>
                @for (permission of app.permissions; track permission.code) {<div [class]="'source '+permission.source.toLowerCase()"><b>{{ permission.code }}</b><span>{{ permission.sourceLabel }}</span><small>{{ sourceLabel(permission.source) }} · {{ permission.riskLevel }}</small></div>}
                @for (role of app.roles; track role.id) {<div [class]="'source '+role.source.toLowerCase()" [class.risky]="isRisky(role)"><b>{{ role.roleCode }}</b><span>{{ role.sourceLabel }}</span><small>{{ sourceLabel(role.source) }} · {{ role.riskLevel }}</small></div>}
                @if (!app.permissions.length && !app.roles.length) {<p class="empty">Bu uygulama için erişim yok.</p>}
              }
              <div class="legend"><span class="direct-key">Doğrudan</span><span class="group-key">Grup</span><span class="client-key">Client</span><span class="system-key">Sistem</span><span class="risk-key">Riskli</span></div>
              <h2>Riskli Yetkiler</h2>
              @for (risk of map.risks; track risk.id) {<div class="risk"><b>{{ risk.title }}</b><span>{{ risk.description }}</span></div>} @empty {<p class="empty">Riskli yetki yok.</p>}
            </aside>
          }
        </section>
      }

      @if (tab() === 'groups') {
        <section class="workspace two">
          <aside class="panel"><h2>Grup Ağacı</h2><div class="list">@for (group of groups(); track group.id) {<button type="button" [class.active]="selectedGroup()?.id === group.id" (click)="selectGroup(group)"><b>{{ group.path }}</b><span>{{ group.memberCount }} üye · {{ group.description }}</span></button>}</div></aside>
          @if (groupMap(); as map) {<main class="map"><article class="profile group-profile"><div>GR</div><span><small>Grup</small><h2>{{ map.targetLabel }}</h2><p>{{ map.targetSubtitle }}</p></span></article><section class="panel"><h2>Bu Grubun Verdiği Erişimler</h2><div class="apps">@for (app of map.applications; track app.code) {<button type="button" class="app" [class.off]="app.status === 'NO_ACCESS'" [class.selected]="selectedApplication()?.code === app.code" (click)="selectedApplication.set(app)"><i>{{ app.icon }}</i><b>{{ app.name }}</b><small>{{ app.accessLabel }}</small></button>}</div></section>
            @if (selectedApplication(); as app) {<section class="panel"><h2>{{ app.name }} Yetki Kaynakları</h2><div class="source-grid">@for (role of app.roles; track role.id) {<div [class]="'source '+role.source.toLowerCase()" [class.risky]="isRisky(role)"><b>{{ role.roleCode }}</b><span>{{ role.sourceLabel }}</span><small>{{ sourceLabel(role.source) }} · {{ role.riskLevel }}</small></div>} @empty {<p class="empty">Bu uygulama için gruptan gelen yetki yok.</p>}</div></section>}
            <section class="roles"><article class="panel"><h2>Grup Rolleri</h2>@for (role of map.directRoles; track role.id) {<div class="role group" [class.risky-role]="isRisky(role)"><b>{{ role.roleCode }}</b><span>{{ role.roleName }}</span><small>{{ role.description }} · {{ role.riskLevel }}</small></div>} @empty {<p class="empty">Bu gruba bağlı rol yok.</p>}</article><article class="panel warning-box"><h2>Etki Alanı</h2><p>Bu gruba verilen her yetki, gruptaki tüm kullanıcılara yansır. Kritik roller için onay akışı zorunlu olmalıdır.</p></article></section></main>}
        </section>
      }

      @if (tab() === 'assign') {
        <section class="workspace two">
          <article class="panel form"><h2>Görsel Yetki Ver</h2>
            <label>Hedef tipi<select [(ngModel)]="assignmentTargetType" (change)="resetTarget()"><option value="USER">Kullanıcı</option><option value="GROUP">Grup</option></select></label>
            <label>Hedef@if (assignmentTargetType === 'USER') {<select [(ngModel)]="assignmentTargetId" (change)="loadAssignmentTarget()">@for (user of users(); track user.id) {<option [value]="user.id">{{ user.displayName }} · {{ user.username }}</option>}</select>} @else {<select [(ngModel)]="assignmentTargetId" (change)="loadAssignmentTarget()">@for (group of groups(); track group.id) {<option [value]="group.id">{{ group.path }} · {{ group.memberCount }} üye</option>}</select>}</label>
            <label>Uygulama<select [(ngModel)]="assignmentApplication" (change)="syncAssignmentRole()">@for (app of assignmentApplicationOptions(); track app.code) {<option [value]="app.code">{{ app.name }}{{ app.readiness === 'PLANNED' ? ' · Planlandı' : '' }}</option>}</select></label>
            <label>Rol / Yetki<select [(ngModel)]="assignmentRoleCode">@for (role of assignmentRoleOptions(); track role.code) {<option [value]="role.code">{{ role.code }} · {{ role.name }}{{ role.enforcement === 'PLANNED' ? ' · İşlem henüz uygulanmadı' : '' }}</option>}</select></label>
            <label>Süre<select [(ngModel)]="assignmentDuration"><option value="PERMANENT">Süresiz (NextID)</option></select></label>
            <label>Gerekçe <span class="required">zorunlu</span><textarea [(ngModel)]="assignmentReason" rows="4" required placeholder="Bu yetki neden veriliyor?"></textarea></label>
            @if (assignmentTargetType === 'GROUP') {<div class="group-impact"><b>Dikkat: Bu işlem tüm grup üyelerini etkiler.</b><span>{{ selectedAssignmentGroupMemberCount() }} kullanıcı bu yetkiden etkilenebilir.</span></div>}
            <button type="button" class="primary" [disabled]="!assignmentReason.trim() || !assignmentRoleCode" (click)="assign()">Yetkiyi Uygula</button>
          </article>
          <aside class="panel"><h2>İşlem Önizleme</h2><div class="preview"><small>Hedef</small><b>{{ targetLabel() }}</b><span>{{ assignmentTargetType === 'GROUP' ? 'Gruba verilecek; tüm üyeleri etkiler.' : 'Kullanıcıya doğrudan verilecek.' }}</span></div><div class="preview" [class.danger]="isSelectedRoleRisky()"><small>Rol</small><b>{{ assignmentRoleCode }}</b><span>{{ selectedRole()?.approvalRequired ? 'Yüksek riskli rol; kurumun onay sürecini izleyin.' : isSelectedRoleRisky() ? 'Riskli/admin yetki.' : 'Standart erişim seviyesi.' }}</span></div><div class="preview"><small>NextLog Audit</small><b>ROLE_ASSIGNED</b><span>İşlem gerekçesiyle birlikte audit kaydı oluşturulacak.</span></div>
            <h2 class="revoke-title">Mevcut Doğrudan Atamalar</h2>
            @for (role of assignmentMap()?.directRoles ?? []; track role.id) {<div class="revoke-row" [class.risky]="isRisky(role)"><span><b>{{ role.roleCode }}</b><small>{{ role.sourceLabel }} · {{ role.riskLevel }}</small></span><button type="button" (click)="revoke(role)">Kaldır</button></div>} @empty {<p class="empty">Kaldırılabilir doğrudan atama yok.</p>}
          </aside>
        </section>
      }

      @if (tab() === 'audit') {<section class="panel"><h2>Yetki Geçmişi</h2><div class="audit">@for (event of auditEvents(); track event.id) {<article><b>{{ event.action }}</b><span>{{ event.description }}</span><small>{{ event.actorUsername }} → {{ event.targetLabel }} · {{ event.createdAt | date:'dd.MM.yyyy HH:mm' }}</small><em>{{ event.reason }}</em></article>}</div></section>}
    </section>
  `,
  styles: [`
    .nextrole-page{display:grid;gap:20px;padding:28px;max-width:1680px;margin:auto}.hero{display:flex;justify-content:space-between;gap:20px;align-items:center;padding:30px;border-radius:24px;color:#fff;background:linear-gradient(120deg,#10233f,#0b8f94);box-shadow:var(--nl-shadow)}.hero p{margin:0 0 8px;font-size:11px;font-weight:900;letter-spacing:.16em;color:#9af0e8}.hero h1{margin:0;font-size:36px}.hero span{display:block;margin-top:8px;color:#ddfffb}.hero button,.search-row button,.primary{border:0;border-radius:12px;padding:12px 18px;background:#fff;color:#087f86;font-weight:900}.metrics{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:14px}.metrics article,.panel,.profile{border:1px solid var(--nl-border);border-radius:20px;background:var(--nl-surface);box-shadow:var(--nl-shadow)}.metrics article{padding:18px}.metrics small,.profile small,.preview small{display:block;color:var(--nl-muted);font-size:12px}.metrics b{display:block;margin-top:6px;font-size:30px}.danger b,.risk b{color:#dc2626}.warning b{color:#d97706}.tabs{display:flex;gap:6px;padding:5px;border:1px solid var(--nl-border);border-radius:14px;background:var(--nl-surface);overflow:auto}.tabs button{border:0;border-radius:10px;padding:11px 16px;background:transparent;color:var(--nl-muted);font-weight:800;white-space:nowrap}.tabs button.active{background:var(--nl-primary);color:#fff}.notice{text-align:left;border:1px solid #bfdbfe;border-left:5px solid #2563eb;border-radius:14px;background:#eff6ff;color:#1e40af;padding:14px 16px;font-weight:800}.workspace{display:grid;gap:18px;align-items:start}.three{grid-template-columns:320px minmax(0,1fr) 360px}.two{grid-template-columns:360px minmax(0,1fr)}.panel{padding:20px}.panel h2{margin:0 0 14px;font-size:18px}.search-row{display:flex;gap:8px}input,select,textarea{width:100%;box-sizing:border-box;border:1px solid var(--nl-border);border-radius:12px;padding:12px;background:#fff;color:var(--nl-text);font:inherit}.list{display:grid;gap:8px;margin-top:14px}.list button{text-align:left;border:1px solid var(--nl-border);border-radius:14px;padding:13px;background:#fff;color:var(--nl-text)}.list button.active{border-color:var(--nl-primary);box-shadow:0 0 0 3px rgba(11,143,148,.12)}.list b,.list span{display:block}.list span,.role span,.source span,.risk span,.preview span,.audit span{margin-top:4px;color:var(--nl-muted);font-size:12px}.map{display:grid;gap:18px}.profile{display:flex;gap:16px;align-items:center;padding:20px}.profile>div{display:grid;place-items:center;width:58px;height:58px;border-radius:18px;background:#e0f7f5;color:#087f86;font-weight:900}.group-profile>div{background:#ede9fe;color:#6d28d9}.profile h2{margin:2px 0;font-size:24px}.profile p{margin:0;color:var(--nl-muted)}.apps,.source-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px}.app{display:grid;gap:8px;min-height:120px;text-align:left;border:1px solid var(--nl-border);border-radius:18px;padding:16px;background:#fff;color:var(--nl-text)}.app.selected{border-color:var(--nl-primary);box-shadow:0 0 0 3px rgba(11,143,148,.13)}.app i{display:grid;place-items:center;width:42px;height:42px;border-radius:14px;background:#e0f2fe;color:#0369a1;font-style:normal;font-weight:900}.app.off{opacity:.55;background:#f8fafc}.roles{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}.role,.source,.risk,.preview,.audit article{display:grid;gap:4px;border:1px solid var(--nl-border);border-radius:14px;padding:13px;background:#fff}.role{margin-top:9px}.role.direct,.source.direct{border-left:5px solid #7c3aed}.role.group,.source.group{border-left:5px solid #2563eb}.source.client{border-left:5px solid #0891b2}.source.system{border-left:5px solid #475569}.source.risky,.risk,.preview.danger,.risky-role{border-left:5px solid #dc2626;background:#fff7f7}.legend{display:flex;flex-wrap:wrap;gap:6px;margin:16px 0}.legend span{padding:5px 8px;border-radius:99px;background:var(--nl-soft);font-size:10px;font-weight:900}.direct-key{color:#7c3aed}.group-key{color:#2563eb}.client-key{color:#0891b2}.system-key{color:#475569}.risk-key{color:#dc2626}.detail{position:sticky;top:18px}.empty{color:var(--nl-muted)}.warning-box,.group-impact{background:#fff7ed;border:1px solid #fed7aa}.form{display:grid;gap:13px}.form label{display:grid;gap:6px;font-weight:800}.required{color:#dc2626;font-size:11px}.group-impact{display:grid;gap:4px;border-radius:13px;padding:13px;color:#9a3412}.group-impact span{font-size:12px}.primary{background:var(--nl-primary);color:#fff}.primary:disabled{cursor:not-allowed;opacity:.5}.revoke-title{margin-top:22px!important}.revoke-row{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:8px;padding:11px;border:1px solid var(--nl-border);border-radius:12px}.revoke-row span{display:grid;gap:3px}.revoke-row small{color:var(--nl-muted)}.revoke-row button{border:1px solid #fecaca;border-radius:9px;padding:7px 10px;background:#fff1f2;color:#b91c1c;font-weight:800}.audit{display:grid;gap:10px}.audit em{font-size:12px;color:#475569}@media (max-width:1200px){.three,.two{grid-template-columns:1fr}.metrics{grid-template-columns:repeat(2,minmax(0,1fr))}.detail{position:static}}@media (max-width:720px){.nextrole-page{padding:16px}.hero{align-items:flex-start;flex-direction:column}.metrics,.roles{grid-template-columns:1fr}}
  `]
})
export class NextRolePageComponent implements OnInit {
  private readonly nextrole = inject(NextRoleService);

  readonly tab = signal<Tab>('users');
  readonly summary = signal<NextRoleSummary | null>(null);
  readonly users = signal<NextRoleUserSummary[]>([]);
  readonly groups = signal<NextRoleGroupSummary[]>([]);
  readonly roles = signal<NextRoleRole[]>([]);
  readonly applications = signal<NextRoleApplication[]>([]);
  readonly auditEvents = signal<NextRoleAuditEvent[]>([]);
  readonly selectedUser = signal<NextRoleUserSummary | null>(null);
  readonly selectedGroup = signal<NextRoleGroupSummary | null>(null);
  readonly userMap = signal<NextRolePermissionMap | null>(null);
  readonly groupMap = signal<NextRolePermissionMap | null>(null);
  readonly assignmentMap = signal<NextRolePermissionMap | null>(null);
  readonly selectedApplication = signal<NextRoleApplicationAccess | null>(null);
  readonly notice = signal('');

  userQuery = '';
  assignmentTargetType: NextRoleTargetType = 'USER';
  assignmentTargetId = '';
  assignmentApplication = 'nextrole';
  assignmentRoleCode = 'NEXTROLE_ACCESS_MANAGER';
  assignmentDuration: NextRoleAssignmentRequest['duration'] = 'PERMANENT';
  assignmentReason = '';

  ngOnInit(): void { this.refresh(); }

  refresh(): void {
    forkJoin({ summary: this.nextrole.summary(), users: this.nextrole.searchUsers(this.userQuery), groups: this.nextrole.groups(), roles: this.nextrole.roles(), applications: this.nextrole.applications(), auditEvents: this.nextrole.auditEvents() })
      .subscribe(({ summary, users, groups, roles, applications, auditEvents }) => {
        this.summary.set(summary); this.users.set(users); this.groups.set(groups); this.roles.set(roles); this.applications.set(applications); this.auditEvents.set(auditEvents);
        if (!roles.some((role) => role.applicationCode === this.assignmentApplication)) {
          this.assignmentApplication = roles[0]?.applicationCode ?? applications[0]?.code ?? '';
        }
        this.syncAssignmentRole();
        this.assignmentTargetId ||= users[0]?.id ?? groups[0]?.id ?? '';
        if (!this.selectedUser() && users.length) this.selectUser(users[0]);
        if (!this.selectedGroup() && groups.length) this.selectGroup(groups[0]);
        this.loadAssignmentTarget();
      });
  }

  searchUsers(): void { this.nextrole.searchUsers(this.userQuery).subscribe((users) => { this.users.set(users); if (users.length) this.selectUser(users[0]); }); }

  selectTab(tab: Tab): void {
    this.tab.set(tab);
    const map = tab === 'groups' ? this.groupMap() : tab === 'users' ? this.userMap() : null;
    if (map) this.selectedApplication.set(map.applications.find((app) => app.status === 'ACTIVE') ?? map.applications[0] ?? null);
  }

  selectUser(user: NextRoleUserSummary): void {
    this.selectedUser.set(user);
    this.nextrole.userPermissionMap(user.id).subscribe((map) => { this.userMap.set(map); this.selectedApplication.set(map.applications.find((app) => app.status === 'ACTIVE') ?? map.applications[0] ?? null); if (this.assignmentTargetType === 'USER') this.assignmentTargetId = user.id; });
  }

  selectGroup(group: NextRoleGroupSummary): void {
    this.selectedGroup.set(group);
    this.nextrole.groupPermissionMap(group.id).subscribe((map) => {
      this.groupMap.set(map);
      if (this.tab() === 'groups') {
        this.selectedApplication.set(map.applications.find((app) => app.status === 'ACTIVE') ?? map.applications[0] ?? null);
      }
      if (this.assignmentTargetType === 'GROUP') this.assignmentTargetId = group.id;
    });
  }

  resetTarget(): void {
    this.assignmentTargetId = this.assignmentTargetType === 'USER' ? this.users()[0]?.id ?? '' : this.groups()[0]?.id ?? '';
    this.loadAssignmentTarget();
  }

  loadAssignmentTarget(): void {
    if (!this.assignmentTargetId) {
      this.assignmentMap.set(null);
      return;
    }
    const request = this.assignmentTargetType === 'USER'
      ? this.nextrole.userPermissionMap(this.assignmentTargetId)
      : this.nextrole.groupPermissionMap(this.assignmentTargetId);
    request.subscribe((map) => this.assignmentMap.set(map));
  }

  assign(): void {
    if (!this.assignmentReason.trim()) { this.notice.set('Gerekçe zorunlu. Yetki değişikliği gerekçesiz yapılamaz.'); return; }
    const request: NextRoleAssignmentRequest = { targetType: this.assignmentTargetType, targetId: this.assignmentTargetId, targetLabel: this.targetLabel(), applicationCode: this.assignmentApplication, roleCode: this.assignmentRoleCode, duration: this.assignmentDuration, reason: this.assignmentReason.trim() };
    this.nextrole.assign(request).subscribe((result) => {
      this.notice.set(`${result.auditEvent.description} NextLog audit kaydı için hazırlandı.`);
      this.assignmentReason = '';
      this.reloadAfterAssignment();
    });
  }

  revoke(role: NextRoleRoleAssignment): void {
    const reason = window.prompt(`${role.roleCode} rolünü kaldırma gerekçesi`);
    if (!reason?.trim()) {
      this.notice.set('Yetki kaldırma gerekçesi zorunludur.');
      return;
    }
    this.nextrole.revoke(role.id, reason.trim()).subscribe((result) => {
      this.notice.set(`${result.auditEvent.description} NextLog audit kaydı için hazırlandı.`);
      this.reloadAfterAssignment();
    });
  }

  targetLabel(): string {
    if (this.assignmentTargetType === 'USER') { const user = this.users().find((item) => item.id === this.assignmentTargetId); return user ? `${user.displayName} (${user.username})` : 'Kullanıcı seçilmedi'; }
    const group = this.groups().find((item) => item.id === this.assignmentTargetId); return group ? `${group.path} (${group.memberCount} üye)` : 'Grup seçilmedi';
  }

  initials(value: string): string { return value.split(' ').filter(Boolean).slice(0, 2).map((part) => part[0]?.toUpperCase()).join('') || 'NX'; }
  isRisky(role: NextRoleRoleAssignment): boolean { return role.riskLevel === 'HIGH' || role.riskLevel === 'CRITICAL'; }
  selectedRole(): NextRoleRole | undefined { return this.roles().find((item) => item.code === this.assignmentRoleCode); }
  assignmentApplicationOptions(): NextRoleApplication[] {
    return this.applications().filter((app) =>
      this.roles().some((role) => role.applicationCode === app.code)
    );
  }
  assignmentRoleOptions(): NextRoleRole[] {
    return this.roles().filter((role) => role.applicationCode === this.assignmentApplication);
  }
  syncAssignmentRole(): void {
    const options = this.assignmentRoleOptions();
    if (!options.some((role) => role.code === this.assignmentRoleCode)) this.assignmentRoleCode = options[0]?.code ?? '';
  }
  isSelectedRoleRisky(): boolean { const role = this.selectedRole(); return role ? role.riskLevel === 'HIGH' || role.riskLevel === 'CRITICAL' : false; }
  selectedAssignmentGroupMemberCount(): number { return this.groups().find((item) => item.id === this.assignmentTargetId)?.memberCount ?? 0; }
  sourceLabel(source: NextRoleRoleAssignment['source']): string {
    return { DIRECT: 'Doğrudan', GROUP: 'Grup üzerinden', CLIENT: 'Client rolü', SYSTEM: 'Sistem rolü' }[source];
  }

  private reloadAfterAssignment(): void {
    this.loadAssignmentTarget();
    const user = this.selectedUser();
    const group = this.selectedGroup();
    if (user) this.selectUser(user);
    if (group) this.selectGroup(group);
    this.nextrole.auditEvents().subscribe((events) => this.auditEvents.set(events));
    this.nextrole.summary().subscribe((summary) => this.summary.set(summary));
  }
}
