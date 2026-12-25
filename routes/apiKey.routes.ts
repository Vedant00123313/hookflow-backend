import { Router } from 'express';
import { authenticate } from '../middlewares/auth.middleware';
import {
	deleteApiKey,
	getApiKeys,
	postApiKey,
} from '../controllers/apiKey.controller';

const router = Router();

router.post('/', authenticate, postApiKey);
router.get('/', authenticate, getApiKeys);
router.delete('/:id', authenticate, deleteApiKey);

export default router;
