import React, { useState } from 'react';
import { 
  Calendar, 
  Plus, 
  Clock, 
  CheckCircle2, 
  AlertTriangle, 
  Sparkles,
  Layers,
  ChevronRight,
  TrendingUp,
  UserCheck
} from 'lucide-react';
import { useData } from '../../context/DataContext';
import { formatDate } from '../../utils/formatters';
import { ProjectMilestone } from '../../types';

interface ScheduleViewProps {
  onOpenMilestoneModal: (milestone?: ProjectMilestone) => void;
}

export const ScheduleView: React.FC<ScheduleViewProps> = ({ onOpenMilestoneModal }) => {
  const { milestones, updateMilestone, deleteMilestone } = useData();
  const [selectedClient, setSelectedClient] = useState<string>('all');

  const clients = Array.from(new Set(milestones.map(m => m.client)));

  const filteredMilestones = milestones.filter(m => {
    return selectedClient === 'all' || m.client === selectedClient;
  });

  // Calculate overall schedule health
  const completedCount = milestones.filter(m => m.progress === 100).length;
  const onTimeCount = milestones.filter(m => m.status === 'em_dia').length;
  const avgProgress = milestones.length > 0 
    ? milestones.reduce((acc, m) => acc + m.progress, 0) / milestones.length 
    : 0;

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-cyan-400 uppercase tracking-wider">
            <Calendar className="h-3.5 w-3.5" />
            <span>Cronogramas & Linha do Tempo</span>
          </div>
          <h2 className="mt-0.5 text-xl font-bold tracking-tight text-white">
            Cronograma de Entregas & Marcos de Projetos
          </h2>
          <p className="text-xs text-slate-400">
            Acompanhe o cronograma em tempo real, marcos contratuais, evolução percentual e entregáveis por fase
          </p>
        </div>

        <button
          onClick={() => onOpenMilestoneModal()}
          className="flex items-center gap-1.5 rounded-xl bg-cyan-500 px-4 py-2 text-xs font-semibold text-slate-950 shadow-md transition-all hover:bg-cyan-400"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Novo Marco / Fase</span>
        </button>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3 rounded-xl border border-slate-800 bg-slate-900/60">
          <div className="text-[11px] text-slate-400">Progresso Geral de Entregas</div>
          <div className="mt-1 text-lg font-bold font-mono text-cyan-400">{avgProgress.toFixed(0)}%</div>
          <div className="text-[10px] text-slate-500">{milestones.length} fases ativas</div>
        </div>

        <div className="p-3 rounded-xl border border-slate-800 bg-slate-900/60">
          <div className="text-[11px] text-slate-400">Fases Concluídas</div>
          <div className="mt-1 text-lg font-bold font-mono text-emerald-400">{completedCount}</div>
          <div className="text-[10px] text-slate-500">100% dos entregáveis homologados</div>
        </div>

        <div className="p-3 rounded-xl border border-slate-800 bg-slate-900/60">
          <div className="text-[11px] text-slate-400">Em Dia com o Cronograma</div>
          <div className="mt-1 text-lg font-bold font-mono text-indigo-400">{onTimeCount}</div>
          <div className="text-[10px] text-slate-500">Dentro do prazo planejado</div>
        </div>

        <div className="p-3 rounded-xl border border-slate-800 bg-slate-900/60">
          <div className="text-[11px] text-slate-400">SLA de Pontualidade</div>
          <div className="mt-1 text-lg font-bold font-mono text-white">98.2%</div>
          <div className="text-[10px] text-slate-500">Qualidade de entrega</div>
        </div>
      </div>

      {/* Filter */}
      <div className="flex items-center justify-between p-3 rounded-xl border border-slate-800 bg-slate-900/40">
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400">Filtrar por Cliente:</span>
          <select
            value={selectedClient}
            onChange={(e) => setSelectedClient(e.target.value)}
            className="rounded-lg border border-slate-800 bg-slate-950 px-3 py-1.5 text-xs text-slate-200 focus:border-cyan-500 focus:outline-none"
          >
            <option value="all">Todos os Clientes</option>
            {clients.map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Gantt / Milestones Detailed Cards */}
      <div className="space-y-4">
        {filteredMilestones.map((milestone) => (
          <div
            key={milestone.id}
            className="p-5 rounded-2xl border border-slate-800 bg-slate-900/70 hover:border-slate-700 transition-all space-y-4 shadow-lg"
          >
            {/* Top row: Client, Phase & Status */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-800">
              <div className="flex items-center gap-3">
                <span className="font-semibold text-cyan-400 text-sm">{milestone.client}</span>
                <span className="text-slate-600">·</span>
                <span className="text-xs text-slate-400 font-medium">{milestone.phase}</span>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-xs text-slate-400 font-mono">
                  {formatDate(milestone.startDate)} → {formatDate(milestone.endDate)}
                </span>
                <span className={`text-xs font-mono font-semibold px-2.5 py-1 rounded-full ${
                  milestone.progress === 100
                    ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                    : 'bg-cyan-950 text-cyan-400 border border-cyan-800'
                }`}>
                  {milestone.progress}% Concluído
                </span>
              </div>
            </div>

            {/* Title & Responsible */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-white">{milestone.title}</h3>
              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                <UserCheck className="h-3.5 w-3.5 text-slate-500" />
                <span>Responsável: <strong className="text-slate-200">{milestone.responsible}</strong></span>
              </div>
            </div>

            {/* Interactive Progress Bar Slider */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Evolução em Tempo Real da Entrega</span>
                <span className="font-mono text-cyan-400 font-bold">{milestone.progress}%</span>
              </div>
              <div className="relative">
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={milestone.progress}
                  onChange={(e) => updateMilestone(milestone.id, { 
                    progress: parseInt(e.target.value, 10),
                    status: parseInt(e.target.value, 10) === 100 ? 'concluido' : 'em_dia'
                  })}
                  className="w-full h-2.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
                />
              </div>
            </div>

            {/* Deliverables Checklist */}
            {milestone.deliverables.length > 0 && (
              <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800/80 space-y-2">
                <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                  Entregáveis desta etapa
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                  {milestone.deliverables.map((deliv, idx) => (
                    <div key={idx} className="flex items-center gap-2 text-slate-300">
                      <CheckCircle2 className={`h-3.5 w-3.5 shrink-0 ${
                        milestone.progress >= ((idx + 1) / milestone.deliverables.length) * 100
                          ? 'text-emerald-400'
                          : 'text-slate-600'
                      }`} />
                      <span className="truncate">{deliv}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
