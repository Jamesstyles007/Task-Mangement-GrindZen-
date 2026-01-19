const express = require('express');
const router = express.Router();
const { registerUser, loginUser, logoutUser, refreshToken, updateUserProfile } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

router.post('/register', registerUser);
router.post('/login', loginUser);
router.post('/logout', protect, logoutUser);
router.post('/refresh', refreshToken);
router.put('/profile', protect, updateUserProfile);

module.exports = router;
