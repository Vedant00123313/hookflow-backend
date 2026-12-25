const { DataTypes, Sequelize } = require('sequelize');

module.exports = (sequelize) => {
	const ApiKey = sequelize.define(
		'ApiKey',
		{
			id: {
				type: DataTypes.INTEGER,
				primaryKey: true,
				allowNull: false,
				autoIncrement: true,
			},
			name: {
				type: DataTypes.STRING(100),
				allowNull: false,
			},
			userId: {
				type: DataTypes.INTEGER,
				allowNull: false,
			},
			keyHash: {
				type: DataTypes.STRING(64),
				unique: true,
				allowNull: false,
			},
			lastUsedAt: {
				type: DataTypes.DATE,
				allowNull: true,
			},
			revokedAt: {
				type: DataTypes.DATE,
				allowNull: true,
			},
		},
		{ tableName: 'api_keys' },
	);

	ApiKey.associate = (models) => {
		ApiKey.belongsTo(models.User, {
			foreignKey: 'userId',
			as: 'user',
		});
	};

	return ApiKey;
};
