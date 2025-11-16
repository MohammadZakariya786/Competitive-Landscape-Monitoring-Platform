const express = require('express');
const router = express.Router();
const { listRecent, listByImpact, list } = require('../controllers/updateController');
const authMiddleware = require('../middleware/authMiddleware');

router.get('/recent', authMiddleware, listRecent);
router.get('/impact', authMiddleware, listByImpact);
router.get('/', authMiddleware, list);

module.exports = router;
