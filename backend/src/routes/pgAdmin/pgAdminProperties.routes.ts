// src/routes/pgAdmin/pgAdminProperties.routes.ts
import { Router } from 'express';
import { verifyToken } from '../../middlewares/auth/verifyToken.middleware.js';
import { authorizeRoles } from '../../middlewares/auth/authorizeRoles.middleware.js';
import { uploadMultipleImages } from '../../middlewares/upload/uploadImages.middleware.js';
import { getMyPgPropertiesController } from '../../controllers/pgAdmin/properties/getMyPgProperties.controller.js';
import { createPgPropertyController } from '../../controllers/pgAdmin/properties/createPgProperty.controller.js';
import { updatePgPropertyController } from '../../controllers/pgAdmin/properties/updatePgProperty.controller.js';
import { deletePgPropertyController } from '../../controllers/pgAdmin/properties/deletePgProperty.controller.js';
import { createPgRoomController } from '../../controllers/pgAdmin/properties/createPgRoom.controller.js';
import { updatePgRoomController } from '../../controllers/pgAdmin/properties/updatePgRoom.controller.js';
import { deletePgRoomController } from '../../controllers/pgAdmin/properties/deletePgRoom.controller.js';

const router = Router();

router.use(verifyToken, authorizeRoles('ADMIN'));

// PG Property CRUD
router.get('/', getMyPgPropertiesController);
router.post('/', uploadMultipleImages, createPgPropertyController);
router.patch('/:propertyId', uploadMultipleImages, updatePgPropertyController);
router.delete('/:propertyId', deletePgPropertyController);

// PG Rooms CRUD
router.post('/:propertyId/rooms', uploadMultipleImages, createPgRoomController);
router.patch('/:propertyId/rooms/:roomId', uploadMultipleImages, updatePgRoomController);
router.delete('/:propertyId/rooms/:roomId', deletePgRoomController);

export default router;