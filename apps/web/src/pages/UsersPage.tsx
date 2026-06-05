import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Users2, Plus, Pencil, UserX, UserCheck, Loader2 } from 'lucide-react';
import { api } from '../lib/api';
import type { Role } from '@pfe/shared';
import { ROLES } from '@pfe/shared';

interface UserRow {
  id: string;
  email: string;
  fullName: string;
  role: Role;
  isActive: boolean;
}

interface UserFormData {
  email: string;
  fullName: string;
  role: Role;
  password: string;
}

const ROLE_COLORS: Record<Role, string> = {
  ADMIN:   'bg-red-100 text-red-700',
  RH:      'bg-purple-100 text-purple-700',
  MANAGER: 'bg-amber-100 text-amber-700',
  EMPLOYE: 'bg-green-100 text-green-700',
};

export default function UsersPage() {
  const qc = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<UserRow | null>(null);
  const [form, setForm] = useState<UserFormData>({ email: '', fullName: '', role: 'EMPLOYE', password: '' });

  const { data: users = [], isLoading } = useQuery<UserRow[]>({
    queryKey: ['users'],
    queryFn: async () => (await api.get('/api/users')).data,
  });

  const createMut = useMutation({
    mutationFn: (data: UserFormData) => api.post('/api/users', data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['users'] }); toast.success('Utilisateur créé'); closeForm(); },
    onError: (e: any) => toast.error(e.response?.data?.message ?? 'Erreur'),
  });

  const updateMut = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<UserFormData> }) => api.put(`/api/users/${id}`, data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['users'] }); toast.success('Utilisateur mis à jour'); closeForm(); },
    onError: (e: any) => toast.error(e.response?.data?.message ?? 'Erreur'),
  });

  const toggleMut = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      api.put(`/api/users/${id}`, { isActive }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['users'] }),
    onError: (e: any) => toast.error(e.response?.data?.message ?? 'Erreur'),
  });

  function openCreate() {
    setEditing(null);
    setForm({ email: '', fullName: '', role: 'EMPLOYE', password: '' });
    setShowForm(true);
  }

  function openEdit(u: UserRow) {
    setEditing(u);
    setForm({ email: u.email, fullName: u.fullName, role: u.role, password: '' });
    setShowForm(true);
  }

  function closeForm() { setShowForm(false); setEditing(null); }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (editing) {
      const { email: _e, ...data } = form;
      updateMut.mutate({ id: editing.id, data: form.password ? data : { fullName: form.fullName, role: form.role } });
    } else {
      createMut.mutate(form);
    }
  }

  const isPending = createMut.isPending || updateMut.isPending;

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Users2 className="text-blue-600" size={24} />
          <h1 className="text-2xl font-bold text-slate-800">Utilisateurs</h1>
        </div>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition"
        >
          <Plus size={16} /> Nouvel utilisateur
        </button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="animate-spin text-blue-500" size={28} />
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-slate-500 text-left">
              <tr>
                <th className="px-5 py-3 font-medium">Nom</th>
                <th className="px-5 py-3 font-medium">Email</th>
                <th className="px-5 py-3 font-medium">Rôle</th>
                <th className="px-5 py-3 font-medium">Statut</th>
                <th className="px-5 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-5 py-3.5 font-medium text-slate-700">{u.fullName}</td>
                  <td className="px-5 py-3.5 text-slate-500">{u.email}</td>
                  <td className="px-5 py-3.5">
                    <span className={`px-2 py-0.5 text-xs rounded-full font-medium ${ROLE_COLORS[u.role]}`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <span className={`px-2 py-0.5 text-xs rounded-full ${u.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                      {u.isActive ? 'Actif' : 'Désactivé'}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center justify-end gap-2">
                      <button onClick={() => openEdit(u)} className="p-1.5 rounded hover:bg-slate-100 text-slate-500 hover:text-slate-700 transition">
                        <Pencil size={14} />
                      </button>
                      <button
                        onClick={() => toggleMut.mutate({ id: u.id, isActive: !u.isActive })}
                        className="p-1.5 rounded hover:bg-slate-100 text-slate-500 hover:text-slate-700 transition"
                        title={u.isActive ? 'Désactiver' : 'Réactiver'}
                      >
                        {u.isActive ? <UserX size={14} /> : <UserCheck size={14} />}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Modal formulaire */}
      {showForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-7">
            <h2 className="text-lg font-bold text-slate-800 mb-5">
              {editing ? "Modifier l'utilisateur" : 'Nouvel utilisateur'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <Field label="Nom complet">
                <input
                  className="input" value={form.fullName} required
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                />
              </Field>
              {!editing && (
                <Field label="Email">
                  <input
                    type="email" className="input" value={form.email} required
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                  />
                </Field>
              )}
              <Field label="Rôle">
                <select
                  className="input" value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value as Role })}
                >
                  {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
                </select>
              </Field>
              <Field label={editing ? 'Nouveau mot de passe (laisser vide pour ne pas changer)' : 'Mot de passe'}>
                <input
                  type="password" className="input" value={form.password}
                  required={!editing} minLength={6}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                />
              </Field>

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={closeForm} className="flex-1 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-600 hover:bg-slate-50 transition">
                  Annuler
                </button>
                <button
                  type="submit" disabled={isPending}
                  className="flex-1 flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-medium py-2.5 rounded-lg transition"
                >
                  {isPending && <Loader2 size={14} className="animate-spin" />}
                  {editing ? 'Enregistrer' : 'Créer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-700 mb-1.5">{label}</label>
      {children}
    </div>
  );
}
