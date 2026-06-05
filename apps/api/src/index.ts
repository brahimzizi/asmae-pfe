import 'dotenv/config';
import express, { type Request, type Response, type NextFunction } from 'express';
import cors from 'cors';
import type { HealthResponse } from '@pfe/shared';
import authRouter from './modules/auth/auth.router.js';
import usersRouter from './modules/users/users.router.js';

const app = express();
const PORT = Number(process.env.PORT ?? 4000);

app.use(cors());
app.use(express.json());

app.get('/health', (_req, res) => {
  const body: HealthResponse = {
    status: 'ok',
    service: '@pfe/api',
    version: '0.1.0',
    time: new Date().toISOString(),
  };
  res.json(body);
});

app.use('/api/auth', authRouter);
app.use('/api/users', usersRouter);

// Gestionnaire d'erreurs global.
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err);
  res.status(500).json({ message: 'Erreur interne du serveur' });
});

app.listen(PORT, () => {
  console.log(`[api] en écoute sur http://localhost:${PORT}`);
});
