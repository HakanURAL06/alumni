const express = require('express');
const router = express.Router({ mergeParams: true });
const JobPostingController = require('../controllers/JobPostingController');
const ApplicationController = require('../controllers/ApplicationController');
const { requireRole } = require('../middleware/auth');

// Direct Web Routes: /jobs, /job-postings
router.get('/', JobPostingController.getAll);
router.post('/', requireRole('admin', 'employer'), JobPostingController.create);
router.get('/:id', JobPostingController.getById);
router.get('/:id/edit', requireRole('admin'), JobPostingController.getEditForm);
router.post('/:id/edit', requireRole('admin'), JobPostingController.update);
router.put('/:id', requireRole('admin'), JobPostingController.update);
router.post('/:id/delete', requireRole('admin'), JobPostingController.delete);
router.delete('/:id', requireRole('admin'), JobPostingController.delete);

// Nested Web Routes: /jobs/:jobId/applications (Admin & Employer Only)
router.get('/:jobId/applications', requireRole('admin', 'employer'), ApplicationController.getByJob);
router.get('/:id/applications', requireRole('admin', 'employer'), ApplicationController.getByJob);

module.exports = router;
