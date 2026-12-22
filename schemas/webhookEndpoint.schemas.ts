import { string, z } from 'zod';

export const createWebhookEndpointSchema = z.object({
	url: z
		.string()
		.trim()
		.max(2048)
		.pipe(z.url({ protocol: /^https?$/, error: 'Invalid url' })),
	active: z.boolean().optional(),
});

export const updateWebhookEndpointSchema = z
	.object({
		url: createWebhookEndpointSchema.shape.url.optional(),
		active: z.boolean().optional(),
	})
	.refine((data) => data.url != undefined || data.active != undefined, {
		error: 'At least one field must be provided',
	});

export const updateEndpointSubscriptionSchema = z.object({
	eventTypes: z
		.array(
			z
				.string()
				.trim()
				.min(1, 'Event type cannot be empty')
				.max(100)
				.toLowerCase(),
			{
				error: 'Array of strings required',
			},
		)
		.refine(
			(data) => {
				return new Set(data).size === data.length;
			},
			{ error: 'Duplicate subscriptions not allowed' },
		),
});
