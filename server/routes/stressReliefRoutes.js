const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const { listSessions, createSession } = require('../controllers/stressReliefController');

router.use(authMiddleware);
router.get('/', listSessions);
router.post('/', createSession);

module.exports = router;
