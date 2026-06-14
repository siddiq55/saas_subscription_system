const express = require('express')
const router = express.Router()
const { authenticate } = require('../middleware/auth')
const { checkPlan } = require('../middleware/checkPlan')

// Free plan
router.get('/dashboard', authenticate, checkPlan('Free'), (req, res) => {
  res.json({
    message: 'Dashboard — Free plan',
    data: { projects: 1 }
  })
})

// Pro plan
router.get('/analytics', authenticate, checkPlan('Pro'), (req, res) => {
  res.json({
    message: 'Analytics — Pro plan',
    data: { visits: 1000, revenue: 5000 }
  })
})

// Enterprise
router.get('/enterprise', authenticate, checkPlan('Enterprise'), (req, res) => {
  res.json({
    message: 'Enterprise features',
    data: { teams: 10, members: 100 }
  })
})

module.exports = router