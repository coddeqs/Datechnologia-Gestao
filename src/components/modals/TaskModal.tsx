import React, { useState, useEffect } from 'react';
import { X, CheckSquare, Plus, Trash2 } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { TaskItem, TaskPriority, TaskStatus, TaskAssignee } from '../../types';

interface TaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  taskToEdit?: TaskItem;
}

const defaultAssignees: TaskAssignee[] = [
  { name: 'Lucas Mendes', role: 'Tech Lead', avatarBg: 'bg-emerald-600' },
  { name: 'Mariana Silva', role: 'Senior Fullstack', avatarBg: 'bg-cyan-600' },
  { name: 'Rodrigo Costa', role: 'AI & Data Specialist', avatarBg: 'bg-indigo-600' },
  { name: 'Beatriz Oliveira', role: 'SecOps & Cloud Lead', avatarBg: 'bg-rose-600' },
];

export const TaskModal: React.FC<TaskModalProps> = ({ isOpen, onClose, taskToEdit }) => {
  const { addTask, updateTask, clients } = useData();

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    client: clients[0]?.name || 'Fintech NovaEra',
    assignee: defaultAssignees[0],
    status: 'todo' as TaskStatus,
    priority: 'alta' as TaskPriority,
    estimatedHours: 8,
    loggedHours: 0,
    dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
    billable: true,
    tagsText: 'Backend, API',
    subtasks: [
      { id: 'st-' + Date.now(), text: 'Especificar arquitetura técnica', completed: false }
    ],
  });

  const [newSubtaskText, setNewSubtaskText] = useState('');

  useEffect(() => {
    if (taskToEdit) {
      setFormData({
        title: taskToEdit.title,
        description: taskToEdit.description,
        client: taskToEdit.client,
        assignee: taskToEdit.assignee,
        status: taskToEdit.status,
        priority: taskToEdit.priority,
        estimatedHours: taskToEdit.estimatedHours,
        loggedHours: taskToEdit.loggedHours,
        dueDate: taskToEdit.dueDate,
        billable: taskToEdit.billable,
        tagsText: taskToEdit.tags.join(', '),
        subtasks: taskToEdit.subtasks,
      });
    } else {
      setFormData({
        title: '',
        description: '',
        client: clients[0]?.name || 'Fintech NovaEra',
        assignee: defaultAssignees[0],
        status: 'todo',
        priority: 'alta',
        estimatedHours: 8,
        loggedHours: 0,
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
        billable: true,
        tagsText: 'Backend, API',
        subtasks: [
          { id: 'st-' + Date.now(), text: 'Especificar arquitetura técnica', completed: false }
        ],
      });
    }
  }, [taskToEdit, isOpen, clients]);

  if (!isOpen) return null;

  const handleAddSubtask = () => {
    if (!newSubtaskText.trim()) return;
    setFormData(prev => ({
      ...prev,
      subtasks: [
        ...prev.subtasks,
        { id: 'st-' + Date.now(), text: newSubtaskText.trim(), completed: false }
      ]
    }));
    setNewSubtaskText('');
  };

  const handleRemoveSubtask = (id: string) => {
    setFormData(prev => ({
      ...prev,
      subtasks: prev.subtasks.filter(st => st.id !== id)
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim()) return;

    const tags = formData.tagsText.split(',').map(t => t.trim()).filter(Boolean);

    if (taskToEdit) {
      updateTask(taskToEdit.id, {
        title: formData.title,
        description: formData.description,
        client: formData.client,
        assignee: formData.assignee,
        status: formData.status,
        priority: formData.priority,
        estimatedHours: formData.estimatedHours,
        loggedHours: formData.loggedHours,
        dueDate: formData.dueDate,
        billable: formData.billable,
        tags,
        subtasks: formData.subtasks
      });
    } else {
      addTask({
        title: formData.title,
        description: formData.description,
        client: formData.client,
        assignee: formData.assignee,
        status: formData.status,
        priority: formData.priority,
        estimatedHours: formData.estimatedHours,
        loggedHours: formData.loggedHours,
        isTimerRunning: false,
        dueDate: formData.dueDate,
        billable: formData.billable,
        tags,
        subtasks: formData.subtasks
      });
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="w-full max-w-xl rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl space-y-5 my-8">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-cyan-500/10 text-cyan-400">
              <CheckSquare className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                {taskToEdit ? 'Editar Tarefa' : 'Nova Tarefa / Demanda'}
              </h3>
              <p className="text-xs text-slate-400">Datechnologia Sprints & Horas</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-white">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="text-slate-400">Título da Tarefa</label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="Ex: Desenvolver pipeline de OCR médico"
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white focus:border-cyan-500 focus:outline-none"
              required
            />
          </div>

          <div>
            <label className="text-slate-400">Descrição / Escopo Técnico</label>
            <textarea
              rows={2}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Detalhes dos requisitos, endpoints ou regras de negócio..."
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white focus:border-cyan-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-slate-400">Cliente / Projeto</label>
              <input
                type="text"
                list="task-clients-list"
                value={formData.client}
                onChange={(e) => setFormData({ ...formData, client: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white focus:border-cyan-500 focus:outline-none"
                required
              />
              <datalist id="task-clients-list">
                {clients.map(c => <option key={c.id} value={c.name} />)}
              </datalist>
            </div>

            <div>
              <label className="text-slate-400">Responsável Técnico</label>
              <select
                value={formData.assignee.name}
                onChange={(e) => {
                  const found = defaultAssignees.find(a => a.name === e.target.value);
                  if (found) setFormData({ ...formData, assignee: found });
                }}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white focus:border-cyan-500 focus:outline-none"
              >
                {defaultAssignees.map(a => (
                  <option key={a.name} value={a.name}>{a.name} ({a.role})</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="text-slate-400">Prioridade</label>
              <select
                value={formData.priority}
                onChange={(e) => setFormData({ ...formData, priority: e.target.value as TaskPriority })}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white focus:border-cyan-500 focus:outline-none"
              >
                <option value="urgente">Urgente</option>
                <option value="alta">Alta</option>
                <option value="media">Média</option>
                <option value="baixa">Baixa</option>
              </select>
            </div>

            <div>
              <label className="text-slate-400">Status</label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value as TaskStatus })}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white focus:border-cyan-500 focus:outline-none"
              >
                <option value="todo">A Fazer</option>
                <option value="in_progress">Em Andamento</option>
                <option value="review">Revisão / Testes</option>
                <option value="done">Concluído</option>
              </select>
            </div>

            <div>
              <label className="text-slate-400">Horas Estimadas</label>
              <input
                type="number"
                value={formData.estimatedHours}
                onChange={(e) => setFormData({ ...formData, estimatedHours: parseFloat(e.target.value) || 0 })}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 p-2 font-mono text-white focus:border-cyan-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="text-slate-400">Prazo de Entrega</label>
              <input
                type="date"
                value={formData.dueDate}
                onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white focus:border-cyan-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Subtasks checklist creator */}
          <div className="space-y-2 pt-1">
            <label className="text-slate-400">Itens de Checklist / Subtarefas</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={newSubtaskText}
                onChange={(e) => setNewSubtaskText(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddSubtask(); } }}
                placeholder="Ex: Configurar script de teste de carga..."
                className="flex-1 rounded-lg border border-slate-700 bg-slate-950 p-2 text-white focus:border-cyan-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={handleAddSubtask}
                className="px-3 py-2 rounded-lg bg-slate-800 text-slate-200 hover:bg-slate-700 flex items-center gap-1"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Adicionar</span>
              </button>
            </div>

            {formData.subtasks.length > 0 && (
              <div className="space-y-1.5 p-2 rounded-lg bg-slate-950 border border-slate-800 max-h-32 overflow-y-auto">
                {formData.subtasks.map(st => (
                  <div key={st.id} className="flex items-center justify-between gap-2 text-slate-300 text-[11px]">
                    <span className="truncate">{st.text}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveSubtask(st.id)}
                      className="text-slate-500 hover:text-rose-400 p-1"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <label className="text-slate-400">Tags (separadas por vírgula)</label>
            <input
              type="text"
              value={formData.tagsText}
              onChange={(e) => setFormData({ ...formData, tagsText: e.target.value })}
              placeholder="Ex: React, FastAPI, AWS, CI/CD"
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
              {taskToEdit ? 'Salvar Alterações' : 'Criar Tarefa'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
