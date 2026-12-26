'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
	async up(queryInterface, Sequelize) {
		await queryInterface.createTable('event_delivery_attempts', {
			id: {
				type: Sequelize.INTEGER,
				primaryKey: true,
				allowNull: false,
				autoIncrement: true,
			},
			deliveryId: {
				type: Sequelize.INTEGER,
				allowNull: false,
				references: {
					model: 'event_delivery',
					key: 'id',
				},
				onDelete: 'RESTRICT',
				onUpdate: 'CASCADE',
			},
			attemptNumber: {
				type: Sequelize.INTEGER,
				allowNull: false,
			},
			httpStatusCode: {
				type: Sequelize.SMALLINT,
				allowNull: true,
			},
			errorMsg: {
				type: Sequelize.STRING,
				allowNull: true,
			},
			attemptedAt: {
				type: Sequelize.DATE,
				allowNull: false,
			},
			durationMs: {
				type: Sequelize.INTEGER,
				allowNull: true,
			},
		});

		await queryInterface.addConstraint('event_delivery_attempts', {
			type: 'unique',
			fields: ['deliveryId', 'attemptNumber'],
		});
	},

	async down(queryInterface, Sequelize) {
		await queryInterface.dropTable('event_delivery_attempts');
	},
};
