import React, { useState } from 'react';
import { 
  Plus, 
  Search, 
  CheckSquare, 
  Clock, 
  Play, 
  Pause, 
  Kanban, 
  List as ListIcon, 
  CheckCircle2, 
  Circle, 
  Calendar, 
  AlertCircle,
  Trash2,
  Edit2,
  Tag,
  UserCheck
} from 'lucide-react';
import { useData } from '../../context/DataContext';
import { formatDate, getStatusBadgeInfo } from '../../utils/formatters';
import { TaskItem, TaskPriority, TaskStatus } from '../../types';

interface TasksViewProps {
  onOpenTaskModal: (task?: TaskItem) => void;
}

export const TasksView: React.FC<TasksViewProps> = ({ onOpenTaskModal }) => {
  const { tasks, updateTask, deleteTask, toggleTaskTimer, toggleSubtask } = useData();

  const [viewMode, setViewMode] = useState<'kanban' | 'list'>('kanban');
  const [search, setSearch] = useState('');
  const [selectedPriority, setSelectedPriority] = useState<string>('all');
  const [selectedClient, setSelectedClient] = useState<string>('all');

  const clientsList = Array.from(new Set(tasks.map(t => t.client)));

  const filteredTasks = tasks.filter(task => {
    const matchesSearch = 
      task.title.toLowerCase().includes(search.toLowerCase()) ||
      task.description.toLowerCase().includes(search.toLowerCase()) ||
      task.client.toLowerCase().includes(search.toLowerCase()) ||
      task.assignee.name.toLowerCase().includes(search.toLowerCase());

    const matchesPrio = selectedPriority === 'all' || task.priority === selectedPriority;
    const matchesCli = selectedClient === 'all' || task.client === selectedClient;

    return matchesSearch && matchesPrio && matchesCli;
  });

  const columns: { id: TaskStatus; title: string; color: string }[] = [
    { id: 'todo', title: 'A Fazer', color: 'border-slate-700 text-slate-300' },
    { id: 'in_progress', title: 'Em Andamento', color: 'border-cyan-500 text-cyan-400' },
    { id: 'review', title: 'Code Review & Testes', color: 'border-indigo-500 text-indigo-400' },
    { id: 'done', title: 'Concluído', color: 'border-emerald-500 text-emerald-400' }
  ];

  const totalLoggedHours = tasks.reduce((acc, t) => acc + t.loggedHours, 0);
  const totalEstimatedHours = tasks.reduce((acc, t) => acc + t.estimatedHours, 0);

  return (
    <div className="space-y-6 pb-12">
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-cyan-400 uppercase tracking-wider">
            <CheckSquare className="h-3.5 w-3.5" />
            <span>Controle Operacional & Entregáveis</span>
          </div>
          <h2 className="mt-0.5 text-xl font-bold tracking-tight text-white">
            Controle de Tarefas & Horas
          </h2>
          <p className="text-xs text-slate-400">
            Acompanhamento de demandas de desenvolvimento, sprints, apontamento de horas em tempo real e responsáveis
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {/* View Mode Toggle */}
          <div className="flex items-center rounded-lg border border-slate-800 bg-slate-900 p-1">
            <button
              onClick={() => setViewMode('kanban')}
              className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                viewMode === 'kanban' ? 'bg-slate-800 text-white shadow-sm' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Kanban className="h-3.5 w-3.5" />
              <span>Quadro Kanban</span>
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                viewMode === 'list' ? 'bg-slate-800 text-white shadow-sm' : 'text-slate-400 hover:text-white'
              }`}
            >
              <ListIcon className="h-3.5 w-3.5" />
              <span>Lista de Tarefas</span>
            </button>
          </div>

          <button
            onClick={() => onOpenTaskModal()}
            className="flex items-center gap-1.5 rounded-xl bg-cyan-500 px-4 py-2 text-xs font-semibold text-slate-950 shadow-md transition-all hover:bg-cyan-400"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Nova Tarefa</span>
          </button>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3 rounded-xl border border-slate-800 bg-slate-900/60">
          <div className="text-[11px] text-slate-400">Total de Demandas</div>
          <div className="mt-1 text-lg font-bold font-mono text-white">{tasks.length}</div>
          <div className="text-[10px] text-slate-500">{tasks.filter(t => t.status === 'done').length} concluídas</div>
        </div>

        <div className="p-3 rounded-xl border border-slate-800 bg-slate-900/60">
          <div className="text-[11px] text-slate-400">Horas Apontadas</div>
          <div className="mt-1 text-lg font-bold font-mono text-cyan-400">{totalLoggedHours.toFixed(1)}h</div>
          <div className="text-[10px] text-slate-500">De {totalEstimatedHours}h estimadas</div>
        </div>

        <div className="p-3 rounded-xl border border-slate-800 bg-slate-900/60">
          <div className="text-[11px] text-slate-400">Tarefas em Execução</div>
          <div className="mt-1 text-lg font-bold font-mono text-amber-400">
            {tasks.filter(t => t.status === 'in_progress').length}
          </div>
          <div className="text-[10px] text-slate-500">Desenvolvimento ativo</div>
        </div>

        <div className="p-3 rounded-xl border border-slate-800 bg-slate-900/60">
          <div className="text-[11px] text-slate-400">Demandas Faturáveis</div>
          <div className="mt-1 text-lg font-bold font-mono text-emerald-400">
            {tasks.filter(t => t.billable).length} de {tasks.length}
          </div>
          <div className="text-[10px] text-slate-500">Alocadas a clientes</div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-2.5 p-3 rounded-xl border border-slate-800 bg-slate-900/40">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar tarefas, descrições ou desenvolvedores..."
            className="w-full rounded-lg border border-slate-800 bg-slate-950 py-1.5 pl-8 pr-3 text-xs text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
          />
        </div>

        <select
          value={selectedPriority}
          onChange={(e) => setSelectedPriority(e.target.value)}
          className="rounded-lg border border-slate-800 bg-slate-950 px-3 py-1.5 text-xs text-slate-300 focus:border-cyan-500 focus:outline-none"
        >
          <option value="all">Todas as Prioridades</option>
          <option value="urgente">Urgente</option>
          <option value="alta">Alta</option>
          <option value="media">Média</option>
          <option value="baixa">Baixa</option>
        </select>

        <select
          value={selectedClient}
          onChange={(e) => setSelectedClient(e.target.value)}
          className="rounded-lg border border-slate-800 bg-slate-950 px-3 py-1.5 text-xs text-slate-300 focus:border-cyan-500 focus:outline-none"
        >
          <option value="all">Todos os Clientes</option>
          {clientsList.map(c => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      {/* Kanban Board View */}
      {viewMode === 'kanban' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-start">
          {columns.map(col => {
            const colTasks = filteredTasks.filter(t => t.status === col.id);

            return (
              <div key={col.id} className="rounded-xl border border-slate-800 bg-slate-900/40 p-3 space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                  <h3 className={`text-xs font-bold uppercase tracking-wider ${col.color}`}>
                    {col.title}
                  </h3>
                  <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-800 text-slate-300">
                    {colTasks.length}
                  </span>
                </div>

                <div className="space-y-3 min-h-[200px]">
                  {colTasks.map(task => {
                    const completedSubtasks = task.subtasks.filter(st => st.completed).length;

                    return (
                      <div
                        key={task.id}
                        className={`p-3.5 rounded-xl border bg-slate-950/80 transition-all space-y-3 shadow-md ${
                          task.isTimerRunning ? 'border-cyan-500/80 ring-1 ring-cyan-500/50' : 'border-slate-800 hover:border-slate-700'
                        }`}
                      >
                        {/* Top: Client & Priority */}
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-semibold text-cyan-400 truncate max-w-[130px]">
                            {task.client}
                          </span>
                          <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded uppercase font-semibold ${
                            task.priority === 'urgente' ? 'bg-rose-950 text-rose-400 border border-rose-800' :
                            task.priority === 'alta' ? 'bg-amber-950 text-amber-400 border border-amber-800' :
                            'bg-slate-800 text-slate-400'
                          }`}>
                            {task.priority}
                          </span>
                        </div>

                        {/* Title & Description */}
                        <div>
                          <h4 className="text-xs font-semibold text-white leading-snug">{task.title}</h4>
                          <p className="mt-1 text-[11px] text-slate-400 line-clamp-2">{task.description}</p>
                        </div>

                        {/* Subtasks checklist */}
                        {task.subtasks.length > 0 && (
                          <div className="p-2 rounded-lg bg-slate-900/80 border border-slate-800/80 space-y-1 text-[11px]">
                            <div className="flex items-center justify-between text-[10px] text-slate-400 font-semibold mb-1">
                              <span>Checklist</span>
                              <span>{completedSubtasks}/{task.subtasks.length}</span>
                            </div>
                            {task.subtasks.map(st => (
                              <button
                                key={st.id}
                                onClick={() => toggleSubtask(task.id, st.id)}
                                className="w-full flex items-center gap-1.5 text-left py-0.5 hover:text-slate-200 transition-colors"
                              >
                                {st.completed ? (
                                  <CheckCircle2 className="h-3 w-3 text-emerald-400 shrink-0" />
                                ) : (
                                  <Circle className="h-3 w-3 text-slate-600 shrink-0" />
                                )}
                                <span className={`truncate ${st.completed ? 'line-through text-slate-500' : 'text-slate-300'}`}>
                                  {st.text}
                                </span>
                              </button>
                            ))}
                          </div>
                        )}

                        {/* Tags */}
                        {task.tags.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {task.tags.map(tag => (
                              <span key={tag} className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-900 text-slate-400 border border-slate-800">
                                #{tag}
                              </span>
                            ))}
                          </div>
                        )}

                        {/* Bottom: Assignee, Timer & Actions */}
                        <div className="flex items-center justify-between pt-2 border-t border-slate-800/80 text-[11px]">
                          <div className="flex items-center gap-1.5">
                            <div className={`h-5 w-5 rounded-full flex items-center justify-center text-[10px] font-bold text-white ${task.assignee.avatarBg}`}>
                              {task.assignee.name.charAt(0)}
                            </div>
                            <span className="text-slate-300 truncate max-w-[80px]">{task.assignee.name.split(' ')[0]}</span>
                          </div>

                          <div className="flex items-center gap-2">
                            {/* Live Timer Trigger */}
                            <button
                              onClick={() => toggleTaskTimer(task.id)}
                              className={`flex items-center gap-1 px-2 py-1 rounded text-[11px] font-mono font-semibold transition-all ${
                                task.isTimerRunning
                                  ? 'bg-cyan-500 text-slate-950 animate-pulse'
                                  : 'bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-cyan-300 border border-slate-800'
                              }`}
                              title={task.isTimerRunning ? 'Pausar cronômetro' : 'Iniciar apontamento'}
                            >
                              {task.isTimerRunning ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                              <span>{task.loggedHours.toFixed(1)}h</span>
                            </button>

                            <button
                              onClick={() => onOpenTaskModal(task)}
                              className="p-1 rounded text-slate-400 hover:text-white"
                              title="Editar Tarefa"
                            >
                              <Edit2 className="h-3 w-3" />
                            </button>

                            <button
                              onClick={() => deleteTask(task.id)}
                              className="p-1 rounded text-slate-400 hover:text-rose-400"
                              title="Excluir Tarefa"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* List View */
        <div className="rounded-xl border border-slate-800 bg-slate-950 overflow-hidden shadow-xl">
          <table className="w-full border-collapse text-left text-xs">
            <thead className="border-b border-slate-800 bg-slate-900/80 text-slate-400">
              <tr>
                <th className="px-4 py-3 font-semibold">Tarefa / Projeto</th>
                <th className="px-4 py-3 font-semibold">Responsável</th>
                <th className="px-4 py-3 font-semibold">Prioridade</th>
                <th className="px-4 py-3 font-semibold">Prazo</th>
                <th className="px-4 py-3 font-semibold text-center">Horas (Real/Est)</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredTasks.map(task => {
                const badge = getStatusBadgeInfo(task.status);

                return (
                  <tr key={task.id} className="hover:bg-slate-900/40 transition-colors">
                    <td className="px-4 py-3 max-w-sm">
                      <div className="font-semibold text-slate-200">{task.title}</div>
                      <div className="text-[11px] text-cyan-400 mt-0.5">{task.client}</div>
                    </td>

                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className={`h-5 w-5 rounded-full flex items-center justify-center text-[10px] font-bold text-white ${task.assignee.avatarBg}`}>
                          {task.assignee.name.charAt(0)}
                        </div>
                        <span className="text-slate-300">{task.assignee.name}</span>
                      </div>
                    </td>

                    <td className="px-4 py-3">
                      <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded uppercase font-semibold ${
                        task.priority === 'urgente' ? 'bg-rose-950 text-rose-400 border border-rose-800' :
                        task.priority === 'alta' ? 'bg-amber-950 text-amber-400 border border-amber-800' :
                        'bg-slate-800 text-slate-400'
                      }`}>
                        {task.priority}
                      </span>
                    </td>

                    <td className="px-4 py-3 font-mono text-slate-300">
                      {formatDate(task.dueDate)}
                    </td>

                    <td className="px-4 py-3 text-center font-mono">
                      <span className="text-cyan-400 font-bold">{task.loggedHours.toFixed(1)}h</span>
                      <span className="text-slate-600"> / </span>
                      <span className="text-slate-400">{task.estimatedHours}h</span>
                    </td>

                    <td className="px-4 py-3">
                      <select
                        value={task.status}
                        onChange={(e) => updateTask(task.id, { status: e.target.value as TaskStatus })}
                        className={`rounded px-2 py-1 text-[11px] font-semibold border ${badge.color} bg-slate-900 focus:outline-none`}
                      >
                        <option value="todo">A Fazer</option>
                        <option value="in_progress">Em Andamento</option>
                        <option value="review">Code Review</option>
                        <option value="done">Concluído</option>
                      </select>
                    </td>

                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => toggleTaskTimer(task.id)}
                          className={`p-1.5 rounded-lg border text-xs font-mono font-semibold ${
                            task.isTimerRunning ? 'bg-cyan-500 text-slate-950' : 'bg-slate-900 border-slate-800 text-slate-300'
                          }`}
                          title={task.isTimerRunning ? 'Pausar timer' : 'Iniciar timer'}
                        >
                          {task.isTimerRunning ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                        </button>
                        <button
                          onClick={() => onOpenTaskModal(task)}
                          className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => deleteTask(task.id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:bg-rose-950/60 hover:text-rose-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
