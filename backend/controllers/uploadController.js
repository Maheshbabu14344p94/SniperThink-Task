const path = require('path');
const { v4: uuidv4 } = require('uuid');
const File = require('../models/File');
const Job = require('../models/Job');
const { fileQueue } = require('../services/queueService');
const logger = require('../config/logger');

/**
 * POST /api/upload
 * Uploads a file, creates a DB record, and enqueues a processing job.
 */
const uploadFile = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file provided.' });
  }

  const { originalname, filename, path: filePath, size, mimetype } = req.file;
  const ext = path.extname(originalname).slice(1).toLowerCase();

  if (!['pdf', 'txt'].includes(ext)) {
    return res.status(400).json({ error: 'Only PDF and TXT files are supported.' });
  }

  if (size > 10 * 1024 * 1024) {
    return res.status(400).json({ error: 'File size must not exceed 10MB.' });
  }

  try {
    // Create file DB record
    const fileRecord = await File.create({
      original_name: originalname,
      file_path: filePath,
      file_type: ext,
      file_size: size,
    });

    // Create job record
    const job = await Job.create({
      file_id: fileRecord.id,
      status: 'pending',
      progress: 0,
    });

    // Enqueue background job
    await fileQueue.add(
      { jobId: job.id, fileId: fileRecord.id, filePath, fileType: ext },
      {
        attempts: 3,
        backoff: { type: 'exponential', delay: 2000 },
        removeOnComplete: false,
        removeOnFail: false,
      }
    );

    logger.info(`File uploaded and job enqueued: jobId=${job.id}`);

    return res.status(202).json({
      message: 'File uploaded successfully. Processing started.',
      jobId: job.id,
      fileId: fileRecord.id,
      fileName: originalname,
    });
  } catch (err) {
    logger.error('uploadFile error:', err);
    return res.status(500).json({ error: 'Failed to process upload.' });
  }
};

module.exports = { uploadFile };
