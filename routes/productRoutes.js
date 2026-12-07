const express = require('express');
const router = express.Router();
const {
  getProducts,
  getProductImage,
  getProductDrapeImage,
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

router.get('/:id/image', getProductImage);
router.get('/:id/drape', getProductDrapeImage);

router.route('/:id')
  .get(getProductById)
  .put(updateProduct)
  .delete(deleteProduct);

module.exports = router;
