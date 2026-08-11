const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const { listLogs, createLog } = require('../controllers/exerciseLogController');

router.use(authMiddleware);
router.get('/', listLogs);
router.post('/', createLog);

module.exports = router;
