import { Router } from 'express';
import { authenticate } from '../middlewares/auth.middleware';
import { validateBody } from '../middlewares/validate.middleware';
import { createEventSchema } from '../schemas/event.schema';
import { postEvents } from '../controllers/event.controller';

const router = Router();

router.post('/', authenticate, validateBody(createEventSchema), postEvents);

export default router;
