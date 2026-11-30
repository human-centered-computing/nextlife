import { HttpBackend, HttpClient } from '@angular/common/http';
import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, exhaustMap, of, timer } from 'rxjs';
import { APP_CONFIG } from '../config/app-config';
import { NEXTLIFE_APPLICATIONS, NextLifeApplication } from './navigation.config';

interface ActiveModule {
  id: string;
  label: string;
  url: string;
  section: string;
  icon: string;
  permission: string;
  description: string;
}
interface RegistrySnapshot { modules: ActiveModule[]; }

@Injectable({ providedIn: 'root' })
export class ModuleRegistryService {
  private readonly config = inject(APP_CONFIG);
  // Availability is public metadata and must not trigger the OIDC token interceptor.
  private readonly http = new HttpClient(inject(HttpBackend));
  private readonly snapshot = signal<ActiveModule[]>([]);
  readonly applications = computed<NextLifeApplication[]>(() => {
    if (this.config.moduleId) {
      return NEXTLIFE_APPLICATIONS.filter((app) => app.route === `/${this.config.moduleId}`);
    }
    return this.snapshot().flatMap((module) => {
      if (!/^next[a-z0-9]+$/.test(module.id)) return [];
      let url: URL;
      try { url = new URL(module.url); } catch { return []; }
      if (url.protocol !== 'https:' || url.username || url.password) return [];
      return [{ section: module.section, label: module.label, route: `/${module.id}`, url: url.href,
        icon: module.icon, permission: module.permission, description: module.description }];
    });
  });

  constructor() {
    if (this.config.moduleId) return;
    timer(0, 15000).pipe(
      exhaustMap(() => this.http.get<RegistrySnapshot>('/api/modules').pipe(catchError(() => of({ modules: [] })))),
      takeUntilDestroyed(inject(DestroyRef))
    ).subscribe((snapshot) => this.snapshot.set(Array.isArray(snapshot.modules) ? snapshot.modules : []));
  }
}
