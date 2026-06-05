import type { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import { z } from 'zod';
import { prisma } from '../../prisma.js';
import type { Role } from '@pfe/shared';
import { ROLES } from '@pfe/shared';

const SALT_ROUNDS = 12;

const CreateUserSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  fullName: z.string().min(2),
  role: z.enum(ROLES),
});

const UpdateUserSchema = z.object({
  fullName: z.string().min(2).optional(),
  role: z.enum(ROLES).optional(),
  isActive: z.boolean().optional(),
  password: z.string().min(6).optional(),
});

function toPublic(user: { id: string; email: string; fullName: string; isActive: boolean; createdAt: Date; role: { name: string } }) {
  return {
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    role: user.role.name as Role,
    isActive: user.isActive,
    createdAt: user.createdAt,
  };
}

export async function listUsers(_req: Request, res: Response): Promise<void> {
  const users = await prisma.user.findMany({
    include: { role: true },
    orderBy: { createdAt: 'desc' },
  });
  res.json(users.map(toPublic));
}

export async function createUser(req: Request, res: Response): Promise<void> {
  const parsed = CreateUserSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: 'Données invalides', errors: parsed.error.flatten() });
    return;
  }

  const { email, password, fullName, role } = parsed.data;

  const exists = await prisma.user.findUnique({ where: { email } });
  if (exists) {
    res.status(409).json({ message: 'Un utilisateur avec cet email existe déjà' });
    return;
  }

  const roleRecord = await prisma.role.findUniqueOrThrow({ where: { name: role } });
  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

  const user = await prisma.user.create({
    data: { email, fullName, passwordHash, roleId: roleRecord.id },
    include: { role: true },
  });

  res.status(201).json(toPublic(user));
}

export async function updateUser(req: Request, res: Response): Promise<void> {
  const parsed = UpdateUserSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: 'Données invalides', errors: parsed.error.flatten() });
    return;
  }

  const { role, password, ...rest } = parsed.data;

  const data: Record<string, unknown> = { ...rest };

  if (role) {
    const roleRecord = await prisma.role.findUniqueOrThrow({ where: { name: role } });
    data.roleId = roleRecord.id;
  }
  if (password) {
    data.passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  }

  const user = await prisma.user.update({
    where: { id: req.params.id },
    data,
    include: { role: true },
  });

  res.json(toPublic(user));
}

export async function deleteUser(req: Request, res: Response): Promise<void> {
  // Désactivation douce plutôt que suppression physique.
  const user = await prisma.user.update({
    where: { id: req.params.id },
    data: { isActive: false },
    include: { role: true },
  });
  res.json(toPublic(user));
}
