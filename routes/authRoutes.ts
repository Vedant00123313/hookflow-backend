import express from 'express';

import {
	signupController,
	loginController,
	logoutController,
	refreshJwtToken,
} from '../controllers/auth.controller';

const router = express.Router();

router.post('/signup', signupController);
router.post('/login', loginController);
router.post('/logout', logoutController);
router.post('/refresh-token', refreshJwtToken);

export default router;
