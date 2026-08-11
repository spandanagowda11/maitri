const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const { listVitals, createVital } = require('../controllers/vitalsController');

router.use(authMiddleware);
router.get('/', listVitals);
router.post('/', createVital);

module.exports = router;
