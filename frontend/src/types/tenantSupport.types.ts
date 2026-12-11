// src/types/tenantSupport.types.ts
export type IssueCategory =
    | 'MAINTENANCE'
    | 'PLUMBING'
    | 'ELECTRICAL'
    | 'WIFI'
    | 'CLEANING'
    | 'BILLING'
    | 'FOOD'
    | 'OTHER';

export type IssuePriority = 'LOW' | 'MEDIUM' | 'HIGH';
export type IssueStatus = 'OPEN' | 'IN_PROGRESS' | 'RESOLVED';

export interface CreateTenantSupportIssuePayload {
    title: string;
    description: string;
    category?: IssueCategory;
    priority?: IssuePriority;
}

export interface TenantSupportIssueItem {
    id: string;
    tenantProfileId: string;
    pgName: string | null;
    roomNumber: string | null;
    bedLabel: string | null;
    title: string;
    description: string;
    category: IssueCategory;
    priority: IssuePriority;
    status: IssueStatus;
    adminResolutionNote: string | null;
    resolvedAt: string | null;
    createdAt: string;
}

export interface TenantSupportSummary {
    totalIssues: number;
    openCount: number;
    inProgressCount: number;
    resolvedCount: number;
}

export interface TenantSupportPgAdminInfo {
    name: string;
    phone: string;
    email: string;
}