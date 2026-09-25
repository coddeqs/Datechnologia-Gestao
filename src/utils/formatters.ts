export function formatCurrency(value: number): string {
  if (isNaN(value) || value === null || value === undefined) return 'R$ 0,00';
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatPercent(value: number): string {
  if (isNaN(value) || value === null || value === undefined) return '0,0%';
  return `${value.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`;
}

export function formatDate(dateString: string): string {
  if (!dateString) return '-';
  try {
    const [year, month, day] = dateString.split('-');
    if (!year || !month || !day) return dateString;
    return `${day}/${month}/${year}`;
  } catch {
    return dateString;
  }
}

export function parseCurrencyInput(input: string): number {
  if (!input) return 0;
  // Remove R$, whitespace, dots, and replace comma with dot
  const clean = input
    .replace(/[R$\s]/g, '')
    .replace(/\./g, '')
    .replace(',', '.');
  const num = parseFloat(clean);
  return isNaN(num) ? 0 : num;
}

export function getStatusBadgeInfo(status: string) {
  switch (status) {
    case 'pago':
    case 'concluido':
    case 'done':
    case 'em_dia':
      return { label: 'Concluído / Pago', color: 'text-emerald-400 bg-emerald-950/40 border-emerald-800/50' };
    case 'em_andamento':
    case 'in_progress':
      return { label: 'Em Andamento', color: 'text-cyan-400 bg-cyan-950/40 border-cyan-800/50' };
    case 'pendente':
    case 'todo':
      return { label: 'Pendente', color: 'text-amber-400 bg-amber-950/40 border-amber-800/50' };
    case 'em_faturamento':
    case 'review':
    case 'agendado':
      return { label: 'Faturamento / Revisão', color: 'text-indigo-400 bg-indigo-950/40 border-indigo-800/50' };
    case 'atrasado':
    case 'urgente':
    case 'atencao':
      return { label: 'Atrasado / Atenção', color: 'text-rose-400 bg-rose-950/40 border-rose-800/50' };
    case 'planejamento':
      return { label: 'Planejamento', color: 'text-slate-400 bg-slate-900 border-slate-700' };
    case 'pausado':
      return { label: 'Pausado', color: 'text-orange-400 bg-orange-950/40 border-orange-800/50' };
    default:
      return { label: status, color: 'text-slate-400 bg-slate-900 border-slate-700' };
  }
}
