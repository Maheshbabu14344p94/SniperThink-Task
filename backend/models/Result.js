const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const Job = require('./Job');

const Result = sequelize.define('Result', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  job_id: {
    type: DataTypes.UUID,
    allowNull: false,
    unique: true,
    references: { model: 'jobs', key: 'id' },
  },
  word_count: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
  },
  paragraph_count: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
  },
  keywords: {
    type: DataTypes.JSONB,
    allowNull: false,
    defaultValue: [],
  },
  character_count: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
  },
  sentence_count: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
  },
  processing_time_ms: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
}, {
  tableName: 'results',
  timestamps: true,
  underscored: true,
});

Result.belongsTo(Job, { foreignKey: 'job_id', as: 'job' });
Job.hasOne(Result, { foreignKey: 'job_id', as: 'result' });

module.exports = Result;
