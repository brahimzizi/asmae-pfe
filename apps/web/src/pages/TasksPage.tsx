import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { CheckSquare, Plus, Loader2, FolderKanban, Calendar, Users } from 'lucide-react';
import toast from 'react-hot-toast';
import { api } from '../lib/api';
import { useAuth } from '../contexts/AuthContext';
import KanbanBoard from '../components/tasks/KanbanBoard';

interface Project {
  id: string; name: string; description?: string;
  status: string; color: string; dueDate?: string;
  manager: { id: string; fullName: string };
  members: { user: { id: string; fullName: string } }[];
  _count: { tasks: number };
}

const STATUS_LABELS: Record<string, string> = {
  ACTIVE: 'Actif', ON_HOLD: 'En pause', COMPLETED: 'Terminé', CANCELLED: 'Annulé',
};
const STATUS_COLORS: Record<string, string> = {
  ACTIVE: 'bg-emerald-100 text-emerald-700',
  ON_HOLD: 'bg-amber-100 text-amber-700',
  COMPLETED: 'bg-blue-100 text-blue-700',
  CANCELLED: 'bg-red-100 text-red-700',
};

export default function TasksPage() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [selectedProject, setSelectedProject] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', description: '', color: '#3B82F6', dueDate: '' });

  const { data: projects = [], isLoading } = useQuery<Project[]>({
    queryKey: ['projects'],
    queryFn: async () => (await api.get('/api/projects')).data,
  });

  const createMut = useMutation({
    mutationFn: (data: typeof form) => api.post('/api/projects', data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['projects'] });
      toast.success('Projet créé !');
      setShowForm(false);
      setForm({ name: '', description: '', color: '#3B82F6', dueDate: '' });
    },
    onError: (e: any) => toast.error(e.response?.data?.message ?? 'Erreur'),
  });

  const canCreate = user?.role === 'ADMIN' || user?.role === 'MANAGER';
  const activeProject = projects.find((p) => p.id === selectedProject);

  if (selectedProject && activeProject) {
    return <KanbanBoard project={activeProject} onBack={() => setSelectedProject(null)} />;
  }

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <CheckSquare className="text-blue-600" size={24} />
          <h1 className="text-2xl font-bold text-slate-800">Tâches & Projets</h1>
        </div>
        {canCreate && (
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition"
          >
            <Plus size={15} /> Nouveau projet
          </button>
        )}
      </div>

      {/* Grille projets */}
      {isLoading ? (
        <div className="flex items-center justify-center h-40"><Loader2 className="animate-spin text-blue-500" size={28} /></div>
      ) : projects.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-40 text-slate-400 gap-3">
          <FolderKanban size={40} className="text-slate-300" />
          <p className="text-sm">Aucun projet. {canCreate ? 'Créez le premier !' : 'Vous serez ajouté à un projet bientôt.'}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {projects.map((p) => (
            <button
              key={p.id}
              onClick={() => setSelectedProject(p.id)}
              className="text-left bg-white rounded-xl border border-slate-200 hover:border-blue-300 hover:shadow-md transition p-5 flex flex-col gap-3"
            >
              <div className="flex items-start gap-3">
                <span className="w-3 h-3 rounded-full mt-1.5 shrink-0" style={{ background: p.color }} />
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-slate-800 truncate">{p.name}</h3>
                  {p.description && <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">{p.description}</p>}
                </div>
                <span className={`text-xs px-2 py-0.5 rounded-full shrink-0 ${STATUS_COLORS[p.status]}`}>
                  {STATUS_LABELS[p.status]}
                </span>
              </div>

              <div className="flex items-center gap-4 text-xs text-slate-500 mt-auto">
                <span className="flex items-center gap-1">
                  <CheckSquare size={12} /> {p._count.tasks} tâche{p._count.tasks !== 1 ? 's' : ''}
                </span>
                <span className="flex items-center gap-1">
                  <Users size={12} /> {p.members.length + 1} membre{p.members.length > 0 ? 's' : ''}
                </span>
                {p.dueDate && (
                  <span className="flex items-center gap-1">
                    <Calendar size={12} /> {new Date(p.dueDate).toLocaleDateString('fr-FR')}
                  </span>
                )}
              </div>
              <div className="text-xs text-slate-400">Chef : {p.manager.fullName}</div>
            </button>
          ))}
        </div>
      )}

      {/* Modal création projet */}
      {showForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-7">
            <h2 className="text-lg font-bold text-slate-800 mb-5">Nouveau projet</h2>
            <form onSubmit={(e) => { e.preventDefault(); createMut.mutate(form); }} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Nom du projet *</label>
                <input className="input" value={form.name} required onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Description</label>
                <textarea className="input resize-none" rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Couleur</label>
                  <div className="flex items-center gap-2">
                    <input type="color" value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })} className="w-10 h-10 rounded border border-slate-300 cursor-pointer" />
                    <span className="text-xs text-slate-500">{form.color}</span>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Échéance</label>
                  <input type="date" className="input" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} />
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowForm(false)} className="flex-1 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-600 hover:bg-slate-50 transition">Annuler</button>
                <button type="submit" disabled={createMut.isPending} className="flex-1 flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-medium py-2.5 rounded-lg transition">
                  {createMut.isPending && <Loader2 size={14} className="animate-spin" />} Créer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
