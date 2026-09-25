import React, { useState, useEffect } from 'react';
import { X, Briefcase } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { ServiceContract, ServiceCategory, PaymentStatus, ProjectStatus } from '../../types';

interface ServiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  serviceToEdit?: ServiceContract;
}

export const ServiceModal: React.FC<ServiceModalProps> = ({ isOpen, onClose, serviceToEdit }) => {
  const { addService, updateService, clients } = useData();

  const [formData, setFormData] = useState({
    code: 'DAT-' + new Date().getFullYear() + '-' + String(Math.floor(Math.random() * 900) + 100),
    client: clients[0]?.name || 'Fintech NovaEra',
    title: '',
    category: 'Desenvolvimento Web/App' as ServiceCategory,
    grossValue: 35000,
    taxRate: 6.0,
    costAttributed: 9000,
    estimatedHours: 120,
    actualHours: 0,
    startDate: new Date().toISOString().slice(0, 10),
    deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
    paymentStatus: 'pendente' as PaymentStatus,
    projectStatus: 'em_andamento' as ProjectStatus,
    leadEngineer: 'Lucas Mendes (Tech Lead)',
    notes: '',
  });

  useEffect(() => {
    if (serviceToEdit) {
      setFormData({
        code: serviceToEdit.code,
        client: serviceToEdit.client,
        title: serviceToEdit.title,
        category: serviceToEdit.category,
        grossValue: serviceToEdit.grossValue,
        taxRate: serviceToEdit.taxRate,
        costAttributed: serviceToEdit.costAttributed,
        estimatedHours: serviceToEdit.estimatedHours,
        actualHours: serviceToEdit.actualHours,
        startDate: serviceToEdit.startDate,
        deadline: serviceToEdit.deadline,
        paymentStatus: serviceToEdit.paymentStatus,
        projectStatus: serviceToEdit.projectStatus,
        leadEngineer: serviceToEdit.leadEngineer,
        notes: serviceToEdit.notes,
      });
    } else {
      setFormData({
        code: 'DAT-' + new Date().getFullYear() + '-' + String(Math.floor(Math.random() * 900) + 100),
        client: clients[0]?.name || 'Fintech NovaEra',
        title: '',
        category: 'Desenvolvimento Web/App',
        grossValue: 35000,
        taxRate: 6.0,
        costAttributed: 9000,
        estimatedHours: 120,
        actualHours: 0,
        startDate: new Date().toISOString().slice(0, 10),
        deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
        paymentStatus: 'pendente',
        projectStatus: 'em_andamento',
        leadEngineer: 'Lucas Mendes (Tech Lead)',
        notes: '',
      });
    }
  }, [serviceToEdit, isOpen, clients]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim()) return;

    if (serviceToEdit) {
      updateService(serviceToEdit.id, formData);
    } else {
      addService(formData);
    }
    onClose();
  };

  const netProfit = formData.grossValue - formData.costAttributed - (formData.grossValue * (formData.taxRate / 100));
  const margin = formData.grossValue > 0 ? (netProfit / formData.grossValue) * 100 : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="w-full max-w-2xl rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl space-y-5 my-8">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-cyan-500/10 text-cyan-400">
              <Briefcase className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                {serviceToEdit ? 'Editar Serviço / Contrato' : 'Cadastrar Novo Serviço'}
              </h3>
              <p className="text-xs text-slate-400">Datechnologia Ledger Financeiro</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-white">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          {/* Code & Title */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="text-slate-400">Código do Contrato</label>
              <input
                type="text"
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 p-2 font-mono text-cyan-400 focus:border-cyan-500 focus:outline-none"
                required
              />
            </div>
            <div className="sm:col-span-2">
              <label className="text-slate-400">Título / Escopo do Projeto</label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="Ex: Arquitetura de Microserviços e Gateway"
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white focus:border-cyan-500 focus:outline-none"
                required
              />
            </div>
          </div>

          {/* Client & Category */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-slate-400">Cliente</label>
              <input
                type="text"
                list="clients-list"
                value={formData.client}
                onChange={(e) => setFormData({ ...formData, client: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white focus:border-cyan-500 focus:outline-none"
                required
              />
              <datalist id="clients-list">
                {clients.map(c => <option key={c.id} value={c.name} />)}
              </datalist>
            </div>

            <div>
              <label className="text-slate-400">Categoria Técnica</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value as ServiceCategory })}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white focus:border-cyan-500 focus:outline-none"
              >
                <option value="Desenvolvimento Web/App">Desenvolvimento Web/App</option>
                <option value="Cloud & DevOps">Cloud & DevOps</option>
                <option value="Inteligência Artificial">Inteligência Artificial</option>
                <option value="Cybersecurity & Infra">Cybersecurity & Infra</option>
                <option value="Consultoria & UI/UX">Consultoria & UI/UX</option>
                <option value="Suporte & Manutenção">Suporte & Manutenção</option>
              </select>
            </div>
          </div>

          {/* Values, Tax & Costs */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="text-slate-400">Valor Bruto (R$)</label>
              <input
                type="number"
                step="0.01"
                value={formData.grossValue}
                onChange={(e) => setFormData({ ...formData, grossValue: parseFloat(e.target.value) || 0 })}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 p-2 font-mono text-white focus:border-cyan-500 focus:outline-none"
                required
              />
            </div>

            <div>
              <label className="text-slate-400">Custo Direto Alocado (R$)</label>
              <input
                type="number"
                step="0.01"
                value={formData.costAttributed}
                onChange={(e) => setFormData({ ...formData, costAttributed: parseFloat(e.target.value) || 0 })}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 p-2 font-mono text-rose-400 focus:border-cyan-500 focus:outline-none"
                required
              />
            </div>

            <div>
              <label className="text-slate-400">Alíquota Imposto (%)</label>
              <input
                type="number"
                step="0.1"
                value={formData.taxRate}
                onChange={(e) => setFormData({ ...formData, taxRate: parseFloat(e.target.value) || 0 })}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 p-2 font-mono text-white focus:border-cyan-500 focus:outline-none"
                required
              />
            </div>
          </div>

          {/* Real-time Profit Preview Box */}
          <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 flex items-center justify-between">
            <span className="text-slate-400">Margem e Lucro Estimados:</span>
            <div className="flex items-center gap-3 font-mono">
              <span className="text-cyan-400 font-semibold">{margin.toFixed(1)}% margem</span>
              <span className="text-emerald-400 font-bold">R$ {netProfit.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
            </div>
          </div>

          {/* Dates & Hours */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="text-slate-400">Horas Estimadas</label>
              <input
                type="number"
                value={formData.estimatedHours}
                onChange={(e) => setFormData({ ...formData, estimatedHours: parseInt(e.target.value, 10) || 0 })}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 p-2 font-mono text-white focus:border-cyan-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="text-slate-400">Horas Realizadas</label>
              <input
                type="number"
                value={formData.actualHours}
                onChange={(e) => setFormData({ ...formData, actualHours: parseInt(e.target.value, 10) || 0 })}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 p-2 font-mono text-white focus:border-cyan-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="text-slate-400">Data Início</label>
              <input
                type="date"
                value={formData.startDate}
                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white focus:border-cyan-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="text-slate-400">Prazo de Entrega</label>
              <input
                type="date"
                value={formData.deadline}
                onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white focus:border-cyan-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Statuses & Lead Engineer */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="text-slate-400">Status de Pagamento</label>
              <select
                value={formData.paymentStatus}
                onChange={(e) => setFormData({ ...formData, paymentStatus: e.target.value as PaymentStatus })}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white focus:border-cyan-500 focus:outline-none"
              >
                <option value="pago">Pago</option>
                <option value="em_faturamento">Em Faturamento</option>
                <option value="pendente">Pendente</option>
                <option value="atrasado">Atrasado</option>
              </select>
            </div>

            <div>
              <label className="text-slate-400">Status do Projeto</label>
              <select
                value={formData.projectStatus}
                onChange={(e) => setFormData({ ...formData, projectStatus: e.target.value as ProjectStatus })}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white focus:border-cyan-500 focus:outline-none"
              >
                <option value="planejamento">Planejamento</option>
                <option value="em_andamento">Em Andamento</option>
                <option value="em_revisao">Em Revisão</option>
                <option value="concluido">Concluído</option>
                <option value="pausado">Pausado</option>
              </select>
            </div>

            <div>
              <label className="text-slate-400">Responsável Técnico</label>
              <input
                type="text"
                value={formData.leadEngineer}
                onChange={(e) => setFormData({ ...formData, leadEngineer: e.target.value })}
                placeholder="Ex: Lucas Mendes"
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white focus:border-cyan-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="text-slate-400">Observações Técnicas / Arquitetura</label>
            <textarea
              rows={2}
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder="Detalhes sobre a entrega, infraestrutura ou SLA..."
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white focus:border-cyan-500 focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-xs font-medium text-slate-400 hover:text-white"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg bg-cyan-500 text-xs font-semibold text-slate-950 hover:bg-cyan-400 shadow-md"
            >
              {serviceToEdit ? 'Salvar Alterações' : 'Cadastrar Serviço'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
