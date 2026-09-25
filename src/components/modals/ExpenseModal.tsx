import React, { useState, useEffect } from 'react';
import { X, Receipt } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { ExpenseItem, ExpenseCategory, ExpenseStatus, PaymentMethod, RecurrenceType } from '../../types';

interface ExpenseModalProps {
  isOpen: boolean;
  onClose: () => void;
  expenseToEdit?: ExpenseItem;
}

export const ExpenseModal: React.FC<ExpenseModalProps> = ({ isOpen, onClose, expenseToEdit }) => {
  const { addExpense, updateExpense } = useData();

  const [formData, setFormData] = useState({
    description: '',
    category: 'Infraestrutura Cloud' as ExpenseCategory,
    supplier: '',
    amount: 1500,
    recurrence: 'mensal' as RecurrenceType,
    dueDate: new Date().toISOString().slice(0, 10),
    status: 'pago' as ExpenseStatus,
    paymentMethod: 'PIX' as PaymentMethod,
    notes: '',
  });

  useEffect(() => {
    if (expenseToEdit) {
      setFormData({
        description: expenseToEdit.description,
        category: expenseToEdit.category,
        supplier: expenseToEdit.supplier,
        amount: expenseToEdit.amount,
        recurrence: expenseToEdit.recurrence,
        dueDate: expenseToEdit.dueDate,
        status: expenseToEdit.status,
        paymentMethod: expenseToEdit.paymentMethod,
        notes: expenseToEdit.notes || '',
      });
    } else {
      setFormData({
        description: '',
        category: 'Infraestrutura Cloud',
        supplier: '',
        amount: 1500,
        recurrence: 'mensal',
        dueDate: new Date().toISOString().slice(0, 10),
        status: 'pago',
        paymentMethod: 'PIX',
        notes: '',
      });
    }
  }, [expenseToEdit, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.description.trim()) return;

    if (expenseToEdit) {
      updateExpense(expenseToEdit.id, formData);
    } else {
      addExpense(formData);
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="w-full max-w-xl rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl space-y-5 my-8">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-rose-500/10 text-rose-400">
              <Receipt className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                {expenseToEdit ? 'Editar Despesa' : 'Lançar Nova Despesa'}
              </h3>
              <p className="text-xs text-slate-400">Datechnologia OPEX & Custos</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-white">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="text-slate-400">Descrição do Custo / Despesa</label>
            <input
              type="text"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Ex: Servidores AWS EKS & RDS Multi-AZ"
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white focus:border-rose-500 focus:outline-none"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-slate-400">Categoria de Custo</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value as ExpenseCategory })}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white focus:border-rose-500 focus:outline-none"
              >
                <option value="Infraestrutura Cloud">Infraestrutura Cloud</option>
                <option value="Licenças & SaaS">Licenças & SaaS</option>
                <option value="Equipe & Terceirizados">Equipe & Terceirizados</option>
                <option value="Impostos & Tributos">Impostos & Tributos</option>
                <option value="Marketing & Comercial">Marketing & Comercial</option>
                <option value="Operacional & Escritório">Operacional & Escritório</option>
              </select>
            </div>

            <div>
              <label className="text-slate-400">Fornecedor / Favorecido</label>
              <input
                type="text"
                value={formData.supplier}
                onChange={(e) => setFormData({ ...formData, supplier: e.target.value })}
                placeholder="Ex: Amazon Web Services, Dev PJ, GitHub..."
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white focus:border-rose-500 focus:outline-none"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="text-slate-400">Valor (R$)</label>
              <input
                type="number"
                step="0.01"
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: parseFloat(e.target.value) || 0 })}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 p-2 font-mono text-rose-400 font-bold focus:border-rose-500 focus:outline-none"
                required
              />
            </div>

            <div>
              <label className="text-slate-400">Recorrência</label>
              <select
                value={formData.recurrence}
                onChange={(e) => setFormData({ ...formData, recurrence: e.target.value as RecurrenceType })}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white focus:border-rose-500 focus:outline-none"
              >
                <option value="mensal">Mensal</option>
                <option value="anual">Anual</option>
                <option value="pontual">Pontual</option>
              </select>
            </div>

            <div>
              <label className="text-slate-400">Data de Vencimento</label>
              <input
                type="date"
                value={formData.dueDate}
                onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white focus:border-rose-500 focus:outline-none"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-slate-400">Status do Pagamento</label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value as ExpenseStatus })}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white focus:border-rose-500 focus:outline-none"
              >
                <option value="pago">Pago</option>
                <option value="pendente">Pendente</option>
                <option value="agendado">Agendado</option>
              </select>
            </div>

            <div>
              <label className="text-slate-400">Método de Pagamento</label>
              <select
                value={formData.paymentMethod}
                onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value as PaymentMethod })}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white focus:border-rose-500 focus:outline-none"
              >
                <option value="PIX">PIX</option>
                <option value="Boleto">Boleto Bancário</option>
                <option value="Cartão Corporativo">Cartão Corporativo</option>
                <option value="Débito Automático">Débito Automático</option>
                <option value="Transferência">Transferência TED/DOC</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-slate-400">Observações / Comprovante</label>
            <textarea
              rows={2}
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder="Detalhes adicionais sobre a fatura, centro de custo ou projeto vinculado..."
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white focus:border-rose-500 focus:outline-none"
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
              className="px-5 py-2 rounded-lg bg-rose-500 text-xs font-semibold text-white hover:bg-rose-400 shadow-md"
            >
              {expenseToEdit ? 'Salvar Alterações' : 'Lançar Despesa'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
