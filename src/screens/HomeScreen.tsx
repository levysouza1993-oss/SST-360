import { useNavigate } from 'react-router-dom';
import { ClipboardList, FileText, PenTool, ShieldAlert, Beaker, LayoutDashboard, PlusCircle, BarChart3 } from 'lucide-react';

export default function HomeScreen() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex flex-col transition-colors duration-200">
      {/* Curved Header matching the reference image */}
      <div className="bg-[#15539a] rounded-b-[3rem] pt-12 pb-24 px-6 shadow-lg relative overflow-hidden">
        {/* Background decoration */}
        <div className="absolute top-0 left-0 w-full h-full opacity-10 bg-[url('https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&q=80')] bg-cover bg-center mix-blend-overlay"></div>
        <div className="relative z-10 max-w-md mx-auto flex justify-between items-center">
          <div>
            <p className="text-blue-200 text-sm font-medium tracking-widest uppercase mb-1">SST 360</p>
            <h1 className="text-white text-3xl font-bold">Módulos</h1>
          </div>
          <div className="flex gap-2">
            <button 
              onClick={() => navigate('/relatorio')}
              className="bg-white/20 p-3 rounded-full hover:bg-white/30 transition-colors backdrop-blur-sm"
              title="Relatórios"
            >
              <BarChart3 size={24} className="text-white" />
            </button>
            <button 
              onClick={() => navigate('/dashboard')}
              className="bg-white/20 p-3 rounded-full hover:bg-white/30 transition-colors backdrop-blur-sm"
              title="Dashboard"
            >
              <LayoutDashboard size={24} className="text-white" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Content / Cards */}
      <main className="flex-1 px-6 -mt-16 relative z-20 pb-24 max-w-md mx-auto w-full">
        <div className="space-y-4">
          
          <button 
            onClick={() => navigate('/apr')}
            className="w-full bg-[#15539a] p-5 rounded-2xl shadow-md hover:shadow-lg hover:bg-[#114480] transition-all flex items-center justify-between group"
          >
            <div className="flex items-center">
              <div className="bg-white/20 p-3 rounded-xl mr-4 group-hover:scale-110 transition-transform">
                <FileText size={24} className="text-white" />
              </div>
              <div className="text-left">
                <h3 className="text-white font-bold text-lg">Nova APR</h3>
                <p className="text-blue-200 text-sm">Análise Preliminar</p>
              </div>
            </div>
          </button>

          <button 
            onClick={() => navigate('/checklist')}
            className="w-full bg-[#18a88c] p-5 rounded-2xl shadow-md hover:shadow-lg hover:bg-[#148c74] transition-all flex items-center justify-between group"
          >
            <div className="flex items-center">
              <div className="bg-white/20 p-3 rounded-xl mr-4 group-hover:scale-110 transition-transform">
                <ClipboardList size={24} className="text-white" />
              </div>
              <div className="text-left">
                <h3 className="text-white font-bold text-lg">Checklist</h3>
                <p className="text-teal-100 text-sm">Inspeção de Campo</p>
              </div>
            </div>
          </button>

          <button 
            onClick={() => navigate('/dds')}
            className="w-full bg-[#15539a] p-5 rounded-2xl shadow-md hover:shadow-lg hover:bg-[#114480] transition-all flex items-center justify-between group"
          >
            <div className="flex items-center">
              <div className="bg-white/20 p-3 rounded-xl mr-4 group-hover:scale-110 transition-transform">
                <PenTool size={24} className="text-white" />
              </div>
              <div className="text-left">
                <h3 className="text-white font-bold text-lg">Assinatura DDS</h3>
                <p className="text-blue-200 text-sm">Registro de Presença</p>
              </div>
            </div>
          </button>

          <button 
            onClick={() => navigate('/pgr')}
            className="w-full bg-[#18a88c] p-5 rounded-2xl shadow-md hover:shadow-lg hover:bg-[#148c74] transition-all flex items-center justify-between group"
          >
            <div className="flex items-center">
              <div className="bg-white/20 p-3 rounded-xl mr-4 group-hover:scale-110 transition-transform">
                <ShieldAlert size={24} className="text-white" />
              </div>
              <div className="text-left">
                <h3 className="text-white font-bold text-lg">Novo Risco PGR</h3>
                <p className="text-teal-100 text-sm">Alimentação NR-01</p>
              </div>
            </div>
          </button>

          <div className="grid grid-cols-2 gap-4">
            <button 
              onClick={() => navigate('/fds')}
              className="w-full bg-[#15539a] p-5 rounded-2xl shadow-md hover:shadow-lg hover:bg-[#114480] transition-all flex flex-col items-center justify-center group"
            >
              <div className="bg-white/20 p-3 rounded-xl mb-3 group-hover:scale-110 transition-transform">
                <Beaker size={24} className="text-white" />
              </div>
              <h3 className="text-white font-bold text-sm text-center">Consulta FDS</h3>
            </button>

            <button 
              onClick={() => navigate('/fds/novo')}
              className="w-full bg-white dark:bg-slate-800 border-2 border-dashed border-[#15539a] dark:border-[#18a88c] p-5 rounded-2xl shadow-sm hover:bg-blue-50 dark:hover:bg-slate-700 transition-all flex flex-col items-center justify-center group"
            >
              <div className="p-3 rounded-xl mb-3 group-hover:scale-110 transition-transform">
                <PlusCircle size={24} className="text-[#15539a] dark:text-[#18a88c]" />
              </div>
              <h3 className="text-[#15539a] dark:text-[#18a88c] font-bold text-sm text-center">Cadastrar FDS</h3>
            </button>
          </div>

        </div>
      </main>
    </div>
  );
}
