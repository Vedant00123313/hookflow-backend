import { z } from 'zod';
import { isIP } from 'net';

function isRestrictedIP(ip: string): boolean {
	// IPv4
	if (isIP(ip) === 4) {
		const [a, b] = ip.split('.').map(Number);

		if (!a || !b) return true;

		return (
			a === 0 ||
			a === 10 ||
			a === 127 ||
			(a === 100 && b >= 64 && b <= 127) ||
			(a === 169 && b === 254) ||
			(a === 172 && b >= 16 && b <= 31) ||
			(a === 192 && b === 168) ||
			(a === 192 && b === 0) ||
			(a === 198 && (b === 18 || b === 19)) ||
			a >= 224
		);
	}

	// IPv6
	if (isIP(ip) === 6) {
		const normalized = ip.toLowerCase();

		return (
			normalized === '::' ||
			normalized === '::1' ||
			normalized.startsWith('fc') ||
			normalized.startsWith('fd') ||
			normalized.startsWith('fe8') ||
			normalized.startsWith('fe9') ||
			normalized.startsWith('fea') ||
			normalized.startsWith('feb')
		);
	}

	return false;
}

export const createWebhookEndpointSchema = z.object({
	url: z
		.string()
		.trim()
		.max(2048)
		.pipe(
			z
				.url({ protocol: /^https$/, error: 'Invalid url' })
				.refine(
					(data) => {
						const hostname = new URL(data).hostname.toLowerCase();
						return (
							hostname !== 'localhost' &&
							!hostname.endsWith('.localhost') &&
							hostname !== 'localhost.localdomain'
						);
					},
					{ error: 'Localhost url not allowed' },
				)
				.refine(
					(data) => {
						const hostname = new URL(data).hostname.toLowerCase();
						return !isRestrictedIP(hostname);
					},
					{ error: 'Private/Restricted Ips not allowed' },
				),
		),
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
