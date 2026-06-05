import type { Request, Response } from 'express';
import { prisma } from '../../prisma.js';

export async function getStats(_req: Request, res: Response): Promise<void> {
  const [
    totalDocuments,
    totalProjects,
    totalEmployees,
    pendingLeaves,
    tasksByStatus,
    docsByCategory,
    leavesByMonth,
    recentDocuments,
    recentTasks,
    attendanceToday,
  ] = await Promise.all([
    // KPIs
    prisma.document.count(),
    prisma.project.count(),
    prisma.employee.count(),
    prisma.leaveRequest.count({ where: { status: 'EN_ATTENTE' } }),

    // Distribution tâches par statut
    prisma.task.groupBy({ by: ['status'], _count: { id: true } }),

    // Documents par catégorie (top 6)
    prisma.document.groupBy({
      by: ['categoryId'],
      _count: { id: true },
      orderBy: { _count: { id: 'desc' } },
      take: 6,
    }),

    // Demandes de congé des 6 derniers mois
    prisma.$queryRaw<{ month: string; count: number }[]>`
      SELECT TO_CHAR("startDate", 'YYYY-MM') AS month, COUNT(*)::int AS count
      FROM "LeaveRequest"
      WHERE "startDate" >= NOW() - INTERVAL '6 months'
      GROUP BY month ORDER BY month
    `,

    // 5 derniers documents
    prisma.document.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: { category: { select: { name: true } }, uploadedBy: { select: { fullName: true } } },
    }),

    // 5 dernières tâches
    prisma.task.findMany({
      take: 5,
      orderBy: { updatedAt: 'desc' },
      include: {
        project: { select: { name: true } },
        assignee: { select: { fullName: true } },
      },
    }),

    // Présences du jour
    prisma.attendance.groupBy({
      by: ['status'],
      _count: { id: true },
      where: {
        date: {
          gte: new Date(new Date().setHours(0, 0, 0, 0)),
          lte: new Date(new Date().setHours(23, 59, 59, 999)),
        },
      },
    }),
  ]);

  // Résoudre les noms des catégories pour le graphique
  const categoryIds = docsByCategory.map((d) => d.categoryId).filter(Boolean) as number[];
  const categories = await prisma.category.findMany({
    where: { id: { in: categoryIds } },
    select: { id: true, name: true },
  });
  const catMap = Object.fromEntries(categories.map((c) => [c.id, c.name]));

  res.json({
    kpis: {
      totalDocuments,
      totalProjects,
      totalEmployees,
      pendingLeaves,
    },
    charts: {
      tasksByStatus: tasksByStatus.map((t) => ({ status: t.status, count: t._count.id })),
      docsByCategory: docsByCategory.map((d) => ({
        name: d.categoryId ? (catMap[d.categoryId] ?? 'Sans catégorie') : 'Sans catégorie',
        count: d._count.id,
      })),
      leavesByMonth: (leavesByMonth as any[]).map((l) => ({ month: l.month, count: Number(l.count) })),
      attendanceToday: attendanceToday.map((a) => ({ status: a.status, count: a._count.id })),
    },
    recent: {
      documents: recentDocuments,
      tasks: recentTasks,
    },
  });
}
