const Bull = require('bull');
const { redisConfig } = require('../config/redis');
const logger = require('../config/logger');

const fileQueue = new Bull('file-processing', {
  redis: redisConfig,
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 2000,
    },
    removeOnComplete: false,
    removeOnFail: false,
  },
});

fileQueue.on('error', (err) => {
  logger.error('Bull queue error:', err);
});

fileQueue.on('waiting', (jobId) => {
  logger.info(`Job waiting: ${jobId}`);
});

fileQueue.on('active', (job) => {
  logger.info(`Job active: ${job.id}`);
});

fileQueue.on('completed', (job, result) => {
  logger.info(`Job completed: ${job.id}`);
});

fileQueue.on('failed', (job, err) => {
  logger.error(`Job failed: ${job.id} — ${err.message}`);
});

module.exports = { fileQueue };
