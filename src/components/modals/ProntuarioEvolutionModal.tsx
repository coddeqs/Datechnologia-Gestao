import React, { useState } from 'react';
import { 
  X, 
  Stethoscope, 
  CheckCircle2, 
  AlertTriangle, 
  Clock, 
  GitCommit, 
  User, 
  Layers, 
  Save, 
  FileCode2 
} from 'lucide-react';
import { useData } from '../../context/DataContext';
import { ProntuarioEntryType } from '../../types';

interface ProntuarioEvolutionModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultServiceId?: string;
}

export const ProntuarioEvolutionModal: React.FC<ProntuarioEvolutionModalProps> = ({
  isOpen,
  onClose,
  defaultServiceId
}) => {
  const { services, addProntuarioEvolution } = useData();

  const [serviceId, setServiceId] = useState<string>(defaultServiceId || services[0]?.id || '');
  const [author, setAuthor] = useState<string>('Lucas Mendes (Tech Lead)');
  const [type, setType] = useState<ProntuarioEntryType>('intervencao');
  const [title, setTitle] = useState<string>('');
  const [date, setDate] = useState<string>(new Date().toISOString().slice(0, 10));
  const [hoursSpent, setHoursSpent] = useState<number>(2.5);
  const [healthImpact, setHealthImpact] = useState<'positivo' | 'neutro' | 'alerta'>('positivo');
  const [description, setDescription] = useState<string>('');
  const [actionTaken, setActionTaken] = useState<string>('');
  const [commitOrPr, setCommitOrPr] = useState<string>('');

  // Sync if defaultServiceId changes
  React.useEffect(() => {
    if (defaultServiceId) {
      setServiceId(defaultServiceId);
    } else if (services[0]?.id && !serviceId) {
      setServiceId(services[0].id);
    }
  }, [defaultServiceId, services]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!serviceId || !title.trim() || !description.trim()) {
      alert('Por favor, preencha os campos obrigatórios (Serviço, Título e Diagnóstico/Descrição).');
      return;
    }

    addProntuarioEvolution(serviceId, {
      author,
      type,
      title: title.trim(),
      date,
      hoursSpent: Number(hoursSpent) || 0,
      healthImpact,
      description: description.trim(),
      actionTaken: actionTaken.trim() || 'Ação registrada no fluxo do projeto.',
      commitOrPr: commitOrPr.trim() || undefined,
    });

    // Reset and close
    setTitle('');
    setDescription('');
    setActionTaken('');
    setCommitOrPr('');
    onClose();
  };

  const selectedService = services.find(s => s.id === serviceId);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="w-full max-w-2xl rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4 bg-slate-950/50">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
              <Stethoscope className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                Nova Evolução no Prontuário Técnico
                <span className="text-[10px] font-mono font-medium px-2 py-0.5 rounded bg-cyan-950 text-cyan-400 border border-cyan-800/60">
                  DEV LOG
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Registro clínico de intervenção, diagnóstico, refatoração ou deploy em serviço da Datechnologia
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto flex-1 text-xs">
          {/* Service Selector */}
          <div>
            <label className="block font-semibold text-slate-300 mb-1.5">
              Serviço / Projeto Prestado *
            </label>
            <select
              value={serviceId}
              onChange={(e) => setServiceId(e.target.value)}
              className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-white focus:border-cyan-500 focus:outline-none"
              required
            >
              {services.map((s) => (
                <option key={s.id} value={s.id}>
                  [{s.code}] {s.client} - {s.title}
                </option>
              ))}
            </select>
            {selectedService && (
              <div className="mt-1 text-[11px] text-slate-500 flex items-center gap-2">
                <span>Engenheiro Lead: <strong className="text-slate-400">{selectedService.leadEngineer}</strong></span>
                <span>·</span>
                <span>Horas: {selectedService.actualHours}h gastas de {selectedService.estimatedHours}h estimadas</span>
              </div>
            )}
          </div>

          {/* Grid: Type & Date & Dev */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-semibold text-slate-300 mb-1">
                Tipo de Evolução *
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as ProntuarioEntryType)}
                className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-1.5 text-slate-200 focus:border-cyan-500 focus:outline-none"
              >
                <option value="intervencao">Intervenção / Desenvolvimento</option>
                <option value="diagnostico">Diagnóstico / Anamnese</option>
                <option value="deploy">Deploy / Release em Produção</option>
                <option value="hotfix">Hotfix / Correção de Bug</option>
                <option value="performance">Otimização de Performance</option>
                <option value="arquitetura">Decisão de Arquitetura (ADR)</option>
                <option value="reuniao_alinhamento">Alinhamento Técnico com Cliente</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-300 mb-1">
                Dev Responsável *
              </label>
              <input
                type="text"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="Ex: Lucas Mendes (Tech Lead)"
                className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-1.5 text-slate-200 focus:border-cyan-500 focus:outline-none"
                required
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-300 mb-1">
                Data do Registro *
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-1.5 text-slate-200 focus:border-cyan-500 focus:outline-none"
                required
              />
            </div>
          </div>

          {/* Title */}
          <div>
            <label className="block font-semibold text-slate-300 mb-1">
              Título da Evolução / Parecer Clínico do Dev *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex: Refatoração da Camada de Autenticação JWT e Otimização de Pool do Postgres"
              className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-slate-200 placeholder-slate-600 focus:border-cyan-500 focus:outline-none text-xs"
              required
            />
          </div>

          {/* Hours & Health Impact */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-300 mb-1">
                Tempo Investido (Horas)
              </label>
              <div className="relative">
                <Clock className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-500" />
                <input
                  type="number"
                  step="0.5"
                  min="0"
                  value={hoursSpent}
                  onChange={(e) => setHoursSpent(parseFloat(e.target.value) || 0)}
                  className="w-full rounded-lg border border-slate-800 bg-slate-950 py-1.5 pl-9 pr-3 text-slate-200 font-mono focus:border-cyan-500 focus:outline-none"
                />
              </div>
              <p className="mt-1 text-[10px] text-slate-500">
                Será adicionado automaticamente ao cômputo de horas reais do projeto.
              </p>
            </div>

            <div>
              <label className="block font-semibold text-slate-300 mb-1">
                Impacto na Saúde do Sistema
              </label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setHealthImpact('positivo')}
                  className={`py-1.5 rounded-lg border text-center transition-all ${
                    healthImpact === 'positivo'
                      ? 'border-emerald-500 bg-emerald-950/40 text-emerald-400 font-bold'
                      : 'border-slate-800 bg-slate-950 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  Positivo
                </button>
                <button
                  type="button"
                  onClick={() => setHealthImpact('neutro')}
                  className={`py-1.5 rounded-lg border text-center transition-all ${
                    healthImpact === 'neutro'
                      ? 'border-cyan-500 bg-cyan-950/40 text-cyan-400 font-bold'
                      : 'border-slate-800 bg-slate-950 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  Neutro
                </button>
                <button
                  type="button"
                  onClick={() => setHealthImpact('alerta')}
                  className={`py-1.5 rounded-lg border text-center transition-all ${
                    healthImpact === 'alerta'
                      ? 'border-amber-500 bg-amber-950/40 text-amber-400 font-bold'
                      : 'border-slate-800 bg-slate-950 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  Atenção
                </button>
              </div>
            </div>
          </div>

          {/* Description / Diagnosis */}
          <div>
            <label className="block font-semibold text-slate-300 mb-1">
              Diagnóstico / Sintomas / Contexto Técnico Encontrado *
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Descreva o que foi identificado no código, infraestrutura, logs ou na arquitetura do cliente..."
              className="w-full rounded-lg border border-slate-800 bg-slate-950 p-2.5 text-slate-200 placeholder-slate-600 focus:border-cyan-500 focus:outline-none"
              required
            />
          </div>

          {/* Action Taken */}
          <div>
            <label className="block font-semibold text-slate-300 mb-1">
              Tratamento / Intervenção Realizada (Ação do Dev)
            </label>
            <textarea
              rows={2}
              value={actionTaken}
              onChange={(e) => setActionTaken(e.target.value)}
              placeholder="Ex: Criado índice composto no PostgreSQL, atualizado pool connection do Prisma e configurado circuit breaker no gateway."
              className="w-full rounded-lg border border-slate-800 bg-slate-950 p-2.5 text-slate-200 placeholder-slate-600 focus:border-cyan-500 focus:outline-none"
            />
          </div>

          {/* Commit / PR / Ref */}
          <div>
            <label className="block font-semibold text-slate-300 mb-1">
              Referência Git / Pull Request / Hash de Commit (Opcional)
            </label>
            <div className="relative">
              <GitCommit className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-500" />
              <input
                type="text"
                value={commitOrPr}
                onChange={(e) => setCommitOrPr(e.target.value)}
                placeholder="Ex: PR #42 ou commit 8a1b2c4 ou release v2.4.0"
                className="w-full rounded-lg border border-slate-800 bg-slate-950 py-1.5 pl-9 pr-3 text-slate-200 font-mono focus:border-cyan-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Buttons */}
          <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-800 bg-slate-950 text-slate-300 hover:bg-slate-800 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-cyan-500 text-slate-950 font-bold hover:bg-cyan-400 shadow-md shadow-cyan-500/20 transition-all"
            >
              <Save className="h-4 w-4" />
              <span>Salvar no Prontuário</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
