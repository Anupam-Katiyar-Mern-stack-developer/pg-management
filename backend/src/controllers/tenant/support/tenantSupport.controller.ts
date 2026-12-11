// src/controllers/tenant/support/tenantSupport.controller.ts
import type { Request, Response } from 'express';
import { getTenantSupportIssuesService } from '../../../services/tenant/support/getTenantSupportIssues.service.js';
import { createTenantSupportIssueService } from '../../../services/tenant/support/createTenantSupportIssue.service.js';
import { deleteTenantSupportIssueService } from '../../../services/tenant/support/deleteTenantSupportIssue.service.js';

export const getTenantSupportIssuesController = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const tenantUserId = req.user?.id;
        if (!tenantUserId) {
            res.status(401).json({
                success: false,
                message: 'Unauthorized: Tenant authentication required.',
            });
            return;
        }

        const status = req.query.status as string | undefined;
        const data = await getTenantSupportIssuesService(tenantUserId, status);

        res.status(200).json({
            success: true,
            summary: data.summary,
            pgAdmin: data.pgAdmin,
            issues: data.issues,
        });
    } catch (error: any) {
        const statusCode = error?.statusCode || 500;
        if (statusCode === 500) {
            console.error('Get Tenant Support Issues Error:', error);
        }
        res.status(statusCode).json({
            success: false,
            message: error?.message || 'Failed to load support tickets.',
        });
    }
};

export const createTenantSupportIssueController = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const tenantUserId = req.user?.id;
        if (!tenantUserId) {
            res.status(401).json({
                success: false,
                message: 'Unauthorized: Tenant authentication required.',
            });
            return;
        }

        const issue = await createTenantSupportIssueService(tenantUserId, {
            title: req.body?.title,
            description: req.body?.description,
            category: req.body?.category,
            priority: req.body?.priority,
        });

        res.status(201).json({
            success: true,
            message: 'Support message sent to your PG Admin.',
            issue,
        });
    } catch (error: any) {
        const statusCode = error?.statusCode || 500;
        if (statusCode === 500) {
            console.error('Create Tenant Support Issue Error:', error);
        }
        res.status(statusCode).json({
            success: false,
            message: error?.message || 'Failed to send support message.',
        });
    }
};

export const deleteTenantSupportIssueController = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const tenantUserId = req.user?.id;
        const issueId = Number(req.params.issueId);

        if (!tenantUserId || !issueId || Number.isNaN(issueId)) {
            res.status(400).json({
                success: false,
                message: 'Invalid ticket ID.',
            });
            return;
        }

        const result = await deleteTenantSupportIssueService(tenantUserId, issueId);

        res.status(200).json({
            success: true,
            message: 'Support ticket cancelled successfully.',
            data: result,
        });
    } catch (error: any) {
        const statusCode = error?.statusCode || 500;
        if (statusCode === 500) {
            console.error('Delete Tenant Support Issue Error:', error);
        }
        res.status(statusCode).json({
            success: false,
            message: error?.message || 'Failed to cancel support ticket.',
        });
    }
};