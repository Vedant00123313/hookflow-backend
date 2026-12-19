import { createHash, randomUUID } from 'node:crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const db = require('../models');

const REFRESH_TOKEN_TTL_SEC = 7 * 24 * 60 * 60;

function getJWTSecrets() {
	const accessSecret = process.env.JWT_ACCESS_TOKEN_SECRET;
	const refreshSecret = process.env.JWT_REFRESH_TOKEN_SECRET;

	if (typeof accessSecret != 'string' || typeof refreshSecret != 'string') {
		throw new Error('JWT secrets are not configured');
	}
	return { accessSecret, refreshSecret };
}

export async function rotateRefreshToken(refreshToken: string) {
	const { accessSecret, refreshSecret } = getJWTSecrets();

	// 1. Verify the refresh JWT
	let decoded;

	try {
		decoded = jwt.verify(refreshToken, refreshSecret);
	} catch {
		return null;
	}

	// 2. Validate its payload
	if (
		typeof decoded === 'string' ||
		typeof decoded.id !== 'number' ||
		decoded.role !== 'user' ||
		typeof decoded.jti !== 'string'
	) {
		return null;
	}

	// 3. Hash the original JWT
	const tokenHash = createHash('sha256').update(refreshToken).digest('hex');

	// 4. Rotate the token inside a transaction
	return db.sequelize.transaction(async (transaction: any) => {
		const storedToken = await db.RefreshToken.findOne({
			where: { tokenHash },
			transaction,
			lock: transaction.LOCK.UPDATE,
		});

		if (
			!storedToken ||
			storedToken.revokedAt ||
			storedToken.userId !== decoded.id
		) {
			return null;
		}

		const now = new Date();

		// Revoke the old refresh token
		await storedToken.update({ revokedAt: now }, { transaction });

		// Generate new tokens
		const payload = {
			id: decoded.id,
			role: 'user',
		};

		const newAccessToken = jwt.sign(
			{ ...payload, jti: randomUUID() },
			accessSecret,
			{ expiresIn: '15m' },
		);

		const newRefreshToken = jwt.sign(
			{ ...payload, jti: randomUUID() },
			refreshSecret,
			{ expiresIn: REFRESH_TOKEN_TTL_SEC },
		);

		// Store the new refresh-token hash
		const newTokenHash = createHash('sha256')
			.update(newRefreshToken)
			.digest('hex');

		await db.RefreshToken.create(
			{
				userId: decoded.id,
				tokenHash: newTokenHash,
				expiresAt: new Date(now.getTime() + REFRESH_TOKEN_TTL_SEC * 1000),
			},
			{ transaction },
		);

		return {
			accessToken: newAccessToken,
			refreshToken: newRefreshToken,
		};
	});
}

export async function revokeRefreshToken(refreshToken: string) {
	const tokenHash = createHash('sha256').update(refreshToken).digest('hex');
	await db.RefreshToken.update(
		{ revokedAt: new Date() },
		{ where: { tokenHash, revokedAt: null } },
	);
}

export async function handleLogin(email: string, password: string) {
	const usr = await db.User.findOne({ where: { email } });
	if (!usr) {
		return null;
	}
	const isValid = await bcrypt.compare(password, usr.passwordHash);
	if (!isValid) {
		return null;
	}

	const { accessSecret, refreshSecret } = getJWTSecrets();

	const payload = { id: usr.id, role: 'user' };

	const accessToken = jwt.sign(
		{ ...payload, jti: randomUUID() },
		accessSecret,
		{
			expiresIn: '15m',
		},
	);

	const refreshToken = jwt.sign(
		{ ...payload, jti: randomUUID() },
		refreshSecret,
		{
			expiresIn: REFRESH_TOKEN_TTL_SEC,
		},
	);

	const tokenHash = createHash('sha256').update(refreshToken).digest('hex');

	await db.RefreshToken.create({
		userId: usr.id,
		tokenHash,
		expiresAt: new Date(Date.now() + REFRESH_TOKEN_TTL_SEC * 1000),
	});

	return { accessToken, refreshToken };
}
