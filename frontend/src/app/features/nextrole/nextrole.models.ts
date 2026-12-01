export type NextRoleAssignmentSource = 'DIRECT' | 'GROUP' | 'CLIENT' | 'SYSTEM';
export type NextRoleRiskLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
export type NextRoleTargetType = 'USER' | 'GROUP';

export interface NextRoleUserSummary {
  id: string;
  username: string;
  displayName: string;
  email: string;
  department: string;
  title: string;
  groups: string[];
}

export interface NextRoleGroupSummary {
  id: string;
  path: string;
  name: string;
  description: string;
  memberCount: number;
}

export interface NextRoleRoleAssignment {
  id: string;
  roleCode: string;
  roleName: string;
  description: string;
  source: NextRoleAssignmentSource;
  sourceLabel: string;
  applicationCode: string;
  applicationName: string;
  assignedAt: string;
  expiresAt?: string;
  riskLevel: NextRoleRiskLevel;
  approvalRequired: boolean;
  enforcement?: 'IMPLEMENTED' | 'PLANNED' | 'EXISTING';
}

export interface NextRoleRole {
  code: string;
  name: string;
  description: string;
  applicationCode: string;
  applicationName: string;
  riskLevel: NextRoleRiskLevel;
  approvalRequired: boolean;
  enforcement?: 'IMPLEMENTED' | 'PLANNED' | 'EXISTING';
}

export interface NextRoleApplication {
  readiness?: string;
  entryPath?: string;
  permissionDefinitions?: {code:string;name:string;description:string;riskLevel:NextRoleRiskLevel;enforcement:string}[];
  code: string;
  name: string;
  icon: string;
}

export interface NextRolePermissionItem {
  code: string;
  name: string;
  description: string;
  applicationCode: string;
  source: NextRoleAssignmentSource;
  sourceLabel: string;
  riskLevel: NextRoleRiskLevel;
}

export interface NextRoleApplicationAccess {
  code: string;
  name: string;
  icon: string;
  status: 'ACTIVE' | 'NO_ACCESS' | 'LIMITED';
  accessLabel: string;
  permissions: NextRolePermissionItem[];
  roles: NextRoleRoleAssignment[];
}

export interface NextRoleRiskItem {
  id: string;
  title: string;
  description: string;
  level: NextRoleRiskLevel;
  sourceLabel: string;
}

export interface NextRoleAuditEvent {
  id: string;
  action: string;
  actorUsername: string;
  targetLabel: string;
  description: string;
  createdAt: string;
  reason: string;
}

export interface NextRolePermissionMap {
  targetType: NextRoleTargetType;
  targetId: string;
  targetLabel: string;
  targetSubtitle: string;
  directRoles: NextRoleRoleAssignment[];
  inheritedRoles: NextRoleRoleAssignment[];
  applications: NextRoleApplicationAccess[];
  effectivePermissions: NextRolePermissionItem[];
  risks: NextRoleRiskItem[];
  auditEvents: NextRoleAuditEvent[];
}

export interface NextRoleSummary {
  userCount: number;
  groupCount: number;
  roleCount: number;
  riskyAssignmentCount: number;
  expiringAssignmentCount: number;
  lastSyncAt: string;
}

export interface NextRoleAssignmentRequest {
  targetType: NextRoleTargetType;
  targetId: string;
  targetLabel: string;
  applicationCode: string;
  roleCode: string;
  duration: 'PERMANENT' | 'ONE_DAY' | 'SEVEN_DAYS' | 'THIRTY_DAYS';
  reason: string;
}

export interface NextRoleAssignmentResult {
  assignment: NextRoleRoleAssignment;
  auditEvent: NextRoleAuditEvent;
}

export interface NextRoleRevokeResult {
  assignmentId: string;
  auditEvent: NextRoleAuditEvent;
}
