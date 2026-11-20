const express = require('express');
const router = express.Router();
const {
  getBanners,
  getBannerById,
  createBanner,
  updateBanner,
  deleteBanner,
  resetBanners,
} = require('../controllers/bannerController');

router.route('/')
  .get(getBanners)
  .post(createBanner);

router.post('/reset', resetBanners);

router.route('/:id')
  .get(getBannerById)
  .put(updateBanner)
  .delete(deleteBanner);

module.exports = router;
