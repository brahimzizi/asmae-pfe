import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { useQuery, useMutation } from '@tanstack/react-query';
import {
  BarChart, Bar, PieChart, Pie, Cell, LineChart, Line,
  XAxis, YAxis, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import {
  LayoutDashboard, FileText, FolderKanban, Users2, Clock,
  AlertTriangle, Info, AlertCircle, CheckCircle2, Sparkles,
  Loader2, ChevronRight, Wand2, X,
} from 'lucide-react';
import { api, apiAI } from '../lib/api';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';

// ─── Types ────────────────────────────────────────────────────────────────────

interface Stats {
  kpis: { totalDocuments: number; totalProjects: number; totalEmployees: number; pendingLeaves: number };
  charts: {
    tasksByStatus: { status: string; count: number }[];
    docsByCategory: { name: string; count: number }[];
    leavesByMonth: { month: string; count: number }[];
    attendanceToday: { status: string; count: number }[];
  };
  recent: {
    documents: { id: string; title: string; category?: { name: string }; uploadedBy: { fullName: string }; createdAt: string }[];
    tasks: { id: string; title: string; status: string; priority: string; project: { name: string }; assignee?: { fullName: string }; updatedAt: string }[];
  };
}

interface Insight { type: 'warning' | 'info' | 'danger'; title: string; description: string }
interface InsightsData { insights: Insight[]; aiSummary: string | null }

// ─── Couleurs ─────────────────────────────────────────────────────────────────

const STATUS_COLORS: Record<string, string> = {
  TODO: '#94a3b8', IN_PROGRESS: '#3b82f6', REVIEW: '#f59e0b', DONE: '#10b981',
};
const STATUS_LABELS: Record<string, string> = {
  TODO: 'À faire', IN_PROGRESS: 'En cours', REVIEW: 'Révision', DONE: 'Terminé',
};
const PRIORITY_STYLES: Record<string, string> = {
  LOW: 'bg-slate-100 text-slate-500', MEDIUM: 'bg-blue-100 text-blue-600',
  HIGH: 'bg-amber-100 text-amber-700', URGENT: 'bg-red-100 text-red-600',
};
const PIE_COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

const ATTEND_COLORS: Record<string, string> = {
  PRESENT: '#10b981', ABSENT: '#ef4444', RETARD: '#f59e0b', DEMI_JOURNEE: '#3b82f6',
};
const ATTEND_LABELS: Record<string, string> = {
  PRESENT: 'Présents', ABSENT: 'Absents', RETARD: 'Retards', DEMI_JOURNEE: 'Demi-journée',
};

const INSIGHT_STYLES = {
  danger:  { icon: <AlertCircle size={16} />, cls: 'bg-red-50 border-red-200 text-red-700' },
  warning: { icon: <AlertTriangle size={16} />, cls: 'bg-amber-50 border-amber-200 text-amber-700' },
  info:    { icon: <Info size={16} />, cls: 'bg-blue-50 border-blue-200 text-blue-700' },
};

const GENERATE_TYPES = [
  { value: 'task_description', label: 'Description de tâche' },
  { value: 'job_posting',      label: "Offre d'emploi" },
  { value: 'leave_response',   label: 'Réponse congé' },
  { value: 'project_summary',  label: 'Résumé de projet' },
  { value: 'report',           label: 'Rapport périodique' },
  { value: 'custom',           label: 'Texte libre' },
];

// ─── Page principale ──────────────────────────────────────────────────────────

export default function DashboardPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN' || user?.role === 'RH' || user?.role === 'MANAGER';

  const { data: stats, isLoading: statsLoading } = useQuery<Stats>({
    queryKey: ['dashboard-stats'],
    queryFn: async () => (await api.get('/api/dashboard/stats')).data,
    staleTime: 60_000,
  });

  const { data: insightsData, isLoading: insightsLoading } = useQuery<InsightsData>({
    queryKey: ['ai-insights'],
    queryFn: async () => (await apiAI.get('/api/ai/insights')).data,
    staleTime: 120_000,
    enabled: isAdmin,
  });

  return (
    <div className="flex flex-col min-h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 px-6 py-4 flex items-center gap-3">
        <LayoutDashboard className="text-blue-600" size={22} />
        <div>
          <h1 className="text-xl font-bold text-slate-800">Tableau de bord</h1>
          <p className="text-xs text-slate-400">Bienvenue, <span className="font-medium text-slate-600">{user?.fullName}</span></p>
        </div>
      </div>

      <div className="flex-1 p-6 space-y-6">
        {/* KPIs */}
        {statsLoading ? (
          <div className="flex justify-center py-10"><Loader2 className="animate-spin text-blue-500" size={28} /></div>
        ) : stats && (
          <>
            <KPICards kpis={stats.kpis} />
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
              <TaskStatusChart data={stats.charts.tasksByStatus} />
              <DocsCategoryChart data={stats.charts.docsByCategory} />
              <AttendanceTodayChart data={stats.charts.attendanceToday} />
            </div>
            <LeavesChart data={stats.charts.leavesByMonth} />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <RecentDocuments docs={stats.recent.documents} />
              <RecentTasks tasks={stats.recent.tasks} />
            </div>
          </>
        )}

        {/* Section IA */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {isAdmin && <InsightsPanel data={insightsData} isLoading={insightsLoading} />}
          <AIGeneratorPanel />
        </div>
      </div>
    </div>
  );
}

// ─── KPI Cards ────────────────────────────────────────────────────────────────

function KPICards({ kpis }: { kpis: Stats['kpis'] }) {
  const cards = [
    { label: 'Documents',         value: kpis.totalDocuments,  icon: <FileText size={20} />,    color: 'bg-blue-500',    light: 'bg-blue-50 text-blue-600' },
    { label: 'Projets actifs',    value: kpis.totalProjects,   icon: <FolderKanban size={20} />, color: 'bg-violet-500',  light: 'bg-violet-50 text-violet-600' },
    { label: 'Employés',          value: kpis.totalEmployees,  icon: <Users2 size={20} />,       color: 'bg-emerald-500', light: 'bg-emerald-50 text-emerald-600' },
    { label: 'Congés en attente', value: kpis.pendingLeaves,   icon: <Clock size={20} />,        color: kpis.pendingLeaves > 0 ? 'bg-amber-500' : 'bg-slate-400', light: kpis.pendingLeaves > 0 ? 'bg-amber-50 text-amber-600' : 'bg-slate-100 text-slate-500' },
  ];
  return (
    <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
      {cards.map((c) => (
        <div key={c.label} className="bg-white rounded-xl border border-slate-200 p-5 flex items-center gap-4 shadow-sm hover:shadow-md transition">
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-white ${c.color}`}>{c.icon}</div>
          <div>
            <p className="text-2xl font-bold text-slate-800">{c.value}</p>
            <p className="text-xs text-slate-500 mt-0.5">{c.label}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── Graphique tâches par statut ──────────────────────────────────────────────

function TaskStatusChart({ data }: { data: { status: string; count: number }[] }) {
  const chartData = data.map((d) => ({ ...d, label: STATUS_LABELS[d.status] ?? d.status }));
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
      <h3 className="text-sm font-semibold text-slate-700 mb-4">Tâches par statut</h3>
      {chartData.length === 0
        ? <p className="text-slate-400 text-sm text-center py-8">Aucune donnée</p>
        : (
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={chartData} barCategoryGap="35%">
              <XAxis dataKey="label" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
              <Tooltip formatter={(v) => [v, 'Tâches']} />
              <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                {chartData.map((entry) => (
                  <Cell key={entry.status} fill={STATUS_COLORS[entry.status] ?? '#94a3b8'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}
    </div>
  );
}

// ─── Graphique docs par catégorie ─────────────────────────────────────────────

function DocsCategoryChart({ data }: { data: { name: string; count: number }[] }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
      <h3 className="text-sm font-semibold text-slate-700 mb-4">Documents par catégorie</h3>
      {data.length === 0
        ? <p className="text-slate-400 text-sm text-center py-8">Aucune donnée</p>
        : (
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={data} dataKey="count" nameKey="name" cx="50%" cy="50%" outerRadius={75} label={({ name, percent }) => `${name} ${((percent ?? 0) * 100).toFixed(0)}%`} labelLine={false} fontSize={10}>
                {data.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
              </Pie>
              <Tooltip formatter={(v) => [v, 'Documents']} />
            </PieChart>
          </ResponsiveContainer>
        )}
    </div>
  );
}

// ─── Présence aujourd'hui ─────────────────────────────────────────────────────

function AttendanceTodayChart({ data }: { data: { status: string; count: number }[] }) {
  const chartData = data.map((d) => ({ ...d, label: ATTEND_LABELS[d.status] ?? d.status }));
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
      <h3 className="text-sm font-semibold text-slate-700 mb-4">Présence aujourd'hui</h3>
      {chartData.length === 0
        ? <p className="text-slate-400 text-sm text-center py-8">Aucune donnée saisie</p>
        : (
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={chartData} dataKey="count" nameKey="label" cx="50%" cy="50%" innerRadius={45} outerRadius={75}>
                {chartData.map((entry) => (
                  <Cell key={entry.status} fill={ATTEND_COLORS[entry.status] ?? '#94a3b8'} />
                ))}
              </Pie>
              <Tooltip formatter={(v, n) => [v, n]} />
              <Legend iconSize={10} wrapperStyle={{ fontSize: 11 }} />
            </PieChart>
          </ResponsiveContainer>
        )}
    </div>
  );
}

// ─── Congés par mois ──────────────────────────────────────────────────────────

function LeavesChart({ data }: { data: { month: string; count: number }[] }) {
  const chartData = data.map((d) => ({
    ...d,
    label: new Date(d.month + '-01').toLocaleDateString('fr-FR', { month: 'short', year: '2-digit' }),
  }));
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
      <h3 className="text-sm font-semibold text-slate-700 mb-4">Demandes de congé — 6 derniers mois</h3>
      {chartData.length === 0
        ? <p className="text-slate-400 text-sm text-center py-6">Aucune donnée</p>
        : (
          <ResponsiveContainer width="100%" height={160}>
            <LineChart data={chartData}>
              <XAxis dataKey="label" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
              <Tooltip formatter={(v) => [v, 'Demandes']} />
              <Line type="monotone" dataKey="count" stroke="#3b82f6" strokeWidth={2} dot={{ fill: '#3b82f6', r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        )}
    </div>
  );
}

// ─── Activité récente ─────────────────────────────────────────────────────────

function RecentDocuments({ docs }: { docs: Stats['recent']['documents'] }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
      <h3 className="text-sm font-semibold text-slate-700 mb-4 flex items-center gap-2"><FileText size={14} /> Documents récents</h3>
      {docs.length === 0
        ? <p className="text-slate-400 text-sm italic">Aucun document.</p>
        : (
          <div className="space-y-2">
            {docs.map((d) => (
              <div key={d.id} className="flex items-center justify-between py-2 border-b border-slate-100 last:border-0">
                <div>
                  <p className="text-sm font-medium text-slate-700 truncate max-w-[220px]">{d.title}</p>
                  <p className="text-xs text-slate-400">{d.uploadedBy.fullName} · {d.category?.name ?? 'Sans catégorie'}</p>
                </div>
                <p className="text-xs text-slate-400 shrink-0 ml-2">{new Date(d.createdAt).toLocaleDateString('fr-FR')}</p>
              </div>
            ))}
          </div>
        )}
    </div>
  );
}

function RecentTasks({ tasks }: { tasks: Stats['recent']['tasks'] }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
      <h3 className="text-sm font-semibold text-slate-700 mb-4 flex items-center gap-2"><FolderKanban size={14} /> Tâches récentes</h3>
      {tasks.length === 0
        ? <p className="text-slate-400 text-sm italic">Aucune tâche.</p>
        : (
          <div className="space-y-2">
            {tasks.map((t) => (
              <div key={t.id} className="flex items-center justify-between py-2 border-b border-slate-100 last:border-0">
                <div className="flex items-center gap-2 min-w-0">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium shrink-0 ${PRIORITY_STYLES[t.priority]}`}>{t.priority}</span>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-700 truncate">{t.title}</p>
                    <p className="text-xs text-slate-400">{t.project.name}{t.assignee ? ` · ${t.assignee.fullName}` : ''}</p>
                  </div>
                </div>
                <span className="text-xs text-slate-400 shrink-0 ml-2" style={{ color: STATUS_COLORS[t.status] }}>
                  {STATUS_LABELS[t.status]}
                </span>
              </div>
            ))}
          </div>
        )}
    </div>
  );
}

// ─── Insights IA ──────────────────────────────────────────────────────────────

function InsightsPanel({ data, isLoading }: { data: InsightsData | undefined; isLoading: boolean }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
      <div className="flex items-center gap-2 mb-4">
        <Sparkles size={16} className="text-amber-500" />
        <h3 className="text-sm font-semibold text-slate-700">Insights & Anomalies</h3>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-6"><Loader2 className="animate-spin text-blue-400" size={22} /></div>
      ) : !data ? null : (
        <div className="space-y-2">
          {data.insights.map((ins, i) => {
            const s = INSIGHT_STYLES[ins.type];
            return (
              <div key={i} className={`flex gap-3 p-3 rounded-lg border ${s.cls}`}>
                <div className="shrink-0 mt-0.5">{s.icon}</div>
                <div>
                  <p className="text-sm font-semibold">{ins.title}</p>
                  <p className="text-xs mt-0.5 opacity-80">{ins.description}</p>
                </div>
              </div>
            );
          })}

          {data.aiSummary && (
            <div className="mt-4 p-4 bg-gradient-to-br from-blue-50 to-violet-50 rounded-xl border border-blue-100">
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle2 size={14} className="text-blue-500" />
                <p className="text-xs font-semibold text-blue-700">Recommandations IA</p>
              </div>
              <div className="text-xs text-slate-700 whitespace-pre-wrap leading-relaxed">{data.aiSummary}</div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ─── Générateur IA ────────────────────────────────────────────────────────────

function AIGeneratorPanel() {
  const [type, setType] = useState('task_description');
  const [fields, setFields] = useState<Record<string, string>>({});
  const [customPrompt, setCustomPrompt] = useState('');
  const [result, setResult] = useState('');
  const [showResult, setShowResult] = useState(false);

  const CONTEXT_FIELDS: Record<string, { key: string; label: string; placeholder: string }[]> = {
    task_description: [
      { key: 'title', label: 'Titre de la tâche', placeholder: 'Ex: Migrer la base de données' },
      { key: 'project', label: 'Projet', placeholder: 'Ex: Refonte SI' },
      { key: 'priority', label: 'Priorité', placeholder: 'HIGH / MEDIUM / LOW' },
    ],
    job_posting: [
      { key: 'position', label: 'Poste', placeholder: 'Ex: Développeur Full Stack' },
      { key: 'department', label: 'Département', placeholder: 'Ex: Informatique' },
      { key: 'contractType', label: 'Contrat', placeholder: 'CDI / CDD / STAGE' },
    ],
    leave_response: [
      { key: 'employeeName', label: 'Nom employé', placeholder: 'Ex: Asmae Salhi' },
      { key: 'leaveType', label: 'Type de congé', placeholder: 'Ex: Congé payé' },
      { key: 'startDate', label: 'Début', placeholder: 'Ex: 01/07/2026' },
      { key: 'endDate', label: 'Fin', placeholder: 'Ex: 15/07/2026' },
      { key: 'decision', label: 'Décision', placeholder: 'approuvé / refusé' },
    ],
    project_summary: [
      { key: 'name', label: 'Nom du projet', placeholder: 'Ex: ERP v2' },
      { key: 'doneTasks', label: 'Tâches terminées', placeholder: 'Ex: 12' },
      { key: 'totalTasks', label: 'Total tâches', placeholder: 'Ex: 20' },
      { key: 'memberCount', label: "Membres d'équipe", placeholder: 'Ex: 5' },
    ],
    report: [
      { key: 'period', label: 'Période', placeholder: 'Ex: Mai 2026' },
      { key: 'documents', label: 'Documents traités', placeholder: 'Ex: 34' },
      { key: 'tasksCompleted', label: 'Tâches terminées', placeholder: 'Ex: 18' },
      { key: 'leavesApproved', label: 'Congés approuvés', placeholder: 'Ex: 4' },
    ],
    custom: [],
  };

  const generateMut = useMutation({
    mutationFn: () =>
      apiAI.post('/api/ai/generate', {
        type,
        context: fields,
        customPrompt: type === 'custom' ? customPrompt : undefined,
      }),
    onSuccess: (res) => { setResult(res.data.content); setShowResult(true); },
    onError: (e: any) => toast.error(e.response?.data?.message ?? 'Service IA indisponible'),
  });

  const currentFields = CONTEXT_FIELDS[type] ?? [];

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
      <div className="flex items-center gap-2 mb-4">
        <Wand2 size={16} className="text-violet-500" />
        <h3 className="text-sm font-semibold text-slate-700">Générateur de contenu IA</h3>
      </div>

      <div className="space-y-3">
        {/* Type */}
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1.5">Type de document</label>
          <select
            className="input text-sm"
            value={type}
            onChange={(e) => { setType(e.target.value); setFields({}); setResult(''); setShowResult(false); }}
          >
            {GENERATE_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>
        </div>

        {/* Champs contextuels */}
        {currentFields.length > 0 && (
          <div className="grid grid-cols-2 gap-2">
            {currentFields.map((f) => (
              <div key={f.key}>
                <label className="block text-xs text-slate-500 mb-1">{f.label}</label>
                <input
                  className="input text-sm"
                  placeholder={f.placeholder}
                  value={fields[f.key] ?? ''}
                  onChange={(e) => setFields({ ...fields, [f.key]: e.target.value })}
                />
              </div>
            ))}
          </div>
        )}

        {/* Prompt libre */}
        {type === 'custom' && (
          <div>
            <label className="block text-xs text-slate-500 mb-1">Votre instruction</label>
            <textarea
              className="input resize-none text-sm"
              rows={3}
              placeholder="Ex: Rédige un email de bienvenue pour un nouvel employé…"
              value={customPrompt}
              onChange={(e) => setCustomPrompt(e.target.value)}
            />
          </div>
        )}

        <button
          onClick={() => generateMut.mutate()}
          disabled={generateMut.isPending}
          className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-700 hover:to-violet-700 text-white text-sm font-medium py-2.5 rounded-lg disabled:opacity-60 transition"
        >
          {generateMut.isPending
            ? <><Loader2 size={14} className="animate-spin" /> Génération en cours…</>
            : <><Wand2 size={14} /> Générer avec l'IA</>}
        </button>
      </div>

      {/* Résultat */}
      {showResult && result && (
        <div className="mt-4 relative">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-semibold text-slate-500 flex items-center gap-1"><ChevronRight size={12} /> Résultat</p>
            <div className="flex gap-2">
              <button
                onClick={() => { navigator.clipboard.writeText(result); toast.success('Copié !'); }}
                className="text-xs text-blue-600 hover:underline"
              >
                Copier
              </button>
              <button onClick={() => setShowResult(false)}>
                <X size={14} className="text-slate-400" />
              </button>
            </div>
          </div>
          <div className="bg-slate-50 rounded-lg border border-slate-200 p-4 text-xs text-slate-700 leading-relaxed max-h-64 overflow-y-auto prose prose-sm max-w-none prose-headings:text-slate-800 prose-headings:font-semibold prose-p:text-slate-700 prose-li:text-slate-700 prose-strong:text-slate-800">
            <ReactMarkdown>{result}</ReactMarkdown>
          </div>
        </div>
      )}
    </div>
  );
}
