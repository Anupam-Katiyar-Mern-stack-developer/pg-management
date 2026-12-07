export interface CreateTenantDTO {
    name: string;
    email: string;
    phone: string;
    admin_id: number;
    property_id?: number | null;
    room_id?: number | null;
    bed_label?: string | null;
    aadhar_number?: string | null;
    permanent_address?: string | null;
    emergency_contact?: string | null;
    monthly_rent: number;
    security_deposit: number;
    joining_date?: string; // YYYY-MM-DD
    file?: Express.Multer.File;
}

export interface CreatedTenantResponse {
    user: {
        id: number;
        login_id: string;
        name: string;
        email: string;
        phone: string;
        role: string;
    };
    profile: {
        id: number;
        user_id: number;
        admin_id: number;
        property_id: number | null;
        room_id: number | null;
        bed_label: string | null;
        aadhar_number: string | null;
        aadhar_doc_url: string | null;
        monthly_rent: string;
        security_deposit: string;
        joining_date: string;
    };
}