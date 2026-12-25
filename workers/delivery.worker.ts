import { Worker } from 'bullmq';
import { DELIVERY_QUEUE_NAME, JobData } from '../queues/delivery.contract';
import { createWorkerConnection } from '../config/redis';
const db = require('../models');

const worker = new Worker<JobData>(
	DELIVERY_QUEUE_NAME,
	async function (job) {
		const id = job.data.eventDeliveryId;
		const storedDelivery = await db.EventDelivery.findOne({
			where: { id, status: 'pending' },
			attributes: ['id', 'endpointId', 'status'],
			include: [
				{
					model: db.WebhookEndpoint,
					as: 'endpoint',
					attributes: ['id', 'url', 'active'],
				},
				{
					model: db.Event,
					as: 'event',
					attributes: ['id', 'eventType', 'data'],
				},
			],
		});
		if (!storedDelivery) {
			console.log(`Missing/Already Processed Delivery Record ${id}`);
			return;
		}

		if (!storedDelivery.endpoint.active) {
			storedDelivery.status = 'skipped';
			await storedDelivery.save();
			console.log(`Skipped Delivery ${id} (inactive endpoint)`);
			return;
		}

		console.log(`would send Delivery ${id} to ${storedDelivery.endpoint.url}`);
	},
	{
		connection: createWorkerConnection(),
	},
);

worker.on('failed', (job, error) => {
	console.error(`Job:${job?.id} Failure `, error.message);
});
worker.on('error', (error) => {
	console.error(`Worker Error: `, error);
});

console.log('Worker Started');
