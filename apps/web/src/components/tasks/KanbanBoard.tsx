import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  DndContext, DragOverlay, PointerSensor, useSensor, useSensors,
  type DragStartEvent, type DragEndEvent,
} from '@dnd-kit/core';
import { SortableContext, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import toast from 'react-hot-toast';
import {
  ArrowLeft, Plus, Loader2, Calendar, User, MessageSquare,
  AlertCircle, ChevronUp, Minus, ChevronDown,
} from 'lucide-react';
import { api } from '../../lib/api';
import { useAuth } from '../../contexts/AuthContext';
import TaskDetailModal from './TaskDetailModal';

// ─── Types ────────────────────────────────────────────────────────────────────

interface Task {
  id: string; title: string; description?: string;
  status: TaskStatus; priority: TaskPriority; position: number;
  dueDate?: string;
  assignee?: { id: string; fullName: string } | null;
  createdBy: { id: string; fullName: string };
  _count: { comments: number };
}

type TaskStatus   = 'TODO' | 'IN_PROGRESS' | 'REVIEW' | 'DONE';
type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';

interface ProjectInfo {
  id: string; name: string; color: string;
  manager: { id: string; fullName: string };
  members: { user: { id: string; fullName: string } }[];
}

// ─── Config colonnes ──────────────────────────────────────────────────────────

const COLUMNS: { id: TaskStatus; label: string; color: string }[] = [
  { id: 'TODO',        label: 'À faire',     color: 'bg-slate-100 border-slate-300' },
  { id: 'IN_PROGRESS', label: 'En cours',    color: 'bg-blue-50 border-blue-200' },
  { id: 'REVIEW',      label: 'En révision', color: 'bg-amber-50 border-amber-200' },
  { id: 'DONE',        label: 'Terminé',     color: 'bg-emerald-50 border-emerald-200' },
];

const PRIORITY_STYLES: Record<TaskPriority, { icon: React.ReactNode; color: string }> = {
  URGENT: { icon: <AlertCircle size={12} />, color: 'text-red-600' },
  HIGH:   { icon: <ChevronUp size={12} />,   color: 'text-orange-500' },
  MEDIUM: { icon: <Minus size={12} />,       color: 'text-blue-500' },
  LOW:    { icon: <ChevronDown size={12} />, color: 'text-slate-400' },
};

// ─── Board ────────────────────────────────────────────────────────────────────

export default function KanbanBoard({ project, onBack }: { project: ProjectInfo; onBack: () => void }) {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const [selectedTask, setSelectedTask] = useState<string | null>(null);
  const [showAddTask, setShowAddTask] = useState<TaskStatus | null>(null);

  const { data: tasks = [], isLoading } = useQuery<Task[]>({
    queryKey: ['tasks', project.id],
    queryFn: async () => (await api.get(`/api/tasks?projectId=${project.id}`)).data,
  });

  const reorderMut = useMutation({
    mutationFn: (data: { taskId: string; newStatus: TaskStatus; newPosition: number }) =>
      api.post('/api/tasks/reorder', data),
    onError: () => {
      qc.invalidateQueries({ queryKey: ['tasks', project.id] });
      toast.error('Erreur lors du déplacement');
    },
  });

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  function handleDragStart(e: DragStartEvent) {
    const task = tasks.find((t) => t.id === e.active.id);
    if (task) setActiveTask(task);
  }

  function handleDragEnd(e: DragEndEvent) {
    setActiveTask(null);
    const { active, over } = e;
    if (!over || active.id === over.id) return;

    const task = tasks.find((t) => t.id === active.id);
    if (!task) return;

    // over.id peut être un taskId ou un columnId
    const targetColumn = COLUMNS.find((c) => c.id === over.id);
    const targetTask   = tasks.find((t) => t.id === over.id);

    const newStatus: TaskStatus   = targetColumn?.id ?? targetTask?.status ?? task.status;
    const newPosition: number     = targetTask?.position ?? 0;

    if (newStatus === task.status && newPosition === task.position) return;

    // Optimistic update
    qc.setQueryData<Task[]>(['tasks', project.id], (old = []) =>
      old.map((t) => t.id === task.id ? { ...t, status: newStatus, position: newPosition } : t),
    );

    reorderMut.mutate({ taskId: task.id as string, newStatus, newPosition });
  }

  const tasksByStatus = (status: TaskStatus) =>
    tasks.filter((t) => t.status === status).sort((a, b) => a.position - b.position);

  const allMembers = [project.manager, ...project.members.map((m) => m.user)];

  return (
    <div className="flex flex-col h-screen">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 px-6 py-4 flex items-center gap-4 shrink-0">
        <button onClick={onBack} className="p-2 hover:bg-slate-100 rounded-lg transition text-slate-500">
          <ArrowLeft size={18} />
        </button>
        <span className="w-3 h-3 rounded-full" style={{ background: project.color }} />
        <h1 className="text-xl font-bold text-slate-800 flex-1">{project.name}</h1>
        <div className="text-sm text-slate-500">{tasks.length} tâche{tasks.length !== 1 ? 's' : ''}</div>
      </div>

      {/* Kanban */}
      {isLoading ? (
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="animate-spin text-blue-500" size={32} />
        </div>
      ) : (
        <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
          <div className="flex-1 overflow-x-auto p-6">
            <div className="flex gap-4 h-full min-w-max">
              {COLUMNS.map((col) => {
                const colTasks = tasksByStatus(col.id);
                return (
                  <KanbanColumn
                    key={col.id}
                    column={col}
                    tasks={colTasks}
                    members={allMembers}
                    canAdd={user?.role !== 'EMPLOYE'}
                    onAddTask={() => setShowAddTask(col.id)}
                    onSelectTask={(id) => setSelectedTask(id)}
                    projectId={project.id}
                  />
                );
              })}
            </div>
          </div>

          <DragOverlay>
            {activeTask && <TaskCard task={activeTask} onSelect={() => {}} isDragging />}
          </DragOverlay>
        </DndContext>
      )}

      {/* Modal ajout tâche */}
      {showAddTask && (
        <AddTaskModal
          projectId={project.id}
          status={showAddTask}
          members={allMembers}
          onClose={() => setShowAddTask(null)}
          onSuccess={() => { qc.invalidateQueries({ queryKey: ['tasks', project.id] }); setShowAddTask(null); }}
        />
      )}

      {/* Modal détail tâche */}
      {selectedTask && (
        <TaskDetailModal
          taskId={selectedTask}
          onClose={() => setSelectedTask(null)}
          onUpdate={() => qc.invalidateQueries({ queryKey: ['tasks', project.id] })}
          members={allMembers}
        />
      )}
    </div>
  );
}

// ─── Colonne Kanban ───────────────────────────────────────────────────────────

function KanbanColumn({ column, tasks, members, canAdd, onAddTask, onSelectTask, projectId }: {
  column: { id: TaskStatus; label: string; color: string };
  tasks: Task[];
  members: { id: string; fullName: string }[];
  canAdd: boolean;
  onAddTask: () => void;
  onSelectTask: (id: string) => void;
  projectId: string;
}) {
  return (
    <div className={`w-72 shrink-0 rounded-xl border ${column.color} flex flex-col`}>
      <div className="px-4 py-3 flex items-center justify-between">
        <span className="text-sm font-semibold text-slate-700">{column.label}</span>
        <span className="text-xs bg-white rounded-full px-2 py-0.5 text-slate-500 border border-slate-200">
          {tasks.length}
        </span>
      </div>

      <SortableContext items={tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
        <div className="flex-1 overflow-y-auto px-3 pb-3 space-y-2 min-h-16">
          {tasks.map((task) => (
            <TaskCard key={task.id} task={task} onSelect={() => onSelectTask(task.id)} />
          ))}
        </div>
      </SortableContext>

      {canAdd && (
        <button
          onClick={onAddTask}
          className="mx-3 mb-3 flex items-center gap-2 px-3 py-2 text-xs text-slate-500 hover:bg-white hover:text-slate-700 rounded-lg border border-dashed border-slate-300 transition"
        >
          <Plus size={13} /> Ajouter une tâche
        </button>
      )}
    </div>
  );
}

// ─── Carte tâche ──────────────────────────────────────────────────────────────

function TaskCard({ task, onSelect, isDragging }: { task: Task; onSelect: () => void; isDragging?: boolean }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging: isSortableDragging } = useSortable({ id: task.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isSortableDragging ? 0.4 : 1,
  };

  const prio = PRIORITY_STYLES[task.priority];

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={onSelect}
      className={`bg-white rounded-lg border border-slate-200 p-3 cursor-pointer hover:shadow-md hover:border-blue-300 transition select-none ${isDragging ? 'shadow-xl rotate-1' : ''}`}
    >
      <p className="text-sm font-medium text-slate-700 mb-2 line-clamp-2">{task.title}</p>

      <div className="flex items-center justify-between text-xs text-slate-400">
        <span className={`flex items-center gap-0.5 ${prio.color}`}>
          {prio.icon} {task.priority}
        </span>
        <div className="flex items-center gap-2">
          {task._count.comments > 0 && (
            <span className="flex items-center gap-0.5"><MessageSquare size={11} /> {task._count.comments}</span>
          )}
          {task.dueDate && (
            <span className="flex items-center gap-0.5">
              <Calendar size={11} /> {new Date(task.dueDate).toLocaleDateString('fr-FR')}
            </span>
          )}
          {task.assignee && (
            <span className="flex items-center gap-0.5 text-slate-500">
              <User size={11} /> {task.assignee.fullName.split(' ')[0]}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Modal ajout tâche ────────────────────────────────────────────────────────

function AddTaskModal({ projectId, status, members, onClose, onSuccess }: {
  projectId: string; status: TaskStatus;
  members: { id: string; fullName: string }[];
  onClose: () => void; onSuccess: () => void;
}) {
  const [form, setForm] = useState({
    title: '', description: '', priority: 'MEDIUM' as TaskPriority,
    dueDate: '', assigneeId: '',
  });
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/api/tasks', {
        ...form,
        projectId,
        status,
        dueDate: form.dueDate ? new Date(form.dueDate).toISOString() : null,
        assigneeId: form.assigneeId || null,
      });
      toast.success('Tâche créée !');
      onSuccess();
    } catch (err: any) {
      toast.error(err.response?.data?.message ?? 'Erreur');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-7">
        <h2 className="text-lg font-bold text-slate-800 mb-5">Nouvelle tâche</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Titre *</label>
            <input className="input" value={form.title} required onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Description</label>
            <textarea className="input resize-none" rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Priorité</label>
              <select className="input" value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value as TaskPriority })}>
                {['LOW', 'MEDIUM', 'HIGH', 'URGENT'].map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Assigné à</label>
              <select className="input" value={form.assigneeId} onChange={(e) => setForm({ ...form, assigneeId: e.target.value })}>
                <option value="">— Non assigné —</option>
                {members.map((m) => <option key={m.id} value={m.id}>{m.fullName}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Échéance</label>
            <input type="date" className="input" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-600 hover:bg-slate-50 transition">Annuler</button>
            <button type="submit" disabled={loading} className="flex-1 flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-medium py-2.5 rounded-lg transition">
              {loading && <Loader2 size={14} className="animate-spin" />} Créer
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
