// src/controllers/admin/leads/adminLeads.controller.ts
import type { Request, Response } from 'express';
import { getAdminLeadsService } from '../../../services/pgAdmin/leads/getAdminLeads.service.js';
import { updateAdminLeadStatusService } from '../../../services/pgAdmin/leads/updateAdminLeadStatus.service.js';
// import { deleteAdminLeadService } from '../../../services/pgAdmin/leads/deleteAdminLead.service.js';

export const getAdminLeadsController = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const adminUserId = req.user?.id;
        if (!adminUserId) {
            res.status(401).json({
                success: false,
                message: 'Unauthorized: PG Admin authentication required.',
            });
            return;
        }

        const data = await getAdminLeadsService(adminUserId, {
            status: req.query.status as string | undefined,
            propertyId: req.query.propertyId as string | undefined,
            search: req.query.search as string | undefined,
            page: req.query.page ? Number(req.query.page) : 1,
            limit: req.query.limit ? Number(req.query.limit) : 10,
        });

        res.status(200).json({
            success: true,
            ...data,
        });
    } catch (error: any) {
        const statusCode = error?.statusCode || 500;
        if (statusCode === 500) {
            console.error('Get Admin Leads Error:', error);
        }
        res.status(statusCode).json({
            success: false,
            message: error?.message || 'Failed to load visit leads.',
        });
    }
};

export const updateAdminLeadStatusController = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
       const status =req.body.status;

        const UserId = req.user?.id;
        const adminUserId = Number(UserId);
        if (!adminUserId) {
            res.status(401).json({
                success: false,
                message: 'Unauthorized: PG Admin authentication required.',
            });
            return;
        }

        const leadId = Number(req.params.leadId);
        if (!leadId || Number.isNaN(leadId)) {
            res.status(400).json({
                success: false,
                message: 'Invalid lead ID.',
            });
            return;
        }

     const updated = await updateAdminLeadStatusService(adminUserId,leadId,status)

        res.status(200).json({
            success: true,
            message: 'Lead updated successfully.',
            data: updated,
        });
    } catch (error: any) {
        const statusCode = error?.statusCode || 500;
        if (statusCode === 500) {
            console.error('Update Admin Lead Error:', error);
        }
        res.status(statusCode).json({
            success: false,
            message: error?.message || 'Failed to update lead.',
        });
    }
};

export const deleteAdminLeadController = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const adminUserId = req.user?.id;
        if (!adminUserId) {
            res.status(401).json({
                success: false,
                message: 'Unauthorized: PG Admin authentication required.',
            });
            return;
        }

        const leadId = Number(req.params.leadId);
        if (!leadId || Number.isNaN(leadId)) {
            res.status(400).json({
                success: false,
                message: 'Invalid lead ID.',
            });
            return;
        }

        await deleteAdminLeadService(adminUserId, leadId);

        res.status(200).json({
            success: true,
            message: 'Lead deleted successfully.',
        });
    } catch (error: any) {
        const statusCode = error?.statusCode || 500;
        if (statusCode === 500) {
            console.error('Delete Admin Lead Error:', error);
        }
        res.status(statusCode).json({
            success: false,
            message: error?.message || 'Failed to delete lead.',
        });
    }
};