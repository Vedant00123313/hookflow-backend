import type { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import {
	handleLogin,
	revokeRefreshToken,
	rotateRefreshToken,
} from '../services/auth.service';

const db = require('../models');

interface SignUpBody {
	name: string;
	email: string;
	password: string;
}

interface LoginBody {
	email: string;
	password: string;
}

const signupController = async (req: Request, res: Response): Promise<void> => {
	try {
		const { name, email, password } = req.body as SignUpBody;
		const usr = await db.User.findOne({ where: { email } });

		if (usr) {
			res.status(409).json({ message: 'User already exists' });
			return;
		}
		const passwordHash = await bcrypt.hash(password, 10);

		await db.User.create({
			name,
			email,
			passwordHash,
		});
		res.status(201).json({ message: 'Signup Successfull' });
	} catch (error) {
		console.error('Signup Error: ' + error);
		res.status(500).json({ message: 'Internal Server Error' });
	}
};

const loginController = async (req: Request, res: Response): Promise<void> => {
	try {
		const { email, password } = req.body as LoginBody;

		const tokens = await handleLogin(email, password);

		if (!tokens) {
			res.status(401).json({ message: 'Invalid Credentials' });
			return;
		}

		const { accessToken, refreshToken } = tokens;

		res.cookie('refreshToken', refreshToken, {
			httpOnly: true,
			secure: false, //set true when using https
			sameSite: 'strict',
			maxAge: 7 * 24 * 60 * 60 * 1000,
		});

		res.json({ accessToken });
	} catch (error) {
		console.error('Login error: ', error);
		res.status(500).json({ message: 'Internal Server Error' });
	}
};

const logoutController = async (req: Request, res: Response): Promise<void> => {
	const refreshToken = req.cookies?.refreshToken;

	if (refreshToken) {
		try {
			await revokeRefreshToken(refreshToken);
		} catch (error) {
			console.error('Logout controller error: ', error);
			res.status(500).json({ message: 'Internal server error' });
			return;
		}
	}

	res.clearCookie('refreshToken', {
		httpOnly: true,
		sameSite: 'strict',
		secure: false,
	});
	res.status(200).json({ message: 'Logout Successfull' });
};

const refreshJwtToken = async (req: Request, res: Response): Promise<void> => {
	const refreshToken = req.cookies?.refreshToken;

	if (!refreshToken) {
		res.status(401).json({ message: 'Missing Refresh Token' });
		return;
	}

	try {
		const tokens = await rotateRefreshToken(refreshToken);

		if (!tokens) {
			res.status(401).json({ message: 'Refresh session invalid or revoked' });
			return;
		}
		res.cookie('refreshToken', tokens.refreshToken, {
			httpOnly: true,
			secure: false, // Set true in production with HTTPS
			sameSite: 'strict',
			maxAge: 7 * 24 * 60 * 60 * 1000,
		});
		res.status(200).json({
			accessToken: tokens.accessToken,
		});
	} catch (error) {
		console.error('Refresh Controller error: ', error);
		res.status(500).json({ message: 'Internal Server Error' });
	}
};

export { signupController, loginController, logoutController, refreshJwtToken };
