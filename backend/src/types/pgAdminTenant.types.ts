export interface CreateTenantInput {
    name: string;
    email: string;
    phone: string;
    propertyId?: number | null;
    roomId?: number | null;
    bedLabel?: string | null;
    aadharNumber?: string | null;
    permanentAddress?: string | null;
    emergencyContact?: string | null;
    monthlyRent: number;
    securityDeposit: number;
    joiningDate?: string;
    aadharFile?: Express.Multer.File;
}

export interface CreatedTenantResult {
    user: {
        id: string;
        loginId: string;
        name: string;
        email: string;
        phone: string;
        role: string;
    };
    profile: {
        id: string;
        userId: string;
        adminId: string;
        propertyId: string | null;
        roomId: string | null;
        bedLabel: string | null;
        aadharNumber: string | null;
        aadharDocUrl: string | null;
        permanentAddress: string | null;
        emergencyContact: string | null;
        monthlyRent: number;
        securityDeposit: number;
        joiningDate: string;
        createdAt: string;
    };
}