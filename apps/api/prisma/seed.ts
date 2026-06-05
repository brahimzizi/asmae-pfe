import 'dotenv/config';
import { PrismaClient, RoleName } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();
const SALT_ROUNDS = 12;

async function main() {
  // 1) Créer les 4 rôles RBAC.
  const roleNames = Object.values(RoleName);
  for (const name of roleNames) {
    await prisma.role.upsert({ where: { name }, update: {}, create: { name } });
  }

  // 2) Comptes de démonstration.
  const seeds = [
    { email: 'admin@pfe.local',   fullName: 'Administrateur',  role: RoleName.ADMIN,   password: 'admin123' },
    { email: 'rh@pfe.local',      fullName: 'Responsable RH',  role: RoleName.RH,      password: 'rh123456' },
    { email: 'manager@pfe.local', fullName: 'Chef de projet',  role: RoleName.MANAGER, password: 'manager1' },
    { email: 'employe@pfe.local', fullName: 'Employé Test',    role: RoleName.EMPLOYE, password: 'employe1' },
  ];

  for (const s of seeds) {
    const roleRecord = await prisma.role.findUniqueOrThrow({ where: { name: s.role } });
    const passwordHash = await bcrypt.hash(s.password, SALT_ROUNDS);
    await prisma.user.upsert({
      where: { email: s.email },
      update: { passwordHash },
      create: { email: s.email, fullName: s.fullName, passwordHash, roleId: roleRecord.id },
    });
    console.log(`[seed] ${s.role}: ${s.email} / ${s.password}`);
  }
}

main()
  .catch((e) => { console.error('[seed] erreur :', e); process.exit(1); })
  .finally(() => prisma.$disconnect());
