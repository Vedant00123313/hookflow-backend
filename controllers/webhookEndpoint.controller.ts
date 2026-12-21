import { Request, Response } from 'express';
import { createHash } from 'crypto';
const db = require('../models');

async function postEndpoints(req: Request, res: Response): Promise<void> {
	const userId = req.user!.id;
	const { url } = req.body;

	const urlHash = createHash('sha256').update(url).digest('hex');
	try {
		await db.WebhookEndpoint.create({
			userId,
			url,
			urlHash,
		});
		res.status(201).json({ message: 'Endpoint Created Successfully' });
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

export {
	postEndpoints,
	getEndpoints,
	getEndpoint,
	patchEndpoint,
	deleteEndpoint,
};
