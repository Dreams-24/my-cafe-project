const express = require('express');
const {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
} = require('../controllers/productController');
const { protect } = require('../middleware/auth');
const { productRules } = require('../middleware/validators');

const router = express.Router();

router.get('/', getProducts);
router.get('/:id', getProduct);
router.post('/', protect, productRules, createProduct);
router.put('/:id', protect, productRules, updateProduct);
router.delete('/:id', protect, deleteProduct);

module.exports = router;
