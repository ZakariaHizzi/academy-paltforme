const express = require('express');
const { verifyToken, authorizeRoles } = require('../middleware/authMiddleware');
const { trustProxy, apiLimiter } = require('../middleware/rateLimiter');
const { securityMiddleware } = require('../middleware/security');
const {
  listStudents,
  getStudentProfile,
  getStudentById,
  createStudent,
  updateStudent,
} = require('../controllers/studentController');

const router = express.Router();

router.use(trustProxy, apiLimiter, ...securityMiddleware);

router.get('/', verifyToken, authorizeRoles('director'), listStudents);

router.get('/profile', verifyToken, authorizeRoles('student'), getStudentProfile);

router.get('/:id', verifyToken, authorizeRoles('director', 'faculty'), getStudentById);

router.post('/', verifyToken, authorizeRoles('director'), createStudent);

router.patch('/:id', verifyToken, authorizeRoles('director', 'faculty'), updateStudent);

module.exports = router;
