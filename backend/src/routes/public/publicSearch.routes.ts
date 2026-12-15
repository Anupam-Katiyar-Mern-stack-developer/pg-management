// src/routes/public/publicSearch.routes.ts
import { Router } from 'express';
import { searchPublicHostelsController } from '../../controllers/public/search/publicSearch.controller.js';

const router = Router();

// GET /api/public/search?q=...&city=...&pgType=...&sharingType=...&minBudget=...&maxBudget=...&amenities=WiFi,AC&sortBy=PRICE_LOW&page=1&limit=9
router.get('/', searchPublicHostelsController);

export default router;