import express, { Application } from 'express'
import helmet from 'helmet'
import cors from 'cors'
import cookieParser from 'cookie-parser'
import { errorHandler } from './middleware/errorHandler'
import { healthRouter } from './routes/health'
import { authRouter } from './modules/auth/auth.routes'

export function createServer(): Application {
  const app = express()

  app.use(helmet())
  app.use(cors())
  app.use(express.json())
  app.use(cookieParser())

  app.get('/api/health', healthRouter)
  app.use('/api/auth', authRouter)

  app.use(errorHandler)

  return app
}
