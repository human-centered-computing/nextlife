import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { APP_CONFIG } from '../config/app-config';
import { ModuleRegistryService } from './module-registry.service';
import { navigationForApplications } from './navigation.config';

const role = { id: 'nextrole', label: 'NextRole', url: 'https://nextrole.harran.edu.tr', section: 'Kimlik ve Yetki', icon: 'RL', permission: 'nextrole.view', description: 'Roles' };
describe('ModuleRegistryService', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting(), { provide: APP_CONFIG, useValue: {} }] });
  });
  afterEach(() => {
    try {
      TestBed.inject(HttpTestingController).verify();
    } finally {
      TestBed.resetTestingModule();
      vi.useRealTimers();
    }
  });

  it('uses live modules and removes a stopped module on the next poll', async () => {
    const registry = TestBed.inject(ModuleRegistryService);
    expect(registry.applications()).toEqual([]);
    await vi.advanceTimersByTimeAsync(0);
    TestBed.inject(HttpTestingController).expectOne('/api/modules').flush({ modules: [role] });
    expect(registry.applications().map((a) => a.label)).toEqual(['NextRole']);
    await vi.advanceTimersByTimeAsync(15000);
    TestBed.inject(HttpTestingController).expectOne('/api/modules').flush({ modules: [] });
    expect(registry.applications()).toEqual([]);
    expect(navigationForApplications(registry.applications()).map((s) => s.title)).toEqual(['Kontrol Merkezi']);
  });

  it('hides stale modules when availability cannot be checked', async () => {
    const registry = TestBed.inject(ModuleRegistryService);
    await vi.advanceTimersByTimeAsync(0);
    TestBed.inject(HttpTestingController).expectOne('/api/modules').flush({ modules: [role] });
    await vi.advanceTimersByTimeAsync(15000);
    TestBed.inject(HttpTestingController).expectOne('/api/modules').flush('unavailable', { status: 503, statusText: 'Unavailable' });
    expect(registry.applications()).toEqual([]);
  });

  it('recovers on a later poll after an empty or partially invalid registry response', async () => {
    const registry = TestBed.inject(ModuleRegistryService);
    const http = TestBed.inject(HttpTestingController);
    await vi.advanceTimersByTimeAsync(0);
    http.expectOne('/api/modules').flush(null, { status: 200, statusText: 'OK' });
    expect(registry.applications()).toEqual([]);
    await vi.advanceTimersByTimeAsync(15000);
    http.expectOne('/api/modules').flush({ modules: [null, { id: 'nextincomplete' }, role] });
    expect(registry.applications().map((a) => a.label)).toEqual(['NextRole']);
  });

  it('rejects unsafe URLs and accepts configured future modules without a frontend catalog edit', async () => {
    const registry = TestBed.inject(ModuleRegistryService);
    await vi.advanceTimersByTimeAsync(0);
    TestBed.inject(HttpTestingController).expectOne('/api/modules').flush({ modules: [
      { ...role, url: 'javascript:alert(1)' }, { ...role, id: 'nextstorage', label: 'NextStorage', url: 'https://nextstorage.harran.edu.tr' }
    ] });
    expect(registry.applications().map((a) => a.label)).toEqual(['NextStorage']);
  });

  it('uses the same active application menu and central home inside a standalone module', async () => {
    TestBed.overrideProvider(APP_CONFIG, { useValue: { moduleId: 'nextrole', portalHomeUrl: 'https://nextlife.harran.edu.tr/home' } });
    const registry = TestBed.inject(ModuleRegistryService);
    await vi.advanceTimersByTimeAsync(0);
    TestBed.inject(HttpTestingController).expectOne('/api/modules').flush({ modules: [role, { ...role, id: 'nextsupport', label: 'NextSupport', url: 'https://nextsupport.harran.edu.tr' }] });
    expect(registry.applications().map((a) => a.route)).toEqual(['/nextrole', '/nextsupport']);
    const menu = navigationForApplications(registry.applications(), registry.homeUrl);
    expect(menu[0].items[0].url).toBe('https://nextlife.harran.edu.tr/home');
    expect(registry.homeUrl).toBe('https://nextlife.harran.edu.tr/home');
  });
  it('normalizes old subdomain and deep URLs to the central module path',async()=>{
    TestBed.overrideProvider(APP_CONFIG,{useValue:{portalHomeUrl:'https://nextlife.harran.edu.tr/home'}});
    const registry=TestBed.inject(ModuleRegistryService);await vi.advanceTimersByTimeAsync(0);
    TestBed.inject(HttpTestingController).expectOne('/api/modules').flush({modules:[role,{...role,id:'nextid',label:'NextID',url:'https://nextid.harran.edu.tr/admin/master/console/#/harranuniversity'}]});
    expect(registry.applications().map(a=>a.url)).toEqual(['https://nextlife.harran.edu.tr/nextrole','https://nextlife.harran.edu.tr/nextid']);
  });
});
