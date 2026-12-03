import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { PageResponse } from '../../core/http/api.models';
import { ApiClient } from '../../core/http/api-client.service';
import {
  SupportCatalogItem,
  SupportDashboard,
  SupportTicket,
  SupportTicketCreateRequest,
  SupportTicketDetail
} from './nextsupport.models';

@Injectable({ providedIn: 'root' })
export class NextSupportService {
  private readonly api = inject(ApiClient);
  private readonly root = 'nextsupport';

  tickets(params?: { page?: number; size?: number; search?: string; status?: string }): Observable<PageResponse<SupportTicket>> {
    return this.api.get(`${this.root}/tickets`, { params });
  }

  ticket(ticketNo: string, notification?: string): Observable<SupportTicketDetail & {notificationReceipt?:string}> {
    return this.api.get(`${this.root}/tickets/${encodeURIComponent(ticketNo)}`, {params:{notification}});
  }

  createTicket(request: SupportTicketCreateRequest): Observable<SupportTicket> {
    return this.api.post(`${this.root}/tickets`, request);
  }

  addComment(ticketNo: string, body: string, internal = false): Observable<unknown> {
    return this.api.post(`${this.root}/tickets/${ticketNo}/comments`, { body, internal });
  }

  updateTicket(ticketNo: string, body: Partial<Pick<SupportTicket, 'status' | 'priority'>>): Observable<SupportTicket> {
    return this.api.patch(`${this.root}/tickets/${ticketNo}`, body);
  }

  assign(ticketNo: string, assignedUsername: string, teamCode = 'IT_SUPPORT'): Observable<SupportTicket> {
    return this.api.post(`${this.root}/tickets/${ticketNo}/assignments`, { assignedUsername, teamCode });
  }

  categories(): Observable<SupportCatalogItem[]> {
    return this.api.get(`${this.root}/categories`);
  }

  services(): Observable<SupportCatalogItem[]> {
    return this.api.get(`${this.root}/services`);
  }

  dashboard(): Observable<SupportDashboard> {
    return this.api.get(`${this.root}/dashboard`);
  }
}
