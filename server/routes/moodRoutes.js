const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const { listMoods, createMood, detectMood } = require('../controllers/moodController');

router.use(authMiddleware);
router.get('/', listMoods);
router.post('/', createMood);
router.post('/webcam', detectMood);

module.exports = router;
