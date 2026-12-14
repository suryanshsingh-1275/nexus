import { useState } from 'react'
import { useAuthStore } from '@/store/authStore'
import { workflowsAPI } from '@/services/workflows.api'
import { Link, useNavigate } from 'react-router-dom'

export const WorkflowCreatePage = () => {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const { user } = useAuthStore()
  const navigate = useNavigate()

  const organizationId = localStorage.getItem('selectedOrganizationId') || ''

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await workflowsAPI.create({
        organizationId,
        name,
        description: description || undefined,
        definition: { nodes: [], edges: [] },
      })
      navigate('/workflows')
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to create workflow')
    } finally {
      setLoading(false)
    }
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center text-slate-600">
          <p>Please sign in to create workflows.</p>
          <Link to="/login" className="mt-2 text-violet-600 underline">
            Sign in
          </Link>
        </div>
      </div>
    )
  }

  if (!organizationId) {
    return (
      <div className="max-w-md mx-auto px-6 py-10 text-center">
        <h1 className="text-2xl font-bold mb-6">Create Workflow</h1>
        <p className="text-slate-500 mb-6">
          Please select an organization first.
        </p>
        <Link to="/" className="text-violet-600 underline">Back to home</Link>
      </div>
    )
  }

  return (
    <div className="max-w-md mx-auto px-6 py-10">
      <h1 className="text-2xl font-bold mb-6">Create Workflow</h1>
      <form onSubmit={handleSubmit} className="space-y-4 bg-white p-6 rounded border border-slate-200 shadow">
        <div>
          <label className="block text-sm font-medium text-slate-700">Workflow Name</label>
          <input
            type="text"
            required
            className="mt-1 w-full border border-slate-300 rounded px-3 py-2 focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700">Description</label>
          <textarea
            className="mt-1 w-full border border-slate-300 rounded px-3 py-2 focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
          />
        </div>
        {error && <p className="text-sm text-red-600 text-center">{error}</p>}
        <button
          type="submit"
          disabled={loading}
          className="w-full py-2 bg-violet-600 text-white rounded font-medium disabled:opacity-50"
        >
          {loading ? 'Creating...' : 'Create Workflow'}
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-slate-600">
        Already have a workflow?{' '}
        <Link to="/workflows" className="text-violet-600 underline">
          View all
        </Link>
      </p>
    </div>
  )
}

export default WorkflowCreatePage
