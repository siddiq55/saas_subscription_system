const prisma = require('../config/prisma')

const checkPlan = (requiredPlan) => {
  return async (req, res, next) => {
    try {
      const subscription = await prisma.subscription.findUnique({
        where: { userId: req.userId },
        include: { plan: true }
      })

      
      if (!subscription) {
        if (requiredPlan === 'Free') return next()
        return res.status(403).json({
          message: 'This feature is not available in your plan. Please upgrade to access this feature.',
          upgrade: true,
          requiredPlan,
        })
      }

      const planHierarchy = { Free: 0, Pro: 1, Enterprise: 2 }
      const userPlanLevel = planHierarchy[subscription.plan.name]
      const requiredPlanLevel = planHierarchy[requiredPlan]

      if (userPlanLevel >= requiredPlanLevel) {
        req.subscription = subscription
        return next()
      }

      return res.status(403).json({
        message: `This feature is not available in your plan. Please upgrade to access this feature.`,
        upgrade: true,
        requiredPlan,
        currentPlan: subscription.plan.name,
      })

    } catch (error) {
      res.status(500).json({ message: 'Server error' })
    }
  }
}

module.exports = { checkPlan }