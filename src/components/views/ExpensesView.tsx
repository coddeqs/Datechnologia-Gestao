import React, { useState } from 'react';
import { 
  Plus, 
  Search, 
  Receipt, 
  CreditCard, 
  Calendar, 
  CheckCircle2, 
  Clock, 
  Trash2, 
  Edit2,
  DollarSign,
  Layers,
  ArrowDownRight
} from 'lucide-react';
import { useData } from '../../context/DataContext';
import { formatCurrency, formatDate, getStatusBadgeInfo } from '../../utils/formatters';
import { ExpenseItem, ExpenseCategory, ExpenseStatus, PaymentMethod, RecurrenceType } from '../../types';

interface ExpensesViewProps {
  onOpenExpenseModal: (expense?: ExpenseItem) => void;
}

export const ExpensesView: React.FC<ExpensesViewProps> = ({ onOpenExpenseModal }) => {
  const { expenses, updateExpense, deleteExpense } = useData();

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [selectedRecurrence, setSelectedRecurrence] = useState<string>('all');

  const categories: ExpenseCategory[] = [
    'Infraestrutura Cloud',
    'Licenças & SaaS',
    'Equipe & Terceirizados',
    'Impostos & Tributos',
    'Marketing & Comercial',
    'Operacional & Escritório'
  ];

  const filteredExpenses = expenses.filter(expense => {
    const matchesSearch = 
      expense.description.toLowerCase().includes(search.toLowerCase()) ||
      expense.supplier.toLowerCase().includes(search.toLowerCase()) ||
      (expense.notes && expense.notes.toLowerCase().includes(search.toLowerCase()));

    const matchesCat = selectedCategory === 'all' || expense.category === selectedCategory;
    const matchesStat = selectedStatus === 'all' || expense.status === selectedStatus;
    const matchesRec = selectedRecurrence === 'all' || expense.recurrence === selectedRecurrence;

    return matchesSearch && matchesCat && matchesStat && matchesRec;
  });

  const totalAmount = filteredExpenses.reduce((acc, e) => acc + e.amount, 0);
  const totalPaid = filteredExpenses.filter(e => e.status === 'pago').reduce((acc, e) => acc + e.amount, 0);
  const totalPending = filteredExpenses.filter(e => e.status === 'pendente' || e.status === 'agendado').reduce((acc, e) => acc + e.amount, 0);
  const monthlyRunwayCost = expenses.filter(e => e.recurrence === 'mensal').reduce((acc, e) => acc + e.amount, 0);

  return (
    <div className="space-y-6 pb-12">
      {/* Header & Add Action */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-rose-400 uppercase tracking-wider">
            <Receipt className="h-3.5 w-3.5" />
            <span>Gestão Financeira & OPEX</span>
          </div>
          <h2 className="mt-0.5 text-xl font-bold tracking-tight text-white">
            Gastos & Despesas do Negócio
          </h2>
          <p className="text-xs text-slate-400">
            Controle detalhado de custos operacionais, servidores, licenças de software, equipe PJ, impostos e fornecedores
          </p>
        </div>

        <button
          onClick={() => onOpenExpenseModal()}
          className="flex items-center gap-1.5 rounded-xl bg-rose-500 px-4 py-2 text-xs font-semibold text-white shadow-md transition-all hover:bg-rose-400"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Lançar Nova Despesa</span>
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-xl border border-slate-800 bg-slate-900/60">
          <div className="text-[11px] text-slate-400">Total de Despesas Listadas</div>
          <div className="mt-1 text-lg font-bold font-mono text-white">{formatCurrency(totalAmount)}</div>
          <div className="mt-0.5 text-[10px] text-slate-500">{filteredExpenses.length} lançamentos</div>
        </div>

        <div className="p-3.5 rounded-xl border border-slate-800 bg-slate-900/60">
          <div className="text-[11px] text-slate-400">Total Liquidado (Pago)</div>
          <div className="mt-1 text-lg font-bold font-mono text-emerald-400">{formatCurrency(totalPaid)}</div>
          <div className="mt-0.5 text-[10px] text-slate-500">Conciliado em conta</div>
        </div>

        <div className="p-3.5 rounded-xl border border-slate-800 bg-slate-900/60">
          <div className="text-[11px] text-slate-400">A Pagar / Agendado</div>
          <div className="mt-1 text-lg font-bold font-mono text-amber-400">{formatCurrency(totalPending)}</div>
          <div className="mt-0.5 text-[10px] text-slate-500">Vencimento próximo</div>
        </div>

        <div className="p-3.5 rounded-xl border border-slate-800 bg-slate-900/60">
          <div className="text-[11px] text-slate-400">Burn Rate Mensal Fixo</div>
          <div className="mt-1 text-lg font-bold font-mono text-cyan-400">{formatCurrency(monthlyRunwayCost)}</div>
          <div className="mt-0.5 text-[10px] text-slate-500">Custos recorrentes fixos</div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-2.5 p-3 rounded-xl border border-slate-800 bg-slate-900/40">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por descrição, fornecedor ou observações..."
            className="w-full rounded-lg border border-slate-800 bg-slate-950 py-1.5 pl-8 pr-3 text-xs text-white placeholder-slate-500 focus:border-rose-500 focus:outline-none"
          />
        </div>

        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="rounded-lg border border-slate-800 bg-slate-950 px-3 py-1.5 text-xs text-slate-300 focus:border-rose-500 focus:outline-none"
        >
          <option value="all">Todas as Categorias</option>
          {categories.map(c => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>

        <select
          value={selectedStatus}
          onChange={(e) => setSelectedStatus(e.target.value)}
          className="rounded-lg border border-slate-800 bg-slate-950 px-3 py-1.5 text-xs text-slate-300 focus:border-rose-500 focus:outline-none"
        >
          <option value="all">Todos os Status</option>
          <option value="pago">Pago</option>
          <option value="pendente">Pendente</option>
          <option value="agendado">Agendado</option>
        </select>

        <select
          value={selectedRecurrence}
          onChange={(e) => setSelectedRecurrence(e.target.value)}
          className="rounded-lg border border-slate-800 bg-slate-950 px-3 py-1.5 text-xs text-slate-300 focus:border-rose-500 focus:outline-none"
        >
          <option value="all">Todas as Recorrências</option>
          <option value="mensal">Mensal</option>
          <option value="anual">Anual</option>
          <option value="pontual">Pontual</option>
        </select>
      </div>

      {/* Expenses Table */}
      <div className="rounded-xl border border-slate-800 bg-slate-950 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead className="border-b border-slate-800 bg-slate-900/80 text-slate-400">
              <tr>
                <th className="px-4 py-3 font-semibold">Descrição / Fornecedor</th>
                <th className="px-4 py-3 font-semibold">Categoria</th>
                <th className="px-4 py-3 font-semibold text-right">Valor (R$)</th>
                <th className="px-4 py-3 font-semibold">Recorrência</th>
                <th className="px-4 py-3 font-semibold">Vencimento</th>
                <th className="px-4 py-3 font-semibold">Método</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredExpenses.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-500">
                    Nenhuma despesa encontrada com os filtros selecionados.
                  </td>
                </tr>
              ) : (
                filteredExpenses.map(expense => {
                  const badge = getStatusBadgeInfo(expense.status);

                  return (
                    <tr key={expense.id} className="hover:bg-slate-900/40 transition-colors">
                      <td className="px-4 py-3 max-w-sm">
                        <div className="font-semibold text-slate-200">{expense.description}</div>
                        <div className="text-[11px] text-slate-400 mt-0.5">{expense.supplier}</div>
                        {expense.notes && (
                          <div className="text-[10px] text-slate-500 line-clamp-1 mt-0.5">{expense.notes}</div>
                        )}
                      </td>

                      <td className="px-4 py-3">
                        <span className="font-medium text-slate-300">{expense.category}</span>
                      </td>

                      <td className="px-4 py-3 text-right font-mono font-bold text-rose-400 tabular-nums">
                        {formatCurrency(expense.amount)}
                      </td>

                      <td className="px-4 py-3">
                        <span className="capitalize text-slate-300">{expense.recurrence}</span>
                      </td>

                      <td className="px-4 py-3 font-mono text-slate-300">
                        {formatDate(expense.dueDate)}
                      </td>

                      <td className="px-4 py-3 text-slate-400">
                        {expense.paymentMethod}
                      </td>

                      <td className="px-4 py-3">
                        <select
                          value={expense.status}
                          onChange={(e) => updateExpense(expense.id, { 
                            status: e.target.value as ExpenseStatus,
                            paidDate: e.target.value === 'pago' ? new Date().toISOString().slice(0, 10) : undefined
                          })}
                          className={`rounded px-2 py-1 text-[11px] font-semibold border ${badge.color} bg-slate-900 focus:outline-none`}
                        >
                          <option value="pago">Pago</option>
                          <option value="pendente">Pendente</option>
                          <option value="agendado">Agendado</option>
                        </select>
                      </td>

                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => onOpenExpenseModal(expense)}
                            className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
                            title="Editar Despesa"
                          >
                            <Edit2 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => {
                              if (window.confirm(`Deseja excluir a despesa "${expense.description}"?`)) {
                                deleteExpense(expense.id);
                              }
                            }}
                            className="p-1.5 rounded-lg text-slate-400 hover:bg-rose-950/60 hover:text-rose-400 transition-colors"
                            title="Excluir Despesa"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
