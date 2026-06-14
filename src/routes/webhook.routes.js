const express = require('express')
const router = express.Router()
const stripe = require('../config/stripe')
const prisma = require('../config/prisma')

router.post('/', express.raw({ type: 'application/json' }), async (req, res) => {
  const sig = req.headers['stripe-signature']

  let event

  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    )
  } catch (error) {
    console.log('Webhook Error:', error.message)
    return res.status(400).json({ message: error.message })
  }

  
  switch (event.type) {

    
    case 'checkout.session.completed': {
      const session = event.data.object
      const { userId, planId } = session.metadata

      const plan = await prisma.plan.findUnique({
        where: { id: planId }
      })

      
      await prisma.subscription.upsert({
        where: { userId },
        create: {
          userId,
          planId,
          stripeCustomerId: session.customer,
          stripeSubscriptionId: session.subscription,
          status: 'ACTIVE',
          currentPeriodStart: new Date(),
          currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        },
        update: {
          planId,
          stripeCustomerId: session.customer,
          stripeSubscriptionId: session.subscription,
          status: 'ACTIVE',
          currentPeriodStart: new Date(),
          currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        }
      })

      
      await prisma.invoice.create({
        data: {
          userId,
          amount: plan.price,
          currency: 'usd',
          status: 'PAID',
          stripeInvoiceId: session.payment_intent,
        }
      })

      console.log(`Subscription activated for user: ${userId}`)
      break
    }

    
    case 'invoice.payment_failed': {
      const invoice = event.data.object
      const customerId = invoice.customer

      const subscription = await prisma.subscription.findFirst({
        where: { stripeCustomerId: customerId }
      })

      if (subscription) {
        await prisma.subscription.update({
          where: { id: subscription.id },
          data: { status: 'PAST_DUE' }
        })

        await prisma.invoice.create({
          data: {
            userId: subscription.userId,
            amount: invoice.amount_due / 100,
            currency: invoice.currency,
            status: 'FAILED',
            stripeInvoiceId: invoice.id,
          }
        })
      }

      console.log(`Payment failed for customer: ${customerId}`)
      break
    }

    
    case 'customer.subscription.deleted': {
      const stripeSubscription = event.data.object
      const customerId = stripeSubscription.customer

      const subscription = await prisma.subscription.findFirst({
        where: { stripeCustomerId: customerId }
      })

      if (subscription) {
        await prisma.subscription.update({
          where: { id: subscription.id },
          data: { status: 'CANCELLED' }
        })
      }

      console.log(`Subscription cancelled for customer: ${customerId}`)
      break
    }
  }

  res.json({ received: true })
})

module.exports = router