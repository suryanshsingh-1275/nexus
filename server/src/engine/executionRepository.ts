import { db } from '../lib/db'

export const createExecution = async (data: {
  workflowId: string
  createdById: string
  triggeredBy?: string
  status?: string
}) => {
  return db.execution.create({
    data: {
      workflowId: data.workflowId,
      createdById: data.createdById,
      triggeredBy: data.triggeredBy ?? null,
      status: data.status ?? 'pending',
    },
    select: {
      id: true,
      workflowId: true,
      status: true,
      createdAt: true,
    },
  })
}

export const updateExecutionStatus = async (
  id: string,
  data: {
    status: string
    startedAt?: Date
    completedAt?: Date
    output?: unknown
    error?: string
  }
) => {
  return db.execution.update({
    where: { id },
    data,
    select: {
      id: true,
      status: true,
      startedAt: true,
      completedAt: true,
      output: true,
      error: true,
      updatedAt: true,
    },
  })
}

export const getExecutionById = async (id: string) => {
  return db.execution.findUnique({
    where: { id },
    select: {
      id: true,
      workflowId: true,
      createdById: true,
      triggeredBy: true,
      status: true,
      startedAt: true,
      completedAt: true,
      output: true,
      error: true,
      createdAt: true,
      updatedAt: true,
    },
  })
}

export const listExecutions = async (workflowId: string) => {
  return db.execution.findMany({
    where: { workflowId },
    select: {
      id: true,
      status: true,
      startedAt: true,
      completedAt: true,
      createdAt: true,
    },
    orderBy: { createdAt: 'desc' },
  })
}

export const createNodeExecution = async (data: {
  executionId: string
  nodeId: string
  nodeType: string
  status?: string
  input?: unknown
  startedAt?: Date
}) => {
  const startedAt = data.startedAt ?? new Date()
  return db.nodeExecution.create({
    data: {
      executionId: data.executionId,
      nodeId: data.nodeId,
      nodeType: data.nodeType,
      status: data.status ?? 'pending',
      input: data.input ?? null,
      startedAt,
    },
    select: {
      id: true,
      executionId: true,
      nodeId: true,
      nodeType: true,
      status: true,
      startedAt: true,
      createdAt: true,
    },
  })
}

export const updateNodeExecution = async (
  id: string,
  data: {
    status?: string
    startedAt?: Date
    completedAt?: Date
    output?: unknown
    error?: string
  }
) => {
  return db.nodeExecution.update({
    where: { id },
    data,
    select: {
      id: true,
      status: true,
      startedAt: true,
      completedAt: true,
      output: true,
      error: true,
      updatedAt: true,
    },
  })
}

export const listNodeExecutions = async (executionId: string) => {
  return db.nodeExecution.findMany({
    where: { executionId },
    select: {
      id: true,
      nodeId: true,
      nodeType: true,
      status: true,
      startedAt: true,
      completedAt: true,
      input: true,
      output: true,
      error: true,
      createdAt: true,
    },
    orderBy: { createdAt: 'asc' },
  })
}

export const getNodeExecution = async (
  executionId: string,
  nodeId: string
) => {
  return db.nodeExecution.findFirst({
    where: { executionId, nodeId },
    select: {
      id: true,
      executionId: true,
      nodeId: true,
      nodeType: true,
      status: true,
      startedAt: true,
      completedAt: true,
      input: true,
      output: true,
      error: true,
      createdAt: true,
      updatedAt: true,
    },
  })
}
