// authRoutes.js
const express = require('express');
const router = express.Router();
const { registerUser, registerAdmin, login, getMe, updateProfile, changePassword } = require('../controllers/authController');
const { protect } = require('../middleware/auth');

router.post('/register',       registerUser);
router.post('/register-admin', registerAdmin);
router.post('/login',          login);
router.get('/me',              protect, getMe);
router.put('/profile',         protect, updateProfile);
router.put('/change-password', protect, changePassword);

module.exports = router;
