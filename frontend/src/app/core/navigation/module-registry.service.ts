import { HttpBackend, HttpClient } from '@angular/common/http';
import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, exhaustMap, map, of, timer } from 'rxjs';
import { APP_CONFIG } from '../config/app-config';
import { NextLifeApplication } from './navigation.config';

interface ActiveModule {
  id: string;
  label: string;
  url: string;
  section: string;
  icon: string;
  permission: string;
  description: string;
}
function activeModulesFrom(snapshot: unknown): ActiveModule[] {
  if (typeof snapshot !== 'object' || snapshot === null || !('modules' in snapshot)) return [];
  if (!Array.isArray(snapshot.modules)) return [];
  return snapshot.modules.filter((entry: unknown): entry is ActiveModule => {
    if (typeof entry !== 'object' || entry === null) return false;
    const module = entry as Partial<ActiveModule>;
    return [module.id, module.label, module.url, module.section, module.icon,
      module.permission, module.description].every((value) => typeof value === 'string');
  });
}

@Injectable({ providedIn: 'root' })
export class ModuleRegistryService {
  private readonly config = inject(APP_CONFIG);
  // Availability is public metadata and must not trigger the OIDC token interceptor.
  private readonly http = new HttpClient(inject(HttpBackend));
  private readonly snapshot = signal<ActiveModule[]>([]);
  readonly homeUrl = this.config.portalHomeUrl ?? new URL('/home', window.location.origin).href;
  readonly applications = computed<NextLifeApplication[]>(() => {
    return this.snapshot().flatMap((module) => {
      if (!/^next[a-z0-9]+$/.test(module.id)) return [];
      let url: URL;
      try { url = new URL(module.url); } catch { return []; }
      if (url.protocol !== 'https:' || url.username || url.password) return [];
      return [{ section: module.section, label: module.label, route: `/${module.id}`, url: new URL(`/${module.id}`, this.homeUrl).href,
        icon: module.icon, permission: module.permission, description: module.description }];
    });
  });

  constructor() {
    timer(0, 15000).pipe(
      exhaustMap(() => this.http.get<unknown>('/api/modules').pipe(
        map(activeModulesFrom),
        catchError(() => of([]))
      )),
      takeUntilDestroyed(inject(DestroyRef))
    ).subscribe((modules) => this.snapshot.set(modules));
  }
}
