const express = require('express');
const { getJobStatus, getJobResult, listJobs } = require('../controllers/jobController');

const router = express.Router();

// GET /api/jobs
router.get('/', listJobs);

// GET /api/jobs/:jobId/status
router.get('/:jobId/status', getJobStatus);

// GET /api/jobs/:jobId/result
router.get('/:jobId/result', getJobResult);

module.exports = router;
