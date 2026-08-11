const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const { getHistory, sendMessage } = require('../controllers/chatController');

router.use(authMiddleware);
router.get('/history', getHistory);
router.post('/', sendMessage);

module.exports = router;
