const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const { listJournal, createJournal, updateJournal, deleteJournal } = require('../controllers/journalController');

router.use(authMiddleware);

router.get('/', listJournal);

router.post(
  '/',
  [
    body('title').trim().isLength({ min: 1, max: 120 }).withMessage('Title is required (max 120 chars)'),
    body('content').trim().isLength({ min: 1, max: 10000 }).withMessage('Content is required (max 10000 chars)'),
  ],
  createJournal
);

router.put(
  '/:id',
  [
    body('title').optional().trim().isLength({ min: 1, max: 120 }).withMessage('Title must be 1-120 chars'),
    body('content').optional().trim().isLength({ min: 1, max: 10000 }).withMessage('Content must be 1-10000 chars'),
  ],
  updateJournal
);

router.delete('/:id', deleteJournal);

module.exports = router;
