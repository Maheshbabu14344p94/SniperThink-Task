/**
 * Background Worker — File Processor
 *
 * Run with: node workers/fileProcessor.js
 * Processes jobs from the Bull "file-processing" queue.
 * Supports concurrency (multiple jobs simultaneously).
 * Handles retries & failure tracking.
 */

require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });

const { sequelize } = require('../config/database');
const { fileQueue } = require('../services/queueService');
const { analyzeFile } = require('../services/fileService');
const Job = require('../models/Job');
const Result = require('../models/Result');
const logger = require('../config/logger');

const CONCURRENCY = parseInt(process.env.WORKER_CONCURRENCY) || 3;

async function processJob(bullJob) {
  const { jobId, fileId, filePath, fileType } = bullJob.data;
  const startTime = Date.now();
  logger.info(`Worker processing jobId=${jobId}, file=${filePath}`);

  // 1. Mark job as processing
  await Job.update(
    { status: 'processing', progress: 10 },
    { where: { id: jobId } }
  );
  await bullJob.progress(10);

  // 2. Analyze file
  let analysis;
  try {
    await bullJob.progress(30);
    await Job.update({ progress: 30 }, { where: { id: jobId } });

    analysis = await analyzeFile(filePath, fileType);

    await bullJob.progress(75);
    await Job.update({ progress: 75 }, { where: { id: jobId } });
  } catch (err) {
    logger.error(`File analysis failed for jobId=${jobId}:`, err);
    throw err; // Bull will retry based on job options
  }

  // 3. Store result
  await Result.create({
    job_id: jobId,
    word_count: analysis.wordCount,
    paragraph_count: analysis.paragraphCount,
    sentence_count: analysis.sentenceCount,
    character_count: analysis.characterCount,
    keywords: analysis.topKeywords,
    processing_time_ms: Date.now() - startTime,
  });

  // 4. Mark job as completed
  await Job.update(
    { status: 'completed', progress: 100 },
    { where: { id: jobId } }
  );
  await bullJob.progress(100);

  logger.info(`Job completed: jobId=${jobId} in ${Date.now() - startTime}ms`);
  return { jobId, status: 'completed' };
}

async function startWorker() {
  try {
    await sequelize.authenticate();
    logger.info('Worker: DB connection established.');
    await sequelize.sync();

    logger.info(`Worker started. Concurrency: ${CONCURRENCY}`);

    fileQueue.process(CONCURRENCY, async (job) => {
      try {
        return await processJob(job);
      } catch (err) {
        const { jobId } = job.data;
        const attempts = job.attemptsMade + 1;
        const maxAttempts = job.opts.attempts || 3;

        logger.error(`Job attempt ${attempts}/${maxAttempts} failed for jobId=${jobId}: ${err.message}`);

        if (attempts >= maxAttempts) {
          await Job.update(
            {
              status: 'failed',
              error_message: err.message,
              attempts,
            },
            { where: { id: jobId } }
          );
          logger.error(`Job permanently failed: jobId=${jobId}`);
        } else {
          await Job.update(
            { status: 'pending', attempts, error_message: err.message },
            { where: { id: jobId } }
          );
        }

        throw err; // Re-throw so Bull handles retry
      }
    });

    // Graceful shutdown
    process.on('SIGTERM', async () => {
      logger.info('Worker shutting down...');
      await fileQueue.close();
      process.exit(0);
    });

    process.on('SIGINT', async () => {
      logger.info('Worker shutting down...');
      await fileQueue.close();
      process.exit(0);
    });
  } catch (err) {
    logger.error('Worker startup failed:', err);
    process.exit(1);
  }
}

startWorker();
