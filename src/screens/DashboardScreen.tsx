import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, AlertTriangle, ShieldAlert, Clock } from 'lucide-react';
import { useSync } from '../contexts/SyncContext';

interface DashboardSummary {
  aprsPendentes: number;
  episVencendo: number;
  acoesAtrasadas: number;
}

export default function DashboardScreen() {
  const navigate = useNavigate();
  const { isOnline } = useSync();
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSummary = async () => {
      try {
        if (isOnline) {
          const res = await fetch('/api/dashboard/summary');
          if (res.ok) {
            const json = await res.json();
            setSummary(json.data);
          }
        }
      } catch (error) {
        console.error('Erro ao buscar resumo:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchSummary();
  }, [isOnline]);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex flex-col transition-colors duration-200">
      <header className="bg-[#15539a] text-white p-4 flex items-center shadow-md sticky top-0 z-10">
        <button onClick={() => navigate(-1)} className="p-2 mr-2 hover:bg-white/10 rounded-full transition-colors">
          <ArrowLeft size={24} />
        </button>
        <h1 className="text-xl font-semibold">Dashboard eSocial</h1>
      </header>

      <main className="flex-1 p-6 max-w-2xl mx-auto w-full">
        <h2 className="text-lg font-bold text-slate-800 dark:text-white mb-6">Resumo de Alertas</h2>

        {loading ? (
          <div className="flex justify-center py-10">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#15539a]"></div>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Card APRs Pendentes */}
            <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 flex items-center">
              <div className="bg-orange-100 dark:bg-orange-900/30 p-4 rounded-xl mr-4">
                <AlertTriangle size={28} className="text-orange-600 dark:text-orange-400" />
              </div>
              <div className="flex-1">
                <h3 className="text-slate-500 dark:text-slate-400 text-sm font-medium">APRs Pendentes</h3>
                <p className="text-2xl font-bold text-slate-900 dark:text-white">{summary?.aprsPendentes || 0}</p>
              </div>
            </div>

            {/* Card EPIs Vencendo */}
            <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 flex items-center">
              <div className="bg-red-100 dark:bg-red-900/30 p-4 rounded-xl mr-4">
                <ShieldAlert size={28} className="text-red-600 dark:text-red-400" />
              </div>
              <div className="flex-1">
                <h3 className="text-slate-500 dark:text-slate-400 text-sm font-medium">EPIs Vencendo (30 dias)</h3>
                <p className="text-2xl font-bold text-slate-900 dark:text-white">{summary?.episVencendo || 0}</p>
              </div>
            </div>

            {/* Card Ações Atrasadas */}
            <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 flex items-center">
              <div className="bg-rose-100 dark:bg-rose-900/30 p-4 rounded-xl mr-4">
                <Clock size={28} className="text-rose-600 dark:text-rose-400" />
              </div>
              <div className="flex-1">
                <h3 className="text-slate-500 dark:text-slate-400 text-sm font-medium">Ações PGR Atrasadas</h3>
                <p className="text-2xl font-bold text-slate-900 dark:text-white">{summary?.acoesAtrasadas || 0}</p>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
