// src/controllers/pgAdmin/properties/updatePgRoom.controller.ts
import type { Request, Response } from 'express';
import { updatePgRoomService } from '../../../services/pgAdmin/properties/updatePgRoom.service.js';
import { processAndUploadImages } from '../../../utils/imageUpload.util.js';
import type { RoomSharingType } from '../../../types/pgAdminProperty.types.js';

const parseStringArray = (raw: unknown): string[] | undefined => {
    if (raw === undefined) return undefined;
    if (Array.isArray(raw)) return raw.map(String).filter(Boolean);
    if (typeof raw === 'string') {
        if (!raw.trim()) return [];
        try {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) return parsed.map(String).filter(Boolean);
        } catch {
            return raw
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean);
        }
    }
    return undefined;
};

export const updatePgRoomController = async (
    req: Request<{ propertyId: string; roomId: string }>,
    res: Response
): Promise<Response> => {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized.' });

    const propertyId = Number(req.params.propertyId);
    const roomId = Number(req.params.roomId);

    if (!propertyId || Number.isNaN(propertyId) || !roomId || Number.isNaN(roomId)) {
        return res.status(400).json({ message: 'Invalid PG property ID or Room ID.' });
    }

    const {
        roomNumber,
        floorNumber,
        roomType,
        rentAmount,
        securityDeposit,
        totalBeds,
        amenities,
        retainedImages,
        isAvailable,
    } = req.body as Record<string, unknown>;

    const validRoomTypes: RoomSharingType[] = ['SINGLE', 'DOUBLE', 'TRIPLE', 'DORMITORY'];
    const normalizedRoomType =
        typeof roomType === 'string' &&
        validRoomTypes.includes(roomType.toUpperCase() as RoomSharingType)
            ? (roomType.toUpperCase() as RoomSharingType)
            : undefined;

    const parsedRent = rentAmount !== undefined ? Number(rentAmount) : undefined;
    if (parsedRent !== undefined && (Number.isNaN(parsedRent) || parsedRent <= 0)) {
        return res.status(400).json({ message: 'Rent amount must be greater than 0.' });
    }

    const parsedBeds = totalBeds !== undefined ? Number(totalBeds) : undefined;
    if (parsedBeds !== undefined && (!Number.isInteger(parsedBeds) || parsedBeds < 1)) {
        return res.status(400).json({ message: 'Total beds must be at least 1.' });
    }

    const parsedAvailable =
        typeof isAvailable === 'boolean'
            ? isAvailable
            : isAvailable === 'true'
              ? true
              : isAvailable === 'false'
                ? false
                : undefined;

    try {
        const files = (req.files as Express.Multer.File[]) || [];
        const newWebpUrls = await processAndUploadImages(files, 'rooms');

        const room = await updatePgRoomService(req.user.id, propertyId, roomId, {
            roomNumber: typeof roomNumber === 'string' ? roomNumber : undefined,
            floorNumber: floorNumber !== undefined ? Number(floorNumber) : undefined,
            roomType: normalizedRoomType,
            rentAmount: parsedRent,
            securityDeposit:
                securityDeposit !== undefined ? Number(securityDeposit) : undefined,
            totalBeds: parsedBeds,
            amenities: parseStringArray(amenities),
            retainedImages: parseStringArray(retainedImages),
            newImages: newWebpUrls,
            isAvailable: parsedAvailable,
        });

        return res.status(200).json({
            message: 'Room updated successfully.',
            room,
        });
    } catch (err: unknown) {
        const error = err as { statusCode?: number; message?: string };
        return res
            .status(error.statusCode || 500)
            .json({ message: error.message || 'Failed to update room.' });
    }
};