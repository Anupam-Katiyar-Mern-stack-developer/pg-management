// src/utils/brandingUpload.util.ts
import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import sharp from 'sharp';
import ImageKit from 'imagekit';

export type BrandingAssetKind = 'logo' | 'favicon' | 'hero' | 'og';

const ASSET_MAX_WIDTH: Record<BrandingAssetKind, number> = {
    favicon: 128,
    logo: 512,
    og: 1200,
    hero: 1600,
};

const getImageKitClient = (): ImageKit | null => {
    const publicKey = process.env.IMAGEKIT_PUBLIC_KEY;
    const privateKey = process.env.IMAGEKIT_PRIVATE_KEY;
    const urlEndpoint = process.env.IMAGEKIT_URL_ENDPOINT;

    if (!publicKey || !privateKey || !urlEndpoint) {
        return null;
    }

    return new ImageKit({ publicKey, privateKey, urlEndpoint });
};

export const processAndUploadBrandingAsset = async (
    file: Express.Multer.File,
    kind: BrandingAssetKind
): Promise<string> => {
    const maxWidth = ASSET_MAX_WIDTH[kind];

    const webpBuffer = await sharp(file.buffer)
        .rotate()
        .resize({ width: maxWidth, withoutEnlargement: true })
        .webp({ quality: 85 })
        .toBuffer();

    const fileName = `${kind}_${Date.now()}_${crypto.randomBytes(4).toString('hex')}.webp`;
    const imagekit = getImageKitClient();

    if (imagekit) {
        const response = await imagekit.upload({
            file: webpBuffer,
            fileName,
            folder: '/stayflow/branding',
        });
        return response.url;
    }

    const targetDir = path.join(process.cwd(), 'public', 'uploads', 'branding');
    await fs.mkdir(targetDir, { recursive: true });
    await fs.writeFile(path.join(targetDir, fileName), webpBuffer);

    const baseUrl =
        process.env.BACKEND_URL || `http://localhost:${process.env.PORT || 5000}`;
    return `${baseUrl}/uploads/branding/${fileName}`;
};

export const deleteStoredBrandingAsset = async (url: string | null | undefined): Promise<void> => {
    if (!url) return;

    const imagekit = getImageKitClient();

    try {
        const parsedUrl = new URL(url);
        const fileName = path.basename(parsedUrl.pathname);

        if (parsedUrl.pathname.startsWith('/uploads/')) {
            const relativePath = parsedUrl.pathname.replace(/^\/+/, '');
            const localPath = path.join(process.cwd(), 'public', relativePath);
            await fs.unlink(localPath).catch(() => { });
            return;
        }

        if (imagekit && fileName) {
            const matched = await imagekit.listFiles({
                searchQuery: `name="${fileName}"`,
                limit: 1,
            });
            const entry = matched[0];
            if (entry && 'fileId' in entry) {
                await imagekit.deleteFile(entry.fileId);
            }
        }
    } catch (err) {
        console.warn(`Branding image cleanup skipped for ${url}:`, err);
    }
};