const express = require('express');
const router = express.Router({ mergeParams: true });
const ApplicationController = require('../controllers/ApplicationController');
const { requireRole } = require('../middleware/auth');

// Direct Web Routes: /applications, /application
router.get('/', ApplicationController.getAll);
router.post('/', ApplicationController.create);
router.get('/:id', ApplicationController.getById);
router.post('/:id/status', requireRole('admin', 'employer'), ApplicationController.updateStatus);
router.post('/:id/delete', requireRole('admin'), ApplicationController.delete);
router.delete('/:id', requireRole('admin'), ApplicationController.delete);

module.exports = router;
