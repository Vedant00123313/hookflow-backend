import type { Request, Response } from 'express';
import express from 'express';

import {
	signupController,
	loginController,
	logoutController,
	refreshJwtToken,
} from '../controllers/auth.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { validateBody } from '../middlewares/validate.middleware';
import { loginSchema, signupSchema } from '../schemas/auth.schema';

const router = express.Router();

router.post('/signup', validateBody(signupSchema), signupController);
router.post('/login', validateBody(loginSchema), loginController);
router.post('/logout', logoutController);
router.post('/refresh-token', refreshJwtToken);
router.get('/me', authenticate, (req: Request, res: Response) => {
	if (!req.user) {
		res.status(401).json({ message: 'Unauthorized' });
		return;
	}

	res.status(200).json({
		message: 'Authenticated successfully',
		user: req.user,
	});
});

export default router;
