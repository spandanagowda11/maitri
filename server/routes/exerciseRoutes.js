const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const { listPrograms, getProgram } = require('../controllers/exerciseController');

router.use(authMiddleware);
router.get('/', listPrograms);
router.get('/:id', getProgram);

module.exports = router;
