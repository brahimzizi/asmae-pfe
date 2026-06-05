import { useQuery } from '@tanstack/react-query';
import type { HealthResponse } from '@pfe/shared';
import { api } from './lib/api';

function useHealth() {
  return useQuery({
    queryKey: ['health'],
    queryFn: async () => (await api.get<HealthResponse>('/health')).data,
    retry: false,
  });
}

export default function App() {
  const { data, isLoading, isError } = useHealth();

  const status = isLoading
    ? { label: 'Connexion à l’API…', color: 'bg-amber-400' }
    : isError
      ? { label: 'API injoignable', color: 'bg-red-500' }
      : { label: 'API connectée', color: 'bg-emerald-500' };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col items-center justify-center gap-8 p-8">
      <div className="text-center">
        <h1 className="text-4xl font-bold tracking-tight text-slate-900">
          Plateforme de Gestion d&apos;Entreprise
        </h1>
        <p className="mt-2 text-slate-500">
          GED · Tâches &amp; Projets · Ressources Humaines · Tableau de bord · IA
        </p>
      </div>

      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-3">
          <span className={`inline-block h-3 w-3 rounded-full ${status.color}`} />
          <span className="font-medium">{status.label}</span>
        </div>
        {data && (
          <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-1 text-sm text-slate-600">
            <dt className="text-slate-400">Service</dt>
            <dd>{data.service}</dd>
            <dt className="text-slate-400">Version</dt>
            <dd>{data.version}</dd>
            <dt className="text-slate-400">Heure serveur</dt>
            <dd>{new Date(data.time).toLocaleTimeString('fr-FR')}</dd>
          </dl>
        )}
      </div>

      <p className="text-xs text-slate-400">
        Phase 0 — Socle technique. Prochaine étape : authentification &amp; rôles (RBAC).
      </p>
    </div>
  );
}
