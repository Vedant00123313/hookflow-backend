const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
	const EventDelivery = sequelize.define(
		'EventDelivery',
		{
			id: {
				type: DataTypes.INTEGER,
				primaryKey: true,
				allowNull: false,
				autoIncrement: true,
			},
			eventId: {
				type: DataTypes.INTEGER,
				allowNull: false,
			},
			endpointId: {
				type: DataTypes.INTEGER,
				allowNull: false,
			},
			status: {
				type: DataTypes.STRING(20),
				allowNull: false,
				defaultValue: 'pending',
			},
		},
		{
			tableName: 'event_delivery',
		},
	);

	EventDelivery.associate = (models) => {
		EventDelivery.belongsTo(models.Event, {
			foreignKey: 'eventId',
			as: 'event',
		});
		EventDelivery.belongsTo(models.WebhookEndpoint, {
			foreignKey: 'endpointId',
			as: 'endpoint',
		});

		EventDelivery.hasMany(models.EventDeliveryAttempt, {
			foreignKey: 'deliveryId',
			as: 'attempts',
		});
	};

	return EventDelivery;
};
