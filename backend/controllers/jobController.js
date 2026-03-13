const Job = require('../models/Job');
const Result = require('../models/Result');
const File = require('../models/File');
const logger = require('../config/logger');

/**
 * GET /api/jobs/:jobId/status
 * Returns current status and progress of a processing job.
 */
const getJobStatus = async (req, res) => {
  const { jobId } = req.params;

  try {
    const job = await Job.findByPk(jobId, {
      attributes: ['id', 'status', 'progress', 'attempts', 'error_message', 'created_at'],
      include: [{ model: File, as: 'file', attributes: ['original_name', 'file_type', 'file_size'] }],
    });

    if (!job) {
      return res.status(404).json({ error: 'Job not found.' });
    }

    return res.json({
      jobId: job.id,
      status: job.status,
      progress: job.progress,
      attempts: job.attempts,
      file: job.file,
      errorMessage: job.error_message || null,
      createdAt: job.created_at,
    });
  } catch (err) {
    logger.error('getJobStatus error:', err);
    return res.status(500).json({ error: 'Failed to retrieve job status.' });
  }
};

/**
 * GET /api/jobs/:jobId/result
 * Returns the processed result once a job is completed.
 */
const getJobResult = async (req, res) => {
  const { jobId } = req.params;

  try {
    const job = await Job.findByPk(jobId);
    if (!job) {
      return res.status(404).json({ error: 'Job not found.' });
    }

    if (job.status !== 'completed') {
      return res.status(400).json({
        error: `Job is not yet completed. Current status: ${job.status}`,
        status: job.status,
        progress: job.progress,
      });
    }

    const result = await Result.findOne({ where: { job_id: jobId } });
    if (!result) {
      return res.status(404).json({ error: 'Result not found.' });
    }

    return res.json({
      jobId,
      wordCount: result.word_count,
      paragraphCount: result.paragraph_count,
      topKeywords: result.keywords,
      characterCount: result.character_count,
      sentenceCount: result.sentence_count,
      processingTimeMs: result.processing_time_ms,
      completedAt: result.created_at,
    });
  } catch (err) {
    logger.error('getJobResult error:', err);
    return res.status(500).json({ error: 'Failed to retrieve result.' });
  }
};

/**
 * GET /api/jobs
 * Returns a list of all jobs (for dashboard/monitoring).
 */
const listJobs = async (req, res) => {
  try {
    const jobs = await Job.findAll({
      order: [['created_at', 'DESC']],
      limit: 50,
      include: [{ model: File, as: 'file', attributes: ['original_name', 'file_type', 'file_size'] }],
    });

    return res.json({ jobs: jobs.map(j => ({
      jobId: j.id,
      status: j.status,
      progress: j.progress,
      file: j.file,
      createdAt: j.created_at,
    })) });
  } catch (err) {
    logger.error('listJobs error:', err);
    return res.status(500).json({ error: 'Failed to retrieve jobs.' });
  }
};

module.exports = { getJobStatus, getJobResult, listJobs };
