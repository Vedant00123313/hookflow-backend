import { Queue } from 'bullmq';
import { createApiConnection } from '../config/redis';
import { DELIVERY_QUEUE_NAME, JobData } from './delivery.contract';

const redisConnection = createApiConnection();

const deliveryQueue = new Queue<JobData>(DELIVERY_QUEUE_NAME, {
	connection: redisConnection,
	defaultJobOptions: {
		removeOnComplete: { count: 100 },
		removeOnFail: { count: 500 },
	},
});

deliveryQueue.on('error', (error) => {
	console.error('Delivery Queue Error: ', error.message);
});

export async function enqueueDelivery(eventDeliveryId: number) {
	await deliveryQueue.add(
		'deliver',
		{ eventDeliveryId },
		{
			jobId: `delivery-${eventDeliveryId}`,
		},
	);
}
