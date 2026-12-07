// src/services/pgAdmin/tenant/deleteTenant.service.ts
import pool from '../../../config/db.js';
import { deleteStoredImages } from '../../../utils/imageUpload.util.js';

export const deleteTenantService = async (
    adminId: number,
    tenantId: number
): Promise<{ tenantId: string }> => {
    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        // 1. Verify ownership & fetch room_id + aadhar_doc_url
        const tenantRes = await client.query<{
            id: number;
            user_id: number;
            room_id: number | null;
            aadhar_doc_url: string | null;
        }>(
            `SELECT tp.id, tp.user_id, tp.room_id, tp.aadhar_doc_url
             FROM tenant_profiles tp
             INNER JOIN users u ON tp.user_id = u.id
             WHERE tp.id = $1 AND tp.admin_id = $2 AND u.role = 'TENANT'`,
            [tenantId, adminId]
        );

        if (tenantRes.rows.length === 0) {
            throw {
                statusCode: 404,
                message: 'Tenant not found or you do not have permission to delete this tenant.',
            };
        }

        const tenant = tenantRes.rows[0];

        // 2. Delete tenant_profiles & users record
        await client.query(`DELETE FROM tenant_profiles WHERE id = $1`, [tenant.id]);
        await client.query(`DELETE FROM users WHERE id = $1 AND role = 'TENANT'`, [
            tenant.user_id,
        ]);

        // 3. Agar room assign tha toh bed free karein
        if (tenant.room_id) {
            await client.query(
                `UPDATE pg_rooms
                 SET occupied_beds = GREATEST(0, occupied_beds - 1),
                     is_available = (GREATEST(0, occupied_beds - 1) < total_beds)
                 WHERE id = $1`,
                [tenant.room_id]
            );
        }

        await client.query('COMMIT');

        // 4. ImageKit / local disk se Aadhar photo delete karein
        if (tenant.aadhar_doc_url) {
            await deleteStoredImages([tenant.aadhar_doc_url]);
        }

        return { tenantId: String(tenant.id) };
    } catch (error) {
        await client.query('ROLLBACK');
        throw error;
    } finally {
        client.release();
    }
};