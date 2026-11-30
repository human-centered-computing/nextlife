import { describe, expect, it } from 'vitest';
import { mapNextLifeToken } from './auth.service';

describe('mapNextLifeToken', () => {
  it('maps NextID profile, groups and administrative roles', () => {
    const user = mapNextLifeToken({
      sub: 'user-1',
      preferred_username: 'murat',
      name: 'Murat Delen',
      email: 'murat@example.edu.tr',
      groups: ['/system/admins'],
      realm_access: { roles: ['NEXTID_ADMIN', 'NEXTID_USER'] },
      resource_access: {
        nexttask: { roles: ['VIEW_REPORTS'] }
      }
    });

    expect(user.displayName).toBe('Murat Delen');
    expect(user.groups).toContain('/system/admins');
    expect(user.roles).toContain('nextlife.admin');
    expect(user.roles).toContain('nextid.view');
    expect(user.roles).toContain('nextrole.view');
    expect(user.roles).toContain('nexttask.view');
    expect(user.roles).toContain('nexttask.view_reports');
  });

  it('maps application groups to application visibility permissions', () => {
    const user = mapNextLifeToken({
      sub: 'user-2',
      groups: ['/apps/nextvote/viewers', '/affiliations/students'],
      realm_access: { roles: ['NEXTID_USER'] }
    });

    expect(user.roles).toContain('nextvote.view');
    expect(user.roles).not.toContain('nexttask.view');
  });

  it('keeps NextLog realm permissions available to route and API guards', () => {
    const user = mapNextLifeToken({
      sub: 'user-3',
      preferred_username: 'nextlog-admin',
      realm_access: {
        roles: [
          'nextlog.view',
          'nextlog.audit.view',
          'nextlog.incident.view',
          'nextlog.incident.manage',
          'nextlog.security.view',
          'nextlog.admin'
        ]
      }
    });

    expect(user.roles).toContain('nextlog.view');
    expect(user.roles).toContain('nextlog.audit.view');
    expect(user.roles).toContain('nextlog.incident.manage');
    expect(user.roles).toContain('nextlog.security.view');
    expect(user.roles).toContain('nextlog.admin');
  });
});
