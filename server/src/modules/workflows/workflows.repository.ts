import { db } from '../../lib/db'

export const createWorkflow = async (data: {
  organizationId: string
  createdById: string
  name: string
  description?: string
  definition?: unknown
}) => {
  return db.$transaction(async (tx) => {
    const workflow = await tx.workflow.create({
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

    const latestVersion = await tx.workflowVersion.findFirst({
      where: { workflowId: workflow.id },
      orderBy: { version: 'desc' },
      select: { version: true },
    })

    const nextVersion = (latestVersion?.version ?? 0) + 1

    await tx.workflowVersion.create({
      data: {
        workflowId: workflow.id,
        version: nextVersion,
        definition: data.definition ?? {},
      },
    })

    return workflow
  })
}

export const createWorkflowVersion = async (
  workflowId: string,
  organizationId: string,
  definition: unknown
) => {
  const workflow = await db.workflow.findFirst({
    where: { id: workflowId, organizationId },
  })

  if (!workflow) return null

  const latestVersion = await db.workflowVersion.findFirst({
    where: { workflowId },
    orderBy: { version: 'desc' },
    select: { version: true },
  })

  const nextVersion = (latestVersion?.version ?? 0) + 1

  return db.workflowVersion.create({
    data: {
      workflowId,
      version: nextVersion,
      definition,
    },
    select: {
      id: true,
      version: true,
      definition: true,
      createdAt: true,
    },
  })
}

export const listWorkflowVersions = async (workflowId: string) => {
  return db.workflowVersion.findMany({
    where: { workflowId },
    select: {
      id: true,
      version: true,
      definition: true,
      createdAt: true,
    },
    orderBy: { version: 'desc' },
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
  return db.$transaction(async (tx) => {
    const workflow = await tx.workflow.update({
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

    if (data.definition !== undefined) {
      const latestVersion = await tx.workflowVersion.findFirst({
        where: { workflowId: id },
        orderBy: { version: 'desc' },
        select: { version: true },
      })

      const nextVersion = (latestVersion?.version ?? 0) + 1

      await tx.workflowVersion.create({
        data: {
          workflowId: id,
          version: nextVersion,
          definition: data.definition,
        },
      })
    }

    return workflow
  })
}

export const deleteWorkflow = async (id: string, organizationId: string) => {
  return db.workflow.delete({
    where: { id, organizationId },
  })
}

