import { createCipheriv, randomBytes, createDecipheriv } from 'crypto';

function encryptSecret(secret: string, encryptionKey: Buffer<ArrayBuffer>) {
	const iv = randomBytes(12);
	const cipher = createCipheriv('aes-256-gcm', encryptionKey, iv);

	const encrypted = Buffer.concat([
		cipher.update(secret, 'utf-8'),
		cipher.final(),
	]);

	const authTag = cipher.getAuthTag();

	return [
		iv.toString('hex'),
		authTag.toString('hex'),
		encrypted.toString('hex'),
	].join(':');
}

function decryptSecret(
	encryptedSecret: string,
	encryptionKey: Buffer<ArrayBuffer>,
) {
	const [ivHex, authHex, encryptedHex] = encryptedSecret.split(':');

	if (!ivHex || !authHex || !encryptedHex) {
		throw new Error('Encrypted secret not in format IV:AUTHTAG:ENCRYPTED');
	}

	const iv = Buffer.from(ivHex, 'hex');
	const auth = Buffer.from(authHex, 'hex');
	const encrypted = Buffer.from(encryptedHex, 'hex');

	const decipher = createDecipheriv('aes-256-gcm', encryptionKey, iv);
	decipher.setAuthTag(auth);

	const decrypted = Buffer.concat([
		decipher.update(encrypted),
		decipher.final(),
	]);

	return decrypted.toString('utf-8');
}

export { encryptSecret, decryptSecret };
