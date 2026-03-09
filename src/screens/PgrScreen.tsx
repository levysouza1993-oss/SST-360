import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ShieldAlert, Check } from 'lucide-react';
import { useSync } from '../contexts/SyncContext';

export default function PgrScreen() {
  const navigate = useNavigate();
  const { isOnline, addToQueue } = useSync();
  const [setor, setSetor] = useState('');
  const [perigo, setPerigo] = useState('');
  const [probabilidade, setProbabilidade] = useState<number>(1);
  const [severidade, setSeveridade] = useState<number>(1);
  const [loading, setLoading] = useState(false);

  const nivelRisco = probabilidade * severidade;

  const getRiscoColor = (nivel: number) => {
    if (nivel <= 6) return 'bg-emerald-500 text-white';
    if (nivel <= 12) return 'bg-yellow-400 text-slate-900';
    if (nivel <= 16) return 'bg-orange-500 text-white';
    return 'bg-red-600 text-white';
  };

  const getRiscoLabel = (nivel: number) => {
    if (nivel <= 6) return 'Baixo';
    if (nivel <= 12) return 'Moderado';
    if (nivel <= 16) return 'Alto';
    return 'Crítico';
  };

  const handleSave = async () => {
    if (!setor.trim() || !perigo.trim()) {
      alert('Por favor, preencha o setor e o perigo.');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        id: crypto.randomUUID(),
        setor,
        perigo,
        probabilidade,
        severidade,
        nivel_risco: nivelRisco,
        status_acao: 'Pendente'
      };

      if (isOnline) {
        const res = await fetch('/api/pgr', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });

        if (res.ok) {
          alert('Risco PGR salvo com sucesso!');
          navigate('/');
        } else {
          alert('Erro ao salvar Risco PGR.');
        }
      } else {
        addToQueue('PGR', payload);
        alert('Você está offline. O Risco PGR foi salvo localmente e será sincronizado quando houver conexão.');
        navigate('/');
      }
    } catch (error) {
      console.error(error);
      const payload = {
        id: crypto.randomUUID(),
        setor,
        perigo,
        probabilidade,
        severidade,
        nivel_risco: nivelRisco,
        status_acao: 'Pendente'
      };
      addToQueue('PGR', payload);
      alert('Erro de conexão. O Risco PGR foi salvo localmente.');
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex flex-col transition-colors duration-200">
      <header className="bg-[#18a88c] text-white p-4 flex items-center shadow-md sticky top-0 z-10">
        <button onClick={() => navigate(-1)} className="p-2 mr-2 hover:bg-white/10 rounded-full transition-colors">
          <ArrowLeft size={24} />
        </button>
        <h1 className="text-xl font-semibold">Novo Risco PGR</h1>
      </header>

      <main className="flex-1 p-6 max-w-2xl mx-auto w-full">
        <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-700 p-6 space-y-6">
          
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Setor / Área</label>
            <input 
              type="text" 
              className="w-full p-3 border border-slate-300 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-[#18a88c] outline-none bg-white dark:bg-slate-700 dark:text-white"
              placeholder="Ex: Manutenção"
              value={setor}
              onChange={(e) => setSetor(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Perigo Identificado</label>
            <input 
              type="text" 
              className="w-full p-3 border border-slate-300 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-[#18a88c] outline-none bg-white dark:bg-slate-700 dark:text-white"
              placeholder="Ex: Ruído excessivo"
              value={perigo}
              onChange={(e) => setPerigo(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Probabilidade (1-5)</label>
              <select 
                value={probabilidade}
                onChange={(e) => setProbabilidade(Number(e.target.value))}
                className="w-full p-3 border border-slate-300 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-[#18a88c] outline-none bg-white dark:bg-slate-700 dark:text-white"
              >
                {[1, 2, 3, 4, 5].map(n => (
                  <option key={n} value={n}>{n}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Severidade (1-5)</label>
              <select 
                value={severidade}
                onChange={(e) => setSeveridade(Number(e.target.value))}
                className="w-full p-3 border border-slate-300 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-[#18a88c] outline-none bg-white dark:bg-slate-700 dark:text-white"
              >
                {[1, 2, 3, 4, 5].map(n => (
                  <option key={n} value={n}>{n}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-700">
            <h3 className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-3 text-center uppercase tracking-wider">Nível de Risco Calculado</h3>
            <div className={`p-6 rounded-2xl flex flex-col items-center justify-center transition-colors ${getRiscoColor(nivelRisco)}`}>
              <ShieldAlert size={48} className="mb-2 opacity-90" />
              <span className="text-4xl font-black">{nivelRisco}</span>
              <span className="text-lg font-medium mt-1 opacity-90">{getRiscoLabel(nivelRisco)}</span>
            </div>
          </div>

          <button 
            onClick={handleSave}
            disabled={loading}
            className="w-full bg-[#18a88c] text-white font-semibold py-4 rounded-xl hover:bg-[#148c74] active:scale-[0.98] transition-all flex items-center justify-center disabled:opacity-50 mt-4"
          >
            <Check size={20} className="mr-2" />
            {loading ? 'Salvando...' : 'Salvar Risco'}
          </button>

        </div>
      </main>
    </div>
  );
}
