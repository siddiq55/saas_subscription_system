const stripeService = require('../services/stripe.service')
const prisma = require('../config/prisma')


const createCheckout = async (req, res) => {
  try {
    const { planId } = req.body
    const userId = req.userId

    const session = await stripeService.createCheckoutSession(userId, planId)

    res.json({
      url: session.url,
      sessionId: session.id,
    })
  } catch (error) {
    res.status(400).json({ message: error.message })
  }
}


const cancelSubscription = async (req, res) => {
  try {
    const result = await stripeService.cancelSubscription(req.userId)
    res.json(result)
  } catch (error) {
    res.status(400).json({ message: error.message })
  }
}


const getSubscription = async (req, res) => {
  try {
    const subscription = await stripeService.getSubscriptionInfo(req.userId)

    if (!subscription) {
      return res.json({ plan: 'Free', status: 'ACTIVE' })
    }

    res.json(subscription)
  } catch (error) {
    res.status(400).json({ message: error.message })
  }
}


const getPlans = async (req, res) => {
  try {
    const plans = await prisma.plan.findMany({
      orderBy: { price: 'asc' }
    })
    res.json({ plans })
  } catch (error) {
    res.status(400).json({ message: error.message })
  }
}

module.exports = {
  createCheckout,
  cancelSubscription,
  getSubscription,
  getPlans,
}