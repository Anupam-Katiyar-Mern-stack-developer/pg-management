// src/controllers/public/pg/publicPg.controller.ts
import type { Request, Response } from 'express';
import { getPublicHostelsService } from '../../../services/public/pg/getPublicHostels.service.js';
import { getPublicHostelByIdService } from '../../../services/public/pg/getPublicHostelById.service.js';
import { createVisitRequestService } from '../../../services/public/pg/createVisitRequest.service.js';

export const getPublicHostelsController = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const data = await getPublicHostelsService({
            search: req.query.search as string | undefined,
            city: req.query.city as string | undefined,
            pgType: req.query.pgType as string | undefined,
            maxBudget: req.query.maxBudget
                ? Number(req.query.maxBudget)
                : undefined,
        });

        res.status(200).json({
            success: true,
            cities: data.cities,
            hostels: data.hostels,
        });
    } catch (error: any) {
        res.status(error?.statusCode || 500).json({
            success: false,
            message: error?.message || 'Failed to load available hostels.',
        });
    }
};

export const getPublicHostelByIdController = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const hostelId = Number(req.params.hostelId);
        if (!hostelId || Number.isNaN(hostelId)) {
            res.status(400).json({
                success: false,
                message: 'Invalid PG ID.',
            });
            return;
        }

        const pg = await getPublicHostelByIdService(hostelId);

        res.status(200).json({
            success: true,
            pg,
        });
    } catch (error: any) {
        res.status(error?.statusCode || 500).json({
            success: false,
            message: error?.message || 'Failed to load PG details.',
        });
    }
};

export const createVisitRequestController = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const pgId = Number(req.params.hostelId);
        if (!pgId || Number.isNaN(pgId)) {
            res.status(400).json({
                success: false,
                message: 'Invalid PG ID.',
            });
            return;
        }

        const result = await createVisitRequestService({
            pgId,
            roomId: req.body?.roomId ? Number(req.body.roomId) : undefined,
            preferredSharing: req.body?.preferredSharing,
            name: req.body?.name,
            phone: req.body?.phone,
            email: req.body?.email,
            visitDate: req.body?.visitDate,
            message: req.body?.message,
        });

        res.status(201).json({
            success: true,
            message: 'Visit request sent successfully to PG Admin.',
            data: result,
        });
    } catch (error: any) {
        res.status(error?.statusCode || 500).json({
            success: false,
            message: error?.message || 'Failed to submit visit request.',
        });
    }
};