import { Request, Response } from 'express';
import { Transaction } from 'sequelize';
const db = require('../models');

async function postEvents(req: Request, res: Response): Promise<void> {
	const userId = req.user!.id;
	const { eventType, data } = req.body;
	let eventId!: number;

	try {
		await db.sequelize.transaction(async (t: Transaction) => {
			const event = await db.Event.create(
				{
					userId,
					eventType,
					data,
				},
				{ transaction: t },
			);
			eventId = event.id;

			const endpoints = await db.WebhookEndpoint.findAll({
				where: { userId, active: true },
				include: [
					{
						model: db.EndpointSubscription,
						as: 'subscriptions',
						attributes: ['eventType'],
						where: { eventType },
						required: true,
					},
				],
				attributes: ['id'],
				transaction: t,
			});

			const deliveries = endpoints.map((endpoint: any) => ({
				endpointId: endpoint.id,
				eventId,
			}));
			await db.EventDelivery.bulkCreate(deliveries, { transaction: t });
		});

		res.status(202).json({ message: 'Event Recieved successfully', eventId });
	} catch (error) {
		console.log('postEvents controller error: ', error);
		res.status(500).json('Internal Server Error');
	}
}

export { postEvents };
