import { Router } from 'express';
import { getMasterDetails, getMasterTypes } from '../controllers/master.controller.js';

const router = Router();

router.get('/', getMasterTypes);
router.get('/:masterTypeId/details', getMasterDetails);

export default router;
