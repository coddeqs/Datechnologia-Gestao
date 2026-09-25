import React, { useState, useEffect } from 'react';
import { X, Calendar, Plus, Trash2 } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { ProjectMilestone } from '../../types';

interface MilestoneModalProps {
  isOpen: boolean;
  onClose: () => void;
  milestoneToEdit?: ProjectMilestone;
}

export const MilestoneModal: React.FC<MilestoneModalProps> = ({ isOpen, onClose, milestoneToEdit }) => {
  const { addMilestone, updateMilestone, services, clients } = useData();

  const [formData, setFormData] = useState({
    serviceId: services[0]?.id || '',
    title: '',
    client: clients[0]?.name || 'Fintech NovaEra',
    phase: 'Fase de Desenvolvimento',
    startDate: new Date().toISOString().slice(0, 10),
    endDate: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
    progress: 0,
    status: 'em_dia' as 'em_dia' | 'atencao' | 'atrasado' | 'concluido',
    responsible: 'Lucas Mendes',
    deliverables: ['Módulo de APIs', 'Testes de integração homologados'],
  });

  const [newDeliverable, setNewDeliverable] = useState('');

  useEffect(() => {
    if (milestoneToEdit) {
      setFormData({
        serviceId: milestoneToEdit.serviceId,
        title: milestoneToEdit.title,
        client: milestoneToEdit.client,
        phase: milestoneToEdit.phase,
        startDate: milestoneToEdit.startDate,
        endDate: milestoneToEdit.endDate,
        progress: milestoneToEdit.progress,
        status: milestoneToEdit.status,
        responsible: milestoneToEdit.responsible,
        deliverables: milestoneToEdit.deliverables,
      });
    } else {
      setFormData({
        serviceId: services[0]?.id || '',
        title: '',
        client: clients[0]?.name || 'Fintech NovaEra',
        phase: 'Fase de Desenvolvimento',
        startDate: new Date().toISOString().slice(0, 10),
        endDate: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
        progress: 0,
        status: 'em_dia',
        responsible: 'Lucas Mendes',
        deliverables: ['Módulo de APIs', 'Testes de integração homologados'],
      });
    }
  }, [milestoneToEdit, isOpen, services, clients]);

  if (!isOpen) return null;

  const handleAddDeliverable = () => {
    if (!newDeliverable.trim()) return;
    setFormData(prev => ({
      ...prev,
      deliverables: [...prev.deliverables, newDeliverable.trim()]
    }));
    setNewDeliverable('');
  };

  const handleRemoveDeliverable = (idx: number) => {
    setFormData(prev => ({
      ...prev,
      deliverables: prev.deliverables.filter((_, i) => i !== idx)
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim()) return;

    if (milestoneToEdit) {
      updateMilestone(milestoneToEdit.id, formData);
    } else {
      addMilestone(formData);
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="w-full max-w-xl rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl space-y-5 my-8">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-cyan-500/10 text-cyan-400">
              <Calendar className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                {milestoneToEdit ? 'Editar Marco do Cronograma' : 'Novo Marco / Fase do Projeto'}
              </h3>
              <p className="text-xs text-slate-400">Datechnologia Cronogramas & Sprints</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-white">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="text-slate-400">Título do Marco / Entregável Principal</label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="Ex: Fase 1: Cluster Kubernetes e Terraform"
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white focus:border-cyan-500 focus:outline-none"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-slate-400">Cliente</label>
              <input
                type="text"
                list="milestone-clients"
                value={formData.client}
                onChange={(e) => setFormData({ ...formData, client: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white focus:border-cyan-500 focus:outline-none"
                required
              />
              <datalist id="milestone-clients">
                {clients.map(c => <option key={c.id} value={c.name} />)}
              </datalist>
            </div>

            <div>
              <label className="text-slate-400">Fase / Disciplina</label>
              <input
                type="text"
                value={formData.phase}
                onChange={(e) => setFormData({ ...formData, phase: e.target.value })}
                placeholder="Ex: Backend & DevOps, UX/UI, QA..."
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white focus:border-cyan-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="text-slate-400">Data de Início</label>
              <input
                type="date"
                value={formData.startDate}
                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white focus:border-cyan-500 focus:outline-none"
                required
              />
            </div>

            <div>
              <label className="text-slate-400">Data de Conclusão / Prazo</label>
              <input
                type="date"
                value={formData.endDate}
                onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white focus:border-cyan-500 focus:outline-none"
                required
              />
            </div>

            <div>
              <label className="text-slate-400">Responsável</label>
              <input
                type="text"
                value={formData.responsible}
                onChange={(e) => setFormData({ ...formData, responsible: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white focus:border-cyan-500 focus:outline-none"
                required
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center text-slate-400 mb-1">
              <span>Progresso Inicial:</span>
              <span className="font-mono text-cyan-400 font-bold">{formData.progress}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={formData.progress}
              onChange={(e) => setFormData({ 
                ...formData, 
                progress: parseInt(e.target.value, 10),
                status: parseInt(e.target.value, 10) === 100 ? 'concluido' : 'em_dia'
              })}
              className="w-full accent-cyan-400 cursor-pointer"
            />
          </div>

          {/* Deliverables */}
          <div className="space-y-2 pt-1">
            <label className="text-slate-400">Entregáveis Específicos</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={newDeliverable}
                onChange={(e) => setNewDeliverable(e.target.value)}
                placeholder="Ex: Documentação de API Swagger homologada..."
                className="flex-1 rounded-lg border border-slate-700 bg-slate-950 p-2 text-white focus:border-cyan-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={handleAddDeliverable}
                className="px-3 py-2 rounded-lg bg-slate-800 text-slate-200 hover:bg-slate-700 flex items-center gap-1"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Adicionar</span>
              </button>
            </div>

            {formData.deliverables.length > 0 && (
              <div className="space-y-1.5 p-2 rounded-lg bg-slate-950 border border-slate-800 max-h-32 overflow-y-auto">
                {formData.deliverables.map((deliv, idx) => (
                  <div key={idx} className="flex items-center justify-between gap-2 text-slate-300 text-[11px]">
                    <span className="truncate">{deliv}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveDeliverable(idx)}
                      className="text-slate-500 hover:text-rose-400 p-1"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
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
              {milestoneToEdit ? 'Salvar Alterações' : 'Criar Marco'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
