import { app } from './app.js';

const PORT = Number(process.env.PORT ?? 4000);
app.listen(PORT, () => {
  console.log(`[api] en écoute sur http://localhost:${PORT}`);
});
