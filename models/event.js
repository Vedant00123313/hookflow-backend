const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
	const Event = sequelize.define(
		'Event',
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
			eventType: {
				type: DataTypes.STRING(100),
				allowNull: false,
			},
			data: {
				type: DataTypes.JSON,
				allowNull: false,
			},
		},
		{
			tablename: 'events',
			timestamps: true,
			updatedAt: false,
		},
	);

	Event.associate = (models) => {
		Event.belongsTo(models.User, {
			foreignKey: 'userId',
			as: 'user',
		});

		Event.hasMany(models.EventDelivery, {
			foreignKey: 'eventId',
			as: 'deliveries',
		});
	};

	return Event;
};
