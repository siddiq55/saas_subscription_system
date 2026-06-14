const express = require('express')
const cors = require('cors')
require('dotenv').config()
const authRoutes = require('./routes/auth.route')
const billingRoutes = require('./routes/billing.routes')
const webhookRoutes = require('./routes/webhook.routes')
const subscriptionRoutes = require('./routes/subscription.routes')



const app = express()

app.use('/api/webhook', webhookRoutes)

app.use(cors())
app.use(express.json())

app.use('/api/auth', authRoutes)
app.use('/api/billing', billingRoutes)
app.use('/api/features', subscriptionRoutes)

app.get('/', (req, res) => {
  res.json({ message: 'SaaS API Running!' })
})

const PORT = process.env.PORT || 3000

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})

module.exports = app