import { Router } from 'express';
import { authenticate } from '../middlewares/auth.middleware';
import { validateBody } from '../middlewares/validate.middleware';
import {
	createWebhookEndpointSchema,
	updateEndpointSubscriptionSchema,
	updateWebhookEndpointSchema,
} from '../schemas/webhookEndpoint.schemas';
import {
	deleteEndpoint,
	getEndpoint,
	getEndpoints,
	getEndpointSubscriptions,
	patchEndpoint,
	postEndpoints,
	postRotateSecret,
	putEndpointSubscription,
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

router.put(
	'/:id/subscriptions',
	authenticate,
	validateBody(updateEndpointSubscriptionSchema),
	putEndpointSubscription,
);
router.get('/:id/subscriptions', authenticate, getEndpointSubscriptions);

router.post('/:id/rotate-secret', authenticate, postRotateSecret);

export default router;
