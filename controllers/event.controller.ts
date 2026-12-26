import { Request, Response } from 'express';
import { Transaction } from 'sequelize';
import { enqueueDelivery } from '../queues/delivery.queue';
const db = require('../models');

async function postEvents(req: Request, res: Response): Promise<void> {
	const userId = req.user!.id;
	const { eventType, data } = req.body;

	try {
		const eventDeliveries = await db.sequelize.transaction(
			async (t: Transaction) => {
				const event = await db.Event.create(
					{
						userId,
						eventType,
						data,
					},
					{ transaction: t },
				);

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
					eventId: event.id,
				}));
				await db.EventDelivery.bulkCreate(deliveries, { transaction: t });

				const storedDeliveries = await db.EventDelivery.findAll({
					where: { eventId: event.id },
					attributes: ['id'],
					transaction: t,
				});

				const deliveryIds = storedDeliveries.map((delivery: any) => {
					return delivery.id;
				});

				return { eventId: event.id, deliveryIds };
			},
		);

		const results = await Promise.allSettled(
			eventDeliveries.deliveryIds.map((id: number) => enqueueDelivery(id)),
		);

		results.forEach((result) => {
			if (result.status === 'rejected') {
				console.error('Error EnQueuing into the queue: ', result.reason);
			}
		});

		res.status(202).json({
			message: 'Event Recieved successfully',
			id: eventDeliveries.eventId,
		});
	} catch (error) {
		console.log('postEvents controller error: ', error);
		res.status(500).json('Internal Server Error');
	}
}

export { postEvents };
