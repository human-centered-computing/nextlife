import { Injectable, inject } from '@angular/core';
import { Observable, of } from 'rxjs';
import { APP_CONFIG } from '../../core/config/app-config';
import { ApiClient } from '../../core/http/api-client.service';
import {
  NextRoleApplication,
  NextRoleApplicationAccess,
  NextRoleAssignmentRequest,
  NextRoleAssignmentResult,
  NextRoleAuditEvent,
  NextRoleGroupSummary,
  NextRolePermissionItem,
  NextRolePermissionMap,
  NextRoleRevokeResult,
  NextRoleRole,
  NextRoleRoleAssignment,
  NextRoleSummary,
  NextRoleTargetType,
  NextRoleUserSummary
} from './nextrole.models';

const now = () => new Date();
const iso = (daysOffset = 0) => new Date(now().getTime() + daysOffset * 86_400_000).toISOString();

const users: NextRoleUserSummary[] = [
  {
    id: 'user-adminuser',
    username: 'adminuser',
    displayName: 'Admin User',
    email: 'admin@example.invalid',
    department: 'Bilgi İşlem Daire Başkanlığı',
    title: 'Sistem Yöneticisi',
    groups: ['/system/admins', '/apps/nextlog']
  },
  {
    id: 'user-demo',
    username: 'demo.user',
    displayName: 'Demo User',
    email: 'demo.user@example.invalid',
    department: 'NextLife Platform Ekibi',
    title: 'Bilgisayar Mühendisi',
    groups: ['/system/superadmins', '/system/developers', '/apps/nextdeveloper']
  },
  {
    id: 'user-auditor',
    username: 'denetci',
    displayName: 'Denetçi Kullanıcı',
    email: 'auditor@example.invalid',
    department: 'İç Denetim',
    title: 'Denetçi',
    groups: ['/system/auditors', '/apps/nextlog']
  }
];

const groups: NextRoleGroupSummary[] = [
  { id: 'group-superadmins', path: '/system/superadmins', name: 'Super Admins', description: 'Tüm NextLife platformunu yönetir.', memberCount: 1 },
  { id: 'group-admins', path: '/system/admins', name: 'Admins', description: 'Kullanıcı, rol ve uygulama erişimlerini yönetir.', memberCount: 4 },
  { id: 'group-developers', path: '/system/developers', name: 'Developers', description: 'Geliştirici portalı ve sistem hata kayıtlarını görür.', memberCount: 6 },
  { id: 'group-auditors', path: '/system/auditors', name: 'Auditors', description: 'Denetim ve güvenlik kayıtlarını izler.', memberCount: 3 },
  { id: 'group-nextlog', path: '/apps/nextlog', name: 'NextLog Users', description: 'NextLog uygulama erişimi verir.', memberCount: 12 },
  { id: 'group-nextform', path: '/apps/nextform', name: 'NextForm Users', description: 'NextForm uygulama erişimi verir.', memberCount: 28 },
  { id: 'group-nextdeveloper', path: '/apps/nextdeveloper', name: 'NextDeveloper Users', description: 'Geliştirici portalı erişimi verir.', memberCount: 5 }
];

const roleCatalog: NextRoleRole[] = [
  { code: 'NEXTLIFE_ADMIN', name: 'NextLife Platform Yöneticisi', description: 'Tüm NextLife uygulamalarında yönetici erişimi sağlar.', applicationCode: 'nextlife', applicationName: 'NextLife', riskLevel: 'CRITICAL', approvalRequired: true },
  { code: 'NEXTID_ADMIN', name: 'NextID Admin', description: 'NextID kullanıcı ve kimlik yönetimi ekranlarına erişir.', applicationCode: 'nextid', applicationName: 'NextID', riskLevel: 'HIGH', approvalRequired: true },
  { code: 'NEXTROLE_ACCESS_MANAGER', name: 'NextRole Yetki Yöneticisi', description: 'Rol, grup ve uygulama yetkilerini yönetir.', applicationCode: 'nextrole', applicationName: 'NextRole', riskLevel: 'HIGH', approvalRequired: true },
  { code: 'NEXTLOG_AUDITOR', name: 'NextLog Denetçi', description: 'Audit ve güvenlik kayıtlarını görüntüler.', applicationCode: 'nextlog', applicationName: 'NextLog', riskLevel: 'MEDIUM', approvalRequired: false },
  { code: 'NEXTDEVELOPER_USER', name: 'NextDeveloper Kullanıcısı', description: 'Servis kataloğu ve geliştirici araçlarını görüntüler.', applicationCode: 'nextdeveloper', applicationName: 'NextDeveloper', riskLevel: 'LOW', approvalRequired: false },
  { code: 'NEXTFORM_USER', name: 'NextForm Kullanıcısı', description: 'Form ve veri toplama ekranlarını kullanır.', applicationCode: 'nextform', applicationName: 'NextForm', riskLevel: 'LOW', approvalRequired: false }
];

const applications: NextRoleApplication[] = [
  { code: 'nextid', name: 'NextID', icon: 'ID' },
  { code: 'nextrole', name: 'NextRole', icon: 'RL' },
  { code: 'nextlog', name: 'NextLog', icon: 'LG' },
  { code: 'nextform', name: 'NextForm', icon: 'FM' },
  { code: 'nextdeveloper', name: 'NextDeveloper', icon: 'DV' },
  { code: 'nextdocs', name: 'NextDocs', icon: 'DC' }
];

const permissionCatalog: NextRolePermissionItem[] = [
  { code: 'nextid.view', name: 'NextID görüntüle', description: 'NextID modülünü açabilir.', applicationCode: 'nextid', source: 'GROUP', sourceLabel: '/system/admins', riskLevel: 'MEDIUM' },
  { code: 'nextrole.view', name: 'NextRole görüntüle', description: 'NextRole modülünü açabilir.', applicationCode: 'nextrole', source: 'DIRECT', sourceLabel: 'NEXTROLE_ACCESS_MANAGER', riskLevel: 'HIGH' },
  { code: 'nextrole.assignment.assign', name: 'Yetki ata', description: 'Kullanıcı veya gruba rol atayabilir.', applicationCode: 'nextrole', source: 'DIRECT', sourceLabel: 'NEXTROLE_ACCESS_MANAGER', riskLevel: 'HIGH' },
  { code: 'nextlog.view', name: 'NextLog görüntüle', description: 'Merkezi log ve audit kayıtlarını görüntüler.', applicationCode: 'nextlog', source: 'GROUP', sourceLabel: '/apps/nextlog', riskLevel: 'MEDIUM' },
  { code: 'nextdeveloper.view', name: 'NextDeveloper görüntüle', description: 'Geliştirici portalını açabilir.', applicationCode: 'nextdeveloper', source: 'GROUP', sourceLabel: '/apps/nextdeveloper', riskLevel: 'LOW' },
  { code: 'nextform.view', name: 'NextForm görüntüle', description: 'Form modülünü açabilir.', applicationCode: 'nextform', source: 'GROUP', sourceLabel: '/apps/nextform', riskLevel: 'LOW' }
];

interface MockAssignment {
  id: string;
  targetType: NextRoleTargetType;
  targetId: string;
  roleCode: string;
  source: NextRoleRoleAssignment['source'];
  sourceLabel: string;
  assignedAt: string;
  expiresAt?: string;
}

const assignments: MockAssignment[] = [
  { id: 'assignment-demo-nextlife', targetType: 'USER', targetId: 'user-demo', roleCode: 'NEXTLIFE_ADMIN', source: 'DIRECT', sourceLabel: 'Doğrudan rol', assignedAt: iso(-20) },
  { id: 'assignment-demo-nextrole', targetType: 'USER', targetId: 'user-demo', roleCode: 'NEXTROLE_ACCESS_MANAGER', source: 'DIRECT', sourceLabel: 'Doğrudan rol', assignedAt: iso(-7) },
  { id: 'assignment-admin-nextrole', targetType: 'USER', targetId: 'user-adminuser', roleCode: 'NEXTROLE_ACCESS_MANAGER', source: 'DIRECT', sourceLabel: 'Doğrudan rol', assignedAt: iso(-4) },
  { id: 'assignment-group-admin', targetType: 'GROUP', targetId: 'group-admins', roleCode: 'NEXTID_ADMIN', source: 'GROUP', sourceLabel: '/system/admins', assignedAt: iso(-12) },
  { id: 'assignment-group-auditor', targetType: 'GROUP', targetId: 'group-auditors', roleCode: 'NEXTLOG_AUDITOR', source: 'GROUP', sourceLabel: '/system/auditors', assignedAt: iso(-14) },
  { id: 'assignment-group-nextlog', targetType: 'GROUP', targetId: 'group-nextlog', roleCode: 'NEXTLOG_AUDITOR', source: 'GROUP', sourceLabel: '/apps/nextlog', assignedAt: iso(-10) },
  { id: 'assignment-group-developer', targetType: 'GROUP', targetId: 'group-nextdeveloper', roleCode: 'NEXTDEVELOPER_USER', source: 'GROUP', sourceLabel: '/apps/nextdeveloper', assignedAt: iso(-4), expiresAt: iso(26) },
  { id: 'assignment-group-form', targetType: 'GROUP', targetId: 'group-nextform', roleCode: 'NEXTFORM_USER', source: 'GROUP', sourceLabel: '/apps/nextform', assignedAt: iso(-2) }
];

const auditEvents: NextRoleAuditEvent[] = [
  { id: 'audit-1', action: 'ROLE_ASSIGNED', actorUsername: 'adminuser', targetLabel: 'demo.user', description: 'NEXTROLE_ACCESS_MANAGER rolü verildi.', createdAt: iso(-7), reason: 'NextRole yönetim çalışmaları' },
  { id: 'audit-2', action: 'GROUP_MEMBER_ADDED', actorUsername: 'adminuser', targetLabel: 'denetci', description: '/system/auditors grubuna eklendi.', createdAt: iso(-3), reason: 'Denetim görevlendirmesi' },
  { id: 'audit-3', action: 'ROLE_REVOKED', actorUsername: 'demo.user', targetLabel: 'gecici.user', description: 'NEXTID_ADMIN rolü kaldırıldı.', createdAt: iso(-1), reason: 'Geçici görev tamamlandı' }
];

@Injectable({ providedIn: 'root' })
export class NextRoleService {
  private readonly api = inject(ApiClient);
  private readonly config = inject(APP_CONFIG);
  private readonly root = 'nextrole';

  summary(): Observable<NextRoleSummary> {
    if (!this.mockMode) return this.api.get(`${this.root}/summary`);
    return of({
      userCount: 15432,
      groupCount: groups.length,
      roleCount: roleCatalog.length,
      riskyAssignmentCount: assignments.filter((assignment) => this.isRisky(assignment.roleCode)).length,
      expiringAssignmentCount: assignments.filter((assignment) => Boolean(assignment.expiresAt)).length,
      lastSyncAt: iso()
    });
  }

  searchUsers(query: string): Observable<NextRoleUserSummary[]> {
    if (!this.mockMode) return this.api.get(`${this.root}/users/search`, { params: { query } });
    const normalized = query.trim().toLowerCase();
    if (!normalized) return of(users);
    return of(users.filter((user) =>
      user.username.toLowerCase().includes(normalized)
      || user.displayName.toLowerCase().includes(normalized)
      || user.email.toLowerCase().includes(normalized)
    ));
  }

  userPermissionMap(userId: string): Observable<NextRolePermissionMap> {
    if (!this.mockMode) return this.api.get(`${this.root}/users/${userId}/permission-map`);
    const user = users.find((item) => item.id === userId) ?? users[0];
    const directRoles = assignments
      .filter((assignment) => assignment.targetType === 'USER' && assignment.targetId === user.id)
      .map((assignment) => this.toRoleAssignment(assignment));
    const inheritedRoles = groups
      .filter((group) => user.groups.includes(group.path))
      .flatMap((group) => assignments
        .filter((assignment) => assignment.targetType === 'GROUP' && assignment.targetId === group.id)
        .map((assignment) => this.toRoleAssignment(assignment)));
    return of(this.buildMap({
      targetType: 'USER',
      targetId: user.id,
      targetLabel: user.displayName,
      targetSubtitle: `${user.username} · ${user.department}`,
      directRoles,
      inheritedRoles
    }));
  }

  groups(): Observable<NextRoleGroupSummary[]> {
    if (!this.mockMode) return this.api.get(`${this.root}/groups`);
    return of(groups);
  }

  groupPermissionMap(groupId: string): Observable<NextRolePermissionMap> {
    if (!this.mockMode) return this.api.get(`${this.root}/groups/${groupId}/permission-map`);
    const group = groups.find((item) => item.id === groupId) ?? groups[0];
    const directRoles = assignments
      .filter((assignment) => assignment.targetType === 'GROUP' && assignment.targetId === group.id)
      .map((assignment) => this.toRoleAssignment(assignment));
    return of(this.buildMap({
      targetType: 'GROUP',
      targetId: group.id,
      targetLabel: group.path,
      targetSubtitle: `${group.memberCount} üye · ${group.description}`,
      directRoles,
      inheritedRoles: []
    }));
  }

  roles(): Observable<NextRoleRole[]> {
    if (!this.mockMode) return this.api.get(`${this.root}/roles`);
    return of(roleCatalog);
  }

  applications(): Observable<NextRoleApplication[]> {
    if (!this.mockMode) return this.api.get(`${this.root}/applications`);
    return of(applications);
  }

  assign(request: NextRoleAssignmentRequest): Observable<NextRoleAssignmentResult> {
    if (!this.mockMode) return this.api.post(`${this.root}/assignments`, request);
    const role = this.roleByCode(request.roleCode);
    const assignment: MockAssignment = {
      id: `assignment-${Date.now()}`,
      targetType: request.targetType,
      targetId: request.targetId,
      roleCode: request.roleCode,
      source: request.targetType === 'GROUP' ? 'GROUP' : 'DIRECT',
      sourceLabel: request.targetType === 'GROUP'
        ? groups.find((group) => group.id === request.targetId)?.path ?? request.targetLabel
        : 'Doğrudan rol',
      assignedAt: iso(),
      expiresAt: this.expiresAt(request.duration)
    };
    assignments.push(assignment);
    const auditEvent = this.addAudit('ROLE_ASSIGNED', request.targetLabel, `${role.code} rolü atandı.`, request.reason);
    return of({ assignment: this.toRoleAssignment(assignment), auditEvent });
  }

  revoke(assignmentId: string, reason: string): Observable<NextRoleRevokeResult> {
    if (!this.mockMode) {
      return this.api.delete(`${this.root}/assignments/${assignmentId}`, { params: { reason } });
    }
    const index = assignments.findIndex((assignment) => assignment.id === assignmentId);
    const assignment = index >= 0 ? assignments.splice(index, 1)[0] : undefined;
    const role = assignment ? this.roleByCode(assignment.roleCode) : undefined;
    const auditEvent = this.addAudit(
      'ROLE_REVOKED',
      assignment ? this.targetLabel(assignment.targetType, assignment.targetId) : assignmentId,
      `${role?.code ?? assignmentId} rolü kaldırıldı.`,
      reason
    );
    return of({ assignmentId, auditEvent });
  }

  auditEvents(): Observable<NextRoleAuditEvent[]> {
    if (!this.mockMode) return this.api.get(`${this.root}/audit-events`);
    return of(auditEvents.slice(0, 20));
  }

  private get mockMode(): boolean {
    return this.config.features.nextRoleMock;
  }

  private buildMap(input: {
    targetType: NextRoleTargetType;
    targetId: string;
    targetLabel: string;
    targetSubtitle: string;
    directRoles: NextRoleRoleAssignment[];
    inheritedRoles: NextRoleRoleAssignment[];
  }): NextRolePermissionMap {
    const roles = [...input.directRoles, ...input.inheritedRoles];
    const effectivePermissions = this.permissionsForRoles(roles);
    const appAccess: NextRoleApplicationAccess[] = applications.map((application) => {
      const appRoles = roles.filter((role) => role.applicationCode === application.code || role.applicationCode === 'nextlife');
      const appPermissions = effectivePermissions.filter((permission) => permission.applicationCode === application.code);
      const status = appRoles.length || appPermissions.length ? 'ACTIVE' : 'NO_ACCESS';
      return {
        ...application,
        status,
        accessLabel: status === 'ACTIVE' ? this.accessLabel(appRoles, appPermissions) : 'Erişim yok',
        permissions: appPermissions,
        roles: appRoles
      };
    });
    return {
      ...input,
      applications: appAccess,
      effectivePermissions,
      risks: roles
        .filter((role) => role.riskLevel === 'HIGH' || role.riskLevel === 'CRITICAL')
        .map((role) => ({
          id: `risk-${role.id}`,
          title: role.roleName,
          description: `${role.roleCode} rolü yüksek yetki verir. Kaynak: ${role.sourceLabel}`,
          level: role.riskLevel,
          sourceLabel: role.sourceLabel
        })),
      auditEvents
    };
  }

  private toRoleAssignment(assignment: MockAssignment): NextRoleRoleAssignment {
    const role = this.roleByCode(assignment.roleCode);
    return {
      id: assignment.id,
      roleCode: role.code,
      roleName: role.name,
      description: role.description,
      source: assignment.source,
      sourceLabel: assignment.sourceLabel,
      applicationCode: role.applicationCode,
      applicationName: role.applicationName,
      assignedAt: assignment.assignedAt,
      expiresAt: assignment.expiresAt,
      riskLevel: role.riskLevel,
      approvalRequired: role.approvalRequired
    };
  }

  private permissionsForRoles(roles: NextRoleRoleAssignment[]): NextRolePermissionItem[] {
    return permissionCatalog.filter((permission) =>
      roles.some((role) => role.applicationCode === permission.applicationCode || role.applicationCode === 'nextlife')
    );
  }

  private roleByCode(code: string): NextRoleRole {
    return roleCatalog.find((role) => role.code === code) ?? roleCatalog[0];
  }

  private isRisky(roleCode: string): boolean {
    const role = this.roleByCode(roleCode);
    return role.riskLevel === 'HIGH' || role.riskLevel === 'CRITICAL';
  }

  private expiresAt(duration: NextRoleAssignmentRequest['duration']): string | undefined {
    const days = { PERMANENT: 0, ONE_DAY: 1, SEVEN_DAYS: 7, THIRTY_DAYS: 30 }[duration];
    return days ? iso(days) : undefined;
  }

  private targetLabel(type: NextRoleTargetType, id: string): string {
    if (type === 'USER') return users.find((user) => user.id === id)?.username ?? id;
    return groups.find((group) => group.id === id)?.path ?? id;
  }

  private addAudit(action: string, targetLabel: string, description: string, reason: string): NextRoleAuditEvent {
    const event: NextRoleAuditEvent = {
      id: `audit-${Date.now()}`,
      action,
      actorUsername: 'current-user',
      targetLabel,
      description,
      createdAt: iso(),
      reason
    };
    auditEvents.unshift(event);
    return event;
  }

  private accessLabel(roles: NextRoleRoleAssignment[], permissions: NextRolePermissionItem[]): string {
    if (roles.some((role) => role.riskLevel === 'CRITICAL' || role.roleCode.includes('ADMIN'))) return 'Yönetici erişimi';
    if (permissions.length > 1) return 'Çoklu yetki';
    if (permissions.length === 1) return permissions[0].name;
    return roles[0]?.roleName ?? 'Aktif erişim';
  }
}
