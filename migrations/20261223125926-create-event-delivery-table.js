'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
	async up(queryInterface, Sequelize) {
		await queryInterface.createTable('event_delivery', {
			id: {
				type: Sequelize.INTEGER,
				primaryKey: true,
				allowNull: false,
				autoIncrement: true,
			},
			eventId: {
				type: Sequelize.INTEGER,
				allowNull: false,
				references: {
					model: 'events',
					key: 'id',
				},
				onUpdate: 'CASCADE',
				onDelete: 'RESTRICT',
			},
			endpointId: {
				type: Sequelize.INTEGER,
				allowNull: false,
				references: {
					model: 'webhook_endpoints',
					key: 'id',
				},
				onUpdate: 'CASCADE',
				onDelete: 'RESTRICT',
			},
			status: {
				type: Sequelize.STRING(20),
				allowNull: false,
				defaultValue: 'pending',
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

		await queryInterface.addIndex('event_delivery', ['eventId', 'createdAt'], {
			name: 'idx_event_delivery_eventId_createdAt',
		});
		await queryInterface.addIndex(
			'event_delivery',
			['endpointId', 'createdAt'],
			{
				name: 'idx_event_delivery_endpointId_createdAt',
			},
		);

		await queryInterface.addConstraint('event_delivery', {
			fields: ['eventId', 'endpointID'],
			type: 'unique',
			name: 'unique_event_delivery_eventId_endpointID',
		});
	},

	async down(queryInterface, Sequelize) {
		await queryInterface.dropTable('event_delivery');
	},
};
