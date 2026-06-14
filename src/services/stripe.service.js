const stripe = require('../config/stripe')
const prisma = require('../config/prisma')


const createCheckoutSession = async (userId, planId) => {
  
  const plan = await prisma.plan.findUnique({
    where: { id: planId }
  })

  if (!plan) throw new Error('Plan not found')
  if (plan.name === 'Free') throw new Error('Free plan ke liye checkout nahi hota')

  
  const user = await prisma.user.findUnique({
    where: { id: userId }
  })

  
  let stripeCustomerId = null
  const existingSubscription = await prisma.subscription.findUnique({
    where: { userId }
  })

  if (existingSubscription?.stripeCustomerId) {
    stripeCustomerId = existingSubscription.stripeCustomerId
  } else {
    const customer = await stripe.customers.create({
      email: user.email,
      name: user.name,
    })
    stripeCustomerId = customer.id
  }

  
  const session = await stripe.checkout.sessions.create({
    customer: stripeCustomerId,
    payment_method_types: ['card'],
    mode: 'subscription',
    line_items: [
      {
        price: plan.stripePriceId,
        quantity: 1,
      }
    ],
    success_url: `${process.env.FRONTEND_URL}/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${process.env.FRONTEND_URL}/cancel`,
    metadata: {
      userId,
      planId,
    }
  })

  return session
}

// Subscription cancel
const cancelSubscription = async (userId) => {
  const subscription = await prisma.subscription.findUnique({
    where: { userId }
  })

  if (!subscription?.stripeSubscriptionId) {
    throw new Error('Koi active subscription nahi hai')
  }

  
  await stripe.subscriptions.update(subscription.stripeSubscriptionId, {
    cancel_at_period_end: true
  })

  
  await prisma.subscription.update({
    where: { userId },
    data: { status: 'CANCELLED' }
  })

  return { message: 'Subscription cancelled successfully' }
}


const getSubscriptionInfo = async (userId) => {
  const subscription = await prisma.subscription.findUnique({
    where: { userId },
    include: { plan: true }
  })

  return subscription
}

module.exports = {
  createCheckoutSession,
  cancelSubscription,
  getSubscriptionInfo,
}