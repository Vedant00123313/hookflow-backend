const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
	const EndpointSubscription = sequelize.define(
		'EndpointSubscription',
		{
			endpointId: {
				type: DataTypes.INTEGER,
				allowNull: false,
				primaryKey: true,
			},
			eventType: {
				type: DataTypes.STRING(100),
				allowNull: false,
				primaryKey: true,
			},
		},
		{
			tableName: 'endpoint_subscriptions',
		},
	);

	EndpointSubscription.associate = (models) => {
		EndpointSubscription.belongsTo(models.WebhookEndpoint, {
			foreignKey: 'endpointId',
			as: 'endpoint',
		});
	};

	return EndpointSubscription;
};
