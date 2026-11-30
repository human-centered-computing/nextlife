export type Severity = 'TRACE' | 'DEBUG' | 'INFO' | 'WARN' | 'ERROR' | 'CRITICAL';
export type IncidentStatus = 'OPEN' | 'READ' | 'IN_PROGRESS' | 'FIXED' | 'RESOLVED' | 'IGNORED' | 'REOPENED';

export interface Page<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

export interface AuditEvent {
  id: number;
  eventTime: string;
  module: string;
  eventType?: string;
  action: string;
  actorUsername?: string;
  ipAddress?: string;
  severity: Severity;
  status: string;
  message?: string;
  metadataJson?: string;
}

export interface IncidentAction {
  id: number;
  actionType: string;
  actionByUsername?: string;
  description: string;
  createdAt: string;
}

export interface DeveloperIncident {
  id: number;
  incidentTime: string;
  module: string;
  environment?: string;
  severity: Severity;
  status: IncidentStatus;
  title?: string;
  message: string;
  exceptionClass?: string;
  stackTrace?: string;
  endpoint?: string;
  httpMethod?: string;
  httpStatus?: number;
  requestId?: string;
  correlationId?: string;
  userId?: string;
  username?: string;
  ipAddress?: string;
  userAgent?: string;
  firstReadByUsername?: string;
  firstReadAt?: string;
  resolvedByUsername?: string;
  resolvedAt?: string;
  resolutionNote?: string;
}

export interface ApplicationLog {
  id: number;
  logTime: string;
  module: string;
  level: Severity;
  logger?: string;
  message?: string;
  username?: string;
  requestId?: string;
}

export interface DashboardSummary {
  todayEventCount: number;
  totalAuditEvents: number;
  openIncidentCount: number;
  criticalIncidentCount: number;
  failedLoginCount: number;
  resolvedIncidentCount: number;
  totalApplicationLogs: number;
}

export interface OnlineUser {
  userId: string;
  username: string;
  ipAddress?: string;
  sessionStartedAt: string;
  lastAccessAt: string;
  clients: string[];
}

export interface OnlineUsers {
  available: boolean;
  activeUserCount: number;
  activeSessionCount: number;
  generatedAt: string;
  users: OnlineUser[];
}

export interface CountItem { value: string; count: number; }
export interface SecuritySummary {
  failedLoginsByUser: CountItem[];
  failedLoginsByIpAddress: CountItem[];
  recentSuccessfulLogins: AuditEvent[];
  recentFailedLogins: AuditEvent[];
  recentAdminActions: AuditEvent[];
}
