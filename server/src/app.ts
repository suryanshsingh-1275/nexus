import express, { Application } from 'express'
import helmet from 'helmet'
import cors from 'cors'
import { errorHandler } from './middleware/errorHandler'
import { healthRouter } from './routes/health'

export function createServer(): Application {
  const app = express()

  app.use(helmet())
  app.use(cors())
  app.use(express.json())

  app.get('/api/health', healthRouter)

  app.use(errorHandler)

  return app
}
