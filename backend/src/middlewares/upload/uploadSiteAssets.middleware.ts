// src/middlewares/upload/uploadSiteAssets.middleware.ts
import multer from 'multer';

const ALLOWED_MIME_TYPES = [
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/jpg',
    'image/x-icon',
    'image/vnd.microsoft.icon',
];

const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 5 * 1024 * 1024, // Max 5 MB per asset
    },
    fileFilter: (_req, file, cb) => {
        if (ALLOWED_MIME_TYPES.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error('Only JPG, PNG, WebP, or ICO images are allowed for site assets.'));
        }
    },
});

export const uploadSiteAssets = upload.fields([
    { name: 'logo', maxCount: 1 },
    { name: 'favicon', maxCount: 1 },
    { name: 'heroBanner', maxCount: 1 },
    { name: 'ogImage', maxCount: 1 },
]);