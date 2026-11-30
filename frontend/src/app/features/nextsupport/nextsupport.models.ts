export type SupportPriority = 'P1_CRITICAL' | 'P2_HIGH' | 'P3_NORMAL' | 'P4_LOW';
export type SupportStatus = 'NEW' | 'TRIAGE' | 'ASSIGNED' | 'IN_PROGRESS' | 'WAITING_FOR_REQUESTER' | 'WAITING_FOR_EXTERNAL' | 'RESOLVED' | 'VERIFIED' | 'CLOSED' | 'REOPENED' | 'CANCELLED';

export interface SupportCatalogItem {
  code: string;
  name: string;
}

export interface SupportTicket {
  ticketNo: string;
  title: string;
  description: string;
  category: string;
  service: string;
  priority: SupportPriority;
  status: SupportStatus;
  requesterUsername: string;
  requesterDisplayName?: string;
  assignedUsername?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SupportComment {
  author_username: string;
  body: string;
  internal: boolean;
  created_at: string;
}

export interface SupportTicketDetail extends SupportTicket {
  comments: SupportComment[];
  sla?: {
    first_response_due_at: string;
    resolution_due_at?: string;
    first_responded_at?: string;
    resolved_at?: string;
  };
}

export interface SupportDashboard {
  openCount: number;
  byStatus: Array<{ status: SupportStatus; count: number }>;
  byPriority: Array<{ priority: SupportPriority; count: number }>;
}

export interface SupportTicketCreateRequest {
  title: string;
  description: string;
  category: string;
  service: string;
  priority: SupportPriority;
}
