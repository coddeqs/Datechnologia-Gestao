import React from 'react';
import { 
  Plus, 
  Download, 
  RotateCcw, 
  Search,
  Sparkles,
  TrendingUp,
  FileSpreadsheet,
  Stethoscope
} from 'lucide-react';
import { useData } from '../context/DataContext';
import { formatCurrency, formatPercent } from '../utils/formatters';

interface HeaderProps {
  currentView: string;
  onOpenServiceModal: () => void;
  onOpenExpenseModal: () => void;
  onOpenTaskModal: () => void;
  onOpenEvolutionModal?: () => void;
  onSelectView: (view: string) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentView,
  onOpenServiceModal,
  onOpenExpenseModal,
  onOpenTaskModal,
  onOpenEvolutionModal,
  onSelectView,
  searchQuery,
  setSearchQuery,
}) => {
  const { metrics, exportBackupJson, resetToDefault } = useData();

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-800 bg-slate-950/90 px-6 py-3.5 backdrop-blur-md">
      {/* Zone 1: Single text element wordmark */}
      <div className="flex items-center gap-3">
        <a 
          href="#" 
          onClick={(e) => { e.preventDefault(); onSelectView('overview'); }}
          className="group flex items-center gap-2.5 text-lg font-bold tracking-tight text-white transition-opacity hover:opacity-90"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-500 font-mono text-sm font-black text-slate-950 shadow-md shadow-cyan-500/20">
            DT
          </div>
          <span>Datechnologia</span>
        </a>

        <div className="hidden items-center gap-2 border-l border-slate-800 pl-4 lg:flex text-xs text-slate-400">
          <span>Gestão Integrada</span>
          <span aria-hidden="true" className="text-slate-600">·</span>
          <span className="font-mono text-emerald-400 font-medium">Margem {formatPercent(metrics.profitMargin)}</span>
          <span aria-hidden="true" className="text-slate-600">·</span>
          <span className="font-mono text-slate-300">Lucro {formatCurrency(metrics.netProfit)}</span>
        </div>
      </div>

      {/* Zone 2: Search input & quick stats */}
      <div className="flex flex-1 max-w-md items-center mx-6">
        <div className="relative w-full">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar serviços, tarefas, despesas ou clientes..."
            className="w-full rounded-lg border border-slate-800 bg-slate-900/90 py-1.5 pl-9 pr-4 text-xs text-slate-200 placeholder-slate-500 transition-colors focus:border-cyan-500 focus:bg-slate-900 focus:outline-none focus:ring-1 focus:ring-cyan-500"
          />
        </div>
      </div>

      {/* Zone 3: Primary actions */}
      <div className="flex items-center gap-2.5">
        <button
          onClick={() => onSelectView('spreadsheet')}
          className={`hidden sm:flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
            currentView === 'spreadsheet'
              ? 'border-cyan-500 bg-cyan-950/40 text-cyan-300'
              : 'border-slate-800 bg-slate-900 text-slate-300 hover:border-slate-700 hover:text-white'
          }`}
          title="Abrir Planilha Excel Interativa"
        >
          <FileSpreadsheet className="h-3.5 w-3.5 text-cyan-400" />
          <span>Planilha Excel</span>
        </button>

        <div className="relative group">
          <button
            className="flex items-center gap-1.5 rounded-lg bg-cyan-500 px-3.5 py-1.5 text-xs font-semibold text-slate-950 shadow-sm transition-all hover:bg-cyan-400 active:scale-95"
          >
            <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
            <span>Novo Registro</span>
          </button>
          
          <div className="invisible absolute right-0 top-full mt-1.5 w-48 rounded-lg border border-slate-800 bg-slate-900 p-1.5 shadow-xl opacity-0 transition-all group-hover:visible group-hover:opacity-100 z-50">
            <button
              onClick={onOpenServiceModal}
              className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-xs font-medium text-slate-200 hover:bg-slate-800 hover:text-white"
            >
              <TrendingUp className="h-3.5 w-3.5 text-emerald-400" />
              <span>Novo Serviço / Contrato</span>
            </button>
            <button
              onClick={onOpenExpenseModal}
              className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-xs font-medium text-slate-200 hover:bg-slate-800 hover:text-white"
            >
              <span className="h-2 w-2 rounded-full bg-rose-400 ml-1 mr-0.5" />
              <span>Nova Despesa / Custo</span>
            </button>
            <button
              onClick={onOpenTaskModal}
              className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-xs font-medium text-slate-200 hover:bg-slate-800 hover:text-white"
            >
              <Sparkles className="h-3.5 w-3.5 text-cyan-400" />
              <span>Nova Tarefa / Demanda</span>
            </button>
            {onOpenEvolutionModal && (
              <button
                onClick={onOpenEvolutionModal}
                className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-xs font-medium text-cyan-300 hover:bg-slate-800 hover:text-white border-t border-slate-800/80 mt-1 pt-2"
              >
                <Stethoscope className="h-3.5 w-3.5 text-cyan-400" />
                <span>Evolução no Prontuário</span>
              </button>
            )}
          </div>
        </div>

        <button
          onClick={exportBackupJson}
          className="flex items-center justify-center h-8 w-8 rounded-lg border border-slate-800 bg-slate-900 text-slate-400 transition-colors hover:border-slate-700 hover:text-white"
          title="Exportar Backup JSON"
        >
          <Download className="h-4 w-4" />
        </button>

        <button
          onClick={() => {
            if (window.confirm('Deseja redefinir os dados para os valores padrão de demonstração da Datechnologia?')) {
              resetToDefault();
            }
          }}
          className="flex items-center justify-center h-8 w-8 rounded-lg border border-slate-800 bg-slate-900 text-slate-400 transition-colors hover:border-rose-900/60 hover:text-rose-400"
          title="Restaurar dados padrão"
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>
      </div>
    </header>
  );
};
