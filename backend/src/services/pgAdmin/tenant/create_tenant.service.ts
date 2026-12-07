// src/services/pgAdmin/tenant/createTenant.service.ts
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import pool from '../../../config/db.js';
import {
    processAndUploadImages,
    deleteStoredImages,
} from '../../../utils/imageUpload.util.js';
import { sendTenantWelcomeEmail } from '../../../utils/mailer.util.js'; // Apne mailer file ka exact path rakhein
import type {
    CreateTenantInput,
    CreatedTenantResult,
} from '../../../types/pgAdminTenant.types.js';

const generateTenantLoginId = (): string => {
    const randomDigits = Math.floor(100000 + Math.random() * 900000);
    return `TNT-${randomDigits}`;
};

export const createTenantService = async (
    adminId: number,
    input: CreateTenantInput
): Promise<CreatedTenantResult> => {
    const normalizedEmail = input.email.trim().toLowerCase();
    const normalizedPhone = input.phone.trim();

    // 1. Duplicate email ya phone check
    const dupUser = await pool.query<{ email: string; phone: string }>(
        `SELECT email, phone FROM users WHERE LOWER(email) = $1 OR phone = $2 LIMIT 1`,
        [normalizedEmail, normalizedPhone]
    );

    if (dupUser.rows.length > 0) {
        const existing = dupUser.rows[0];
        throw {
            statusCode: 409,
            message:
                existing.email.toLowerCase() === normalizedEmail
                    ? 'A user with this email already exists.'
                    : 'A user with this phone number already exists.',
        };
    }

    // 2. Verify PG property ownership
    if (input.propertyId) {
        const pgCheck = await pool.query<{ id: number }>(
            `SELECT id FROM pg_properties WHERE id = $1 AND admin_id = $2`,
            [input.propertyId, adminId]
        );

        if (pgCheck.rows.length === 0) {
            throw {
                statusCode: 404,
                message: 'Selected PG property not found or unauthorized.',
            };
        }
    }

    // 3. Verify room ownership & bed availability
    if (input.roomId) {
        if (!input.propertyId) {
            throw {
                statusCode: 400,
                message: 'Property ID is required when assigning a room.',
            };
        }

        const roomCheck = await pool.query<{
            id: number;
            total_beds: number;
            occupied_beds: number;
            is_available: boolean;
        }>(
            `SELECT id, total_beds, occupied_beds, is_available
             FROM pg_rooms
             WHERE id = $1 AND property_id = $2`,
            [input.roomId, input.propertyId]
        );

        if (roomCheck.rows.length === 0) {
            throw {
                statusCode: 404,
                message: 'Selected room does not belong to this PG property.',
            };
        }

        const room = roomCheck.rows[0];
        if (!room.is_available || room.occupied_beds >= room.total_beds) {
            throw {
                statusCode: 400,
                message: 'Selected room has no available beds.',
            };
        }
    }

    // 4. ImageKit upload via processAndUploadImages
    let uploadedUrls: string[] = [];
    if (input.aadharFile) {
        uploadedUrls = await processAndUploadImages([input.aadharFile], 'tenants');
    }
    const aadharDocUrl = uploadedUrls[0] || null;

    // 5. Credentials generate karein
    const loginId = generateTenantLoginId();
    const tempPassword = crypto.randomBytes(4).toString('hex');
    const passwordHash = await bcrypt.hash(tempPassword, 10);

    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        const userRes = await client.query<{
            id: number;
            login_id: string;
            name: string;
            email: string;
            phone: string;
            role: string;
        }>(
            `INSERT INTO users (
                login_id, name, email, phone, password_hash, role,
                is_active, is_blocked, approval_status
             )
             VALUES ($1, $2, $3, $4, $5, 'TENANT', TRUE, FALSE, 'APPROVED')
             RETURNING id, login_id, name, email, phone, role`,
            [loginId, input.name.trim(), normalizedEmail, normalizedPhone, passwordHash]
        );

        const createdUser = userRes.rows[0];

        const profileRes = await client.query<{
            id: number;
            user_id: number;
            admin_id: number;
            property_id: number | null;
            room_id: number | null;
            bed_label: string | null;
            aadhar_number: string | null;
            aadhar_doc_url: string | null;
            permanent_address: string | null;
            emergency_contact: string | null;
            monthly_rent: string;
            security_deposit: string;
            joining_date: Date;
            created_at: Date;
        }>(
            `INSERT INTO tenant_profiles (
                user_id, admin_id, property_id, room_id, bed_label,
                aadhar_number, aadhar_doc_url, permanent_address,
                emergency_contact, monthly_rent, security_deposit, joining_date
             )
             VALUES (
                $1, $2, $3, $4, $5,
                $6, $7, $8,
                $9, $10, $11, COALESCE($12::date, CURRENT_DATE)
             )
             RETURNING *`,
            [
                createdUser.id,
                adminId,
                input.propertyId ?? null,
                input.roomId ?? null,
                input.bedLabel?.trim() || null,
                input.aadharNumber?.trim() || null,
                aadharDocUrl,
                input.permanentAddress?.trim() || null,
                input.emergencyContact?.trim() || null,
                input.monthlyRent,
                input.securityDeposit,
                input.joiningDate || null,
            ]
        );

        if (input.roomId) {
            await client.query(
                `UPDATE pg_rooms
                 SET occupied_beds = occupied_beds + 1,
                     is_available = (occupied_beds + 1 < total_beds)
                 WHERE id = $1`,
                [input.roomId]
            );
        }

        await client.query('COMMIT');

        const profileRow = profileRes.rows[0];

        try {
            await sendTenantWelcomeEmail({
                toEmail: createdUser.email,
                tenantName: createdUser.name,
                loginId: createdUser.login_id,
                tempPassword,
                monthlyRent: Number(profileRow.monthly_rent),
                securityDeposit: Number(profileRow.security_deposit),
                bedLabel: profileRow.bed_label,
            });
        } catch (mailError) {
            console.error('Tenant created, but welcome email failed:', mailError);
        }

        return {
            user: {
                id: String(createdUser.id),
                loginId: createdUser.login_id,
                name: createdUser.name,
                email: createdUser.email,
                phone: createdUser.phone,
                role: createdUser.role,
            },
            profile: {
                id: String(profileRow.id),
                userId: String(profileRow.user_id),
                adminId: String(profileRow.admin_id),
                propertyId: profileRow.property_id ? String(profileRow.property_id) : null,
                roomId: profileRow.room_id ? String(profileRow.room_id) : null,
                bedLabel: profileRow.bed_label,
                aadharNumber: profileRow.aadhar_number,
                aadharDocUrl: profileRow.aadhar_doc_url,
                permanentAddress: profileRow.permanent_address,
                emergencyContact: profileRow.emergency_contact,
                monthlyRent: Number(profileRow.monthly_rent),
                securityDeposit: Number(profileRow.security_deposit),
                joiningDate:
                    profileRow.joining_date instanceof Date
                        ? profileRow.joining_date.toISOString().split('T')[0]
                        : String(profileRow.joining_date),
                createdAt: profileRow.created_at.toISOString(),
            },
        };
    } catch (error) {
        await client.query('ROLLBACK');
        if (uploadedUrls.length > 0) {
            await deleteStoredImages(uploadedUrls);
        }
        throw error;
    } finally {
        client.release();
    }
};