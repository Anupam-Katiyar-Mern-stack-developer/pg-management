// src/utils/imageUpload.util.ts
import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import sharp from 'sharp';
import ImageKit from 'imagekit';

const getImageKitClient = (): ImageKit | null => {
    const publicKey = process.env.IMAGEKIT_PUBLIC_KEY;
    const privateKey = process.env.IMAGEKIT_PRIVATE_KEY;
    const urlEndpoint = process.env.IMAGEKIT_URL_ENDPOINT;

    if (!publicKey || !privateKey || !urlEndpoint) {
        return null;
    }

    return new ImageKit({ publicKey, privateKey, urlEndpoint });
};

export const processAndUploadImages = async (
    files: Express.Multer.File[],
    folder: 'pgs' | 'rooms' | 'tenants' | 'admins'
): Promise<string[]> => {
    if (!files || files.length === 0) return [];

    const imagekit = getImageKitClient();
    const uploadedUrls: string[] = [];

    for (const file of files) {
        const webpBuffer = await sharp(file.buffer)
            .rotate()
            .resize({ width: 1280, withoutEnlargement: true })
            .webp({ quality: 80 })
            .toBuffer();

        const fileName = `${folder}_${Date.now()}_${crypto.randomBytes(4).toString('hex')}.webp`;

        if (imagekit) {
            const response = await imagekit.upload({
                file: webpBuffer,
                fileName,
                folder: `/stayflow/${folder}`,
            });
            uploadedUrls.push(response.url);
            continue;
        }

        const targetDir = path.join(process.cwd(), 'public', 'uploads', folder);
        await fs.mkdir(targetDir, { recursive: true });
        await fs.writeFile(path.join(targetDir, fileName), webpBuffer);

        const baseUrl =
            process.env.BACKEND_URL || `http://localhost:${process.env.PORT || 5000}`;
        uploadedUrls.push(`${baseUrl}/uploads/${folder}/${fileName}`);
    }

    return uploadedUrls;
};

/**
 * Hatayi gayi ya deleted PG/Room ki purani images ko storage se clean karta hai
 */
export const deleteStoredImages = async (imageUrls: string[]): Promise<void> => {
    if (!imageUrls || imageUrls.length === 0) return;

    const imagekit = getImageKitClient();

    for (const url of imageUrls) {
        if (!url) continue;

        try {
            const parsedUrl = new URL(url);
            const fileName = path.basename(parsedUrl.pathname);

            // 1. Local disk cleanup (/uploads/pgs/... ya /uploads/rooms/...)
            if (parsedUrl.pathname.startsWith('/uploads/')) {
                const relativePath = parsedUrl.pathname.replace(/^\/+/, '');
                const localFilePath = path.join(process.cwd(), 'public', relativePath);
                await fs.unlink(localFilePath).catch(() => {
                    // File pehle se missing ho toh ignore karo
                });
                continue;
            }

            // 2. ImageKit cloud cleanup
            if (imagekit && fileName) {
                const matchedFiles = await imagekit.listFiles({
                    searchQuery: `name="${fileName}"`,
                    limit: 1,
                });
                const fileEntry = matchedFiles[0];
                if (fileEntry && 'fileId' in fileEntry) {
                    await imagekit.deleteFile(fileEntry.fileId);
                }
            }
        } catch (err) {
            console.warn(`Image cleanup skipped for ${url}:`, err);
        }
    }
};