const express = require('express');
const router = express.Router();
const {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  getCategories,
  generateProductDrape,
} = require('../controllers/productController');
router.route('/')
  .get(getProducts)
  .post(createProduct);

router.get('/categories/list', getCategories);
router.post('/generate-drape', generateProductDrape);

router.route('/:id')
  .get(getProductById)
  .put(updateProduct)
  .delete(deleteProduct);

module.exports = router;
