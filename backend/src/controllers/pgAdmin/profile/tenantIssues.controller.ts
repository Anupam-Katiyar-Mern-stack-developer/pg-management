// src/controllers/pgAdmin/profile/tenantIssues.controller.ts
import type { Request, Response } from 'express';
import {
    getAdminTenantIssuesService,
    resolveTenantIssueService,
} from '../../../services/pgAdmin/profile/manageTenantIssues.service.js';

export const getAdminTenantIssuesController = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const adminId = req.user?.id;
        if (!adminId) {
            res.status(401).json({ success: false, message: 'Unauthorized' });
            return;
        }

        const status = req.query.status as string | undefined;
        const issues = await getAdminTenantIssuesService(adminId, status);

        res.status(200).json({
            success: true,
            issues,
        });
    } catch (error: any) {
        res.status(error?.statusCode || 500).json({
            success: false,
            message: error?.message || 'Failed to fetch tenant issues.',
        });
    }
};

export const resolveTenantIssueController = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const adminId = req.user?.id;
        const issueId = Number(req.params.issueId);

        if (!adminId || !issueId || Number.isNaN(issueId)) {
            res.status(400).json({ success: false, message: 'Invalid issue ID.' });
            return;
        }

        const status = req.body?.status || 'RESOLVED';
        const resolutionNote = req.body?.resolutionNote;

        const updated = await resolveTenantIssueService(
            adminId,
            issueId,
            status,
            resolutionNote
        );

        res.status(200).json({
            success: true,
            message:
                status === 'RESOLVED'
                    ? 'Tenant issue marked as resolved.'
                    : 'Tenant issue status updated.',
            data: updated,
        });
    } catch (error: any) {
        res.status(error?.statusCode || 500).json({
            success: false,
            message: error?.message || 'Failed to update tenant issue.',
        });
    }
};