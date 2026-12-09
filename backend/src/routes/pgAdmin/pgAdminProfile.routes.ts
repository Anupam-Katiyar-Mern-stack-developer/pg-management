// src/routes/pgAdmin/pgAdminProfile.routes.ts
import { Router } from 'express';
import { verifyToken } from '../../middlewares/auth/verifyToken.middleware.js';
import { authorizeRoles } from '../../middlewares/auth/authorizeRoles.middleware.js';
import { uploadMultipleImages } from '../../middlewares/upload/uploadImages.middleware.js';
import {
    getPgAdminProfileController,
    updatePgAdminProfileController,
    changePgAdminPasswordController,
    uploadPgAdminKycDocController,
    deletePgAdminKycDocController,
} from '../../controllers/pgAdmin/profile/pgAdminProfile.controller.js';
import {
    getAdminTenantIssuesController,
    resolveTenantIssueController,
} from '../../controllers/pgAdmin/profile/tenantIssues.controller.js';

const router = Router();

router.use(verifyToken, authorizeRoles('ADMIN'));

// Profile & Settings
router.get('/', getPgAdminProfileController);
router.patch('/', updatePgAdminProfileController);
router.patch('/change-password', changePgAdminPasswordController);

// KYC / ID Documents Upload & Delete
router.post('/documents', uploadMultipleImages, uploadPgAdminKycDocController);
router.delete('/documents/:docId', deletePgAdminKycDocController);

// Tenant Issues / Tickets Resolution
router.get('/issues', getAdminTenantIssuesController);
router.patch('/issues/:issueId/resolve', resolveTenantIssueController);

export default router;