import { createServer } from './app'
import { envConfig } from './config/env'

const PORT = envConfig.PORT

createServer().listen(PORT, () => {
  console.log(`NEXUS server listening on http://localhost:${PORT}`)
})
