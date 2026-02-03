import { Router } from 'express';
import { zohoController } from './zoho.controller';

const router = Router();

router.post('/users', zohoController.createUser);
router.post('/leads', zohoController.createLead);
router.post('/interactions', zohoController.createInteraction);

export const zohoRoutes = router;
