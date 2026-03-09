import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Camera, Upload } from 'lucide-react';
import { useSync } from '../contexts/SyncContext';

export default function NovaAprScreen() {
  const navigate = useNavigate();
  const { isOnline, addToQueue } = useSync();
  const [local, setLocal] = useState('');
  const [atividade, setAtividade] = useState('');
  const [riscos, setRiscos] = useState('');
  const [foto, setFoto] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleCapturePhoto = () => {
    // Simulando captura de foto na web
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.capture = 'environment';
    input.onchange = (e: any) => {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
          setFoto(event.target?.result as string);
        };
        reader.readAsDataURL(file);
      }
    };
    input.click();
  };

  const handleSave = async () => {
    if (!local || !atividade || !riscos) {
      alert('Por favor, preencha todos os campos.');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        id: crypto.randomUUID(),
        local,
        atividade,
        riscos,
        foto,
        data: new Date().toISOString()
      };

      if (isOnline) {
        const res = await fetch('/api/apr', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });

        if (res.ok) {
          alert('APR salva com sucesso!');
          navigate('/');
        } else {
          alert('Erro ao salvar APR.');
        }
      } else {
        addToQueue('APR', payload);
        alert('Você está offline. A APR foi salva localmente e será sincronizada quando houver conexão.');
        navigate('/');
      }
    } catch (error) {
      console.error(error);
      const payload = {
        id: crypto.randomUUID(),
        local,
        atividade,
        riscos,
        foto,
        data: new Date().toISOString()
      };
      addToQueue('APR', payload);
      alert('Erro de conexão. A APR foi salva localmente.');
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex flex-col transition-colors duration-200">
      <header className="bg-[#15539a] text-white p-4 flex items-center shadow-md sticky top-0 z-10">
        <button onClick={() => navigate(-1)} className="p-2 mr-2 hover:bg-white/10 rounded-full transition-colors">
          <ArrowLeft size={24} />
        </button>
        <h1 className="text-xl font-semibold">Nova APR</h1>
      </header>

      <main className="flex-1 p-6 max-w-2xl mx-auto w-full">
        <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-700 p-6 space-y-6">
          
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Local do Trabalho</label>
            <input 
              type="text" 
              className="w-full p-3 border border-slate-300 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-[#15539a] outline-none bg-white dark:bg-slate-700 dark:text-white"
              placeholder="Ex: Setor de Manutenção"
              value={local}
              onChange={(e) => setLocal(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Descrição da Atividade</label>
            <textarea 
              className="w-full p-3 border border-slate-300 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-[#15539a] outline-none min-h-[100px] bg-white dark:bg-slate-700 dark:text-white"
              placeholder="Descreva o que será feito..."
              value={atividade}
              onChange={(e) => setAtividade(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Riscos Identificados</label>
            <textarea 
              className="w-full p-3 border border-slate-300 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-[#15539a] outline-none min-h-[100px] bg-white dark:bg-slate-700 dark:text-white"
              placeholder="Ex: Risco de queda, choque elétrico..."
              value={riscos}
              onChange={(e) => setRiscos(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Evidência Fotográfica</label>
            
            {foto ? (
              <div className="relative rounded-xl overflow-hidden border border-slate-200 dark:border-slate-600">
                <img src={foto} alt="Evidência" className="w-full h-48 object-cover" />
                <button 
                  onClick={() => setFoto(null)}
                  className="absolute top-2 right-2 bg-white/80 dark:bg-black/50 backdrop-blur p-2 rounded-full text-red-600 dark:text-red-400 font-medium text-sm"
                >
                  Remover
                </button>
              </div>
            ) : (
              <button 
                onClick={handleCapturePhoto}
                className="w-full border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-xl p-8 flex flex-col items-center justify-center text-slate-500 dark:text-slate-400 hover:bg-[#15539a]/5 hover:border-[#15539a] hover:text-[#15539a] transition-colors"
              >
                <Camera size={32} className="mb-2" />
                <span className="font-medium">Capturar Foto</span>
              </button>
            )}
          </div>

          <button 
            onClick={handleSave}
            disabled={loading}
            className="w-full bg-[#15539a] text-white font-semibold py-4 rounded-xl hover:bg-[#114480] active:scale-[0.98] transition-all disabled:opacity-50"
          >
            {loading ? 'Salvando...' : 'Salvar APR'}
          </button>

        </div>
      </main>
    </div>
  );
}
