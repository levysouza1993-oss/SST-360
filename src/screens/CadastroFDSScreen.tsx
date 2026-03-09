import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Camera, Upload, Check } from 'lucide-react';
import { useSync } from '../contexts/SyncContext';

export default function CadastroFDSScreen() {
  const navigate = useNavigate();
  const { isOnline } = useSync();
  const [nome, setNome] = useState('');
  const [fabricante, setFabricante] = useState('');
  const [perigos, setPerigos] = useState<string[]>([]);
  const [epiObrigatorio, setEpiObrigatorio] = useState('');
  const [primeirosSocorros, setPrimeirosSocorros] = useState('');
  const [fotoRotulo, setFotoRotulo] = useState<File | null>(null);
  const [fotoPreview, setFotoPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const perigosOpcoes = ['Inflamável', 'Tóxico', 'Corrosivo', 'Nocivo', 'Irritante', 'Asfixiante'];

  const togglePerigo = (perigo: string) => {
    if (perigos.includes(perigo)) {
      setPerigos(perigos.filter(p => p !== perigo));
    } else {
      setPerigos([...perigos, perigo]);
    }
  };

  const handleCapturePhoto = () => {
    // Simulando expo-image-picker na web
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.capture = 'environment';
    input.onchange = (e: any) => {
      const file = e.target.files[0];
      if (file) {
        setFotoRotulo(file);
        const reader = new FileReader();
        reader.onload = (event) => {
          setFotoPreview(event.target?.result as string);
        };
        reader.readAsDataURL(file);
      }
    };
    input.click();
  };

  const handleSave = async () => {
    if (!nome || !fabricante) {
      alert('Por favor, preencha nome e fabricante.');
      return;
    }

    setLoading(true);
    try {
      if (isOnline) {
        // Usando FormData para enviar arquivo e texto (multipart/form-data)
        const formData = new FormData();
        formData.append('nome', nome);
        formData.append('fabricante', fabricante);
        formData.append('perigos', perigos.join(', '));
        formData.append('epi_obrigatorio', epiObrigatorio);
        formData.append('primeiros_socorros', primeirosSocorros);
        
        if (fotoRotulo) {
          formData.append('foto_rotulo', fotoRotulo);
        }

        const res = await fetch('/api/fds/novo', {
          method: 'POST',
          body: formData // Não defina Content-Type, o fetch faz isso automaticamente para FormData
        });

        if (res.ok) {
          alert('FDS cadastrada com sucesso!');
          navigate('/fds');
        } else {
          alert('Erro ao cadastrar FDS.');
        }
      } else {
        alert('O cadastro de FDS com imagem requer conexão com a internet.');
      }
    } catch (error) {
      console.error(error);
      alert('Erro de conexão ao cadastrar FDS.');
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
        <h1 className="text-xl font-semibold">Nova FDS</h1>
      </header>

      <main className="flex-1 p-6 max-w-2xl mx-auto w-full">
        <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-700 p-6 space-y-6">
          
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Nome do Produto Químico</label>
            <input 
              type="text" 
              className="w-full p-3 border border-slate-300 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-[#18a88c] outline-none bg-white dark:bg-slate-700 dark:text-white"
              placeholder="Ex: Ácido Sulfúrico"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Fabricante</label>
            <input 
              type="text" 
              className="w-full p-3 border border-slate-300 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-[#18a88c] outline-none bg-white dark:bg-slate-700 dark:text-white"
              placeholder="Ex: Quimica S/A"
              value={fabricante}
              onChange={(e) => setFabricante(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Perigos (GHS)</label>
            <div className="flex flex-wrap gap-2">
              {perigosOpcoes.map(perigo => (
                <button
                  key={perigo}
                  onClick={() => togglePerigo(perigo)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-colors border ${
                    perigos.includes(perigo) 
                      ? 'bg-[#18a88c] text-white border-[#18a88c]' 
                      : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 border-transparent hover:border-slate-300'
                  }`}
                >
                  {perigo}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">EPIs Obrigatórios</label>
            <textarea 
              className="w-full p-3 border border-slate-300 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-[#18a88c] outline-none min-h-[80px] bg-white dark:bg-slate-700 dark:text-white"
              placeholder="Ex: Luvas de nitrila, óculos de proteção..."
              value={epiObrigatorio}
              onChange={(e) => setEpiObrigatorio(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Primeiros Socorros</label>
            <textarea 
              className="w-full p-3 border border-slate-300 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-[#18a88c] outline-none min-h-[80px] bg-white dark:bg-slate-700 dark:text-white"
              placeholder="Ex: Lavar com água em abundância..."
              value={primeirosSocorros}
              onChange={(e) => setPrimeirosSocorros(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Foto do Rótulo</label>
            
            {fotoPreview ? (
              <div className="relative rounded-xl overflow-hidden border border-slate-200 dark:border-slate-600">
                <img src={fotoPreview} alt="Rótulo" className="w-full h-48 object-cover" />
                <button 
                  onClick={() => { setFotoRotulo(null); setFotoPreview(null); }}
                  className="absolute top-2 right-2 bg-white/80 dark:bg-black/50 backdrop-blur p-2 rounded-full text-red-600 dark:text-red-400 font-medium text-sm"
                >
                  Remover
                </button>
              </div>
            ) : (
              <button 
                onClick={handleCapturePhoto}
                className="w-full border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-xl p-8 flex flex-col items-center justify-center text-slate-500 dark:text-slate-400 hover:bg-[#18a88c]/5 hover:border-[#18a88c] hover:text-[#18a88c] transition-colors"
              >
                <Camera size={32} className="mb-2" />
                <span className="font-medium">Capturar Rótulo</span>
              </button>
            )}
          </div>

          <button 
            onClick={handleSave}
            disabled={loading}
            className="w-full bg-[#18a88c] text-white font-semibold py-4 rounded-xl hover:bg-[#138a72] active:scale-[0.98] transition-all flex items-center justify-center disabled:opacity-50"
          >
            <Check size={20} className="mr-2" />
            {loading ? 'Salvando...' : 'Salvar FDS'}
          </button>

        </div>
      </main>
    </div>
  );
}
