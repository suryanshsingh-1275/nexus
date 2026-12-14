import { api } from '@/services/auth.api'

export const workflowsAPI = {
  list: (organizationId: string) =>
    api.get('/api/workflows/', { params: { organizationId } }),

  create: (data: {
    organizationId: string
    name: string
    description?: string
    definition?: unknown
  }) => api.post('/api/workflows/', data),

  get: (id: string, organizationId: string) =>
    api.get(`/api/workflows/${id}`, { params: { organizationId } }),

  update: (id: string, organizationId: string, data: {
    name?: string
    description?: string
    definition?: unknown
    isActive?: boolean
  }) => api.patch(`/api/workflows/${id}`, data, { params: { organizationId } }),

  remove: (id: string, organizationId: string) =>
    api.delete(`/api/workflows/${id}`, { params: { organizationId } }),

  publishVersion: (id: string, organizationId: string, definition: unknown) =>
    api.post(`/api/workflows/${id}/versions`, { definition }, { params: { organizationId } }),

  listVersions: (id: string) => api.get(`/api/workflows/${id}/versions`),
}

export const executionsAPI = {
  run: (workflowId: string, triggerPayload?: unknown) =>
    api.post('/api/executions/run', { workflowId, triggerPayload }),

  get: (id: string) => api.get(`/api/executions/${id}`),

  list: (workflowId: string) => api.get('/api/executions/', { params: { workflowId } }),
}
