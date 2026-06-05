import type { Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../../prisma.js';

// ─── Schémas Zod ──────────────────────────────────────────────────────────────

const DeptSchema = z.object({ name: z.string().min(1).max(80) });

const EmployeeSchema = z.object({
  userId:       z.string(),
  departmentId: z.number().optional().nullable(),
  position:     z.string().min(1).max(100),
  phone:        z.string().optional().nullable(),
  address:      z.string().optional().nullable(),
  birthDate:    z.string().datetime().optional().nullable(),
  hireDate:     z.string().datetime().optional(),
});

const ContractSchema = z.object({
  type:      z.enum(['CDI','CDD','STAGE','FREELANCE','APPRENTISSAGE']),
  startDate: z.string().datetime(),
  endDate:   z.string().datetime().optional().nullable(),
  salary:    z.number().optional().nullable(),
  notes:     z.string().optional().nullable(),
  isActive:  z.boolean().optional(),
});

const LeaveSchema = z.object({
  type:      z.enum(['CONGE_PAYE','CONGE_SANS_SOLDE','MALADIE','MATERNITE','PATERNITE','AUTRE']),
  startDate: z.string().datetime(),
  endDate:   z.string().datetime(),
  reason:    z.string().optional(),
});

const ApproveSchema = z.object({
  status: z.enum(['APPROUVE', 'REFUSE']),
});

const AttendanceSchema = z.object({
  employeeId: z.string(),
  date:       z.string(), // YYYY-MM-DD
  checkIn:    z.string().datetime().optional().nullable(),
  checkOut:   z.string().datetime().optional().nullable(),
  status:     z.enum(['PRESENT','ABSENT','RETARD','DEMI_JOURNEE']).optional(),
  notes:      z.string().optional().nullable(),
});

// ─── Utilitaire ───────────────────────────────────────────────────────────────

const employeeInclude = {
  user:       { select: { id: true, fullName: true, email: true, role: { select: { name: true } } } },
  department: true,
  contracts:  { where: { isActive: true }, orderBy: { startDate: 'desc' as const }, take: 1 },
} as const;

// ─── DÉPARTEMENTS ─────────────────────────────────────────────────────────────

export async function listDepartments(_req: Request, res: Response): Promise<void> {
  const depts = await prisma.department.findMany({
    orderBy: { name: 'asc' },
    include: { _count: { select: { employees: true } } },
  });
  res.json(depts);
}

export async function createDepartment(req: Request, res: Response): Promise<void> {
  const parsed = DeptSchema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ message: 'Données invalides' }); return; }
  const dept = await prisma.department.create({ data: parsed.data });
  res.status(201).json(dept);
}

export async function updateDepartment(req: Request, res: Response): Promise<void> {
  const parsed = DeptSchema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ message: 'Données invalides' }); return; }
  const dept = await prisma.department.update({ where: { id: Number(req.params.id) }, data: parsed.data });
  res.json(dept);
}

export async function deleteDepartment(req: Request, res: Response): Promise<void> {
  await prisma.department.delete({ where: { id: Number(req.params.id) } });
  res.status(204).end();
}

// ─── EMPLOYÉS ─────────────────────────────────────────────────────────────────

export async function listEmployees(_req: Request, res: Response): Promise<void> {
  const employees = await prisma.employee.findMany({
    include: employeeInclude,
    orderBy: { createdAt: 'desc' },
  });
  res.json(employees);
}

export async function getEmployee(req: Request, res: Response): Promise<void> {
  const employee = await prisma.employee.findUnique({
    where: { id: req.params.id },
    include: {
      ...employeeInclude,
      contracts: { orderBy: { startDate: 'desc' } },
      leaveRequests: { orderBy: { createdAt: 'desc' }, take: 10 },
      attendances: { orderBy: { date: 'desc' }, take: 30 },
    },
  });
  if (!employee) { res.status(404).json({ message: 'Employé introuvable' }); return; }
  res.json(employee);
}

export async function createEmployee(req: Request, res: Response): Promise<void> {
  const parsed = EmployeeSchema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ message: 'Données invalides', errors: parsed.error.flatten() }); return; }

  const exists = await prisma.employee.findUnique({ where: { userId: parsed.data.userId } });
  if (exists) { res.status(409).json({ message: 'Un profil employé existe déjà pour cet utilisateur' }); return; }

  const employee = await prisma.employee.create({
    data: parsed.data,
    include: employeeInclude,
  });
  res.status(201).json(employee);
}

export async function updateEmployee(req: Request, res: Response): Promise<void> {
  const parsed = EmployeeSchema.partial().omit({ userId: true }).safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ message: 'Données invalides' }); return; }
  const employee = await prisma.employee.update({
    where: { id: req.params.id },
    data: parsed.data,
    include: employeeInclude,
  });
  res.json(employee);
}

// ─── CONTRATS ─────────────────────────────────────────────────────────────────

export async function listContracts(req: Request, res: Response): Promise<void> {
  const contracts = await prisma.contract.findMany({
    where: { employeeId: req.params.id },
    orderBy: { startDate: 'desc' },
  });
  res.json(contracts);
}

export async function createContract(req: Request, res: Response): Promise<void> {
  const parsed = ContractSchema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ message: 'Données invalides' }); return; }
  // Désactiver les contrats précédents si le nouveau est actif
  if (parsed.data.isActive !== false) {
    await prisma.contract.updateMany({
      where: { employeeId: req.params.id, isActive: true },
      data: { isActive: false },
    });
  }
  const contract = await prisma.contract.create({
    data: { ...parsed.data, employeeId: req.params.id },
  });
  res.status(201).json(contract);
}

export async function updateContract(req: Request, res: Response): Promise<void> {
  const parsed = ContractSchema.partial().safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ message: 'Données invalides' }); return; }
  const contract = await prisma.contract.update({
    where: { id: Number(req.params.id) },
    data: parsed.data,
  });
  res.json(contract);
}

// ─── CONGÉS ───────────────────────────────────────────────────────────────────

export async function listLeaves(req: Request, res: Response): Promise<void> {
  const { role, userId } = req.user!;
  const { status } = req.query as Record<string, string>;

  // RH/Admin : voit tout ; sinon : seulement les siens
  const where: any = {};
  if (role !== 'ADMIN' && role !== 'RH') {
    const emp = await prisma.employee.findUnique({ where: { userId } });
    if (!emp) { res.json([]); return; }
    where.employeeId = emp.id;
  }
  if (status) where.status = status;

  const leaves = await prisma.leaveRequest.findMany({
    where,
    include: {
      employee: { include: { user: { select: { fullName: true } } } },
      approvedBy: { select: { fullName: true } },
    },
    orderBy: { createdAt: 'desc' },
  });
  res.json(leaves);
}

export async function myLeaves(req: Request, res: Response): Promise<void> {
  const emp = await prisma.employee.findUnique({ where: { userId: req.user!.userId } });
  if (!emp) { res.json([]); return; }
  const leaves = await prisma.leaveRequest.findMany({
    where: { employeeId: emp.id },
    orderBy: { createdAt: 'desc' },
  });
  res.json(leaves);
}

export async function createLeave(req: Request, res: Response): Promise<void> {
  const parsed = LeaveSchema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ message: 'Données invalides', errors: parsed.error.flatten() }); return; }

  // Trouver le profil employé de l'utilisateur connecté
  const emp = await prisma.employee.findUnique({ where: { userId: req.user!.userId } });
  if (!emp) { res.status(400).json({ message: 'Vous n\'avez pas de profil employé. Contactez les RH.' }); return; }

  const start = new Date(parsed.data.startDate);
  const end   = new Date(parsed.data.endDate);
  if (end < start) { res.status(400).json({ message: 'La date de fin doit être après la date de début' }); return; }

  const leave = await prisma.leaveRequest.create({
    data: { ...parsed.data, employeeId: emp.id },
    include: { employee: { include: { user: { select: { fullName: true } } } } },
  });
  res.status(201).json(leave);
}

export async function approveLeave(req: Request, res: Response): Promise<void> {
  const parsed = ApproveSchema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ message: 'Statut invalide' }); return; }

  const leave = await prisma.leaveRequest.update({
    where: { id: Number(req.params.id) },
    data: {
      status: parsed.data.status,
      approvedById: req.user!.userId,
      approvedAt: new Date(),
    },
    include: { employee: { include: { user: { select: { fullName: true } } } } },
  });
  res.json(leave);
}

// ─── PRÉSENCE ─────────────────────────────────────────────────────────────────

export async function listAttendance(req: Request, res: Response): Promise<void> {
  const { employeeId, month } = req.query as Record<string, string>;
  const where: any = {};
  if (employeeId) where.employeeId = employeeId;
  if (month) {
    const [y, m] = month.split('-').map(Number);
    const start = new Date(y, m - 1, 1);
    const end   = new Date(y, m, 0);
    where.date = { gte: start, lte: end };
  }
  const records = await prisma.attendance.findMany({
    where,
    include: { employee: { include: { user: { select: { fullName: true } } } } },
    orderBy: [{ date: 'desc' }, { employee: { user: { fullName: 'asc' } } }],
  });
  res.json(records);
}

export async function upsertAttendance(req: Request, res: Response): Promise<void> {
  const parsed = AttendanceSchema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ message: 'Données invalides' }); return; }

  const { employeeId, date, ...rest } = parsed.data;
  const dateObj = new Date(date);

  const record = await prisma.attendance.upsert({
    where: { employeeId_date: { employeeId, date: dateObj } },
    create: { employeeId, date: dateObj, ...rest },
    update: rest,
    include: { employee: { include: { user: { select: { fullName: true } } } } },
  });
  res.json(record);
}
