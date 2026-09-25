import React from 'react';
import { 
  TrendingUp, 
  Receipt, 
  DollarSign, 
  Percent, 
  Clock, 
  CheckSquare, 
  Calendar, 
  ArrowUpRight, 
  ShieldCheck, 
  AlertTriangle, 
  ChevronRight, 
  Sparkles, 
  Layers, 
  FileSpreadsheet,
  Stethoscope,
  Calculator,
  Activity,
  Flame,
  GitBranch,
  ExternalLink
} from 'lucide-react';
import { useData } from '../../context/DataContext';
import { MetricCard } from '../MetricCard';
import { formatCurrency, formatPercent, formatDate } from '../../utils/formatters';

interface OverviewViewProps {
  onSelectView: (view: string) => void;
  onOpenServiceModal: () => void;
  onOpenExpenseModal: () => void;
  onOpenTaskModal: () => void;
  onOpenProntuario?: (serviceId: string) => void;
}

export const OverviewView: React.FC<OverviewViewProps> = ({
  onSelectView,
  onOpenServiceModal,
  onOpenExpenseModal,
  onOpenTaskModal,
  onOpenProntuario
}) => {
  const { services, expenses, tasks, milestones, metrics, getProntuario } = useData();

  // Category aggregations for Revenue
  const revenueByCategory = services.reduce((acc, s) => {
    acc[s.category] = (acc[s.category] || 0) + s.grossValue;
    return acc;
  }, {} as Record<string, number>);

  // Category aggregations for Expenses
  const expensesByCategory = expenses.reduce((acc, e) => {
    acc[e.category] = (acc[e.category] || 0) + e.amount;
    return acc;
  }, {} as Record<string, number>);

  // Tasks & Pending Alerts
  const upcomingTasks = tasks.filter(t => t.status !== 'done').slice(0, 4);

  return (
    <div className="space-y-6 pb-14">
      {/* Top Banner with Brand Context */}
      <div className="relative overflow-hidden rounded-2xl border border-slate-800 bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 p-6 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-cyan-400 uppercase tracking-wider">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Cockpit de Engenharia & Gestão · Datechnologia Devs</span>
            </div>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-white">
              Painel Operacional & Saúde dos Projetos
            </h1>
            <p className="mt-1 text-xs text-slate-400 max-w-2xl">
              Acompanhamento centralizado de lucros, custos de infraestrutura, rentabilidade por hora dev, prazos de entrega e prontuários técnicos dos clientes.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={() => onSelectView('prontuario')}
              className="flex items-center gap-2 rounded-xl border border-cyan-500/40 bg-cyan-950/40 px-4 py-2.5 text-xs font-bold text-cyan-300 hover:bg-cyan-900/50 transition-all shadow-md shadow-cyan-950/40"
            >
              <Stethoscope className="h-4 w-4 text-cyan-400" />
              <span>Ver Prontuários</span>
            </button>

            <button
              onClick={() => onSelectView('calculator')}
              className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800/90 px-4 py-2.5 text-xs font-semibold text-slate-200 hover:bg-slate-700 transition-all shadow-sm"
            >
              <Calculator className="h-4 w-4 text-emerald-400" />
              <span>Cálculos Dev & Margem</span>
            </button>

            <button
              onClick={() => onSelectView('spreadsheet')}
              className="flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900/90 px-3.5 py-2.5 text-xs font-semibold text-slate-300 hover:bg-slate-800 transition-all"
              title="Abrir Planilha Excel"
            >
              <FileSpreadsheet className="h-4 w-4 text-cyan-400" />
              <span className="hidden sm:inline">Planilha</span>
            </button>
          </div>
        </div>
      </div>

      {/* KPI Metric Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          label="Receita Bruta Total"
          value={formatCurrency(metrics.totalRevenue)}
          subValue={`${formatCurrency(metrics.totalReceived)} já faturados e recebidos`}
          icon={TrendingUp}
          accentColor="cyan"
          trend="up"
          trendText={`${services.length} contratos vigentes`}
        />

        <MetricCard
          label="Gastos com o Negócio (OPEX)"
          value={formatCurrency(metrics.totalExpenses)}
          subValue={`${formatCurrency(metrics.paidExpenses)} liquidados no ciclo`}
          icon={Receipt}
          accentColor="rose"
          trend="neutral"
          trendText={`${expenses.length} lançamentos de custos`}
        />

        <MetricCard
          label="Lucro Líquido Realizado"
          value={formatCurrency(metrics.netProfit)}
          subValue="Resultado operacional após custos e taxas"
          icon={DollarSign}
          accentColor="emerald"
          trend="up"
          trendText={`Margem de ${metrics.profitMargin.toFixed(1)}%`}
        />

        <MetricCard
          label="Retorno Líquido / Hora Dev"
          value={`${formatCurrency(metrics.totalDevHourlyRateEffective)}/h`}
          subValue={`Eficiência: ${metrics.hoursEfficiencyRatio.toFixed(1)}% das horas orçadas`}
          icon={Clock}
          accentColor="indigo"
          trend="up"
          trendText={`${metrics.totalActualHours}h gastas de ${metrics.totalEstimatedHours}h`}
        />
      </div>

      {/* Section: Prontuários & Saúde Técnica dos Projetos (Dev Focus) */}
      <div className="rounded-2xl border border-slate-800 bg-slate-950/80 p-5 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800/80 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
              <Stethoscope className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                Prontuários & Saúde Técnica dos Serviços
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-800">
                  {services.length} Sistemas Monitorados
                </span>
              </h3>
              <p className="text-xs text-slate-400">
                Ficha clínica de cada software prestado pela Datechnologia, histórico de intervenções e prescrições do squad
              </p>
            </div>
          </div>

          <button
            onClick={() => onSelectView('prontuario')}
            className="flex items-center gap-1.5 text-xs font-semibold text-cyan-400 hover:text-cyan-300 transition-colors"
          >
            <span>Acessar Painel Clínico Completo</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {services.slice(0, 3).map((service) => {
            const prontuario = getProntuario(service.id);
            const isStable = prontuario.healthScore >= 85;

            return (
              <div
                key={service.id}
                className="p-4 rounded-xl border border-slate-800 bg-slate-900/60 hover:border-slate-700 transition-all space-y-3 shadow-sm flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono text-cyan-400 font-bold">{service.code}</span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      isStable ? 'bg-emerald-500/15 text-emerald-400' : 'bg-amber-500/15 text-amber-400'
                    }`}>
                      {prontuario.healthScore}% Saúde
                    </span>
                  </div>

                  <h4 className="mt-1.5 text-xs font-bold text-white line-clamp-1">
                    {service.client}
                  </h4>
                  <p className="text-[11px] text-slate-400 line-clamp-2 mt-0.5">
                    {service.title}
                  </p>

                  <div className="mt-3 flex flex-wrap items-center gap-1">
                    {prontuario.techStack.slice(0, 3).map(tech => (
                      <span key={tech} className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-950 text-slate-300 border border-slate-800">
                        {tech}
                      </span>
                    ))}
                    {prontuario.techStack.length > 3 && (
                      <span className="text-[10px] font-mono text-slate-500">
                        +{prontuario.techStack.length - 3}
                      </span>
                    )}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-800 flex items-center justify-between text-xs">
                  <span className="text-[11px] text-slate-500 truncate max-w-[140px]">
                    Lead: {service.leadEngineer.split(' ')[0]}
                  </span>

                  <button
                    onClick={() => {
                      if (onOpenProntuario) {
                        onOpenProntuario(service.id);
                      } else {
                        onSelectView('prontuario');
                      }
                    }}
                    className="flex items-center gap-1 font-semibold text-cyan-400 hover:text-cyan-300 text-[11px]"
                  >
                    <span>Abrir Prontuário</span>
                    <ChevronRight className="h-3 w-3" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Cash Flow Comparison & Financial Split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Revenue vs Expenses by Category */}
        <div className="lg:col-span-2 space-y-6">
          {/* Revenue by Service Category */}
          <div className="rounded-xl border border-slate-800/80 bg-slate-900/60 p-5">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div>
                <h3 className="text-sm font-semibold text-white">Serviços Prestados por Especialidade</h3>
                <p className="text-xs text-slate-400">Distribuição do faturamento por vertical técnica da Datechnologia</p>
              </div>
              <button
                onClick={() => onSelectView('services')}
                className="text-xs text-cyan-400 hover:text-cyan-300 flex items-center gap-1"
              >
                <span>Ver todos</span>
                <ChevronRight className="h-3 w-3" />
              </button>
            </div>

            <div className="mt-4 space-y-3.5">
              {Object.entries(revenueByCategory).map(([category, amount]) => {
                const percent = metrics.totalRevenue > 0 ? (amount / metrics.totalRevenue) * 100 : 0;
                return (
                  <div key={category} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-300">{category}</span>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-slate-400 font-semibold">{percent.toFixed(1)}%</span>
                        <span className="font-mono text-white font-semibold">{formatCurrency(amount)}</span>
                      </div>
                    </div>
                    <div className="h-2 w-full rounded-full bg-slate-800 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-blue-500"
                        style={{ width: `${Math.min(100, Math.max(5, percent))}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Business Expenses Breakdown */}
          <div className="rounded-xl border border-slate-800/80 bg-slate-900/60 p-5">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div>
                <h3 className="text-sm font-semibold text-white">Estrutura de Custos & Despesas (OPEX)</h3>
                <p className="text-xs text-slate-400">Infraestrutura cloud, especialistas PJ, licenças e tributos</p>
              </div>
              <button
                onClick={() => onSelectView('expenses')}
                className="text-xs text-rose-400 hover:text-rose-300 flex items-center gap-1"
              >
                <span>Ver despesas</span>
                <ChevronRight className="h-3 w-3" />
              </button>
            </div>

            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {Object.entries(expensesByCategory).map(([category, amount]) => {
                const percent = metrics.totalExpenses > 0 ? (amount / metrics.totalExpenses) * 100 : 0;
                return (
                  <div key={category} className="p-3 rounded-lg bg-slate-950/60 border border-slate-800/80">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-400 truncate max-w-[130px]">{category}</span>
                      <span className="font-mono text-rose-400 font-semibold">{percent.toFixed(0)}%</span>
                    </div>
                    <div className="mt-1.5 text-sm font-bold font-mono text-white tabular-nums">
                      {formatCurrency(amount)}
                    </div>
                    <div className="mt-2 h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-rose-500/80"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Col: Urgent Cash Flow Alerts & Operational Tasks */}
        <div className="space-y-6">
          {/* Quick Cash Flow Summary Box */}
          <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-5 space-y-4">
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
              <span>Saúde Financeira Consolidada</span>
            </h3>

            <div className="space-y-2.5 text-xs">
              <div className="flex items-center justify-between py-1.5 border-b border-slate-800">
                <span className="text-slate-400">Receita Total Contratada</span>
                <span className="font-mono font-semibold text-white">{formatCurrency(metrics.totalRevenue)}</span>
              </div>
              <div className="flex items-center justify-between py-1.5 border-b border-slate-800">
                <span className="text-slate-400">Total Faturado & Recebido</span>
                <span className="font-mono font-semibold text-emerald-400">{formatCurrency(metrics.totalReceived)}</span>
              </div>
              <div className="flex items-center justify-between py-1.5 border-b border-slate-800">
                <span className="text-slate-400">A Receber / Em Aberto</span>
                <span className="font-mono font-semibold text-amber-400">{formatCurrency(metrics.totalPendingRevenue)}</span>
              </div>
              <div className="flex items-center justify-between py-1.5 border-b border-slate-800">
                <span className="text-slate-400">Custos & Despesas Totais</span>
                <span className="font-mono font-semibold text-rose-400">{formatCurrency(metrics.totalExpenses)}</span>
              </div>
              <div className="flex items-center justify-between pt-2">
                <span className="font-semibold text-slate-200">Resultado Líquido</span>
                <span className="font-mono text-base font-bold text-emerald-400">{formatCurrency(metrics.netProfit)}</span>
              </div>
            </div>

            <div className="pt-2">
              <button
                onClick={() => onSelectView('calculator')}
                className="w-full flex items-center justify-center gap-2 rounded-lg bg-cyan-950/40 border border-cyan-800/40 py-2 text-xs font-semibold text-cyan-300 hover:bg-cyan-900/50 transition-colors"
              >
                <Calculator className="h-3.5 w-3.5 text-cyan-400" />
                <span>Simular Custos & Margem de Projetos</span>
              </button>
            </div>
          </div>

          {/* Active Tasks & Time Tracking */}
          <div className="rounded-xl border border-slate-800/80 bg-slate-900/60 p-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                <CheckSquare className="h-4 w-4 text-cyan-400" />
                <span>Demandas & Tarefas Ativas</span>
              </h3>
              <button
                onClick={() => onSelectView('tasks')}
                className="text-xs text-cyan-400 hover:text-cyan-300"
              >
                Ver todas
              </button>
            </div>

            <div className="mt-3 space-y-2.5">
              {upcomingTasks.map(task => (
                <div key={task.id} className="p-2.5 rounded-lg bg-slate-950/60 border border-slate-800/70 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-slate-200 line-clamp-1">{task.title}</span>
                    <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                      task.priority === 'urgente' ? 'bg-rose-950 text-rose-400 border border-rose-800' :
                      task.priority === 'alta' ? 'bg-amber-950 text-amber-400 border border-amber-800' :
                      'bg-slate-800 text-slate-400'
                    }`}>
                      {task.priority}
                    </span>
                  </div>
                  <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-400">
                    <span>{task.client}</span>
                    <span className="font-mono">{task.loggedHours}/{task.estimatedHours}h</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Active Milestones / Cronogramas Preview */}
      <div className="rounded-xl border border-slate-800/80 bg-slate-900/60 p-5">
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div>
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <Calendar className="h-4 w-4 text-cyan-400" />
              <span>Cronograma de Entregas & Marcos de Projetos</span>
            </h3>
            <p className="text-xs text-slate-400">Acompanhamento do progresso das sprints e etapas contratuais</p>
          </div>
          <button
            onClick={() => onSelectView('schedule')}
            className="text-xs text-cyan-400 hover:text-cyan-300 flex items-center gap-1"
          >
            <span>Ver Gantt completo</span>
            <ChevronRight className="h-3 w-3" />
          </button>
        </div>

        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {milestones.slice(0, 3).map((mls) => (
            <div key={mls.id} className="p-4 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-cyan-400">{mls.client}</span>
                <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full ${
                  mls.progress === 100 
                    ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' 
                    : 'bg-cyan-950 text-cyan-400 border border-cyan-800'
                }`}>
                  {mls.progress}% Concluído
                </span>
              </div>

              <h4 className="text-xs font-semibold text-slate-200 line-clamp-2">{mls.title}</h4>

              <div className="space-y-1">
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span>Prazo de entrega</span>
                  <span className="font-mono">{formatDate(mls.endDate)}</span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-emerald-400"
                    style={{ width: `${mls.progress}%` }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
