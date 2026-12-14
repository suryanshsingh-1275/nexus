import { db } from '../../lib/db'

export const createWorkflow = async (data: {
  organizationId: string
  createdById: string
  name: string
  description?: string
  definition?: unknown
}) => {
  return db.workflow.create({
    data: {
      name: data.name,
      description: data.description ?? null,
      definition: data.definition ?? {},
      organizationId: data.organizationId,
      createdById: data.createdById,
    },
    select: {
      id: true,
      name: true,
      description: true,
      definition: true,
      isActive: true,
      createdAt: true,
      updatedAt: true,
    },
  })
}

export const listWorkflows = async (organizationId: string) => {
  return db.workflow.findMany({
    where: { organizationId },
    select: {
      id: true,
      name: true,
      description: true,
      isActive: true,
      createdAt: true,
      updatedAt: true,
    },
    orderBy: { updatedAt: 'desc' },
  })
}

export const getWorkflowById = async (id: string, organizationId: string) => {
  return db.workflow.findFirst({
    where: { id, organizationId },
    select: {
      id: true,
      name: true,
      description: true,
      definition: true,
      isActive: true,
      createdAt: true,
      updatedAt: true,
    },
  })
}

export const updateWorkflow = async (
  id: string,
  organizationId: string,
  data: { name?: string; description?: string; definition?: unknown; isActive?: boolean }
) => {
  return db.workflow.update({
    where: { id, organizationId },
    data,
    select: {
      id: true,
      name: true,
      description: true,
      definition: true,
      isActive: true,
      updatedAt: true,
    },
  })
}

export const deleteWorkflow = async (id: string, organizationId: string) => {
  return db.workflow.delete({
    where: { id, organizationId },
  })
}
