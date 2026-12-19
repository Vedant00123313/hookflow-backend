'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
	async up(queryInterface, Sequelize) {
		await queryInterface.createTable('users', {
			id: {
				type: Sequelize.INTEGER,
				primaryKey: true,
				autoIncrement: true,
				allowNull: false,
			},

			name: {
				type: Sequelize.STRING(100),
				allowNull: false,
			},

			email: {
				type: Sequelize.STRING(255),
				allowNull: false,
				unique: true,
			},

			passwordHash: {
				type: Sequelize.STRING,
				allowNull: false,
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
	},

	async down(queryInterface, Sequelize) {
		await queryInterface.dropTable('users');
	},
};
