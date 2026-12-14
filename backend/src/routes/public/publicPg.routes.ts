// src/routes/public/publicPg.routes.ts
import { Router } from 'express';
import {
    getPublicHostelsController,
    getPublicHostelByIdController,
    createVisitRequestController,
} from '../../controllers/public/pg/publicPg.controller.js';

const router = Router();

router.get('/', getPublicHostelsController);
router.get('/:hostelId', getPublicHostelByIdController);
router.post('/:hostelId/visit-request', createVisitRequestController);

export default router;