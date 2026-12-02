const router = require('express').Router();
const c = require('../controllers/bookingController');
const { protect, adminOnly } = require('../middleware/auth');

router.get('/availability', c.availability);
router.get('/mine', protect, c.mine);
router.post('/', protect, c.create);
router.patch('/:id/cancel', protect, c.cancel);

// admin
router.get('/', protect, adminOnly, c.all);
router.patch('/:id/status', protect, adminOnly, c.setStatus);

module.exports = router;
