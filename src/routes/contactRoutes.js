const express = require('express');
const router = express.Router();
const contactController = require('../controllers/contactController');
const { authenticateToken } = require('../middlewares/authMiddleware');

// Public route for landing page contact form
router.post('/contact', contactController.createSubmission);

// Protected routes (Admin only)
router.get('/submissions', authenticateToken, contactController.getSubmissions);
router.delete('/submissions/:id', authenticateToken, contactController.deleteSubmission);

module.exports = router;
