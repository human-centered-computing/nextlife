import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { beforeEach, describe, expect, it } from 'vitest';
import { APP_CONFIG, NextLifeAppConfig } from '../../core/config/app-config';
import { ApiClient } from '../../core/http/api-client.service';
import { NextRoleService } from './nextrole.service';

describe('NextRoleService', () => {
  let service: NextRoleService;

  beforeEach(() => {
    const config: NextLifeAppConfig = {
      appName: 'NextLife',
      production: false,
      apiBaseUrl: '/api',
      auth: {
        url: 'https://login.harran.edu.tr',
        realm: 'harranuniversity',
        clientId: 'nextlife-web'
      },
      features: {
        localUser: false,
        globalSearch: true,
        nextRoleMock: true
      }
    };

    TestBed.configureTestingModule({
      providers: [
        NextRoleService,
        { provide: APP_CONFIG, useValue: config },
        { provide: ApiClient, useValue: {} }
      ]
    });
    service = TestBed.inject(NextRoleService);
  });

  it('builds direct and inherited permission sources for a user', async () => {
    const map = await firstValueFrom(service.userPermissionMap('user-demo'));

    expect(map.directRoles.some((role) => role.source === 'DIRECT')).toBe(true);
    expect(map.inheritedRoles.some((role) => role.source === 'GROUP')).toBe(true);
    expect(map.applications.some((application) => application.status === 'ACTIVE')).toBe(true);
  });

  it('assigns and revokes a role while producing audit events', async () => {
    const result = await firstValueFrom(service.assign({
      targetType: 'USER',
      targetId: 'user-auditor',
      targetLabel: 'Denetçi Kullanıcı',
      applicationCode: 'nextrole',
      roleCode: 'NEXTROLE_ACCESS_MANAGER',
      duration: 'ONE_DAY',
      reason: 'Test görevlendirmesi'
    }));
    let map = await firstValueFrom(service.userPermissionMap('user-auditor'));
    expect(map.directRoles.some((role) => role.id === result.assignment.id)).toBe(true);

    await firstValueFrom(service.revoke(result.assignment.id, 'Test tamamlandı'));
    map = await firstValueFrom(service.userPermissionMap('user-auditor'));
    expect(map.directRoles.some((role) => role.id === result.assignment.id)).toBe(false);
  });
});
