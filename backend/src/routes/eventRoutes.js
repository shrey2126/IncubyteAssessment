const express = require('express');
const eventController = require('../controllers/eventController');
const { authenticate, requireAdmin } = require('../middleware/auth');

const router = express.Router();

router.use(authenticate);

router.get('/search', eventController.search);
router.get('/', eventController.list);
router.post('/', requireAdmin, eventController.create);
router.put('/:id', requireAdmin, eventController.update);
router.delete('/:id', requireAdmin, eventController.remove);
router.post('/:id/book', eventController.book);
router.post('/:id/add-seats', requireAdmin, eventController.addSeats);

module.exports = router;
