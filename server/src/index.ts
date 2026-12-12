import { createServer } from './app'

const PORT = process.env.PORT || 4000

createServer().listen(PORT, () => {
  console.log(`NEXUS server listening on http://localhost:${PORT}`)
})
