import express, { Application } from 'express'
import helmet from 'helmet'
import cors from 'cors'
import cookieParser from 'cookie-parser'
import { errorHandler } from './middleware/errorHandler'
import { healthRouter } from './routes/health'
import { authRouter } from './modules/auth/auth.routes'
import { usersRouter } from './modules/users/users.routes'
import { organizationsRouter } from './modules/organizations/organizations.routes'
import { workflowsRouter } from './modules/workflows/workflows.routes'
import { executionsRouter } from './modules/executions/executions.routes'

export function createServer(): Application {
  const app = express()

  app.use(helmet())
  app.use(cors())
  app.use(express.json())
  app.use(cookieParser())

  app.get('/api/health', healthRouter)
  app.use('/api/auth', authRouter)
  app.use('/api/users', usersRouter)
  app.use('/api/organizations', organizationsRouter)
  app.use('/api/workflows', workflowsRouter)
  app.use('/api/executions', executionsRouter)

  app.use(errorHandler)

  return app
}
