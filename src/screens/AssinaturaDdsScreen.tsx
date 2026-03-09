import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import SignatureCanvas from 'react-signature-canvas';
import { ArrowLeft, Eraser, Check } from 'lucide-react';
import { useSync } from '../contexts/SyncContext';

export default function AssinaturaDdsScreen() {
  const navigate = useNavigate();
  const { isOnline, addToQueue } = useSync();
  const sigCanvas = useRef<SignatureCanvas>(null);
  const [nome, setNome] = useState('');
  const [loading, setLoading] = useState(false);

  const clear = () => {
    sigCanvas.current?.clear();
  };

  const handleSave = async () => {
    if (!nome.trim()) {
      alert('Por favor, informe o nome do funcionário.');
      return;
    }

    if (sigCanvas.current?.isEmpty()) {
      alert('Por favor, assine no quadro abaixo.');
      return;
    }

    setLoading(true);
    try {
      const dataURL = sigCanvas.current?.getTrimmedCanvas().toDataURL('image/png');
      
      const payload = {
        id: crypto.randomUUID(),
        nome,
        assinatura: dataURL,
        data: new Date().toISOString()
      };

      if (isOnline) {
        const res = await fetch('/api/dds', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });

        if (res.ok) {
          alert('Assinatura salva com sucesso!');
          navigate('/');
        } else {
          alert('Erro ao salvar assinatura.');
        }
      } else {
        addToQueue('DDS', payload);
        alert('Você está offline. A assinatura foi salva localmente e será sincronizada quando houver conexão.');
        navigate('/');
      }
    } catch (error) {
      console.error(error);
      const dataURL = sigCanvas.current?.getTrimmedCanvas().toDataURL('image/png');
      const payload = {
        id: crypto.randomUUID(),
        nome,
        assinatura: dataURL,
        data: new Date().toISOString()
      };
      addToQueue('DDS', payload);
      alert('Erro de conexão. A assinatura foi salva localmente.');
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
        <h1 className="text-xl font-semibold">Assinatura DDS</h1>
      </header>

      <main className="flex-1 p-6 max-w-2xl mx-auto w-full">
        <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-700 p-6 space-y-6">
          
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Nome do Funcionário</label>
            <input 
              type="text" 
              className="w-full p-3 border border-slate-300 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-[#15539a] outline-none bg-white dark:bg-slate-700 dark:text-white"
              placeholder="Ex: João da Silva"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
            />
          </div>

          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Assinatura Digital</label>
              <button 
                onClick={clear}
                className="text-sm text-slate-500 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 flex items-center"
              >
                <Eraser size={16} className="mr-1" />
                Limpar
              </button>
            </div>
            
            <div className="border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-xl overflow-hidden bg-slate-50 dark:bg-slate-700">
              <SignatureCanvas 
                ref={sigCanvas}
                canvasProps={{
                  className: 'w-full h-64 cursor-crosshair'
                }}
                backgroundColor="transparent"
                penColor="#0f172a"
              />
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 text-center">Assine no espaço acima</p>
          </div>

          <button 
            onClick={handleSave}
            disabled={loading}
            className="w-full bg-[#15539a] text-white font-semibold py-4 rounded-xl hover:bg-[#114480] active:scale-[0.98] transition-all flex items-center justify-center disabled:opacity-50"
          >
            <Check size={20} className="mr-2" />
            {loading ? 'Salvando...' : 'Confirmar Presença'}
          </button>

        </div>
      </main>
    </div>
  );
}
