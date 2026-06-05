import { useAuth } from '../contexts/AuthContext';
import { LayoutDashboard } from 'lucide-react';

export default function DashboardPage() {
  const { user } = useAuth();

  return (
    <div className="p-8">
      <div className="flex items-center gap-3 mb-6">
        <LayoutDashboard className="text-blue-600" size={24} />
        <h1 className="text-2xl font-bold text-slate-800">Tableau de bord</h1>
      </div>
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
        <p className="text-slate-600">
          Bienvenue, <span className="font-semibold text-slate-800">{user?.fullName}</span> !
        </p>
        <p className="text-slate-500 text-sm mt-1">
          Rôle : <span className="font-medium text-blue-600">{user?.role}</span>
        </p>
        <p className="text-slate-400 text-sm mt-4 italic">
          Les statistiques et graphiques seront disponibles en Phase 6.
        </p>
      </div>
    </div>
  );
}
