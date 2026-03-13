const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const InterestEntry = sequelize.define('InterestEntry', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  name: {
    type: DataTypes.STRING(100),
    allowNull: false,
    validate: { notEmpty: true },
  },
  email: {
    type: DataTypes.STRING(255),
    allowNull: false,
    validate: { isEmail: true },
  },
  selected_step: {
    type: DataTypes.STRING(100),
    allowNull: false,
  },
}, {
  tableName: 'interest_entries',
  timestamps: true,
  underscored: true,
});

module.exports = InterestEntry;
