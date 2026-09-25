import React, { useState } from 'react';
import { 
  Stethoscope, 
  Plus, 
  GitBranch, 
  ExternalLink, 
  Clock, 
  CheckCircle2, 
  AlertTriangle, 
  Layers, 
  Server, 
  Database, 
  Users, 
  ShieldCheck, 
  Activity, 
  FileCode2, 
  Printer, 
  Trash2, 
  CheckSquare, 
  Square, 
  Tag, 
  GitCommit,
  Calendar,
  Sparkles
} from 'lucide-react';
import { useData } from '../../context/DataContext';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { ServiceContract, ServiceProntuario, ProntuarioEntryType } from '../../types';

interface ProntuarioViewProps {
  initialServiceId?: string;
  onOpenEvolutionModal: (serviceId: string) => void;
}

export const ProntuarioView: React.FC<ProntuarioViewProps> = ({
  initialServiceId,
  onOpenEvolutionModal
}) => {
  const { 
    services, 
    getProntuario, 
    deleteProntuarioEvolution, 
    toggleProntuarioPrescription, 
    addProntuarioPrescription,
    updateProntuarioDetails
  } = useData();

  const [selectedServiceId, setSelectedServiceId] = useState<string>(() => {
    if (initialServiceId && services.some(s => s.id === initialServiceId)) {
      return initialServiceId;
    }
    return services[0]?.id || '';
  });

  const [activeTab, setActiveTab] = useState<'evolutions' | 'prescriptions' | 'anamnese'>('evolutions');

  // New prescription form state
  const [newPrescriptionTitle, setNewPrescriptionTitle] = useState('');
  const [newPrescriptionCategory, setNewPrescriptionCategory] = useState<'seguranca' | 'performance' | 'infra' | 'refatoracao' | 'documentacao'>('performance');
  const [newPrescriptionPriority, setNewPrescriptionPriority] = useState<'baixa' | 'media' | 'alta' | 'urgente'>('alta');
  const [newPrescriptionDev, setNewPrescriptionDev] = useState('');

  // Stack editor inline
  const [newTechTag, setNewTechTag] = useState('');

  const activeService = services.find(s => s.id === selectedServiceId) || services[0];
  const prontuario: ServiceProntuario = activeService ? getProntuario(activeService.id) : null as any;

  if (!activeService || !prontuario) {
    return (
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-12 text-center text-slate-400">
        Nenhum serviço cadastrado para exibir o prontuário.
      </div>
    );
  }

  const handleAddPrescription = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPrescriptionTitle.trim()) return;

    addProntuarioPrescription(activeService.id, {
      title: newPrescriptionTitle.trim(),
      category: newPrescriptionCategory,
      priority: newPrescriptionPriority,
      completed: false,
      assignedDev: newPrescriptionDev.trim() || activeService.leadEngineer,
      dueDate: activeService.deadline
    });

    setNewPrescriptionTitle('');
  };

  const handleAddTechTag = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && newTechTag.trim()) {
      e.preventDefault();
      const currentStack = prontuario.techStack || [];
      if (!currentStack.includes(newTechTag.trim())) {
        updateProntuarioDetails(activeService.id, {
          techStack: [...currentStack, newTechTag.trim()]
        });
      }
      setNewTechTag('');
    }
  };

  const handleRemoveTechTag = (tagToRemove: string) => {
    const currentStack = prontuario.techStack || [];
    updateProntuarioDetails(activeService.id, {
      techStack: currentStack.filter(t => t !== tagToRemove)
    });
  };

  const getTypeLabel = (type: ProntuarioEntryType) => {
    switch (type) {
      case 'deploy': return { label: 'Deploy em Produção', color: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' };
      case 'diagnostico': return { label: 'Diagnóstico & Anamnese', color: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30' };
      case 'hotfix': return { label: 'Hotfix / Correção Crítica', color: 'bg-rose-500/10 text-rose-400 border-rose-500/30' };
      case 'intervencao': return { label: 'Intervenção Técnica', color: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30' };
      case 'performance': return { label: 'Otimização de Performance', color: 'bg-amber-500/10 text-amber-400 border-amber-500/30' };
      case 'arquitetura': return { label: 'Decisão Arquitetural (ADR)', color: 'bg-purple-500/10 text-purple-400 border-purple-500/30' };
      case 'reuniao_alinhamento': return { label: 'Alinhamento com Cliente', color: 'bg-slate-700/50 text-slate-300 border-slate-600' };
      default: return { label: 'Registro Geral', color: 'bg-slate-800 text-slate-400 border-slate-700' };
    }
  };

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'urgente': return 'bg-rose-500/15 text-rose-400 border-rose-500/30';
      case 'alta': return 'bg-amber-500/15 text-amber-400 border-amber-500/30';
      case 'media': return 'bg-cyan-500/15 text-cyan-400 border-cyan-500/30';
      default: return 'bg-slate-800 text-slate-400 border-slate-700';
    }
  };

  return (
    <div className="space-y-6 pb-16">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-cyan-400 uppercase tracking-wider">
            <Stethoscope className="h-3.5 w-3.5" />
            <span>Engenharia de Software · Datechnologia Devs</span>
          </div>
          <h1 className="mt-0.5 text-2xl font-bold tracking-tight text-white flex items-center gap-2.5">
            Prontuário Técnico de Serviços & Projetos
            <span className="text-xs font-mono font-medium px-2.5 py-0.5 rounded-full bg-cyan-950 text-cyan-300 border border-cyan-800/60">
              Tech Medical Chart
            </span>
          </h1>
          <p className="text-xs text-slate-400">
            Ficha clínica do software, histórico evolutivo de deploys e correções, diagnósticos dos squads e prescrições arquiteturais
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => window.print()}
            className="flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-800 transition-colors shadow-sm"
            title="Imprimir laudo técnico do prontuário"
          >
            <Printer className="h-4 w-4 text-slate-400" />
            <span>Gerar Laudo / PDF</span>
          </button>

          <button
            onClick={() => onOpenEvolutionModal(activeService.id)}
            className="flex items-center gap-1.5 rounded-xl bg-cyan-500 px-4 py-2 text-xs font-bold text-slate-950 shadow-md shadow-cyan-500/20 hover:bg-cyan-400 transition-all active:scale-95"
          >
            <Plus className="h-4 w-4 stroke-[2.5]" />
            <span>Adicionar Evolução</span>
          </button>
        </div>
      </div>

      {/* Services Selector Pill Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-thin">
        {services.map((s) => {
          const p = getProntuario(s.id);
          const isSelected = s.id === activeService.id;
          const isHealthy = p.healthScore >= 85;

          return (
            <button
              key={s.id}
              onClick={() => setSelectedServiceId(s.id)}
              className={`flex shrink-0 items-center gap-2.5 rounded-xl border px-3.5 py-2 text-xs font-medium transition-all ${
                isSelected
                  ? 'border-cyan-500/80 bg-cyan-950/40 text-cyan-300 shadow-md shadow-cyan-950/50 ring-1 ring-cyan-500/30'
                  : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:border-slate-700 hover:text-slate-200'
              }`}
            >
              <div className="flex items-center gap-1.5">
                <span className={`h-2 w-2 rounded-full ${
                  isHealthy ? 'bg-emerald-400' : p.healthScore >= 70 ? 'bg-amber-400' : 'bg-rose-400'
                }`} />
                <span className="font-mono text-[11px] font-bold">{s.code}</span>
              </div>
              <span className="truncate max-w-[140px] text-white font-semibold">{s.client}</span>
              <span className="text-[10px] font-mono text-slate-500 bg-slate-950 px-1.5 py-0.5 rounded border border-slate-800">
                {p.healthScore}%
              </span>
            </button>
          );
        })}
      </div>

      {/* Main Clinical Card: Patient (Service/System) Overview */}
      <div className="rounded-2xl border border-slate-800 bg-slate-950/80 p-6 shadow-xl relative overflow-hidden">
        {/* Subtle background glow */}
        <div className="absolute top-0 right-0 -mt-12 -mr-12 h-48 w-48 rounded-full bg-cyan-500/5 blur-3xl pointer-events-none" />

        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
          {/* Identity & Scope */}
          <div className="space-y-3 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-bold text-cyan-400 bg-cyan-950/60 px-2 py-0.5 rounded border border-cyan-800/40">
                {activeService.code}
              </span>
              <span className="text-xs font-semibold text-slate-400">
                {activeService.client}
              </span>
              <span className="text-slate-600">·</span>
              <span className="text-xs text-slate-400">
                {activeService.category}
              </span>
              <span className="text-slate-600">·</span>
              <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded border ${
                activeService.projectStatus === 'concluido'
                  ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                  : 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20'
              }`}>
                {activeService.projectStatus}
              </span>
            </div>

            <h2 className="text-xl font-bold text-white tracking-tight">
              {activeService.title}
            </h2>

            <p className="text-xs text-slate-300 leading-relaxed max-w-3xl bg-slate-900/60 p-3 rounded-xl border border-slate-800/80">
              <strong className="text-cyan-400 font-semibold block mb-1">
                Parecer Clínico & Diagnóstico Geral do Sistema:
              </strong>
              {prontuario.clinicalSummary}
            </p>

            {/* Tech Stack Pills */}
            <div className="space-y-1.5 pt-1">
              <div className="text-[11px] font-semibold text-slate-400 flex items-center gap-1.5">
                <Layers className="h-3.5 w-3.5 text-cyan-400" />
                <span>Stack Tecnológica do Projeto:</span>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {prontuario.techStack.map((tech) => (
                  <span
                    key={tech}
                    className="group inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-900 px-2 py-0.5 text-[11px] font-mono font-medium text-slate-200 transition-colors hover:border-slate-700"
                  >
                    <span>{tech}</span>
                    <button
                      onClick={() => handleRemoveTechTag(tech)}
                      className="text-slate-500 hover:text-rose-400 ml-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                      title="Remover tecnologia"
                    >
                      ×
                    </button>
                  </span>
                ))}

                <input
                  type="text"
                  placeholder="+ Add stack (Enter)"
                  value={newTechTag}
                  onChange={(e) => setNewTechTag(e.target.value)}
                  onKeyDown={handleAddTechTag}
                  className="rounded-lg border border-dashed border-slate-700 bg-transparent px-2 py-0.5 text-[11px] text-slate-300 placeholder-slate-500 focus:border-cyan-500 focus:outline-none w-32"
                />
              </div>
            </div>

            {/* Quick Links / Environment Data */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 pt-2 text-xs">
              <div className="flex items-center gap-2 p-2 rounded-lg bg-slate-900/60 border border-slate-800/80">
                <Database className="h-4 w-4 text-cyan-400 shrink-0" />
                <div className="min-w-0">
                  <div className="text-[10px] text-slate-500">Banco de Dados</div>
                  <div className="text-slate-200 font-medium truncate">{prontuario.databaseEngine || 'PostgreSQL'}</div>
                </div>
              </div>

              <div className="flex items-center gap-2 p-2 rounded-lg bg-slate-900/60 border border-slate-800/80">
                <Server className="h-4 w-4 text-indigo-400 shrink-0" />
                <div className="min-w-0">
                  <div className="text-[10px] text-slate-500">Hospedagem & Cloud</div>
                  <div className="text-slate-200 font-medium truncate">{prontuario.cloudProvider || 'AWS / OCI'}</div>
                </div>
              </div>

              <div className="flex items-center gap-2 p-2 rounded-lg bg-slate-900/60 border border-slate-800/80">
                <Users className="h-4 w-4 text-emerald-400 shrink-0" />
                <div className="min-w-0">
                  <div className="text-[10px] text-slate-500">Squad Responsável</div>
                  <div className="text-slate-200 font-medium truncate">{activeService.leadEngineer}</div>
                </div>
              </div>
            </div>

            {/* Repo & Staging URLs */}
            <div className="flex flex-wrap items-center gap-3 pt-1 text-xs">
              {prontuario.repositoryUrl && (
                <a
                  href={prontuario.repositoryUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 text-cyan-400 hover:text-cyan-300 transition-colors"
                >
                  <GitBranch className="h-3.5 w-3.5" />
                  <span>Repositório do Código</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              )}

              {prontuario.stagingUrl && (
                <a
                  href={prontuario.stagingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 text-slate-400 hover:text-slate-200 transition-colors"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span>Ambiente Staging / Homologação</span>
                </a>
              )}

              {prontuario.productionUrl && (
                <a
                  href={prontuario.productionUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 text-emerald-400 hover:text-emerald-300 transition-colors"
                >
                  <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span>URL Produção Ativa</span>
                </a>
              )}
            </div>
          </div>

          {/* Health Vital Signs Gauge */}
          <div className="w-full lg:w-72 shrink-0 rounded-xl border border-slate-800 bg-slate-900/80 p-4 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-white uppercase tracking-wider">
                <Activity className="h-4 w-4 text-cyan-400" />
                <span>Sinais Vitais Tech</span>
              </div>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${
                prontuario.healthScore >= 85
                  ? 'bg-emerald-500/15 text-emerald-400'
                  : prontuario.healthScore >= 70
                  ? 'bg-amber-500/15 text-amber-400'
                  : 'bg-rose-500/15 text-rose-400'
              }`}>
                {prontuario.healthStatus === 'estavel' ? 'Estável' : prontuario.healthStatus === 'atencao' ? 'Em Atenção' : 'Crítico'}
              </span>
            </div>

            {/* Score */}
            <div>
              <div className="flex items-baseline justify-between">
                <span className="text-xs text-slate-400">Score de Saúde do Projeto</span>
                <span className="text-2xl font-bold font-mono text-white">{prontuario.healthScore}<span className="text-xs text-slate-500">/100</span></span>
              </div>
              <div className="mt-1.5 h-2 w-full rounded-full bg-slate-950 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    prontuario.healthScore >= 85
                      ? 'bg-gradient-to-r from-emerald-500 to-cyan-400'
                      : prontuario.healthScore >= 70
                      ? 'bg-gradient-to-r from-amber-500 to-yellow-400'
                      : 'bg-gradient-to-r from-rose-500 to-red-400'
                  }`}
                  style={{ width: `${prontuario.healthScore}%` }}
                />
              </div>
            </div>

            {/* Test Coverage & Debt */}
            <div className="grid grid-cols-2 gap-2 text-xs pt-1 border-t border-slate-800">
              <div>
                <span className="text-[10px] text-slate-400 block">Cobertura Testes</span>
                <span className="font-mono font-bold text-emerald-400 text-sm">
                  {prontuario.testCoveragePercent || 85}%
                </span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block">Débito Técnico</span>
                <span className={`font-semibold text-xs capitalize ${
                  prontuario.technicalDebtLevel === 'baixo'
                    ? 'text-emerald-400'
                    : prontuario.technicalDebtLevel === 'moderado'
                    ? 'text-amber-400'
                    : 'text-rose-400'
                }`}>
                  {prontuario.technicalDebtLevel}
                </span>
              </div>
            </div>

            {/* Project Financial Hours Gauge */}
            <div className="pt-2 border-t border-slate-800 text-xs space-y-1.5">
              <div className="flex justify-between text-slate-400 text-[11px]">
                <span>Horas Dev Gastas</span>
                <span className="font-mono text-white font-semibold">
                  {activeService.actualHours}h <span className="text-slate-500">/ {activeService.estimatedHours}h</span>
                </span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-slate-950 overflow-hidden">
                <div
                  className={`h-full rounded-full ${
                    activeService.actualHours > activeService.estimatedHours
                      ? 'bg-rose-500'
                      : 'bg-cyan-400'
                  }`}
                  style={{ width: `${Math.min(100, (activeService.actualHours / activeService.estimatedHours) * 100)}%` }}
                />
              </div>
              <div className="flex justify-between text-[10px] text-slate-500">
                <span>Valor Contratado: {formatCurrency(activeService.grossValue)}</span>
                <span>Lucro: {formatCurrency(activeService.grossValue - activeService.costAttributed - (activeService.grossValue * (activeService.taxRate / 100)))}</span>
              </div>
            </div>

            <div className="text-[10px] text-slate-500 text-right">
              Último exame/intervenção: {formatDate(prontuario.lastExamDate || activeService.startDate)}
            </div>
          </div>
        </div>
      </div>

      {/* Tabs navigation: Evolutions vs Prescriptions vs Architecture Anamnese */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
        <button
          onClick={() => setActiveTab('evolutions')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'evolutions'
              ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
              : 'text-slate-400 hover:bg-slate-900 hover:text-white'
          }`}
        >
          <Activity className="h-3.5 w-3.5" />
          <span>Evoluções & Histórico Clínico ({prontuario.evolutions?.length || 0})</span>
        </button>

        <button
          onClick={() => setActiveTab('prescriptions')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'prescriptions'
              ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
              : 'text-slate-400 hover:bg-slate-900 hover:text-white'
          }`}
        >
          <ShieldCheck className="h-3.5 w-3.5" />
          <span>Prescrições Técnicas ({prontuario.prescriptions?.length || 0})</span>
        </button>

        <button
          onClick={() => setActiveTab('anamnese')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'anamnese'
              ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
              : 'text-slate-400 hover:bg-slate-900 hover:text-white'
          }`}
        >
          <FileCode2 className="h-3.5 w-3.5" />
          <span>Ficha Técnica & Anamnese</span>
        </button>
      </div>

      {/* TAB 1: Evoluções do Prontuário (Timeline) */}
      {activeTab === 'evolutions' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <span>Linha do Tempo de Intervenções e Evoluções</span>
              <span className="text-[10px] font-mono text-slate-500">
                (Ordenadas da mais recente para a mais antiga)
              </span>
            </h3>

            <button
              onClick={() => onOpenEvolutionModal(activeService.id)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-cyan-500/30 bg-cyan-950/30 text-cyan-300 text-xs font-semibold hover:bg-cyan-900/40 transition-colors"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Registrar Nova Intervenção</span>
            </button>
          </div>

          <div className="space-y-3">
            {(!prontuario.evolutions || prontuario.evolutions.length === 0) ? (
              <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-8 text-center text-slate-500 text-xs">
                Nenhuma evolução registrada para este serviço ainda. Clique em "Adicionar Evolução" acima para fazer o primeiro registro clínico do dev!
              </div>
            ) : (
              prontuario.evolutions.map((evo) => {
                const typeInfo = getTypeLabel(evo.type);
                return (
                  <div
                    key={evo.id}
                    className="rounded-xl border border-slate-800 bg-slate-900/50 p-4 transition-all hover:border-slate-700/80 shadow-sm space-y-3"
                  >
                    {/* Top Row */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/80 pb-2.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${typeInfo.color}`}>
                          {typeInfo.label}
                        </span>

                        <span className="text-xs font-bold text-white">
                          {evo.title}
                        </span>

                        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded ${
                          evo.healthImpact === 'positivo'
                            ? 'bg-emerald-950/80 text-emerald-400 border border-emerald-800/60'
                            : evo.healthImpact === 'alerta'
                            ? 'bg-amber-950/80 text-amber-400 border border-amber-800/60'
                            : 'bg-cyan-950/80 text-cyan-400 border border-cyan-800/60'
                        }`}>
                          Impacto: {evo.healthImpact.toUpperCase()}
                        </span>
                      </div>

                      <div className="flex items-center gap-3 text-xs text-slate-400">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5 text-slate-500" />
                          {formatDate(evo.date)}
                        </span>

                        {evo.hoursSpent > 0 && (
                          <span className="flex items-center gap-1 font-mono font-semibold text-cyan-300 bg-cyan-950/40 px-2 py-0.5 rounded border border-cyan-800/40">
                            <Clock className="h-3 w-3 text-cyan-400" />
                            {evo.hoursSpent}h
                          </span>
                        )}

                        <button
                          onClick={() => {
                            if (window.confirm('Deseja excluir esta entrada do prontuário?')) {
                              deleteProntuarioEvolution(activeService.id, evo.id);
                            }
                          }}
                          className="text-slate-500 hover:text-rose-400 transition-colors p-1"
                          title="Excluir entrada"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Author & Commit */}
                    <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
                      <div>
                        Dev: <strong className="text-slate-200">{evo.author}</strong>
                      </div>

                      {evo.commitOrPr && (
                        <div className="flex items-center gap-1 font-mono text-[11px] text-cyan-400 bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                          <GitCommit className="h-3 w-3 text-cyan-400" />
                          <span>{evo.commitOrPr}</span>
                        </div>
                      )}
                    </div>

                    {/* Description / Diagnosis */}
                    <div className="text-xs text-slate-300 leading-relaxed bg-slate-950/60 p-3 rounded-lg border border-slate-800/80">
                      <div className="text-[11px] font-semibold text-slate-400 mb-1">Diagnóstico / O que foi identificado:</div>
                      {evo.description}
                    </div>

                    {/* Action Taken */}
                    {evo.actionTaken && (
                      <div className="text-xs text-slate-300 leading-relaxed bg-slate-950/40 p-3 rounded-lg border border-slate-800/60">
                        <div className="text-[11px] font-semibold text-emerald-400 mb-1 flex items-center gap-1">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>Intervenção Executada / Tratamento Aplicado:</span>
                        </div>
                        {evo.actionTaken}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* TAB 2: Prescrições Técnicas */}
      {activeTab === 'prescriptions' && (
        <div className="space-y-6">
          {/* Add Prescription Box */}
          <form onSubmit={handleAddPrescription} className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-3">
            <div className="text-xs font-bold text-white flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-cyan-400" />
              <span>Emitir Nova Prescrição Técnica / Orientação para o Squad</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-2.5 text-xs">
              <div className="md:col-span-2">
                <input
                  type="text"
                  placeholder="Título da prescrição (ex: Criar réplica de leitura no RDS, Rodar auditoria SonarQube...)"
                  value={newPrescriptionTitle}
                  onChange={(e) => setNewPrescriptionTitle(e.target.value)}
                  className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
                  required
                />
              </div>

              <div>
                <select
                  value={newPrescriptionCategory}
                  onChange={(e: any) => setNewPrescriptionCategory(e.target.value)}
                  className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-slate-200 focus:border-cyan-500 focus:outline-none"
                >
                  <option value="performance">Performance & Cache</option>
                  <option value="seguranca">Segurança & Hardening</option>
                  <option value="infra">Infraestrutura & CI/CD</option>
                  <option value="refatoracao">Refatoração de Código</option>
                  <option value="documentacao">Documentação & ADRs</option>
                </select>
              </div>

              <div className="flex gap-2">
                <select
                  value={newPrescriptionPriority}
                  onChange={(e: any) => setNewPrescriptionPriority(e.target.value)}
                  className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-slate-200 focus:border-cyan-500 focus:outline-none"
                >
                  <option value="urgente">Urgente</option>
                  <option value="alta">Alta</option>
                  <option value="media">Média</option>
                  <option value="baixa">Baixa</option>
                </select>

                <button
                  type="submit"
                  className="shrink-0 px-3 py-2 rounded-lg bg-cyan-500 text-slate-950 font-bold hover:bg-cyan-400 transition-colors shadow-sm"
                >
                  Prescrever
                </button>
              </div>
            </div>
          </form>

          {/* Prescriptions List */}
          <div className="rounded-xl border border-slate-800 bg-slate-950 overflow-hidden shadow-md">
            <div className="px-4 py-3 border-b border-slate-800 bg-slate-900/60 flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-300">Prescrições Ativas & Histórico de Aplicações</span>
              <span className="text-[11px] text-slate-500">
                {prontuario.prescriptions?.filter(p => p.completed).length || 0} de {prontuario.prescriptions?.length || 0} tratadas
              </span>
            </div>

            <div className="divide-y divide-slate-800/60">
              {(!prontuario.prescriptions || prontuario.prescriptions.length === 0) ? (
                <div className="p-8 text-center text-slate-500 text-xs">
                  Nenhuma prescrição técnica cadastrada ainda.
                </div>
              ) : (
                prontuario.prescriptions.map((prx) => {
                  const priorityClass = getPriorityBadge(prx.priority);

                  return (
                    <div
                      key={prx.id}
                      className={`flex items-center justify-between px-4 py-3 transition-colors ${
                        prx.completed ? 'bg-slate-900/20 opacity-60' : 'hover:bg-slate-900/40'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => toggleProntuarioPrescription(activeService.id, prx.id)}
                          className="text-slate-400 hover:text-cyan-400 transition-colors"
                        >
                          {prx.completed ? (
                            <CheckSquare className="h-4 w-4 text-emerald-400" />
                          ) : (
                            <Square className="h-4 w-4 text-slate-500" />
                          )}
                        </button>

                        <div>
                          <div className={`text-xs font-medium ${prx.completed ? 'line-through text-slate-500' : 'text-slate-200'}`}>
                            {prx.title}
                          </div>
                          <div className="flex items-center gap-2 mt-0.5 text-[10px] text-slate-500">
                            <span className="capitalize">{prx.category}</span>
                            <span>·</span>
                            <span>Dev: {prx.assignedDev || activeService.leadEngineer}</span>
                            {prx.dueDate && (
                              <>
                                <span>·</span>
                                <span>Prazo: {formatDate(prx.dueDate)}</span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded border uppercase ${priorityClass}`}>
                          {prx.priority}
                        </span>

                        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded ${
                          prx.completed ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' : 'bg-slate-900 text-slate-400 border border-slate-800'
                        }`}>
                          {prx.completed ? 'Concluída' : 'Pendente'}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: Ficha Técnica & Anamnese */}
      {activeTab === 'anamnese' && (
        <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-6 space-y-6">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <FileCode2 className="h-4 w-4 text-cyan-400" />
              <span>Anamnese Técnica de Engenharia</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Parâmetros e configurações arquiteturais registradas pela squad para este serviço
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="space-y-1.5">
              <label className="text-slate-400 font-semibold block">URL do Repositório Git</label>
              <input
                type="text"
                value={prontuario.repositoryUrl || ''}
                onChange={(e) => updateProntuarioDetails(activeService.id, { repositoryUrl: e.target.value })}
                placeholder="https://github.com/datechnologia/..."
                className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-white font-mono focus:border-cyan-500 focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-slate-400 font-semibold block">Engine de Banco de Dados</label>
              <input
                type="text"
                value={prontuario.databaseEngine || ''}
                onChange={(e) => updateProntuarioDetails(activeService.id, { databaseEngine: e.target.value })}
                placeholder="Ex: PostgreSQL 16 + Redis Cluster"
                className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-white focus:border-cyan-500 focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-slate-400 font-semibold block">Provedor de Nuvem & Região</label>
              <input
                type="text"
                value={prontuario.cloudProvider || ''}
                onChange={(e) => updateProntuarioDetails(activeService.id, { cloudProvider: e.target.value })}
                placeholder="Ex: AWS sa-east-1 (São Paulo) / GCP / OCI"
                className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-white focus:border-cyan-500 focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-slate-400 font-semibold block">Nível de Débito Técnico Diagnosticado</label>
              <select
                value={prontuario.technicalDebtLevel}
                onChange={(e: any) => updateProntuarioDetails(activeService.id, { technicalDebtLevel: e.target.value })}
                className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-white focus:border-cyan-500 focus:outline-none"
              >
                <option value="baixo">Baixo (Arquitetura limpa e testes atualizados)</option>
                <option value="moderado">Moderado (Necessita refatorações pontuais)</option>
                <option value="alto">Alto (Requer plano emergencial de mitigação)</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-slate-400 font-semibold block">Score Geral de Saúde (0 a 100%)</label>
              <input
                type="number"
                min="0"
                max="100"
                value={prontuario.healthScore}
                onChange={(e) => updateProntuarioDetails(activeService.id, { healthScore: Number(e.target.value) || 0 })}
                className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-white font-mono focus:border-cyan-500 focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-slate-400 font-semibold block">Cobertura Estimada de Testes (%)</label>
              <input
                type="number"
                min="0"
                max="100"
                value={prontuario.testCoveragePercent || 85}
                onChange={(e) => updateProntuarioDetails(activeService.id, { testCoveragePercent: Number(e.target.value) || 0 })}
                className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-white font-mono focus:border-cyan-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-slate-400 font-semibold block text-xs">Resumo Clínico & Parecer Arquitetural Contínuo</label>
            <textarea
              rows={3}
              value={prontuario.clinicalSummary}
              onChange={(e) => updateProntuarioDetails(activeService.id, { clinicalSummary: e.target.value })}
              className="w-full rounded-lg border border-slate-800 bg-slate-950 p-3 text-xs text-white focus:border-cyan-500 focus:outline-none"
            />
          </div>
        </div>
      )}
    </div>
  );
};
