import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { X, Send, Trash2, Loader2, Calendar, User, Flag } from 'lucide-react';
import toast from 'react-hot-toast';
import { api } from '../../lib/api';
import { useAuth } from '../../contexts/AuthContext';

interface Task {
  id: string; title: string; description?: string;
  status: string; priority: string; dueDate?: string;
  assignee?: { id: string; fullName: string } | null;
  createdBy: { id: string; fullName: string };
  comments: Comment[];
}
interface Comment {
  id: string; content: string; createdAt: string;
  author: { id: string; fullName: string };
}

const STATUS_OPTIONS = ['TODO', 'IN_PROGRESS', 'REVIEW', 'DONE'];
const PRIORITY_OPTIONS = ['LOW', 'MEDIUM', 'HIGH', 'URGENT'];
const PRIORITY_COLORS: Record<string, string> = {
  URGENT: 'text-red-600', HIGH: 'text-orange-500', MEDIUM: 'text-blue-500', LOW: 'text-slate-400',
};

export default function TaskDetailModal({ taskId, onClose, onUpdate, members }: {
  taskId: string; onClose: () => void; onUpdate: () => void;
  members: { id: string; fullName: string }[];
}) {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [comment, setComment] = useState('');

  const { data: task, isLoading } = useQuery<Task>({
    queryKey: ['task', taskId],
    queryFn: async () => (await api.get(`/api/tasks/${taskId}`)).data,
  });

  const updateMut = useMutation({
    mutationFn: (data: Partial<Task>) => api.put(`/api/tasks/${taskId}`, data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['task', taskId] }); onUpdate(); },
  });

  const addCommentMut = useMutation({
    mutationFn: () => api.post(`/api/tasks/${taskId}/comments`, { content: comment }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['task', taskId] }); setComment(''); },
    onError: () => toast.error('Erreur'),
  });

  const deleteCommentMut = useMutation({
    mutationFn: (commentId: string) => api.delete(`/api/tasks/${taskId}/comments/${commentId}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['task', taskId] }),
  });

  if (isLoading || !task) {
    return (
      <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
        <Loader2 className="animate-spin text-white" size={32} />
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-start gap-4 px-6 py-5 border-b border-slate-200">
          <div className="flex-1">
            <h2 className="text-lg font-bold text-slate-800">{task.title}</h2>
            <p className="text-xs text-slate-400 mt-0.5">Créé par {task.createdBy.fullName}</p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 mt-0.5"><X size={20} /></button>
        </div>

        <div className="flex flex-1 overflow-hidden">
          {/* Corps principal */}
          <div className="flex-1 overflow-y-auto p-6 space-y-5">
            {task.description && (
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Description</p>
                <p className="text-sm text-slate-700 leading-relaxed">{task.description}</p>
              </div>
            )}

            {/* Commentaires */}
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">
                Commentaires ({task.comments.length})
              </p>
              <div className="space-y-3 mb-4">
                {task.comments.length === 0 && (
                  <p className="text-sm text-slate-400 italic">Aucun commentaire.</p>
                )}
                {task.comments.map((c) => (
                  <div key={c.id} className="flex gap-3">
                    <div className="w-7 h-7 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-bold shrink-0 mt-0.5">
                      {c.author.fullName[0].toUpperCase()}
                    </div>
                    <div className="flex-1 bg-slate-50 rounded-xl px-4 py-3">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-semibold text-slate-600">{c.author.fullName}</span>
                        <div className="flex items-center gap-2 text-xs text-slate-400">
                          <span>{new Date(c.createdAt).toLocaleDateString('fr-FR')}</span>
                          {(c.author.id === user?.id || user?.role === 'ADMIN') && (
                            <button onClick={() => deleteCommentMut.mutate(c.id)} className="hover:text-red-500 transition">
                              <Trash2 size={11} />
                            </button>
                          )}
                        </div>
                      </div>
                      <p className="text-sm text-slate-700">{c.content}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Zone saisie */}
              <div className="flex gap-2">
                <input
                  className="input flex-1"
                  placeholder="Écrire un commentaire…"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey && comment.trim()) { e.preventDefault(); addCommentMut.mutate(); } }}
                />
                <button
                  onClick={() => addCommentMut.mutate()}
                  disabled={!comment.trim() || addCommentMut.isPending}
                  className="px-3 py-2 bg-blue-600 text-white rounded-lg disabled:opacity-50 hover:bg-blue-700 transition"
                >
                  {addCommentMut.isPending ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
                </button>
              </div>
            </div>
          </div>

          {/* Sidebar droite — propriétés */}
          <div className="w-52 shrink-0 border-l border-slate-200 p-5 space-y-5 overflow-y-auto">
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Statut</label>
              <select
                className="input text-xs"
                value={task.status}
                onChange={(e) => updateMut.mutate({ status: e.target.value as any })}
              >
                {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">
                <span className="flex items-center gap-1"><Flag size={11} /> Priorité</span>
              </label>
              <select
                className={`input text-xs font-medium ${PRIORITY_COLORS[task.priority]}`}
                value={task.priority}
                onChange={(e) => updateMut.mutate({ priority: e.target.value as any })}
              >
                {PRIORITY_OPTIONS.map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">
                <span className="flex items-center gap-1"><User size={11} /> Assigné à</span>
              </label>
              <select
                className="input text-xs"
                value={task.assignee?.id ?? ''}
                onChange={(e) => updateMut.mutate({ assigneeId: e.target.value || null } as any)}
              >
                <option value="">Non assigné</option>
                {members.map((m) => <option key={m.id} value={m.id}>{m.fullName}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">
                <span className="flex items-center gap-1"><Calendar size={11} /> Échéance</span>
              </label>
              <input
                type="date"
                className="input text-xs"
                value={task.dueDate ? task.dueDate.slice(0, 10) : ''}
                onChange={(e) => updateMut.mutate({ dueDate: e.target.value ? new Date(e.target.value).toISOString() : null } as any)}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
