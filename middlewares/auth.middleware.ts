import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';

export function authenticate(req: Request, res: Response, next: NextFunction) {
	const authHeader = req.headers.authorization;

	if (!authHeader?.startsWith('Bearer ')) {
		res.status(401).json({ message: 'Access Token Missing' });
		return;
	}

	const token = authHeader.split(' ')[1]?.trim();
	if (!token) {
		res.status(401).json({ message: 'Access Token Missing' });
		return;
	}

	const accessSecret = process.env.JWT_ACCESS_TOKEN_SECRET;
	if (!accessSecret) {
		console.error('JWT SECRETS NOT CONFIGURED');
		res.status(500).json({ message: 'Internal Server Error' });
		return;
	}

	try {
		const decoded = jwt.verify(token, accessSecret);

		if (
			typeof decoded == 'string' ||
			typeof decoded.id != 'number' ||
			typeof decoded.role != 'string' ||
			typeof decoded.jti != 'string'
		) {
			throw new Error();
		}

		req.user = {
			id: decoded.id,
			role: decoded.role,
			jti: decoded.jti,
		};

		next();
	} catch (error) {
		res.status(401).json({ message: 'Invalid/Expired Access Token' });
	}
}
