const { validationResult } = require('express-validator');
const InterestEntry = require('../models/InterestEntry');
const logger = require('../config/logger');

/**
 * POST /api/interest
 * Accepts { name, email, selectedStep } and stores interest registration.
 */
const submitInterest = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({ errors: errors.array() });
  }

  const { name, email, selectedStep } = req.body;

  try {
    const entry = await InterestEntry.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      selected_step: selectedStep,
    });

    logger.info(`Interest registered: ${email} → step "${selectedStep}"`);

    return res.status(201).json({
      success: true,
      message: `Thanks ${name}! Your interest in "${selectedStep}" has been recorded.`,
      id: entry.id,
    });
  } catch (err) {
    logger.error('submitInterest error:', err);
    return res.status(500).json({ success: false, message: 'Failed to save your interest. Please try again.' });
  }
};

module.exports = { submitInterest };
