const express = require('express');
const router = express.Router();
const { getStats, getAllComplaints, updateStatus, getAlerts, getUsers, toggleUserStatus } = require('../controllers/adminController');
const { protect, adminOnly } = require('../middleware/auth');

router.use(protect, adminOnly);
router.get('/stats',                    getStats);
router.get('/alerts',                   getAlerts);
router.get('/complaints',               getAllComplaints);
router.put('/complaints/:id/status',    updateStatus);
router.get('/users',                    getUsers);
router.put('/users/:id/toggle',         toggleUserStatus);

module.exports = router;
