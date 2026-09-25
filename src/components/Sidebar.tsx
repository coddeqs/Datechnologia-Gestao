import React from 'react';
import {
  LayoutDashboard,
  FileSpreadsheet,
  Briefcase,
  Receipt,
  CheckSquare,
  CalendarDays,
  Users,
  FileText,
  Clock,
  TrendingUp,
  Percent,
  Stethoscope,
  Calculator
} from 'lucide-react';
import { useData } from '../context/DataContext';
import { formatCurrency } from '../utils/formatters';

interface SidebarProps {
  currentView: string;
  onSelectView: (view: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentView, onSelectView }) => {
  const { metrics, tasks } = useData();
  const activeTimerTask = tasks.find(t => t.isTimerRunning);

  const navItems = [
    {
      id: 'overview',
      label: 'Visão Geral & Squad',
      icon: LayoutDashboard,
      badge: undefined
    },
    {
      id: 'prontuario',
      label: 'Prontuário de Serviços',
      icon: Stethoscope,
      highlight: true,
      badge: 'Ficha Tech'
    },
    {
      id: 'calculator',
      label: 'Cálculo Lucros & Tempo',
      icon: Calculator,
      highlight: true,
      badge: 'Devs'
    },
    {
      id: 'services',
      label: 'Serviços & Faturamento',
      icon: Briefcase,
      badge: `${metrics.activeProjectsCount} ativos`
    },
    {
      id: 'spreadsheet',
      label: 'Planilha em Tempo Real',
      icon: FileSpreadsheet,
      badge: 'Excel Live'
    },
    {
      id: 'expenses',
      label: 'Despesas & Custos (OPEX)',
      icon: Receipt,
      badge: undefined
    },
    {
      id: 'tasks',
      label: 'Controle de Tarefas',
      icon: CheckSquare,
      badge: `${metrics.tasksCount.inProgress} em curso`
    },
    {
      id: 'schedule',
      label: 'Cronogramas & Gantt',
      icon: CalendarDays,
      badge: undefined
    },
    {
      id: 'clients',
      label: 'Clientes & Margens',
      icon: Users,
      badge: `${metrics.activeClientsCount}`
    },
    {
      id: 'reports',
      label: 'DRE & Relatório Financeiro',
      icon: FileText,
      badge: undefined
    },
  ];

  return (
    <aside className="w-64 shrink-0 border-r border-slate-800/80 bg-slate-950 flex flex-col justify-between h-[calc(100vh-57px)] sticky top-[57px]">
      <div className="p-3 space-y-6">
        {/* Navigation list */}
        <div className="space-y-1">
          <div className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Navegação Principal
          </div>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelectView(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                  isActive
                    ? 'bg-slate-800/90 text-cyan-400 font-semibold border-l-2 border-cyan-400 shadow-sm'
                    : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon className={`h-4 w-4 ${isActive ? 'text-cyan-400' : 'text-slate-400'}`} />
                  <span className="truncate">{item.label}</span>
                </div>
                {item.badge && (
                  <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                    item.highlight 
                      ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20' 
                      : 'text-slate-500 bg-slate-900'
                  }`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Live Timer Alert if active */}
        {activeTimerTask && (
          <div className="mx-1 p-3 rounded-lg border border-cyan-500/30 bg-cyan-950/20 space-y-2">
            <div className="flex items-center gap-2 text-cyan-400 text-xs font-semibold">
              <Clock className="h-3.5 w-3.5 animate-pulse" />
              <span>Cronômetro Ativo</span>
            </div>
            <p className="text-xs text-slate-300 line-clamp-1 font-medium">
              {activeTimerTask.title}
            </p>
            <div className="flex items-center justify-between text-[11px] text-slate-400">
              <span>{activeTimerTask.client}</span>
              <span className="font-mono text-cyan-300 font-semibold">{activeTimerTask.loggedHours.toFixed(1)}h</span>
            </div>
          </div>
        )}
      </div>

      {/* Mini Financial Summary in Footer of Sidebar */}
      <div className="p-3 border-t border-slate-800/80 bg-slate-900/40">
        <div className="p-2.5 rounded-lg bg-slate-950/60 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span className="flex items-center gap-1">
              <TrendingUp className="h-3 w-3 text-emerald-400" />
              Lucro Líquido
            </span>
            <span className="font-mono font-semibold text-emerald-400">
              {formatCurrency(metrics.netProfit)}
            </span>
          </div>
          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span className="flex items-center gap-1">
              <Percent className="h-3 w-3 text-cyan-400" />
              Margem Operacional
            </span>
            <span className="font-mono font-semibold text-cyan-400">
              {metrics.profitMargin.toFixed(1)}%
            </span>
          </div>
        </div>

        <div className="mt-2 flex items-center justify-between px-2 pt-1 text-[11px] text-slate-400">
          <span className="font-semibold text-slate-300">Datechnologia Devs</span>
          <span className="flex items-center gap-1 text-slate-400 font-mono text-[10px]">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
            v3.0 Hub
          </span>
        </div>
      </div>
    </aside>
  );
};
