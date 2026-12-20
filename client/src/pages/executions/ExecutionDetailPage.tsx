import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { executionsAPI } from '@/services/workflows.api'

export interface NodeExecutionItem {
  id: string
  nodeId: string
  nodeType: string
  status: string
  startedAt: string | null
  completedAt: string | null
  input: unknown
  output: unknown
  error: string | null
  createdAt: string
}

export interface ExecutionDetail {
  id: string
  workflowId: string
  createdById: string
  triggeredBy: string | null
  status: string
  startedAt: string | null
  completedAt: string | null
  output: unknown
  error: string | null
  createdAt: string
  updatedAt: string
}

function statusClass(status: string): string {
  switch (status) {
    case 'completed':
      return 'bg-green-100 text-green-700'
    case 'failed':
      return 'bg-red-100 text-red-700'
    case 'running':
      return 'bg-blue-100 text-blue-700'
    case 'skipped':
      return 'bg-slate-100 text-slate-600'
    default:
      return 'bg-slate-100 text-slate-600'
  }
}

function JsonBlock({ label, value }: { label: string; value: unknown }) {
  const rendered = value === null || value === undefined ? 'null' : JSON.stringify(value, null, 2)
  return (
    <details className="mt-2">
      <summary className="cursor-pointer text-xs font-medium text-slate-600">{label}</summary>
      <pre className="mt-2 max-h-64 overflow-auto rounded bg-slate-950 p-3 text-xs text-slate-100">
        {rendered}
      </pre>
    </details>
  )
}

export const ExecutionDetailPage = () => {
  const { id } = useParams()
  const [execution, setExecution] = useState<ExecutionDetail | null>(null)
  const [nodeExecutions, setNodeExecutions] = useState<NodeExecutionItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const load = async () => {
      if (!id) return
      try {
        const res = await executionsAPI.get(id)
        setExecution(res.data.execution)
        setNodeExecutions(res.data.nodeExecutions)
      } catch (err: any) {
        setError(err.response?.data?.error || 'Failed to load execution')
      } finally {
        setLoading(false)
      }
    }

    load()
  }, [id])

  if (loading) return <div className="text-center py-10">Loading execution...</div>

  if (error) {
    return (
      <div className="max-w-2xl mx-auto px-6 py-10 text-center">
        <p className="text-red-600">{error}</p>
        <Link to="/workflows" className="mt-4 text-violet-600 underline">
          Back to workflows
        </Link>
      </div>
    )
  }

  if (!execution) {
    return (
      <div className="max-w-2xl mx-auto px-6 py-10 text-center">
        <p className="text-slate-600">Execution not found.</p>
        <Link to="/workflows" className="mt-4 text-violet-600 underline">
          Back to workflows
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto px-6 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <Link to="/workflows" className="text-sm text-slate-500 hover:underline">
            Back to workflows
          </Link>
          <h1 className="text-2xl font-bold mt-1">Execution {execution.id.slice(0, 8)}</h1>
          <p className="text-sm text-slate-500">Workflow {execution.workflowId.slice(0, 8)}</p>
        </div>
        <span className={`px-3 py-1 rounded-full text-sm font-medium ${statusClass(execution.status)}`}>
          {execution.status}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-white p-4 rounded border border-slate-200 shadow">
          <p className="text-xs uppercase tracking-wide text-slate-500">Started</p>
          <p className="text-sm mt-1">
            {execution.startedAt ? new Date(execution.startedAt).toLocaleString() : 'Not started'}
          </p>
        </div>
        <div className="bg-white p-4 rounded border border-slate-200 shadow">
          <p className="text-xs uppercase tracking-wide text-slate-500">Completed</p>
          <p className="text-sm mt-1">
            {execution.completedAt ? new Date(execution.completedAt).toLocaleString() : 'In progress'}
          </p>
        </div>
        <div className="bg-white p-4 rounded border border-slate-200 shadow">
          <p className="text-xs uppercase tracking-wide text-slate-500">Triggered by</p>
          <p className="text-sm mt-1">{execution.triggeredBy ?? 'manual'}</p>
        </div>
      </div>

      {execution.error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded text-red-700 text-sm">
          {execution.error}
        </div>
      )}

      <div className="bg-white p-6 rounded border border-slate-200 shadow">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Node Executions</h2>
          <span className="text-xs text-slate-500">{nodeExecutions.length} nodes</span>
        </div>

        {nodeExecutions.length === 0 ? (
          <p className="text-sm text-slate-500 text-center py-6">No node executions recorded.</p>
        ) : (
          <div className="space-y-3">
            {nodeExecutions.map((node) => (
              <div key={node.id} className="p-4 border border-slate-200 rounded bg-slate-50">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">{node.nodeId}</p>
                    <p className="text-xs text-slate-500">{node.nodeType}</p>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded ${statusClass(node.status)}`}>
                    {node.status}
                  </span>
                </div>

                <div className="mt-2 text-xs text-slate-500">
                  Started: {node.startedAt ? new Date(node.startedAt).toLocaleString() : '—'}
                  {node.completedAt && (
                    <> · Completed: {new Date(node.completedAt).toLocaleString()}</>
                  )}
                </div>

                {node.error && <p className="mt-2 text-sm text-red-600">{node.error}</p>}

                <JsonBlock label="Input" value={node.input} />
                <JsonBlock label="Output" value={node.output} />
              </div>
            ))}
          </div>
        )}
      </div>

      {execution.output !== null && execution.output !== undefined && (
        <div className="mt-6 bg-white p-6 rounded border border-slate-200 shadow">
          <h2 className="text-lg font-semibold mb-4">Workflow Output</h2>
          <pre className="max-h-96 overflow-auto rounded bg-slate-950 p-4 text-xs text-slate-100">
            {JSON.stringify(execution.output, null, 2)}
          </pre>
        </div>
      )}
    </div>
  )
}

export default ExecutionDetailPage