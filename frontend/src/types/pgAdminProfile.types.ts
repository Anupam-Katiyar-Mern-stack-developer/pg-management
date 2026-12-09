// src/types/pgAdminProfile.types.ts
export interface AdminKycDocumentItem {
    id: string;
    adminId: string;
    docType: string;
    docNumber: string | null;
    docUrl: string;
    verificationStatus: 'PENDING' | 'APPROVED' | 'REJECTED';
    rejectionReason: string | null;
    uploadedAt: string;
    verifiedAt: string | null;
}

export interface PgAdminProfileData {
    id: string;
    loginId: string;
    name: string;
    email: string;
    phone: string;
    role: string;
    isActive: boolean;
    isBlocked: boolean;
    approvalStatus: 'PENDING' | 'APPROVED' | 'REJECTED';
    createdAt: string;
    documents: AdminKycDocumentItem[];
    issueStats: {
        open: number;
        inProgress: number;
        resolved: number;
    };
}

export interface UpdatePgAdminProfilePayload {
    name?: string;
    phone?: string;
}

export interface ChangePgAdminPasswordPayload {
    currentPassword: string;
    newPassword: string;
}

export interface UploadAdminKycPayload {
    docType: string;
    docNumber?: string;
    files: File[];
}

export interface TenantIssueItem {
    id: string;
    tenantId: string;
    tenantName: string;
    tenantLoginId: string;
    tenantPhone: string;
    pgName: string | null;
    roomNumber: string | null;
    bedLabel: string | null;
    title: string;
    description: string;
    category: string;
    priority: 'LOW' | 'MEDIUM' | 'HIGH';
    status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED';
    adminResolutionNote: string | null;
    resolvedAt: string | null;
    createdAt: string;
}

export interface ResolveTenantIssuePayload {
    issueId: string;
    status: 'IN_PROGRESS' | 'RESOLVED';
    resolutionNote?: string;
}