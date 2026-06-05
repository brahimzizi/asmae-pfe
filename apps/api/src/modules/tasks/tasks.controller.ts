import type { Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../../prisma.js';

const taskInclude = {
  assignee:  { select: { id: true, fullName: true } },
  createdBy: { select: { id: true, fullName: true } },
  _count:    { select: { comments: true } },
} as const;

const TaskSchema = z.object({
  title:       z.string().min(1).max(200),
  description: z.string().optional().nullable(),
  status:      z.enum(['TODO', 'IN_PROGRESS', 'REVIEW', 'DONE']).optional(),
  priority:    z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']).optional(),
  dueDate:     z.string().datetime().optional().nullable(),
  assigneeId:  z.string().optional().nullable(),
  projectId:   z.string(),
});

const UpdateTaskSchema = TaskSchema.partial().omit({ projectId: true });

// ── LIST ──────────────────────────────────────────────────────────────────────

export async function listTasks(req: Request, res: Response): Promise<void> {
  const { projectId, assigneeId, status } = req.query as Record<string, string>;
  const tasks = await prisma.task.findMany({
    where: {
      ...(projectId  ? { projectId }  : {}),
      ...(assigneeId ? { assigneeId } : {}),
      ...(status     ? { status: status as any } : {}),
    },
    include: taskInclude,
    orderBy: [{ status: 'asc' }, { position: 'asc' }],
  });
  res.json(tasks);
}

// ── GET ONE ───────────────────────────────────────────────────────────────────

export async function getTask(req: Request, res: Response): Promise<void> {
  const task = await prisma.task.findUnique({
    where: { id: req.params.id },
    include: {
      ...taskInclude,
      comments: {
        include: { author: { select: { id: true, fullName: true } } },
        orderBy: { createdAt: 'asc' },
      },
    },
  });
  if (!task) { res.status(404).json({ message: 'Tâche introuvable' }); return; }
  res.json(task);
}

// ── CREATE ────────────────────────────────────────────────────────────────────

export async function createTask(req: Request, res: Response): Promise<void> {
  const parsed = TaskSchema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ message: 'Données invalides', errors: parsed.error.flatten() }); return; }

  const lastTask = await prisma.task.findFirst({
    where: { projectId: parsed.data.projectId, status: parsed.data.status ?? 'TODO' },
    orderBy: { position: 'desc' },
  });

  const task = await prisma.task.create({
    data: {
      ...parsed.data,
      createdById: req.user!.userId,
      position: (lastTask?.position ?? -1) + 1,
    },
    include: taskInclude,
  });
  res.status(201).json(task);
}

// ── UPDATE ────────────────────────────────────────────────────────────────────

export async function updateTask(req: Request, res: Response): Promise<void> {
  const parsed = UpdateTaskSchema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ message: 'Données invalides' }); return; }
  const task = await prisma.task.update({
    where: { id: req.params.id },
    data: parsed.data,
    include: taskInclude,
  });
  res.json(task);
}

// ── DELETE ────────────────────────────────────────────────────────────────────

export async function deleteTask(req: Request, res: Response): Promise<void> {
  await prisma.task.delete({ where: { id: req.params.id } });
  res.status(204).end();
}

// ── REORDER (Kanban drag & drop) ──────────────────────────────────────────────

const ReorderSchema = z.object({
  taskId:      z.string(),
  newStatus:   z.enum(['TODO', 'IN_PROGRESS', 'REVIEW', 'DONE']),
  newPosition: z.number().int().min(0),
});

export async function reorderTasks(req: Request, res: Response): Promise<void> {
  const parsed = ReorderSchema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ message: 'Données invalides' }); return; }

  const { taskId, newStatus, newPosition } = parsed.data;

  await prisma.$transaction(async (tx) => {
    const task = await tx.task.findUniqueOrThrow({ where: { id: taskId } });

    // Décale les tâches dans la colonne cible pour faire de la place.
    await tx.task.updateMany({
      where: { projectId: task.projectId, status: newStatus, position: { gte: newPosition }, id: { not: taskId } },
      data: { position: { increment: 1 } },
    });

    await tx.task.update({
      where: { id: taskId },
      data: { status: newStatus, position: newPosition },
    });
  });

  res.json({ message: 'Réordonné' });
}

// ── COMMENTS ──────────────────────────────────────────────────────────────────

export async function listComments(req: Request, res: Response): Promise<void> {
  const comments = await prisma.comment.findMany({
    where: { taskId: req.params.id },
    include: { author: { select: { id: true, fullName: true } } },
    orderBy: { createdAt: 'asc' },
  });
  res.json(comments);
}

export async function addComment(req: Request, res: Response): Promise<void> {
  const { content } = z.object({ content: z.string().min(1) }).parse(req.body);
  const comment = await prisma.comment.create({
    data: { content, taskId: req.params.id, authorId: req.user!.userId },
    include: { author: { select: { id: true, fullName: true } } },
  });
  res.status(201).json(comment);
}

export async function deleteComment(req: Request, res: Response): Promise<void> {
  const comment = await prisma.comment.findUnique({ where: { id: req.params.commentId } });
  if (!comment) { res.status(404).json({ message: 'Commentaire introuvable' }); return; }
  if (comment.authorId !== req.user!.userId && req.user!.role !== 'ADMIN') {
    res.status(403).json({ message: 'Non autorisé' }); return;
  }
  await prisma.comment.delete({ where: { id: req.params.commentId } });
  res.status(204).end();
}
