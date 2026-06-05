import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import type { HealthResponse } from '@pfe/shared';

const app = express();
const PORT = Number(process.env.PORT ?? 4000);

app.use(cors());
app.use(express.json());

/** Santé de l'API — utilisée par le frontend pour vérifier la connexion. */
app.get('/health', (_req, res) => {
  const body: HealthResponse = {
    status: 'ok',
    service: '@pfe/api',
    version: '0.1.0',
    time: new Date().toISOString(),
  };
  res.json(body);
});

// Les routes des modules (auth, users, documents, tasks, hr, ai) seront montées ici :
// app.use('/api/auth', authRouter); ...

app.listen(PORT, () => {
  console.log(`[api] en écoute sur http://localhost:${PORT}`);
});
