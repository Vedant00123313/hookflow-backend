const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
	const User = sequelize.define(
		'User',
		{
			id: {
				type: DataTypes.INTEGER,
				primaryKey: true,
				autoIncrement: true,
			},
			name: {
				type: DataTypes.STRING(100),
				allowNull: false,
			},
			email: {
				type: DataTypes.STRING(255),
				unique: true,
				allowNull: false,
			},
			passwordHash: {
				type: DataTypes.STRING,
				allowNull: false,
			},
		},
		{
			tableName: 'users',
		},
	);

	User.associate = (models) => {
		User.hasMany(models.RefreshToken, {
			foreignKey: 'userId',
			as: 'refreshTokens',
		});

		User.hasMany(models.WebhookEndpoint, {
			foreignKey: 'userId',
			as: 'webhookEndpoints',
		});

		User.hasMany(models.Event, {
			foreignKey: 'userId',
			as: 'events',
		});

		User.hasMany(models.ApiKey, {
			foreignKey: 'userId',
			as: 'apiKeys',
		});
	};

	return User;
};
