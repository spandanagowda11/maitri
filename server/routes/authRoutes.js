const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const { register, login, getMe, updateProfile } = require('../controllers/authController');
const authMiddleware = require('../middleware/authMiddleware');

router.post(
  '/register',
  [
    body('name').trim().isLength({ min: 2, max: 80 }).withMessage('Name must be 2-80 characters'),
    body('email').isEmail().withMessage('Please provide a valid email'),
    body('password')
      .isLength({ min: 6, max: 100 })
      .withMessage('Password must be at least 6 characters'),
  ],
  register
);

router.post(
  '/login',
  [body('email').isEmail().withMessage('Please provide a valid email'), body('password').notEmpty().withMessage('Password is required')],
  login
);

router.get('/me', authMiddleware, getMe);
router.put(
  '/me',
  authMiddleware,
  [
    body('name').optional().trim().isLength({ min: 2, max: 80 }).withMessage('Name must be 2-80 characters'),
    body('email').optional().isEmail().withMessage('Please provide a valid email'),
  ],
  updateProfile
);

module.exports = router;
