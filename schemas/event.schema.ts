import { z } from 'zod';

export const createEventSchema = z.object({
	eventType: z
		.string({ error: 'Missing eventType field' })
		.trim()
		.min(1, { error: "EventType can't be empty" })
		.max(100, { error: 'EventType exceeded 100 char limit' })
		.toLowerCase(),
	data: z.record(z.string(), z.json(), { error: 'Invalid data field format' }),
});
