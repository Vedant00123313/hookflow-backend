'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
	async up(queryInterface, Sequelize) {
		await queryInterface.createTable('endpoint_subscriptions', {
			endpointId: {
				type: Sequelize.INTEGER,
				allowNull: false,
				primaryKey: true,
				references: {
					model: 'webhook_endpoints',
					key: 'id',
				},
				onDelete: 'CASCADE',
				onUpdate: 'CASCADE',
			},
			eventType: {
				type: Sequelize.STRING(100),
				allowNull: false,
				primaryKey: true,
			},
			createdAt: {
				type: Sequelize.DATE,
				allowNull: false,
			},
			updatedAt: {
				type: Sequelize.DATE,
				allowNull: false,
			},
		});

		await queryInterface.addIndex('endpoint_subscriptions', ['eventType'], {
			name: 'idx_endpoint_subscriptions_event_type',
		});
	},

	async down(queryInterface, Sequelize) {
		await queryInterface.dropTable('endpoint_subscriptions');
	},
};
