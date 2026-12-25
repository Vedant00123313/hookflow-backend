import { NextFunction, Request, Response } from 'express';
import { createHash, randomBytes } from 'crypto';
const db = require('../models');

// async function name(
// 	req: Request,
// 	res: Response,
// 	next: NextFunction,
// ): Promise<void> {
//  const userId = req.user!.id;
// 	try {
// 	} catch (error) {
// 		next(error);
// 	}
// }

async function postApiKey(
	req: Request,
	res: Response,
	next: NextFunction,
): Promise<void> {
	const userId = req.user!.id;
	const name = req.body?.name?.trim();

	if (!name || name.length > 100) {
		res
			.status(400)
			.json({ message: 'name field must be between 1 and 100 characters' });
		return;
	}

	try {
		const key = randomBytes(32).toString('base64url');
		const keyHash = createHash('sha256').update(key, 'utf-8').digest('hex');

		await db.ApiKey.create({
			userId,
			name,
			keyHash,
		});
		res
			.status(201)
			.json({ message: `Api key created successfully`, name, apiKey: key });
	} catch (error) {
		next(error);
	}
}

async function getApiKeys(
	req: Request,
	res: Response,
	next: NextFunction,
): Promise<void> {
	const userId = req.user!.id;
	try {
		const keys = await db.ApiKey.findAll({
			where: { userId, revokedAt: null },
			attributes: ['id', 'name', 'lastUsedAt', 'createdAt'],
			order: [['createdAt', 'DESC']],
		});

		res.status(200).json({ apiKeys: keys });
	} catch (error) {
		next(error);
	}
}

async function deleteApiKey(
	req: Request,
	res: Response,
	next: NextFunction,
): Promise<void> {
	const userId = req.user!.id;
	const apiKeyId = Number(req.params?.id);
	if (!Number.isInteger(apiKeyId) || apiKeyId <= 0) {
		res.status(400).json({ message: 'Invalid Api Key ID' });
		return;
	}
	try {
		const [updatedCount] = await db.ApiKey.update(
			{ revokedAt: new Date() },
			{ where: { id: apiKeyId, userId, revokedAt: null } },
		);
		if (updatedCount == 0) {
			res.status(404).json({ message: 'Api Key not found' });
			return;
		}
		res.status(200).json({ message: 'Api key revoked successfully' });
	} catch (error) {
		next(error);
	}
}

export { postApiKey, getApiKeys, deleteApiKey };
