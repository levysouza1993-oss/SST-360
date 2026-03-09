import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Search, Beaker, Shield, Activity, X } from 'lucide-react';
import { useSync } from '../contexts/SyncContext';

interface ProdutoFDS {
  id: string;
  nome_comercial: string;
  perigos_ghs: string;
  epi_recomendado: string;
  primeiros_socorros: string;
}

export default function FdsScreen() {
  const navigate = useNavigate();
  const { isOnline } = useSync();
  const [produtos, setProdutos] = useState<ProdutoFDS[]>([]);
  const [busca, setBusca] = useState('');
  const [loading, setLoading] = useState(true);
  const [produtoSelecionado, setProdutoSelecionado] = useState<ProdutoFDS | null>(null);

  useEffect(() => {
    const fetchFds = async () => {
      try {
        if (isOnline) {
          const res = await fetch('/api/fds');
          if (res.ok) {
            const json = await res.json();
            setProdutos(json.data);
            // Cache para uso offline
            localStorage.setItem('@sst360_fds_cache', JSON.stringify(json.data));
          }
        } else {
          // Tenta carregar do cache
          const cached = localStorage.getItem('@sst360_fds_cache');
          if (cached) {
            setProdutos(JSON.parse(cached));
          }
        }
      } catch (error) {
        console.error('Erro ao buscar FDS:', error);
        const cached = localStorage.getItem('@sst360_fds_cache');
        if (cached) {
          setProdutos(JSON.parse(cached));
        }
      } finally {
        setLoading(false);
      }
    };

    fetchFds();
  }, [isOnline]);

  const produtosFiltrados = produtos.filter(p => 
    p.nome_comercial.toLowerCase().includes(busca.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex flex-col transition-colors duration-200">
      <header className="bg-[#15539a] text-white p-4 flex items-center shadow-md sticky top-0 z-10">
        <button onClick={() => navigate(-1)} className="p-2 mr-2 hover:bg-white/10 rounded-full transition-colors">
          <ArrowLeft size={24} />
        </button>
        <h1 className="text-xl font-semibold">Consulta de FDS</h1>
      </header>

      <main className="flex-1 p-6 max-w-2xl mx-auto w-full flex flex-col">
        
        <div className="relative mb-6">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search size={20} className="text-slate-400" />
          </div>
          <input
            type="text"
            className="block w-full pl-10 pr-3 py-4 border border-slate-200 dark:border-slate-700 rounded-2xl leading-5 bg-white dark:bg-slate-800 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-[#15539a] shadow-sm transition-all dark:text-white"
            placeholder="Buscar produto químico..."
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
          />
        </div>

        {loading ? (
          <div className="flex-1 flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#15539a]"></div>
          </div>
        ) : (
          <div className="space-y-3 flex-1 overflow-y-auto pb-20">
            {produtosFiltrados.length === 0 ? (
              <div className="text-center text-slate-500 dark:text-slate-400 mt-10">
                Nenhum produto encontrado.
              </div>
            ) : (
              produtosFiltrados.map(produto => (
                <button
                  key={produto.id}
                  onClick={() => setProdutoSelecionado(produto)}
                  className="w-full bg-white dark:bg-slate-800 p-4 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 hover:border-[#15539a] dark:hover:border-[#15539a] hover:shadow-md transition-all text-left flex items-center"
                >
                  <div className="bg-[#15539a]/10 dark:bg-[#15539a]/20 p-3 rounded-xl mr-4">
                    <Beaker size={24} className="text-[#15539a] dark:text-[#18a88c]" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-slate-900 dark:text-slate-100">{produto.nome_comercial}</h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400 truncate mt-1">{produto.perigos_ghs}</p>
                  </div>
                </button>
              ))
            )}
          </div>
        )}
      </main>

      {/* Modal Card de Emergência */}
      {produtoSelecionado && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-800 rounded-3xl w-full max-w-md shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="bg-[#15539a] p-6 text-white relative">
              <button 
                onClick={() => setProdutoSelecionado(null)}
                className="absolute top-4 right-4 p-2 bg-white/10 hover:bg-white/20 rounded-full transition-colors"
              >
                <X size={20} />
              </button>
              <div className="flex items-center mb-2">
                <Beaker size={28} className="mr-3 opacity-80" />
                <h2 className="text-2xl font-bold">{produtoSelecionado.nome_comercial}</h2>
              </div>
              <p className="text-blue-100 text-sm uppercase tracking-wider font-semibold mt-4">Card de Emergência</p>
            </div>
            
            <div className="p-6 space-y-6">
              <div>
                <h4 className="text-sm font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2 flex items-center">
                  <Shield size={16} className="mr-2" /> Perigos (GHS)
                </h4>
                <p className="text-slate-800 dark:text-slate-200 font-medium bg-red-50 dark:bg-red-900/20 p-3 rounded-xl border border-red-100 dark:border-red-900/30 text-red-800 dark:text-red-400">
                  {produtoSelecionado.perigos_ghs}
                </p>
              </div>
              
              <div>
                <h4 className="text-sm font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2 flex items-center">
                  <Activity size={16} className="mr-2" /> EPIs Recomendados
                </h4>
                <p className="text-slate-800 dark:text-slate-200 bg-slate-50 dark:bg-slate-700/50 p-3 rounded-xl border border-slate-100 dark:border-slate-600">
                  {produtoSelecionado.epi_recomendado}
                </p>
              </div>

              <div>
                <h4 className="text-sm font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2 flex items-center">
                  <Activity size={16} className="mr-2" /> Primeiros Socorros
                </h4>
                <p className="text-slate-800 dark:text-slate-200 bg-emerald-50 dark:bg-emerald-900/20 p-3 rounded-xl border border-emerald-100 dark:border-emerald-900/30 text-emerald-800 dark:text-emerald-400">
                  {produtoSelecionado.primeiros_socorros}
                </p>
              </div>
            </div>
            
            <div className="p-4 border-t border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50">
              <button 
                onClick={() => setProdutoSelecionado(null)}
                className="w-full py-3 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-200 font-semibold rounded-xl transition-colors"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
