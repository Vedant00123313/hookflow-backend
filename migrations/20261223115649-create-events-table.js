'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
	async up(queryInterface, Sequelize) {
		await queryInterface.createTable('events', {
			id: {
				type: Sequelize.INTEGER,
				primaryKey: true,
				allowNull: false,
				autoIncrement: true,
			},
			userId: {
				type: Sequelize.INTEGER,
				allowNull: false,
				references: {
					model: 'users',
					key: 'id',
				},
				onDelete: 'CASCADE',
				onUpdate: 'CASCADE',
			},
			eventType: {
				type: Sequelize.STRING(100),
				allowNull: false,
			},
			data: {
				type: Sequelize.JSON,
				allowNull: false,
			},
			createdAt: {
				type: Sequelize.DATE,
				allowNull: false,
			},
		});

		await queryInterface.addIndex('events', ['userId', 'createdAt'], {
			name: 'idx_events_userId_createdAt',
		});
	},

	async down(queryInterface, Sequelize) {
		await queryInterface.dropTable('events');
	},
};
