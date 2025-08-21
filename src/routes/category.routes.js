const express = require('express');
const router = express.Router();
const categoryController = require('../controllers/category.controller');
const { verifyToken, isAdmin } = require('../middleware/auth');

// Public - list categories
router.get('/', categoryController.getCategories);

// Admin-only - create category
router.post('/', verifyToken, isAdmin, categoryController.createCategory);

module.exports = router;
