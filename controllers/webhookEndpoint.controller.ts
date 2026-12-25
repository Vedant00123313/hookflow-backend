import { Request, Response } from 'express';
import { createHash, randomBytes } from 'crypto';
import { Transaction } from 'sequelize';
import { encryptSecret } from '../utils/encryptSecret';
const db = require('../models');

//utils
function getEncryptionSecretAndKey() {
	const secret = randomBytes(32).toString('base64url');
	const encryptionKey = Buffer.from(
		process.env.ENDPOINT_SECRET_ENCRYPTION_KEY || '',
		'hex',
	);

	if (encryptionKey.length !== 32) {
		throw new Error('Invalid endpoint encryption key');
	}

	return { secret, encryptionKey };
}

async function postEndpoints(req: Request, res: Response): Promise<void> {
	const userId = req.user!.id;
	const { url } = req.body;

	const urlHash = createHash('sha256').update(url).digest('hex');
	const { secret, encryptionKey } = getEncryptionSecretAndKey();

	const signingSecret = encryptSecret(secret, encryptionKey);
	try {
		const storedEndpoint = await db.WebhookEndpoint.create({
			userId,
			url,
			urlHash,
			signingSecret,
		});
		res.status(201).json({
			message: 'Endpoint Created Successfully',
			id: storedEndpoint.id,
			signingSecret: secret,
		});
	} catch (error) {
		if (
			error instanceof Error &&
			error.name === 'SequelizeUniqueConstraintError'
		) {
			res.status(409).json({ message: 'Url Already Registered' });
			return;
		}
		console.error('postEndpoint controller error: ', error);
		res.status(500).json({ message: 'Internal Server Error' });
	}
}

async function getEndpoints(req: Request, res: Response): Promise<void> {
	const userId = req.user!.id;
	try {
		const endpoints = await db.WebhookEndpoint.findAll({
			where: { userId },
			attributes: ['id', 'url', 'active'],
			order: [['createdAt', 'DESC']],
		});
		res.json({ endpoints });
	} catch (error) {
		console.error('getEnpoints controller error: ', error);
		res.status(500).json({ message: 'Internal Server Error' });
	}
}

async function getEndpoint(req: Request, res: Response): Promise<void> {
	const userId = req.user!.id;
	const endpointId = Number(req.params.id);
	if (!endpointId || endpointId <= 0 || !Number.isInteger(endpointId)) {
		res.json(400).json({ message: 'Invalid/Missing Endpoint Id' });
		return;
	}
	try {
		const endpoint = await db.WebhookEndpoint.findOne({
			where: {
				id: endpointId,
				userId,
			},
			attributes: ['id', 'url', 'active'],
		});
		if (!endpoint) {
			res.status(404).json({ message: 'Endpoint Not Found' });
			return;
		}
		res.json({ endpoint });
	} catch (error) {
		console.error('getEndpoint controller error: ', error);
		res.status(500).json({ message: 'Internal Server Error' });
	}
}
async function patchEndpoint(req: Request, res: Response): Promise<void> {
	const userId = req.user!.id;
	const endpointId = Number(req.params.id);
	if (!endpointId || endpointId <= 0 || !Number.isInteger(endpointId)) {
		res.status(400).json({ message: 'Invalid/Missing Endpoint Id' });
		return;
	}
	try {
		const endpoint = await db.WebhookEndpoint.findOne({
			where: {
				id: endpointId,
				userId,
			},
		});
		if (!endpoint) {
			res.status(404).json({ message: 'Endpoint Not Found' });
			return;
		}
		const { url, active } = req.body;
		if (url !== undefined) {
			endpoint.url = url;
			endpoint.urlHash = createHash('sha256').update(url).digest('hex');
		}
		if (active != undefined) {
			endpoint.active = active;
		}
		await endpoint.save();
		res.json({ message: 'Endpoint updated successfully' });
	} catch (error) {
		if (
			error instanceof Error &&
			error.name === 'SequelizeUniqueConstraintError'
		) {
			res.status(409).json({ message: 'Provided Url Already Registered' });
			return;
		}
		console.error('patchEndpoint controller error: ', error);
		res.status(500).json({ message: 'Internal Server Error' });
	}
}

async function deleteEndpoint(req: Request, res: Response): Promise<void> {
	const userId = req.user!.id;
	const endpointId = Number(req.params.id);
	if (!endpointId || endpointId <= 0 || !Number.isInteger(endpointId)) {
		res.status(400).json({ message: 'Invalid/Missing Endpoint Id' });
		return;
	}
	try {
		const deletedRows = await db.WebhookEndpoint.destroy({
			where: { id: endpointId, userId },
		});
		if (deletedRows === 0) {
			res.status(404).json({ message: 'Endpoint Not Found' });
			return;
		}
		res.json({ message: 'Endpoint deleted successfully' });
	} catch (error) {
		console.error('deleteEndpoint controller error: ', error);
		res.status(500).json({ message: 'Internal Server Error' });
	}
}

async function putEndpointSubscription(
	req: Request,
	res: Response,
): Promise<void> {
	const userId = req.user!.id;
	const endpointId = Number(req.params.id);

	if (endpointId <= 0 || !Number.isInteger(endpointId)) {
		res.status(400).json({ message: 'Invalid/Missing Endpoint Id' });
		return;
	}
	const eventTypes = req.body.eventTypes;

	try {
		const endpoint = await db.WebhookEndpoint.findOne({
			where: { id: endpointId, userId },
		});
		if (!endpoint) {
			res.status(404).json({ message: 'Endpoint not found' });
			return;
		}

		const rows = eventTypes.map((eventType: string) => {
			return { endpointId, eventType };
		});

		await db.sequelize.transaction(async (t: Transaction) => {
			await db.EndpointSubscription.destroy({
				where: { endpointId },
				transaction: t,
			});
			await db.EndpointSubscription.bulkCreate(rows, { transaction: t });
		});

		res.status(200).json({
			message: 'Subscriptions updated successfully',
		});
	} catch (error) {
		console.error('putEndpointSubscription controller error: ', error);
		res.status(500).json({ message: 'Internal Server Error' });
	}
}

async function getEndpointSubscriptions(
	req: Request,
	res: Response,
): Promise<void> {
	const userId = req.user!.id;
	const endpointId = Number(req.params.id);

	if (endpointId <= 0 || !Number.isInteger(endpointId)) {
		res.status(400).json({ message: 'Invalid/Missing Endpoint Id' });
		return;
	}

	try {
		const endpoint = await db.WebhookEndpoint.findOne({
			where: { id: endpointId, userId },
			include: [
				{
					model: db.EndpointSubscription,
					as: 'subscriptions',
					attributes: ['eventType'],
				},
			],
		});
		if (!endpoint) {
			res.status(404).json({ message: 'Endpoint not found' });
			return;
		}

		res.status(200).json({
			eventTypes: endpoint.subscriptions.map((s: any) => s.eventType),
		});
	} catch (error) {
		console.error('getEndpointSubscriptions controller error: ', error);
		res.status(500).json({ message: 'Internal Server Error' });
	}
}

async function postRotateSecret(req: Request, res: Response): Promise<void> {
	const userId = req.user!.id;
	const endpointId = Number(req.params.id);

	if (endpointId <= 0 || !Number.isInteger(endpointId)) {
		res.status(400).json({ message: 'Invalid/Missing Endpoint Id' });
		return;
	}

	try {
		const endpoint = await db.WebhookEndpoint.findOne({
			where: { id: endpointId, userId },
		});
		if (!endpoint) {
			res.status(404).json({ message: 'Endpoint not found' });
			return;
		}

		const { secret, encryptionKey } = getEncryptionSecretAndKey();

		const signingSecret = encryptSecret(secret, encryptionKey);

		endpoint.signingSecret = signingSecret;
		await endpoint.save();

		res.status(200).json({
			message: 'Secret rotated successfully',
			signingSecret: secret,
		});
	} catch (error) {
		console.error('postRotateSecret controller error: ', error);
		res.status(500).json({ message: 'Internal Server Error' });
	}
}

export {
	postEndpoints,
	getEndpoints,
	getEndpoint,
	patchEndpoint,
	deleteEndpoint,
	putEndpointSubscription,
	getEndpointSubscriptions,
	postRotateSecret,
};
