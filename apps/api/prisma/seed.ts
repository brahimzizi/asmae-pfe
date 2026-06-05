import 'dotenv/config';
import { PrismaClient, RoleName } from '@prisma/client';
import { createHash } from 'node:crypto';

const prisma = new PrismaClient();

/**
 * Hash temporaire (Phase 0). Remplacé par bcrypt en Phase 1 (auth).
 * NOTE : ne pas utiliser tel quel en production.
 */
function tempHash(password: string): string {
  return createHash('sha256').update(password).digest('hex');
}

async function main() {
  // 1) Créer les 4 rôles RBAC.
  const roleNames = Object.values(RoleName);
  for (const name of roleNames) {
    await prisma.role.upsert({
      where: { name },
      update: {},
      create: { name },
    });
  }

  // 2) Créer un compte admin par défaut.
  const adminRole = await prisma.role.findUniqueOrThrow({ where: { name: RoleName.ADMIN } });
  await prisma.user.upsert({
    where: { email: 'admin@pfe.local' },
    update: {},
    create: {
      email: 'admin@pfe.local',
      fullName: 'Administrateur',
      passwordHash: tempHash('admin123'),
      roleId: adminRole.id,
    },
  });

  console.log('[seed] Rôles créés :', roleNames.join(', '));
  console.log('[seed] Admin : admin@pfe.local / admin123');
}

main()
  .catch((e) => {
    console.error('[seed] erreur :', e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
