const express = require('express');
const router = express.Router();
const AnnouncementController = require('../controllers/AnnouncementController');
const { requireRole } = require('../middleware/auth');

// ==================================================
// ANNOUNCEMENTS MANAGEMENT ROUTES (View Layer & Web)
// ==================================================

// 1. CREATE (Admin Only)
router.post('/', requireRole('admin'), AnnouncementController.create);
router.post('/announcements', requireRole('admin'), AnnouncementController.create);

// 2. READ ALL (Management Dashboard)
router.get('/', AnnouncementController.getAll);
router.get('/announcements', AnnouncementController.getAll);

// 3. READ ONE (Detail View)
router.get('/:id', AnnouncementController.getById);
router.get('/announcements/:id', AnnouncementController.getById);

// 4. UPDATE (Edit Form & Submit — Admin Only)
router.get('/:id/edit', requireRole('admin'), AnnouncementController.getEditForm);
router.get('/announcements/:id/edit', requireRole('admin'), AnnouncementController.getEditForm);
router.post('/:id/edit', requireRole('admin'), AnnouncementController.update);
router.post('/announcements/:id/edit', requireRole('admin'), AnnouncementController.update);
router.put('/:id', requireRole('admin'), AnnouncementController.update);
router.put('/announcements/:id', requireRole('admin'), AnnouncementController.update);
router.patch('/:id', requireRole('admin'), AnnouncementController.partialUpdate);
router.patch('/announcements/:id', requireRole('admin'), AnnouncementController.partialUpdate);

// 5. DELETE (Form Submit & HTTP DELETE — Admin Only)
router.post('/:id/delete', requireRole('admin'), AnnouncementController.delete);
router.post('/announcements/:id/delete', requireRole('admin'), AnnouncementController.delete);
router.delete('/:id', requireRole('admin'), AnnouncementController.delete);
router.delete('/announcements/:id', requireRole('admin'), AnnouncementController.delete);

module.exports = router;
