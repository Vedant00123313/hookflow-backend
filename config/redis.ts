import { Redis } from 'ioredis';
const redisUrl = process.env.REDIS_URL;

if (!redisUrl) {
	throw new Error('REDIS_URL NOT CONFIGURED');
}
export const createApiConnection = () =>
	new Redis(redisUrl, { enableOfflineQueue: false });

export const createWorkerConnection = () =>
	new Redis(redisUrl, { maxRetriesPerRequest: null });
