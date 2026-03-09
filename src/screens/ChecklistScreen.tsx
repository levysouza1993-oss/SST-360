import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, XCircle, MinusCircle } from 'lucide-react';
import { useSync } from '../contexts/SyncContext';

const PERGUNTAS = [
  { id: 1, texto: 'O extintor está desobstruído?' },
  { id: 2, texto: 'O lacre está intacto?' },
  { id: 3, texto: 'A mangueira está em boas condições?' },
  { id: 4, texto: 'A pressão está na faixa verde?' },
];

type Resposta = 'Conforme' | 'Não Conforme' | 'N/A' | null;

interface RespostaItem {
  perguntaId: number;
  pergunta: string;
  resposta: Resposta;
  observacao: string;
}

export default function ChecklistScreen() {
  const navigate = useNavigate();
  const { isOnline, addToQueue } = useSync();
  const [respostas, setRespostas] = useState<Record<number, RespostaItem>>({});
  const [loading, setLoading] = useState(false);

  const handleResposta = (perguntaId: number, pergunta: string, resposta: Resposta) => {
    setRespostas(prev => ({
      ...prev,
      [perguntaId]: {
        perguntaId,
        pergunta,
        resposta,
        observacao: prev[perguntaId]?.observacao || ''
      }
    }));
  };

  const handleObservacao = (perguntaId: number, observacao: string) => {
    setRespostas(prev => ({
      ...prev,
      [perguntaId]: {
        ...prev[perguntaId],
        observacao
      }
    }));
  };

  const handleSave = async () => {
    // Validação
    const todasRespondidas = PERGUNTAS.every(p => respostas[p.id]?.resposta);
    if (!todasRespondidas) {
      alert('Por favor, responda todas as perguntas.');
      return;
    }

    const precisaObservacao = Object.values(respostas).some(
      (r: any) => r.resposta === 'Não Conforme' && !r.observacao.trim()
    );

    if (precisaObservacao) {
      alert('É obrigatório preencher a observação para itens Não Conformes.');
      return;
    }

    setLoading(true);
    const payload = {
      id: crypto.randomUUID(),
      data: new Date().toISOString(),
      observacoes: 'Checklist de Extintores',
      itens: Object.values(respostas).map((item: any) => ({
        ...item,
        id: crypto.randomUUID()
      }))
    };

    try {
      if (isOnline) {
        const res = await fetch('/api/checklists', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });

        if (res.ok) {
          alert('Checklist salvo com sucesso!');
          navigate('/');
        } else {
          alert('Erro ao salvar checklist.');
        }
      } else {
        // Offline mode
        addToQueue('CHECKLIST', payload);
        alert('Você está offline. O checklist foi salvo localmente e será sincronizado quando houver conexão.');
        navigate('/');
      }
    } catch (error) {
      console.error(error);
      // If fetch fails due to network error, save offline
      addToQueue('CHECKLIST', payload);
      alert('Erro de conexão. O checklist foi salvo localmente.');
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
        <h1 className="text-xl font-semibold">Checklist: Extintores</h1>
      </header>

      <main className="flex-1 p-6 max-w-2xl mx-auto w-full">
        <div className="space-y-6">
          {PERGUNTAS.map(pergunta => {
            const respostaAtual = respostas[pergunta.id]?.resposta;
            const observacaoAtual = respostas[pergunta.id]?.observacao || '';
            const isNaoConforme = respostaAtual === 'Não Conforme';

            return (
              <div key={pergunta.id} className="bg-white dark:bg-slate-800 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-700 p-6">
                <h3 className="text-lg font-medium text-slate-900 dark:text-slate-100 mb-4">{pergunta.texto}</h3>
                
                <div className="grid grid-cols-3 gap-3 mb-4">
                  <button
                    onClick={() => handleResposta(pergunta.id, pergunta.texto, 'Conforme')}
                    className={`flex flex-col items-center justify-center p-3 rounded-xl border-2 transition-all ${
                      respostaAtual === 'Conforme' 
                        ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400' 
                        : 'border-slate-200 dark:border-slate-600 text-slate-500 dark:text-slate-400 hover:border-emerald-200 dark:hover:border-emerald-700'
                    }`}
                  >
                    <CheckCircle2 size={24} className="mb-1" />
                    <span className="text-sm font-medium">Conforme</span>
                  </button>

                  <button
                    onClick={() => handleResposta(pergunta.id, pergunta.texto, 'Não Conforme')}
                    className={`flex flex-col items-center justify-center p-3 rounded-xl border-2 transition-all ${
                      respostaAtual === 'Não Conforme' 
                        ? 'border-red-500 bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-400' 
                        : 'border-slate-200 dark:border-slate-600 text-slate-500 dark:text-slate-400 hover:border-red-200 dark:hover:border-red-700'
                    }`}
                  >
                    <XCircle size={24} className="mb-1" />
                    <span className="text-sm font-medium">Não Conforme</span>
                  </button>

                  <button
                    onClick={() => handleResposta(pergunta.id, pergunta.texto, 'N/A')}
                    className={`flex flex-col items-center justify-center p-3 rounded-xl border-2 transition-all ${
                      respostaAtual === 'N/A' 
                        ? 'border-slate-500 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300' 
                        : 'border-slate-200 dark:border-slate-600 text-slate-500 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-500'
                    }`}
                  >
                    <MinusCircle size={24} className="mb-1" />
                    <span className="text-sm font-medium">N/A</span>
                  </button>
                </div>

                {isNaoConforme && (
                  <div className="mt-4 animate-in fade-in slide-in-from-top-2">
                    <label className="block text-sm font-medium text-red-700 dark:text-red-400 mb-2">
                      Observação Obrigatória *
                    </label>
                    <textarea
                      value={observacaoAtual}
                      onChange={(e) => handleObservacao(pergunta.id, e.target.value)}
                      className="w-full p-3 border-2 border-red-200 dark:border-red-500/50 rounded-xl focus:ring-0 focus:border-red-500 outline-none bg-red-50/50 dark:bg-red-900/20 dark:text-white min-h-[80px]"
                      placeholder="Descreva o problema encontrado..."
                    />
                  </div>
                )}
              </div>
            );
          })}

          <button 
            onClick={handleSave}
            disabled={loading}
            className="w-full bg-[#18a88c] text-white font-semibold py-4 rounded-xl hover:bg-[#148c74] active:scale-[0.98] transition-all disabled:opacity-50"
          >
            {loading ? 'Salvando...' : 'Finalizar Checklist'}
          </button>
        </div>
      </main>
    </div>
  );
}
