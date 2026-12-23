import { createHmac } from 'node:crypto';

function createSignature(secret: string, payload: string, timestamp: number) {
	const signedPayload = `${timestamp}:${payload}`;

	const signature = createHmac('sha256', secret)
		.update(signedPayload, 'utf-8')
		.digest('hex');

	return signature;
}

export { createSignature };
