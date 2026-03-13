const express = require('express');
const { body } = require('express-validator');
const { submitInterest } = require('../controllers/interestController');

const router = express.Router();

const validateInterest = [
  body('name').trim().notEmpty().withMessage('Name is required.').isLength({ max: 100 }),
  body('email').trim().isEmail().withMessage('A valid email is required.').normalizeEmail(),
  body('selectedStep').trim().notEmpty().withMessage('Selected step is required.'),
];

// POST /api/interest
router.post('/', validateInterest, submitInterest);

module.exports = router;
