function App() {
  return (
    <div className="min-h-screen bg-white text-slate-900">
      <header className="border-b border-slate-200 px-6 py-4 flex items-center justify-between">
        <span className="text-xl font-semibold tracking-tight">NEXUS</span>
        <nav className="flex items-center gap-4">
          <a href="/" className="hover:text-violet-600 transition-colors">
            Workflows
          </a>
          <a href="/" className="hover:text-violet-600 transition-colors">
            Executions
          </a>
        </nav>
      </header>
      <main className="max-w-7xl mx-auto px-6 py-8">
        <h1 className="text-3xl font-bold">Welcome to NEXUS</h1>
        <p className="mt-2 text-slate-600">
          AI-powered visual workflow automation and agent orchestration.
        </p>
      </main>
    </div>
  )
}

export default App
