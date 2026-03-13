const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const User = require('./User');

const File = sequelize.define('File', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  user_id: {
    type: DataTypes.UUID,
    allowNull: true,
    references: { model: 'users', key: 'id' },
  },
  original_name: {
    type: DataTypes.STRING(255),
    allowNull: false,
  },
  file_path: {
    type: DataTypes.STRING(500),
    allowNull: false,
  },
  file_type: {
    type: DataTypes.STRING(10),
    allowNull: false,
    validate: { isIn: [['pdf', 'txt']] },
  },
  file_size: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  uploaded_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
}, {
  tableName: 'files',
  timestamps: true,
  underscored: true,
});

File.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
User.hasMany(File, { foreignKey: 'user_id', as: 'files' });

module.exports = File;
