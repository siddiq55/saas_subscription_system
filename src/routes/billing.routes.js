const express = require('express')
const router = express.Router()
const {
  createCheckout,
  cancelSubscription,
  getSubscription,
  getPlans,
} = require('../controllers/billing.controller')
const { authenticate } = require('../middleware/auth')

router.get('/plans', getPlans)
router.post('/checkout', authenticate, createCheckout)
router.post('/cancel', authenticate, cancelSubscription)
router.get('/subscription', authenticate, getSubscription)

module.exports = router