import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiClient } from '../../core/http/api-client.service';
import { APP_CONFIG } from '../../core/config/app-config';
import { AuthService } from '../../core/auth/auth.service';
import {
  ApplicationLog, AuditEvent, CountItem, DashboardSummary, DeveloperIncident,
  IncidentAction, OnlineUsers, Page, SecuritySummary
} from './nextlog.models';

@Injectable({ providedIn: 'root' })
export class NextLogService {
  private readonly api = inject(ApiClient);
  private readonly config = inject(APP_CONFIG);
  private readonly auth = inject(AuthService);
  private readonly root = 'nextlog';

  summary(): Observable<DashboardSummary> {
    return this.api.get(`${this.root}/dashboard/summary`);
  }

  recentEvents(): Observable<Array<AuditEvent | DeveloperIncident>> {
    return this.api.get(`${this.root}/dashboard/recent-events`, { params: { limit: 10 } });
  }

  moduleSummary(): Observable<CountItem[]> {
    return this.api.get(`${this.root}/dashboard/module-summary`);
  }

  onlineUsers(): Observable<OnlineUsers> {
    return this.api.get(`${this.root}/dashboard/online-users`);
  }

  auditEvents(params: Record<string, string | number | undefined>): Observable<Page<AuditEvent>> {
    return this.api.get(`${this.root}/audit-events`, { params });
  }

  incidents(params: Record<string, string | number | undefined>): Observable<Page<DeveloperIncident>> {
    return this.api.get(`${this.root}/developer-incidents`, { params });
  }

  incidentActions(id: number): Observable<IncidentAction[]> {
    return this.api.get(`${this.root}/developer-incidents/${id}/actions`);
  }

  markRead(id: number, userId: string, username: string): Observable<DeveloperIncident> {
    return this.api.post(`${this.root}/developer-incidents/${id}/read`, {
      readByUserId: userId, readByUsername: username
    });
  }

  addAction(id: number, userId: string, username: string, description: string): Observable<IncidentAction> {
    return this.api.post(`${this.root}/developer-incidents/${id}/actions`, {
      actionByUserId: userId, actionByUsername: username, actionType: 'FIX_STARTED', description
    });
  }

  resolve(id: number, userId: string, username: string, resolutionDescription: string): Observable<DeveloperIncident> {
    return this.api.post(`${this.root}/developer-incidents/${id}/resolve`, {
      resolvedByUserId: userId, resolvedByUsername: username, resolutionDescription
    });
  }

  transition(id: number, operation: 'reopen' | 'ignore', userId: string, username: string,
             description: string): Observable<DeveloperIncident> {
    return this.api.post(`${this.root}/developer-incidents/${id}/${operation}`, {
      actionByUserId: userId, actionByUsername: username, description
    });
  }

  applicationLogs(params: Record<string, string | number | undefined>): Observable<Page<ApplicationLog>> {
    return this.api.get(`${this.root}/application-logs`, { params });
  }

  securitySummary(): Observable<SecuritySummary> {
    return this.api.get(`${this.root}/security/summary`);
  }

  mfaEvents(): Observable<AuditEvent[]> {
    return this.api.get(`${this.root}/security/mfa-events`);
  }

  liveIncidents(onIncident: (incident: DeveloperIncident) => void): AbortController {
    const base = this.config.apiBaseUrl.replace(/\/$/, '');
    const controller = new AbortController();
    void this.consumeEventStream(`${base}/${this.root}/developer-incidents/live`, controller, onIncident)
      .catch((error: unknown) => {
        if (!controller.signal.aborted) console.warn('NextLog canlı akışı kapandı.', error);
      });
    return controller;
  }

  private async consumeEventStream(url: string, controller: AbortController,
                                   onIncident: (incident: DeveloperIncident) => void): Promise<void> {
    const token = await this.auth.getAccessToken();
    const response = await fetch(url, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      signal: controller.signal
    });
    if (!response.ok || !response.body) throw new Error(`NextLog canlı akışı açılamadı: ${response.status}`);
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    while (!controller.signal.aborted) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const messages = buffer.split('\n\n');
      buffer = messages.pop() ?? '';
      for (const message of messages) {
        const event = message.match(/^event:\s*(.+)$/m)?.[1];
        const data = message.match(/^data:\s*(.+)$/m)?.[1];
        if (event === 'developer-incident' && data) onIncident(JSON.parse(data) as DeveloperIncident);
      }
    }
  }
}
