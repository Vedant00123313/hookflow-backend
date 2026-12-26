const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
	const EventDeliveryAttempt = sequelize.define(
		'EventDeliveryAttempt',
		{
			id: {
				type: DataTypes.INTEGER,
				primaryKey: true,
				allowNull: false,
				autoIncrement: true,
			},
			deliveryId: {
				type: DataTypes.INTEGER,
				allowNull: false,
			},
			attemptNumber: {
				type: DataTypes.INTEGER,
				allowNull: false,
			},
			httpStatusCode: {
				type: DataTypes.SMALLINT,
				allowNull: true,
			},
			errorMsg: {
				type: DataTypes.STRING,
				allowNull: true,
			},
			attemptedAt: {
				type: DataTypes.DATE,
				allowNull: false,
			},
			durationMs: {
				type: DataTypes.INTEGER,
				allowNull: true,
			},
		},
		{
			tableName: 'event_delivery_attempts',
			timestamps: false,
		},
	);

	EventDeliveryAttempt.associate = (models) => {
		EventDeliveryAttempt.belongsTo(models.EventDelivery, {
			foreignKey: 'deliveryId',
			as: 'delivery',
		});
	};

	return EventDeliveryAttempt;
};
