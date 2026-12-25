import { Router } from 'express';
import { validateBody } from '../middlewares/validate.middleware';
import { createEventSchema } from '../schemas/event.schema';
import { postEvents } from '../controllers/event.controller';
import { authenticateApiKey } from '../middlewares/authenticateApiKey.middleware';

const router = Router();

router.post(
	'/',
	authenticateApiKey,
	validateBody(createEventSchema),
	postEvents,
);

export default router;
