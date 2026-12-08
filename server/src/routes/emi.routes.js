import { Router } from 'express';
import { calculateEmiController } from '../controllers/emi.controller.js';
import { validateBody } from '../middlewares/validate.middleware.js';
import { calculateEmiSchema } from '../validators/emi.validator.js';

const router = Router();

router.post('/calculate', validateBody(calculateEmiSchema), calculateEmiController);

export default router;
