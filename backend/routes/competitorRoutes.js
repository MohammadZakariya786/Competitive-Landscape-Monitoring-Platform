const express = require('express');
const router = express.Router();
const { create, list, remove } = require('../controllers/competitorController');
const authMiddleware = require('../middleware/authMiddleware');
const { runScan } = require('../tasks/cronJobs');

router.post('/', authMiddleware, create);
router.get('/', authMiddleware, list);
router.delete('/:id', authMiddleware, remove);

// Manual scan trigger
router.post('/scan/manual', authMiddleware, async (req, res, next) => {
  try {
    await runScan();
    return res.json({ success: true, message: 'Manual scan triggered successfully' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
