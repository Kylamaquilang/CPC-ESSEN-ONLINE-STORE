const express = require('express');
const router = express.Router();
const productController = require('../controllers/product.controller');
const { verifyToken, isAdmin } = require('../middleware/auth');

// Public - students can view products
router.get('/', productController.getProducts);

// Admin-only - create product with sizes
router.post('/', verifyToken, isAdmin, productController.createProduct);

// Admin-only - update product core fields
router.put('/:id', verifyToken, isAdmin, productController.updateProduct);

// Admin-only - add/update a single size for a product
router.put('/:id/size', verifyToken, isAdmin, productController.upsertSize);

// Admin-only - delete product
router.delete('/:id', verifyToken, isAdmin, productController.deleteProduct);

// Admin-only - delete a size row
router.delete('/size/:sizeId', verifyToken, isAdmin, productController.deleteSize);

module.exports = router;
