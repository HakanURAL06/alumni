const express = require('express');
const router = express.Router();
const UserController = require('../controllers/UserController');
const JobPostingController = require('../controllers/JobPostingController');
const ApplicationController = require('../controllers/ApplicationController');
const { requireRole, requireAuth } = require('../middleware/auth');

// ==========================================
// ALL CRUD OPERATIONS ON USER ROUTE WITH VIEW
// ==========================================

// 0. AUTHENTICATION & SESSION MANAGEMENT
router.get('/login', UserController.getLoginForm);
router.post('/login', UserController.login);
router.get('/logout', UserController.logout);
router.post('/logout', UserController.logout);
router.get('/profile', UserController.getProfile);
router.get('/me', UserController.getProfile);
router.post('/profile/edit', UserController.updateProfile);
router.post('/profile/password', UserController.updatePassword);

// 1. CREATE & REGISTER (Public Member Registration vs. Admin-Only Direct Create)
router.get('/register', UserController.getRegisterForm);
router.post('/register', UserController.register);
router.post('/', requireRole('admin'), UserController.create);
router.post('/users', requireRole('admin'), UserController.create);

// 2. READ ALL (List Directory View - Admin Only)
router.get('/', requireRole('admin'), UserController.getAll);
router.get('/users', requireRole('admin'), UserController.getAll);

// 3. READ ONE (Detail Profile View - Admin Only)
router.get('/:id', requireRole('admin'), UserController.getById);
router.get('/users/:id', requireRole('admin'), UserController.getById);

// 4. UPDATE (Edit Form View & Update Actions - Admin Only)
router.get('/:id/edit', requireRole('admin'), UserController.getEditForm);
router.get('/users/:id/edit', requireRole('admin'), UserController.getEditForm);
router.post('/:id/edit', requireRole('admin'), UserController.update);
router.post('/users/:id/edit', requireRole('admin'), UserController.update);
router.put('/:id', requireRole('admin'), UserController.update);
router.put('/users/:id', requireRole('admin'), UserController.update);
router.patch('/:id', requireRole('admin'), UserController.partialUpdate);
router.patch('/users/:id', requireRole('admin'), UserController.partialUpdate);

// 5. DELETE (Web Form Action & HTTP DELETE - Admin Only)
router.post('/:id/delete', requireRole('admin'), UserController.delete);
router.post('/users/:id/delete', requireRole('admin'), UserController.delete);
router.delete('/:id', requireRole('admin'), UserController.delete);
router.delete('/users/:id', requireRole('admin'), UserController.delete);

// ==========================================
// 6. NESTED ROUTES: User -> Job Postings Web View
// ==========================================
router.get('/:userId/jobs', JobPostingController.getByUser);
router.get('/users/:userId/jobs', JobPostingController.getByUser);

// ==========================================
// 7. NESTED ROUTES: User -> Applications Web View
// ==========================================
router.get('/:userId/applications', ApplicationController.getByUser);
router.get('/users/:userId/applications', ApplicationController.getByUser);

module.exports = router;
