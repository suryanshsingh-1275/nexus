import { useState, useEffect } from 'react'
import { useAuthStore } from '@/store/authStore'
import { workflowsAPI } from '@/services/workflows.api'
import { Link } from 'react-router-dom'

export interface Workflow {
  id: string
  name: string
  description: string | null
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export const WorkflowListPage = () => {
  const [workflows, setWorkflows] = useState<Workflow[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const { user } = useAuthStore()

  useEffect(() => {
    const loadWorkflows = async () => {
      try {
        const orgId = localStorage.getItem('selectedOrganizationId')
        if (!orgId) {
          setLoading(false)
          return
        }
        const res = await workflowsAPI.list(orgId)
        setWorkflows(res.data.workflows)
      } catch (err: any) {
        setError(err.response?.data?.error || 'Failed to load workflows')
      } finally {
        setLoading(false)
      }
    }

    loadWorkflows()
  }, [])

  if (loading) return <div className="text-center py-10">Loading workflows...</div>

  if (error) return (
    <div className="text-center py-10">
      <p className="text-red-600">{error}</p>
      <button onClick={() => window.location.reload()} className="mt-4 text-violet-600 underline">
        Retry
      </button>
    </div>
  )

  return (
    <div className="max-w-4xl mx-auto px-6 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Workflows</h1>
        <Link to="/workflows/create" className="bg-violet-600 text-white px-4 py-2 rounded font-medium hover:bg-violet-700">
          Create Workflow
        </Link>
      </div>

      {workflows.length === 0 ? (
        <div className="text-center py-10 text-slate-500">
          <p>No workflows yet. Create your first workflow.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {workflows.map((wf) => (
            <div
              key={wf.id}
              className="flex items-center justify-between p-4 border border-slate-200 rounded bg-white"
            >
              <div>
                <Link
                  to={`/workflows/${wf.id}`}
                  className="text-lg font-semibold text-violet-600 hover:underline"
                >
                  {wf.name}
                </Link>
                <p className="text-sm text-slate-500">{wf.description || 'No description'}</p>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <span
                  className={`px-2 py-1 rounded-full ${
                    wf.isActive ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {wf.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {!user && (
        <div className="mt-8 text-center text-sm text-slate-500">
          Please sign in to manage workflows.
        </div>
      )}
    </div>
  )
}

export default WorkflowListPage
