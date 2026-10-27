const express = require('express');
const router = express.Router();
const {
  getCategories,
  createCategory,
  deleteCategory,
  deleteFabric,
  deleteOccasion,
  getFabrics,
  createFabric,
  getOccasions,
  createOccasion,
} = require('../controllers/attributeController');

router.route('/categories')
  .get(getCategories)
  .post(createCategory);

router.route('/categories/:nameOrId')
  .delete(deleteCategory);

router.route('/fabrics')
  .get(getFabrics)
  .post(createFabric);

router.route('/fabrics/:nameOrId')
  .delete(deleteFabric);

router.route('/occasions')
  .get(getOccasions)
  .post(createOccasion);

router.route('/occasions/:nameOrId')
  .delete(deleteOccasion);

module.exports = router;
