const express = require('express');
const { login } = require('../controllers/authController');
const { trustProxy, authLimiter } = require('../middleware/rateLimiter');
const { securityMiddleware } = require('../middleware/security');

const router = express.Router();

router.use(trustProxy, authLimiter, ...securityMiddleware);

router.post('/login', login);

router.post('/logout', (req, res) => {
  return res.status(200).json({ message: 'Logged out successfully' });
});

module.exports = router;
