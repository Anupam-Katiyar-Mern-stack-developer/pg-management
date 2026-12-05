// src/services/superAdmin/properties/getSuperAdminPropertyDetails.service.ts
import  pool  from '../../../config/db.js';
import type {
    ComplaintStatus,
    PenaltyStatus,
    PgGenderType,
    RoomSharingType,
    SuperAdminPropertyFullDetails,
} from '../../../types/superAdminProperties.types.js';

interface PgDetailJoinedRow {
    id: number;
    name: string;
    pg_type: PgGenderType;
    city: string;
    locality: string | null;
    address: string | null;
    description: string | null;
    amenities: string[] | null;
    images: string[] | null;
    is_active: boolean;
    is_blocked: boolean;
    block_reason: string | null;
    blocked_at: Date | null;
    created_at: Date;
    admin_id: number | null;
    admin_name: string | null;
    admin_email: string | null;
    admin_phone: string | null;
    admin_approval_status: string | null;
}

interface RoomDbRow {
    id: number;
    room_number: string;
    floor_number: number;
    room_type: RoomSharingType;
    rent_amount: string;
    security_deposit: string;
    total_beds: number;
    occupied_beds: number;
    is_available: boolean;
}

interface ComplaintDbRow {
    id: number;
    reporter_name: string | null;
    user_name: string | null;
    user_email: string | null;
    category: string;
    subject: string;
    description: string | null;
    status: ComplaintStatus;
    created_at: Date;
}

interface PenaltyDbRow {
    id: number;
    property_id: number;
    amount: string;
    reason: string;
    status: PenaltyStatus;
    due_date: Date | null;
    paid_at: Date | null;
    created_at: Date;
}

export const getSuperAdminPropertyDetailsService = async (
    propertyId: number
): Promise<SuperAdminPropertyFullDetails> => {
    const pgRes = await pool.query<PgDetailJoinedRow>(
        `SELECT
            p.id,
            p.name,
            p.pg_type,
            p.city,
            p.locality,
            p.address,
            p.description,
            p.amenities,
            p.images,
            p.is_active,
            p.is_blocked,
            p.block_reason,
            p.blocked_at,
            p.created_at,
            u.id AS admin_id,
            u.name AS admin_name,
            u.email AS admin_email,
            u.phone AS admin_phone,
            u.approval_status AS admin_approval_status
         FROM pg_properties p
         LEFT JOIN users u ON p.admin_id = u.id
         WHERE p.id = $1`,
        [propertyId]
    );

    const pg = pgRes.rows[0];
    if (!pg) {
        throw { statusCode: 404, message: `PG property #${propertyId} not found in database.` };
    }

    const [roomsRes, complaintsRes, penaltiesRes] = await Promise.all([
        pool.query<RoomDbRow>(
            `SELECT
                id, room_number, floor_number, room_type, rent_amount,
                security_deposit, total_beds, occupied_beds, is_available
             FROM pg_rooms
             WHERE property_id = $1
             ORDER BY floor_number ASC, room_number ASC`,
            [propertyId]
        ),
        pool.query<ComplaintDbRow>(
            `SELECT
                c.id,
                c.reporter_name,
                u.name AS user_name,
                u.email AS user_email,
                c.category,
                c.subject,
                c.description,
                c.status,
                c.created_at
             FROM pg_complaints c
             LEFT JOIN users u ON c.reported_by_user_id = u.id
             WHERE c.property_id = $1
             ORDER BY
                CASE WHEN c.status <> 'RESOLVED' THEN 0 ELSE 1 END,
                c.created_at DESC`,
            [propertyId]
        ),
        pool.query<PenaltyDbRow>(
            `SELECT
                id, property_id, amount, reason, status, due_date, paid_at, created_at
             FROM pg_penalties
             WHERE property_id = $1
             ORDER BY created_at DESC`,
            [propertyId]
        ),
    ]);

    const rooms = roomsRes.rows.map((r) => ({
        id: String(r.id),
        roomNumber: r.room_number,
        floorNumber: r.floor_number,
        roomType: r.room_type,
        rentAmount: Number(r.rent_amount),
        securityDeposit: Number(r.security_deposit),
        totalBeds: r.total_beds,
        occupiedBeds: r.occupied_beds,
        availableBeds: Math.max(0, r.total_beds - r.occupied_beds),
        isAvailable: r.is_available,
    }));

    const totalBeds = rooms.reduce((sum, r) => sum + r.totalBeds, 0);
    const occupiedBeds = rooms.reduce((sum, r) => sum + r.occupiedBeds, 0);

    const complaints = complaintsRes.rows.map((c) => ({
        id: String(c.id),
        reporterName: c.user_name || c.reporter_name || 'Anonymous Tenant',
        reporterEmail: c.user_email,
        category: c.category,
        subject: c.subject,
        description: c.description,
        status: c.status,
        createdAt: c.created_at.toISOString(),
    }));

    const openComplaints = complaints.filter((c) => c.status !== 'RESOLVED').length;

    let totalPenaltyAmount = 0;
    let unpaidPenaltyAmount = 0;

    const penalties = penaltiesRes.rows.map((pen) => {
        const amt = Number(pen.amount || 0);
        if (pen.status !== 'WAIVED') totalPenaltyAmount += amt;
        if (pen.status === 'UNPAID') unpaidPenaltyAmount += amt;

        return {
            id: String(pen.id),
            propertyId: String(pen.property_id),
            amount: amt,
            reason: pen.reason,
            status: pen.status,
            dueDate: pen.due_date ? pen.due_date.toISOString() : null,
            paidAt: pen.paid_at ? pen.paid_at.toISOString() : null,
            createdAt: pen.created_at.toISOString(),
        };
    });

    return {
        id: String(pg.id),
        name: pg.name,
        pgType: pg.pg_type || 'CO_ED',
        city: pg.city,
        locality: pg.locality,
        address: pg.address,
        description: pg.description,
        amenities: pg.amenities || [],
        images: pg.images || [],
        isActive: pg.is_active,
        isBlocked: pg.is_blocked,
        blockReason: pg.block_reason,
        blockedAt: pg.blocked_at ? pg.blocked_at.toISOString() : null,
        createdAt: pg.created_at.toISOString(),
        ownerAdmin: {
            id: pg.admin_id ? String(pg.admin_id) : '0',
            name: pg.admin_name || 'Unknown PG Admin',
            email: pg.admin_email || 'N/A',
            phone: pg.admin_phone,
            approvalStatus: pg.admin_approval_status || 'APPROVED',
        },
        occupancySummary: {
            totalRooms: rooms.length,
            totalBeds,
            occupiedBeds,
            availableBeds: Math.max(0, totalBeds - occupiedBeds),
        },
        rooms,
        complaintsSummary: {
            totalComplaints: complaints.length,
            openComplaints,
            resolvedComplaints: complaints.length - openComplaints,
            complaints,
        },
        penaltiesSummary: {
            totalPenaltiesCount: penalties.length,
            totalPenaltyAmount,
            unpaidPenaltyAmount,
            penalties,
        },
    };
};