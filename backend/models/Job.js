const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const File = require('./File');

const Job = sequelize.define('Job', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  file_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: { model: 'files', key: 'id' },
  },
  status: {
    type: DataTypes.STRING(20),
    defaultValue: 'pending',
    allowNull: false,
    validate: { isIn: [['pending', 'processing', 'completed', 'failed']] },
  },
  progress: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    validate: { min: 0, max: 100 },
  },
  attempts: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  max_attempts: {
    type: DataTypes.INTEGER,
    defaultValue: 3,
  },
  error_message: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  created_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
}, {
  tableName: 'jobs',
  timestamps: true,
  underscored: true,
});

Job.belongsTo(File, { foreignKey: 'file_id', as: 'file' });
File.hasOne(Job, { foreignKey: 'file_id', as: 'job' });

module.exports = Job;
