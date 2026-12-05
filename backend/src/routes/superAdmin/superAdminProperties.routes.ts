// src/routes/superAdmin/superAdminProperties.routes.ts
import { Router } from 'express';
import { getAllSuperAdminPropertiesController } from '../../controllers/superAdmin/properties/getAllSuperAdminProperties.controller.js';
import { getSuperAdminPropertyDetailsController } from '../../controllers/superAdmin/properties/getSuperAdminPropertyDetails.controller.js';
import { togglePgBlockStatusController } from '../../controllers/superAdmin/properties/togglePgBlockStatus.controller.js';
import { imposePgPenaltyController } from '../../controllers/superAdmin/properties/imposePgPenalty.controller.js';
import { updatePgPenaltyStatusController } from '../../controllers/superAdmin/properties/updatePgPenaltyStatus.controller.js';

const router = Router();

router.get('/', getAllSuperAdminPropertiesController);
router.get('/:propertyId', getSuperAdminPropertyDetailsController);
router.patch('/:propertyId/block', togglePgBlockStatusController);
router.post('/:propertyId/penalties', imposePgPenaltyController);
router.patch('/:propertyId/penalties/:penaltyId', updatePgPenaltyStatusController);

export default router;