// src/controllers/pgAdmin/properties/createPgRoom.controller.ts
import type { Request, Response } from 'express';
import { createPgRoomService } from '../../../services/pgAdmin/properties/createPgRoom.service.js';
import { processAndUploadImages } from '../../../utils/imageUpload.util.js';
import type { RoomSharingType } from '../../../types/pgAdminProperty.types.js';

const parseAmenities = (raw: unknown): string[] => {
    if (Array.isArray(raw)) return raw.map(String).filter(Boolean);
    if (typeof raw === 'string' && raw.trim()) {
        try {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) return parsed.map(String).filter(Boolean);
        } catch {
            return raw.split(',').map((s) => s.trim()).filter(Boolean);
        }
    }
    return [];
};

export const createPgRoomController = async (
    req: Request<{ propertyId: string }>,
    res: Response
): Promise<Response> => {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized.' });

    const propertyId = Number(req.params.propertyId);
    if (!propertyId || Number.isNaN(propertyId)) {
        return res.status(400).json({ message: 'Invalid PG property ID.' });
    }

    const {
        roomNumber,
        floorNumber,
        roomType,
        rentAmount,
        securityDeposit,
        totalBeds,
        amenities,
    } = req.body as Record<string, unknown>;

    if (!roomNumber || typeof roomNumber !== 'string') {
        return res.status(400).json({ message: 'Room number is required.' });
    }

    const parsedRent = Number(rentAmount);
    const parsedBeds = Number(totalBeds);
    if (Number.isNaN(parsedRent) || parsedRent <= 0 || !Number.isInteger(parsedBeds) || parsedBeds < 1) {
        return res
            .status(400)
            .json({ message: 'Valid monthly rent and total beds (min 1) are required.' });
    }

    const validRoomTypes: RoomSharingType[] = ['SINGLE', 'DOUBLE', 'TRIPLE', 'DORMITORY'];
    const normalizedRoomType =
        typeof roomType === 'string' &&
            validRoomTypes.includes(roomType.toUpperCase() as RoomSharingType)
            ? (roomType.toUpperCase() as RoomSharingType)
            : 'DOUBLE';

    try {
        const files = (req.files as Express.Multer.File[]) || [];
        const webpImageUrls = await processAndUploadImages(files, 'rooms');

        const room = await createPgRoomService(req.user.id, {
            propertyId,
            roomNumber,
            floorNumber: Number(floorNumber) || 0,
            roomType: normalizedRoomType,
            rentAmount: parsedRent,
            securityDeposit: Number(securityDeposit) || 0,
            totalBeds: parsedBeds,
            amenities: parseAmenities(amenities),
            images: webpImageUrls,
        });

        return res.status(201).json({
            message: 'Room added successfully.',
            room,
        });
    } catch (err: unknown) {
        const error = err as { statusCode?: number; message?: string };
        return res
            .status(error.statusCode || 500)
            .json({ message: error.message || 'Failed to add room.' });
    }
};