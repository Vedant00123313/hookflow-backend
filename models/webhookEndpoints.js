const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
	const WebhookEndpoint = sequelize.define(
		'WebhookEndpoint',
		{
			id: {
				type: DataTypes.INTEGER,
				primaryKey: true,
				allowNull: false,
				autoIncrement: true,
			},
			userId: {
				type: DataTypes.INTEGER,
				allowNull: false,
			},
			url: {
				type: DataTypes.STRING(2048),
				allowNull: false,
			},
			urlHash: {
				type: DataTypes.STRING(64),
				allowNull: false,
			},
			signingSecret: {
				type: DataTypes.STRING,
				allowNull: false,
			},
			active: {
				type: DataTypes.BOOLEAN,
				allowNull: false,
				defaultValue: true,
			},
		},
		{
			tableName: 'webhook_endpoints',
		},
	);

	WebhookEndpoint.associate = (models) => {
		WebhookEndpoint.belongsTo(models.User, {
			foreignKey: 'userId',
			as: 'user',
		});

		WebhookEndpoint.hasMany(models.EndpointSubscription, {
			foreignKey: 'endpointId',
			as: 'subscriptions',
		});

		WebhookEndpoint.hasMany(models.EventDelivery, {
			foreignKey: 'endpointId',
			as: 'deliveries',
		});
	};
	return WebhookEndpoint;
};
