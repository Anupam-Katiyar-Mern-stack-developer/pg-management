// src/types/tenantProfile.types.ts
export interface TenantUploadedDocumentItem {
    id: string;
    docType: string;
    docUrl: string;
    uploadedAt: string;
}

export interface TenantProfileData {
    profileId: string;
    userId: string;
    loginId: string;
    name: string;
    email: string;
    phone: string;
    role: string;
    status: 'ACTIVE' | 'BLOCKED' | 'INACTIVE';
    joiningDate: string;
    createdAt: string;
    monthlyRent: number;
    securityDeposit: number;
    aadharDocUrl: string | null;
    documents: TenantUploadedDocumentItem[];
    stayInfo: {
        pgName: string | null;
        pgType: string | null;
        city: string | null;
        locality: string | null;
        address: string | null;
        roomNumber: string | null;
        floorNumber: number | null;
        roomType: string | null;
        bedLabel: string | null;
    };
    pgAdmin: {
        name: string;
        phone: string;
        email: string;
    } | null;
}

export interface UpdateTenantProfilePayload {
    name?: string;
    email?: string;
    phone?: string;
}

export interface ChangeTenantPasswordPayload {
    currentPassword: string;
    newPassword: string;
}