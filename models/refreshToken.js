const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
	const RefreshToken = sequelize.define(
		'RefreshToken',
		{
			id: {
				type: DataTypes.INTEGER,
				primaryKey: true,
				autoIncrement: true,
				allowNull: false,
			},
			userId: {
				type: DataTypes.INTEGER,
				allowNull: false,
			},
			tokenHash: {
				type: DataTypes.STRING(64),
				unique: true,
			},
			expiresAt: {
				type: DataTypes.DATE,
				allowNull: false,
			},
			revokedAt: {
				type: DataTypes.DATE,
				allowNull: true,
			},
		},
		{ tableName: 'refresh_tokens' },
	);

	RefreshToken.associate = (models) => {
		RefreshToken.belongsTo(models.User, {
			foreignKey: 'userId',
			as: 'user',
		});
	};

	return RefreshToken;
};
