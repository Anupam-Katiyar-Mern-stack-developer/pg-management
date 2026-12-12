// src/routes/tenant/tenantProfile.routes.ts
import { Router } from 'express';
import { verifyToken } from '../../middlewares/auth/verifyToken.middleware.js';
import { authorizeRoles } from '../../middlewares/auth/authorizeRoles.middleware.js';
import { uploadMultipleImages } from '../../middlewares/upload/uploadImages.middleware.js';
import {
    getTenantProfileController,
    updateTenantProfileController,
    changeTenantPasswordController,
    uploadTenantDocumentController,
} from '../../controllers/tenant/profile/tenantProfile.controller.js';

const router = Router();

router.use(verifyToken, authorizeRoles('TENANT'));

// Tenant Profile, Security & Uploaded KYC Document
router.get('/', getTenantProfileController);
router.patch('/', updateTenantProfileController);
router.patch('/change-password', changeTenantPasswordController);
router.patch('/document', uploadMultipleImages, uploadTenantDocumentController);

export default router;