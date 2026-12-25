import { RequestHandler } from 'express';
import { createHash } from 'crypto';
const db = require('../models');

export const authenticateApiKey = (): RequestHandler => {
	return async (req, res, next) => {
		try {
			const apiKey = req.headers['x-api-key'];

			if (typeof apiKey != 'string' || !apiKey.trim()) {
				res.status(401).json({ message: 'Invalid/Missing Api Key' });
				return;
			}

			const keyHash = createHash('sha256')
				.update(apiKey, 'utf-8')
				.digest('hex');

			const keyRecord = await db.ApiKey.findOne({
				where: { keyHash, revokedAt: null },
			});

			if (!keyRecord) {
				res.status(401).json({ message: 'Invalid Api Key' });
				return;
			}

			await keyRecord.update({ lastUsedAt: new Date() });

			req.user = {
				id: keyRecord.userId,
				role: 'user',
			};

			next();
		} catch (error) {
			console.error('Api key authentication error: ', error);
			res.status(500).json({ message: 'Internal Server Error' });
		}
	};
};
