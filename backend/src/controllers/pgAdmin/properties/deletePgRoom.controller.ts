// src/controllers/pgAdmin/properties/deletePgRoom.controller.ts
import type { Request, Response } from 'express';
import { deletePgRoomService } from '../../../services/pgAdmin/properties/deletePgRoom.service.js';

export const deletePgRoomController = async (
    req: Request<{ propertyId: string; roomId: string }>,
    res: Response
): Promise<Response> => {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized.' });

    const propertyId = Number(req.params.propertyId);
    const roomId = Number(req.params.roomId);

    if (!propertyId || Number.isNaN(propertyId) || !roomId || Number.isNaN(roomId)) {
        return res.status(400).json({ message: 'Invalid PG property ID or Room ID.' });
    }

    try {
        await deletePgRoomService(req.user.id, propertyId, roomId);
        return res.status(200).json({
            message: 'Room and its images deleted successfully.',
            propertyId: String(propertyId),
            roomId: String(roomId),
        });
    } catch (err: unknown) {
        const error = err as { statusCode?: number; message?: string };
        return res
            .status(error.statusCode || 500)
            .json({ message: error.message || 'Failed to delete room.' });
    }
};