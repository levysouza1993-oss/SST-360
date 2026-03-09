import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, FileText, Download, Calendar, Filter, CheckCircle, AlertCircle, Users, Shield, Beaker } from 'lucide-react';
import { useSync } from '../contexts/SyncContext';

interface RelatorioData {
  periodo: { inicio: string; fim: string };
  resumo: {
    aprs: number;
    inspecoes: number;
    naoConformidades: number;
    dds: number;
    assinaturas: number;
    pgr: number;
    fds: number;
  };
  texto: string;
}

export default function RelatorioGeralScreen() {
  const navigate = useNavigate();
  const { isOnline } = useSync();
  const [dataInicio, setDataInicio] = useState(new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]);
  const [dataFim, setDataFim] = useState(new Date().toISOString().split('T')[0]);
  const [relatorio, setRelatorio] = useState<RelatorioData | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchRelatorio = async () => {
    setLoading(true);
    try {
      if (isOnline) {
        const res = await fetch(`/api/relatorios/geral?dataInicio=${dataInicio}&dataFim=${dataFim}`);
        if (res.ok) {
          const json = await res.json();
          setRelatorio(json.data);
        }
      } else {
        alert('A geração de relatórios consolidados requer conexão com a internet.');
      }
    } catch (error) {
      console.error('Erro ao buscar relatório:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRelatorio();
  }, [isOnline]);

  const exportarPDF = async () => {
    if (!relatorio) return;

    const { jsPDF } = await import('jspdf');
    await import('jspdf-autotable');
    
    const doc = new jsPDF();
    const logoUrl = 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&q=80&w=100&h=100';
    
    // Header
    doc.setFillColor(21, 83, 154); // #15539a
    doc.rect(0, 0, 210, 40, 'F');
    
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(22);
    doc.text('SST 360 - Relatório de Gestão', 20, 25);
    
    doc.setFontSize(10);
    doc.text(`Período: ${relatorio.periodo.inicio} até ${relatorio.periodo.fim}`, 20, 33);

    // Content
    doc.setTextColor(40, 40, 40);
    doc.setFontSize(16);
    doc.text('Resumo de Atividades', 20, 55);

    const tableData = [
      ['Módulo', 'Quantidade', 'Descrição'],
      ['Análise Preliminar (APR)', relatorio.resumo.aprs.toString(), 'Análises de risco emitidas'],
      ['Inspeções de Campo', relatorio.resumo.inspecoes.toString(), 'Checklists finalizados'],
      ['Não Conformidades', relatorio.resumo.naoConformidades.toString(), 'Itens fora de conformidade'],
      ['DDS Realizados', relatorio.resumo.dds.toString(), 'Diálogos de segurança'],
      ['Assinaturas DDS', relatorio.resumo.assinaturas.toString(), 'Total de participações'],
      ['Riscos PGR', relatorio.resumo.pgr.toString(), 'Novos riscos identificados'],
      ['FDS Cadastradas', relatorio.resumo.fds.toString(), 'Fichas de segurança novas'],
    ];

    (doc as any).autoTable({
      startY: 65,
      head: [tableData[0]],
      body: tableData.slice(1),
      theme: 'striped',
      headStyles: { fillColor: [24, 168, 140] }, // #18a88c
    });

    const finalY = (doc as any).lastAutoTable.finalY || 150;
    
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('Conclusão:', 20, finalY + 20);
    doc.setFont('helvetica', 'normal');
    
    const splitText = doc.splitTextToSize(relatorio.texto, 170);
    doc.text(splitText, 20, finalY + 30);

    // Footer
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.text(`Gerado em: ${new Date().toLocaleString()}`, 20, 285);
    doc.text('SST 360 - Sistema de Gestão de Segurança do Trabalho', 130, 285);

    doc.save(`Relatorio_SST360_${relatorio.periodo.inicio}_${relatorio.periodo.fim}.pdf`);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex flex-col transition-colors duration-200">
      <header className="bg-[#15539a] text-white p-4 flex items-center shadow-md sticky top-0 z-10">
        <button onClick={() => navigate(-1)} className="p-2 mr-2 hover:bg-white/10 rounded-full transition-colors">
          <ArrowLeft size={24} />
        </button>
        <h1 className="text-xl font-semibold">Relatório de Gestão</h1>
      </header>

      <main className="flex-1 p-6 max-w-4xl mx-auto w-full">
        {/* Filtros */}
        <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-700 p-6 mb-6">
          <div className="flex items-center mb-4 text-[#15539a] dark:text-[#18a88c]">
            <Filter size={20} className="mr-2" />
            <h2 className="font-bold uppercase tracking-wider text-sm">Filtros de Período</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-2">Data Inicial</label>
              <div className="relative">
                <Calendar size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input 
                  type="date" 
                  className="w-full pl-10 p-3 border border-slate-200 dark:border-slate-600 rounded-xl bg-slate-50 dark:bg-slate-700 dark:text-white outline-none focus:ring-2 focus:ring-[#15539a]"
                  value={dataInicio}
                  onChange={(e) => setDataInicio(e.target.value)}
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-2">Data Final</label>
              <div className="relative">
                <Calendar size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input 
                  type="date" 
                  className="w-full pl-10 p-3 border border-slate-200 dark:border-slate-600 rounded-xl bg-slate-50 dark:bg-slate-700 dark:text-white outline-none focus:ring-2 focus:ring-[#15539a]"
                  value={dataFim}
                  onChange={(e) => setDataFim(e.target.value)}
                />
              </div>
            </div>
            <button 
              onClick={fetchRelatorio}
              disabled={loading}
              className="bg-[#15539a] text-white font-bold py-3 rounded-xl hover:bg-[#114480] transition-all flex items-center justify-center"
            >
              {loading ? 'Carregando...' : 'Atualizar Dados'}
            </button>
          </div>
        </div>

        {/* Resumo Visual */}
        {relatorio && (
          <div className="space-y-6 animate-in fade-in duration-500">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700">
                <div className="bg-blue-100 dark:bg-blue-900/30 w-10 h-10 rounded-lg flex items-center justify-center mb-3">
                  <FileText size={20} className="text-blue-600 dark:text-blue-400" />
                </div>
                <p className="text-2xl font-black text-slate-900 dark:text-white">{relatorio.resumo.aprs}</p>
                <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">APRs</p>
              </div>
              
              <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700">
                <div className="bg-teal-100 dark:bg-teal-900/30 w-10 h-10 rounded-lg flex items-center justify-center mb-3">
                  <CheckCircle size={20} className="text-teal-600 dark:text-teal-400" />
                </div>
                <p className="text-2xl font-black text-slate-900 dark:text-white">{relatorio.resumo.inspecoes}</p>
                <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">Inspeções</p>
              </div>

              <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700">
                <div className="bg-red-100 dark:bg-red-900/30 w-10 h-10 rounded-lg flex items-center justify-center mb-3">
                  <AlertCircle size={20} className="text-red-600 dark:text-red-400" />
                </div>
                <p className="text-2xl font-black text-slate-900 dark:text-white">{relatorio.resumo.naoConformidades}</p>
                <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">N.C.</p>
              </div>

              <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700">
                <div className="bg-indigo-100 dark:bg-indigo-900/30 w-10 h-10 rounded-lg flex items-center justify-center mb-3">
                  <Users size={20} className="text-indigo-600 dark:text-indigo-400" />
                </div>
                <p className="text-2xl font-black text-slate-900 dark:text-white">{relatorio.resumo.dds}</p>
                <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">DDS</p>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-700 p-6">
              <h3 className="font-bold text-slate-800 dark:text-white mb-4 flex items-center">
                <Shield size={20} className="mr-2 text-[#18a88c]" />
                Resumo Consolidado
              </h3>
              <div className="bg-slate-50 dark:bg-slate-900/50 p-4 rounded-xl border border-slate-100 dark:border-slate-700 italic text-slate-600 dark:text-slate-300">
                "{relatorio.texto}"
              </div>
              
              <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center p-3 bg-slate-50 dark:bg-slate-700/30 rounded-xl">
                  <Beaker size={20} className="text-[#15539a] mr-3" />
                  <div>
                    <p className="text-sm font-bold text-slate-900 dark:text-white">{relatorio.resumo.fds} Novas FDS</p>
                    <p className="text-xs text-slate-500">Produtos químicos cadastrados</p>
                  </div>
                </div>
                <div className="flex items-center p-3 bg-slate-50 dark:bg-slate-700/30 rounded-xl">
                  <Shield size={20} className="text-[#18a88c] mr-3" />
                  <div>
                    <p className="text-sm font-bold text-slate-900 dark:text-white">{relatorio.resumo.pgr} Riscos PGR</p>
                    <p className="text-xs text-slate-500">Identificados no período</p>
                  </div>
                </div>
              </div>

              <button 
                onClick={exportarPDF}
                className="w-full mt-8 bg-[#18a88c] text-white font-bold py-4 rounded-2xl hover:bg-[#148c74] transition-all flex items-center justify-center shadow-lg shadow-teal-500/20"
              >
                <Download size={20} className="mr-2" />
                Exportar Relatório em PDF
              </button>
            </div>
          </div>
        )}

        {!relatorio && !loading && (
          <div className="text-center py-20">
            <FileText size={64} className="mx-auto text-slate-200 mb-4" />
            <p className="text-slate-400">Selecione um período e clique em atualizar para gerar o relatório.</p>
          </div>
        )}
      </main>
    </div>
  );
}
