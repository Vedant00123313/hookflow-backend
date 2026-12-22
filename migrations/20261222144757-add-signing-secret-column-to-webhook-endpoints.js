'use strict';

const { randomBytes, createCipheriv } = require('crypto');

function encryptSecret(secret, encryptionKey) {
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

/** @type {import('sequelize-cli').Migration} */
module.exports = {
	async up(queryInterface, Sequelize) {
		const encryptionKey = Buffer.from(
			process.env.ENDPOINT_SECRET_ENCRYPTION_KEY || '',
			'hex',
		);

		if (encryptionKey.length !== 32) {
			throw new Error('Encryption Key not configured');
		}

		const [endpoints] = await queryInterface.sequelize.query(
			'SELECT id FROM webhook_endpoints',
		);

		await queryInterface.addColumn('webhook_endpoints', 'signingSecret', {
			type: Sequelize.STRING,
			allowNull: true,
		});

		//fill  existing
		for (const endpoint of endpoints) {
			const signingSecret = randomBytes(32).toString('base64url');

			const encryptedSecret = encryptSecret(signingSecret, encryptionKey);

			await queryInterface.bulkUpdate(
				'webhook_endpoints',
				{
					signingSecret: encryptedSecret,
				},
				{ id: endpoint.id },
			);
		}

		await queryInterface.changeColumn('webhook_endpoints', 'signingSecret', {
			type: Sequelize.STRING,
			allowNull: false,
		});
	},

	async down(queryInterface, Sequelize) {
		await queryInterface.removeColumn('webhook_endpoints', 'signingSecret');
	},
};
