'use strict';

const { createHash } = require('node:crypto');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
	async up(queryInterface, Sequelize) {
		const [endpoints] = await queryInterface.sequelize.query(
			'SELECT id, userId, url FROM webhook_endpoints',
		);

		const seen = new Map();
		const dups = [];

		for (const endpoint of endpoints) {
			const urlHash = createHash('sha256').update(endpoint.url).digest('hex');
			endpoint.urlHash = urlHash;
			const key = `${endpoint.userId}:${urlHash}`;

			if (seen.has(key)) {
				dups.push({
					userId: endpoint.userId,
					endpointIds: [endpoint.id, seen.get(key)],
				});
			} else {
				seen.set(key, endpoint.id);
			}
		}

		if (dups.length > 0) {
			throw new Error(
				`Database contains duplicate urls entries for user, fix that before migration: ${JSON.stringify(dups)}`,
			);
		}

		await queryInterface.addColumn('webhook_endpoints', 'urlHash', {
			type: Sequelize.STRING(64),
			allowNull: true,
		});

		for (const endpoint of endpoints) {
			await queryInterface.bulkUpdate(
				'webhook_endpoints',
				{
					urlHash: endpoint.urlHash,
				},
				{ id: endpoint.id },
			);
		}

		await queryInterface.changeColumn('webhook_endpoints', 'urlHash', {
			type: Sequelize.STRING(64),
			allowNull: false,
		});

		await queryInterface.addIndex('webhook_endpoints', ['userId', 'urlHash'], {
			unique: true,
			name: 'unique_user_urlHash',
		});
	},

	async down(queryInterface, Sequelize) {
		await queryInterface.removeIndex(
			'webhook_endpoints',
			'unique_user_urlHash',
		);
		await queryInterface.removeColumn('webhook_endpoints', 'urlHash');
	},
};
