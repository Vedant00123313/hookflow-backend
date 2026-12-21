import { Router } from 'express';
import { authenticate } from '../middlewares/auth.middleware';
import { validateBody } from '../middlewares/validate.middleware';
import {
	createWebhookEndpointSchema,
	updateWebhookEndpointSchema,
} from '../schemas/webhookEndpoint.schemas';
import {
	deleteEndpoint,
	getEndpoint,
	getEndpoints,
	patchEndpoint,
	postEndpoints,
} from '../controllers/webhookEndpoint.controller';

const router = Router();

router.post(
	'/',
	authenticate,
	validateBody(createWebhookEndpointSchema),
	postEndpoints,
);
router.get('/', authenticate, getEndpoints);
router.get('/:id', authenticate, getEndpoint);
router.patch(
	'/:id',
	authenticate,
	validateBody(updateWebhookEndpointSchema),
	patchEndpoint,
);
router.delete('/:id', authenticate, deleteEndpoint);

export default router;
