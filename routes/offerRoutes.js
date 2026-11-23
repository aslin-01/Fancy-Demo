const express = require('express');
const router = express.Router();
const {
  getOffers,
  getOfferByIdOrCode,
  createOffer,
  updateOffer,
  deleteOffer,
  resetOffers,
} = require('../controllers/offerController');

router.route('/')
  .get(getOffers)
  .post(createOffer);

router.post('/reset', resetOffers);

router.route('/:idOrCode')
  .get(getOfferByIdOrCode)
  .put(updateOffer)
  .delete(deleteOffer);

module.exports = router;
