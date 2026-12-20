import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { workflowsAPI, executionsAPI } from '@/services/workflows.api'
import { useAuthStore } from '@/store/authStore'

export interface WorkflowDetail {
  id: string
  name: string
  description: string | null
  definition: unknown
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface ExecutionItem {
  id: string
  status: string
  startedAt: string | null
  completedAt: string | null
  createdAt: string
}

export const WorkflowDetailPage = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuthStore()

  const [workflow, setWorkflow] = useState<WorkflowDetail | null>(null)
  const [executions, setExecutions] = useState<ExecutionItem[]>([])
  const [loading, setLoading] = useState(true)
  const [running, setRunning] = useState(false)
  const [payload, setPayload] = useState('')
  const [error, setError] = useState('')

  const organizationId = localStorage.getItem('selectedOrganizationId') || ''

  useEffect(() => {
    const load = async () => {
      if (!id) return
      try {
        const [wfRes, execRes] = await Promise.all([
          workflowsAPI.get(id, organizationId),
          executionsAPI.list(id),
        ])
        setWorkflow(wfRes.data.workflow)
        setExecutions(execRes.data.executions)
      } catch (err: any) {
        setError(err.response?.data?.error || 'Failed to load workflow')
      } finally {
        setLoading(false)
      }
    }

    load()
  }, [id, organizationId])

  const handleRun = async () => {
    if (!id) return
    setRunning(true)
    setError('')
    try {
      let triggerPayload: unknown = undefined
      if (payload.trim()) {
        try {
          triggerPayload = JSON.parse(payload)
        } catch {
          setError('Trigger payload must be valid JSON')
          return
        }
      }
      const res = await executionsAPI.run(id, triggerPayload)
      setError('')
      navigate(`/executions/${res.data.executionId}`)
    } catch (err: any) {
      setError(err.response?.data?.error || 'Execution failed')
    } finally {
      setRunning(false)
    }
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center text-slate-600">
          <p>Please sign in to view workflows.</p>
          <Link to="/login" className="mt-2 text-violet-600 underline">Sign in</Link>
        </div>
      </div>
    )
  }

  if (loading) return <div className="text-center py-10">Loading workflow...</div>

  if (error) return (
    <div className="max-w-2xl mx-auto px-6 py-10 text-center">
      <p className="text-red-600">{error}</p>
      <Link to="/workflows" className="mt-4 text-violet-600 underline">Back to workflows</Link>
    </div>
  )

  if (!workflow) {
    return (
      <div className="max-w-2xl mx-auto px-6 py-10 text-center">
        <p className="text-slate-600">Workflow not found.</p>
        <Link to="/workflows" className="mt-4 text-violet-600 underline">Back to workflows</Link>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto px-6 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">{workflow.name}</h1>
          <p className="text-slate-500">{workflow.description || 'No description'}</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleRun}
            disabled={running || !workflow.isActive}
            className="bg-violet-600 text-white px-4 py-2 rounded font-medium disabled:opacity-50 hover:bg-violet-700"
          >
            {running ? 'Running...' : 'Run Workflow'}
          </button>
          <Link to="/workflows" className="text-slate-600 hover:underline">Back to all</Link>
        </div>
      </div>

      <div className="mb-6">
        <label className="block text-sm font-medium text-slate-700 mb-1">
          Trigger payload (optional JSON)
        </label>
        <textarea
          value={payload}
          onChange={(e) => setPayload(e.target.value)}
          rows={3}
          placeholder='{"event": "manual"}'
          className="w-full border border-slate-300 rounded px-3 py-2 font-mono text-sm focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded border border-slate-200 shadow">
          <h2 className="text-lg font-semibold mb-4">Workflow Details</h2>
          <p className="text-sm text-slate-500 mb-2">Status:</p>
          <span
            className={`px-2 py-1 rounded-full ${
              workflow.isActive ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'
            }`}
          >
            {workflow.isActive ? 'Active' : 'Inactive'}
          </span>
          <p className="mt-2 text-sm text-slate-500">Created: {new Date(workflow.createdAt).toLocaleDateString()}</p>
          <p className="text-sm text-slate-500">Updated: {new Date(workflow.updatedAt).toLocaleDateString()}</p>
        </div>

        <div className="bg-white p-6 rounded border border-slate-200 shadow">
          <h2 className="text-lg font-semibold mb-4">Execution History</h2>
          {executions.length === 0 ? (
            <p className="text-sm text-slate-500 text-center py-4">No executions yet.</p>
          ) : (
            <div className="space-y-3">
              {executions.map((ex) => (
                <Link
                  key={ex.id}
                  to={`/executions/${ex.id}`}
                  className="block p-3 border border-slate-200 rounded bg-slate-50 hover:border-violet-300"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">{ex.id.slice(0, 8)}...</span>
                    <span
                      className={`text-xs px-2 py-1 rounded ${
                        ex.status === 'completed'
                          ? 'bg-green-100 text-green-700'
                          : ex.status === 'failed'
                          ? 'bg-red-100 text-red-700'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {ex.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    {new Date(ex.createdAt).toLocaleString()}
                  </p>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      {!workflow.isActive && (
        <div className="mt-6 p-4 bg-amber-50 border border-amber-200 rounded text-amber-700 text-sm">
          Workflow is inactive. Activations can be managed in settings.
        </div>
      )}
    </div>
  )
}

export default WorkflowDetailPage
