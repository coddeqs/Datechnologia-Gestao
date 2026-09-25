import React, { useState } from 'react';
import { 
  Calculator, 
  TrendingUp, 
  Clock, 
  DollarSign, 
  Percent, 
  AlertTriangle, 
  CheckCircle2, 
  ArrowUpRight, 
  Sparkles, 
  ShieldAlert, 
  Layers, 
  Briefcase,
  ChevronRight,
  Flame
} from 'lucide-react';
import { useData } from '../../context/DataContext';
import { formatCurrency, formatPercent, formatDate } from '../../utils/formatters';

interface DevProfitCalculatorViewProps {
  onOpenServiceModalWithPreset?: (preset: any) => void;
  onNavigateToProntuario?: (serviceId: string) => void;
}

export const DevProfitCalculatorView: React.FC<DevProfitCalculatorViewProps> = ({
  onNavigateToProntuario
}) => {
  const { services, expenses, metrics, addService } = useData();

  // Interactive Simulator States for Datechnologia Devs
  const [simTitle, setSimTitle] = useState('Novo Microsserviço & API Gateway');
  const [simClient, setSimClient] = useState('');
  const [simDevHours, setSimDevHours] = useState<number>(120);
  const [simHourlyCost, setSimHourlyCost] = useState<number>(85); // Custo interno da hora dev
  const [simInfraCost, setSimInfraCost] = useState<number>(3500); // Custos diretos (AWS, OpenAI, etc.)
  const [simTaxRate, setSimTaxRate] = useState<number>(6.0); // % impostos
  const [simDesiredMargin, setSimDesiredMargin] = useState<number>(45); // % margem líquida desejada

  // Simulation calculations:
  // GrossValue = (DevCost + InfraCost) / (1 - (TaxRate + DesiredMargin)/100)
  const devLaborCost = simDevHours * simHourlyCost;
  const totalDirectCost = devLaborCost + simInfraCost;
  const deductionRate = (simTaxRate + simDesiredMargin) / 100;
  const safeDeductionRate = Math.min(deductionRate, 0.85); // prevent divide by zero / negative
  const suggestedGrossPrice = totalDirectCost / (1 - safeDeductionRate);
  const taxAmount = suggestedGrossPrice * (simTaxRate / 100);
  const estimatedNetProfit = suggestedGrossPrice - totalDirectCost - taxAmount;
  const realizedMargin = suggestedGrossPrice > 0 ? (estimatedNetProfit / suggestedGrossPrice) * 100 : 0;
  const netHourlyReturn = simDevHours > 0 ? estimatedNetProfit / simDevHours : 0;
  const breakEvenHours = (suggestedGrossPrice - taxAmount - simInfraCost) / (simHourlyCost || 1);

  // Analysis of existing services
  const analyzedServices = services.map(s => {
    const tax = s.grossValue * (s.taxRate / 100);
    const net = s.grossValue - s.costAttributed - tax;
    const margin = s.grossValue > 0 ? (net / s.grossValue) * 100 : 0;
    const hourlyReturn = s.actualHours > 0 ? net / s.actualHours : (s.estimatedHours > 0 ? net / s.estimatedHours : 0);
    const isOverrun = s.actualHours > s.estimatedHours;
    const hourDelta = s.actualHours - s.estimatedHours;
    const efficiency = s.actualHours > 0 ? (s.estimatedHours / s.actualHours) * 100 : 100;

    return {
      ...s,
      tax,
      net,
      margin,
      hourlyReturn,
      isOverrun,
      hourDelta,
      efficiency
    };
  });

  const totalActual = metrics.totalActualHours || 1;
  const effectiveHourlyRate = metrics.netProfit / totalActual;

  const handleCreateFromSimulation = () => {
    if (!simTitle.trim()) {
      alert('Informe o título do serviço a ser cadastrado.');
      return;
    }

    addService({
      code: `DAT-SIM-${Date.now().toString().slice(-4)}`,
      client: simClient.trim() || 'Cliente Sob Demanda',
      title: simTitle.trim(),
      category: 'Desenvolvimento Web/App',
      grossValue: Math.round(suggestedGrossPrice),
      taxRate: simTaxRate,
      costAttributed: Math.round(totalDirectCost),
      estimatedHours: simDevHours,
      actualHours: 0,
      startDate: new Date().toISOString().slice(0, 10),
      deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
      paymentStatus: 'pendente',
      projectStatus: 'planejamento',
      leadEngineer: 'Lucas Mendes (Tech Lead)',
      notes: `Orçamento gerado pelo Simulador Dev. Custo dev estimado: ${formatCurrency(devLaborCost)}, Infra/APIs: ${formatCurrency(simInfraCost)}. Margem planejada: ${simDesiredMargin}%.`,
    });

    alert('Serviço cadastrado com sucesso no faturamento da Datechnologia a partir do simulador!');
  };

  return (
    <div className="space-y-6 pb-16">
      {/* View Header */}
      <div className="border-b border-slate-800 pb-4">
        <div className="flex items-center gap-2 text-xs font-semibold text-cyan-400 uppercase tracking-wider">
          <Calculator className="h-3.5 w-3.5" />
          <span>Inteligência Financeira para Desenvolvedores</span>
        </div>
        <h1 className="mt-0.5 text-2xl font-bold tracking-tight text-white flex items-center gap-2.5">
          Cálculos de Gastos, Lucros & Tempo Dev
          <span className="text-xs font-mono font-medium px-2.5 py-0.5 rounded-full bg-cyan-950 text-cyan-300 border border-cyan-800/60">
            Dev Economics
          </span>
        </h1>
        <p className="text-xs text-slate-400">
          Métricas de rentabilidade por hora de código, controle de horas orçadas vs realizadas e simulador de precificação com margem líquida garantida
        </p>
      </div>

      {/* Top 4 Dev Performance Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/60 space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Retorno Líquido / Hora Dev</span>
            <DollarSign className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-emerald-400">
            {formatCurrency(effectiveHourlyRate)}<span className="text-xs text-slate-500 font-normal">/h</span>
          </div>
          <p className="text-[11px] text-slate-500">
            Lucro limpo gerado por cada hora real trabalhada pela squad
          </p>
        </div>

        <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/60 space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Eficiência de Horas (Estimado x Real)</span>
            <Clock className="h-4 w-4 text-cyan-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-cyan-300">
            {metrics.hoursEfficiencyRatio.toFixed(1)}%
          </div>
          <p className="text-[11px] text-slate-500">
            {metrics.totalActualHours}h gastas de {metrics.totalEstimatedHours}h previstas
          </p>
        </div>

        <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/60 space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Projetos em Estouro de Horas</span>
            <Flame className="h-4 w-4 text-rose-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-rose-400">
            {metrics.burnOverrunServicesCount} <span className="text-xs text-slate-500 font-normal">de {services.length}</span>
          </div>
          <p className="text-[11px] text-slate-500">
            {metrics.burnOverrunServicesCount === 0 ? 'Nenhum estouro registrado!' : 'Exigem revisão de escopo imediata'}
          </p>
        </div>

        <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/60 space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Lucro Médio por Projeto</span>
            <TrendingUp className="h-4 w-4 text-cyan-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-white">
            {formatCurrency(metrics.averageProjectProfit)}
          </div>
          <p className="text-[11px] text-slate-500">
            Margem consolidada de {metrics.profitMargin.toFixed(1)}%
          </p>
        </div>
      </div>

      {/* Simulator Section: Precificação de Projetos para Devs */}
      <div className="rounded-2xl border border-cyan-900/50 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6 shadow-xl relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800/80 pb-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                Simulador Dev de Orçamento & Margem Garantida
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-800">
                  CALCULADORA DE SQUAD
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Calcule o valor exato a cobrar do cliente considerando tempo dev, infraestrutura cloud, impostos e seu lucro desejado
              </p>
            </div>
          </div>

          <button
            onClick={handleCreateFromSimulation}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-cyan-500 text-slate-950 font-bold hover:bg-cyan-400 transition-all shadow-md shadow-cyan-500/20 active:scale-95 text-xs"
          >
            <span>Salvar como Novo Projeto</span>
            <ArrowUpRight className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Simulator Inputs (7 cols) */}
          <div className="lg:col-span-7 space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Título do Projeto / Escopo</label>
                <input
                  type="text"
                  value={simTitle}
                  onChange={(e) => setSimTitle(e.target.value)}
                  className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-white focus:border-cyan-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Cliente / Prospect</label>
                <input
                  type="text"
                  placeholder="Ex: Banco Digital Alpha"
                  value={simClient}
                  onChange={(e) => setSimClient(e.target.value)}
                  className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-white focus:border-cyan-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Tempo Estimado (Horas Dev)
                </label>
                <div className="relative">
                  <Clock className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-500" />
                  <input
                    type="number"
                    min="1"
                    value={simDevHours}
                    onChange={(e) => setSimDevHours(Math.max(1, Number(e.target.value) || 1))}
                    className="w-full rounded-lg border border-slate-800 bg-slate-950 py-2 pl-9 pr-3 text-white font-mono focus:border-cyan-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Custo Dev / Hora (R$/h)
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 font-mono text-xs">R$</span>
                  <input
                    type="number"
                    min="0"
                    value={simHourlyCost}
                    onChange={(e) => setSimHourlyCost(Number(e.target.value) || 0)}
                    className="w-full rounded-lg border border-slate-800 bg-slate-950 py-2 pl-9 pr-3 text-white font-mono focus:border-cyan-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Gastos Infra / APIs (R$)
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 font-mono text-xs">R$</span>
                  <input
                    type="number"
                    min="0"
                    value={simInfraCost}
                    onChange={(e) => setSimInfraCost(Number(e.target.value) || 0)}
                    className="w-full rounded-lg border border-slate-800 bg-slate-950 py-2 pl-9 pr-3 text-white font-mono focus:border-cyan-500 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div>
                <div className="flex justify-between text-slate-300 font-semibold mb-1">
                  <span>Margem de Lucro Desejada:</span>
                  <span className="font-mono text-cyan-400 font-bold">{simDesiredMargin}%</span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="70"
                  step="5"
                  value={simDesiredMargin}
                  onChange={(e) => setSimDesiredMargin(Number(e.target.value))}
                  className="w-full accent-cyan-500 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-slate-300 font-semibold mb-1">
                  <span>Alíquota de Impostos (Simples/Lucro):</span>
                  <span className="font-mono text-rose-400 font-bold">{simTaxRate}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="20"
                  step="0.5"
                  value={simTaxRate}
                  onChange={(e) => setSimTaxRate(Number(e.target.value))}
                  className="w-full accent-rose-500 cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Simulator Output Cards (5 cols) */}
          <div className="lg:col-span-5 rounded-xl border border-cyan-500/30 bg-slate-950 p-5 space-y-4 shadow-inner">
            <div className="text-xs font-bold uppercase tracking-wider text-cyan-400 flex items-center justify-between">
              <span>Resultado da Precificação</span>
              <span className="font-mono text-white text-[11px]">Break-even: {breakEvenHours.toFixed(0)}h</span>
            </div>

            <div className="p-3.5 rounded-xl bg-cyan-950/30 border border-cyan-800/40 space-y-1">
              <span className="text-[11px] text-cyan-300 font-medium">Preço de Venda Sugerido (Contrato)</span>
              <div className="text-2xl sm:text-3xl font-black font-mono text-white tracking-tight">
                {formatCurrency(suggestedGrossPrice)}
              </div>
              <div className="text-[10px] text-slate-400">
                Valor cobrado ao cliente com todos os custos e lucro garantidos
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                <span className="text-[10px] text-slate-400 block">Lucro Líquido Real</span>
                <span className="text-base font-bold font-mono text-emerald-400">
                  {formatCurrency(estimatedNetProfit)}
                </span>
                <span className="text-[10px] text-slate-500 block">Margem: {realizedMargin.toFixed(1)}%</span>
              </div>

              <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                <span className="text-[10px] text-slate-400 block">Retorno / Hora Dev</span>
                <span className="text-base font-bold font-mono text-cyan-400">
                  {formatCurrency(netHourlyReturn)}/h
                </span>
                <span className="text-[10px] text-slate-500 block">Produtividade líquida</span>
              </div>
            </div>

            <div className="space-y-1 text-[11px] text-slate-400 pt-1 border-t border-slate-800">
              <div className="flex justify-between">
                <span>Custo com Devs ({simDevHours}h × R${simHourlyCost}):</span>
                <span className="font-mono text-slate-200">{formatCurrency(devLaborCost)}</span>
              </div>
              <div className="flex justify-between">
                <span>Gastos com Infra & Ferramentas:</span>
                <span className="font-mono text-slate-200">{formatCurrency(simInfraCost)}</span>
              </div>
              <div className="flex justify-between">
                <span>Impostos Retidos ({simTaxRate}%):</span>
                <span className="font-mono text-rose-400">{formatCurrency(taxAmount)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Detailed Projects Financial & Hours Audit Table */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <span>Auditoria de Gastos, Lucros & Queima de Tempo por Projeto</span>
              <span className="text-xs font-mono text-slate-500">({services.length} projetos)</span>
            </h3>
            <p className="text-xs text-slate-400">
              Acompanhamento de margem real, horas gastas vs orçadas e retorno por hora dos desenvolvedores
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-950 overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-slate-900/80 border-b border-slate-800 text-slate-400">
                <tr>
                  <th className="px-4 py-3 font-semibold">Projeto / Cliente</th>
                  <th className="px-4 py-3 font-semibold text-right">Valor Contrato</th>
                  <th className="px-4 py-3 font-semibold text-right">Gastos Diretos</th>
                  <th className="px-4 py-3 font-semibold text-right">Lucro Líquido</th>
                  <th className="px-4 py-3 font-semibold text-center">Horas Gastas / Estimadas</th>
                  <th className="px-4 py-3 font-semibold text-right">R$ / Hora Dev</th>
                  <th className="px-4 py-3 font-semibold text-center">Status de Tempo</th>
                  <th className="px-4 py-3 font-semibold text-right">Ação</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {analyzedServices.map(s => {
                  const isOver = s.isOverrun;

                  return (
                    <tr key={s.id} className="hover:bg-slate-900/40 transition-colors">
                      <td className="px-4 py-3">
                        <div className="font-mono text-[11px] text-cyan-400 font-bold">{s.code}</div>
                        <div className="font-semibold text-white mt-0.5">{s.title}</div>
                        <div className="text-[11px] text-slate-400">{s.client} · <span className="text-slate-500">{s.leadEngineer}</span></div>
                      </td>

                      <td className="px-4 py-3 text-right font-mono font-bold text-white tabular-nums">
                        {formatCurrency(s.grossValue)}
                      </td>

                      <td className="px-4 py-3 text-right font-mono text-rose-400 tabular-nums">
                        {formatCurrency(s.costAttributed)}
                        <div className="text-[10px] text-slate-500">Taxa: {formatCurrency(s.tax)}</div>
                      </td>

                      <td className="px-4 py-3 text-right tabular-nums">
                        <div className="font-mono font-bold text-emerald-400">{formatCurrency(s.net)}</div>
                        <div className="text-[10px] font-mono text-slate-400">{s.margin.toFixed(1)}% margem</div>
                      </td>

                      <td className="px-4 py-3 text-center">
                        <div className="font-mono font-semibold text-slate-200">
                          {s.actualHours}h <span className="text-slate-500 font-normal">/ {s.estimatedHours}h</span>
                        </div>
                        <div className="w-24 mx-auto mt-1 h-1.5 rounded-full bg-slate-800 overflow-hidden">
                          <div
                            className={`h-full rounded-full ${isOver ? 'bg-rose-500' : 'bg-cyan-400'}`}
                            style={{ width: `${Math.min(100, (s.actualHours / s.estimatedHours) * 100)}%` }}
                          />
                        </div>
                      </td>

                      <td className="px-4 py-3 text-right font-mono font-bold text-cyan-300 tabular-nums">
                        {formatCurrency(s.hourlyReturn)}/h
                      </td>

                      <td className="px-4 py-3 text-center">
                        {isOver ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-rose-500/15 text-rose-400 border border-rose-500/30">
                            <Flame className="h-3 w-3" />
                            <span>+{s.hourDelta}h estouro</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                            <CheckCircle2 className="h-3 w-3" />
                            <span>{s.estimatedHours - s.actualHours}h saldo</span>
                          </span>
                        )}
                      </td>

                      <td className="px-4 py-3 text-right">
                        {onNavigateToProntuario && (
                          <button
                            onClick={() => onNavigateToProntuario(s.id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-800 bg-slate-900 text-slate-300 hover:text-cyan-400 hover:border-cyan-500/50 transition-colors text-[11px]"
                          >
                            <span>Prontuário</span>
                            <ChevronRight className="h-3 w-3" />
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
