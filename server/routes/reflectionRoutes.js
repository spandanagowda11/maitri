const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const {
  getPrompt,
  listReflections,
  createReflection,
} = require('../controllers/reflectionController');

router.use(authMiddleware);

router.get('/prompt', getPrompt);
router.get('/', listReflections);

router.post(
  '/',
  [
    body('prompt').optional().trim().isLength({ max: 500 }).withMessage('Prompt too long'),
    body('response').trim().isLength({ min: 1, max: 10000 }).withMessage('Response is required (max 10000 chars)'),
  ],
  createReflection
);

module.exports = router;
