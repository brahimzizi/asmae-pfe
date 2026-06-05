import 'dotenv/config';
import express, { type Request, type Response, type NextFunction } from 'express';
import cors from 'cors';
import path from 'node:path';
import type { HealthResponse } from '@pfe/shared';
import authRouter     from './modules/auth/auth.router.js';
import usersRouter    from './modules/users/users.router.js';
import documentsRouter  from './modules/documents/documents.router.js';
import categoriesRouter from './modules/categories/categories.router.js';
import tagsRouter       from './modules/tags/tags.router.js';
import projectsRouter   from './modules/projects/projects.router.js';
import tasksRouter      from './modules/tasks/tasks.router.js';
import hrRouter         from './modules/hr/hr.router.js';
import dashboardRouter  from './modules/dashboard/dashboard.router.js';
import aiRouter         from './modules/ai/ai.router.js';

const app = express();
const PORT = Number(process.env.PORT ?? 4000);

app.use(cors());
app.use(express.json());

// Servir les fichiers uploadés (téléchargement / prévisualisation).
app.use('/files', express.static(path.resolve(process.cwd(), 'uploads')));

app.get('/health', (_req, res) => {
  const body: HealthResponse = { status: 'ok', service: '@pfe/api', version: '0.2.0', time: new Date().toISOString() };
  res.json(body);
});

app.use('/api/auth',       authRouter);
app.use('/api/users',      usersRouter);
app.use('/api/documents',  documentsRouter);
app.use('/api/categories', categoriesRouter);
app.use('/api/tags',       tagsRouter);
app.use('/api/projects',   projectsRouter);
app.use('/api/tasks',      tasksRouter);
app.use('/api/hr',         hrRouter);
app.use('/api/dashboard',  dashboardRouter);
app.use('/api/ai',         aiRouter);

// Gestionnaire d'erreurs global (y compris erreurs multer).
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err.message);
  res.status(400).json({ message: err.message });
});

app.listen(PORT, () => {
  console.log(`[api] en écoute sur http://localhost:${PORT}`);
});
