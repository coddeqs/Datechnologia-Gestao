import React, { useState } from 'react';
import { 
  Plus, 
  Search, 
  Filter, 
  Briefcase, 
  DollarSign, 
  Clock, 
  CheckCircle2, 
  AlertCircle,
  FileText,
  Edit2,
  Trash2,
  TrendingUp,
  Percent,
  Stethoscope
} from 'lucide-react';
import { useData } from '../../context/DataContext';
import { formatCurrency, formatPercent, formatDate, getStatusBadgeInfo } from '../../utils/formatters';
import { ServiceContract, ServiceCategory, PaymentStatus, ProjectStatus } from '../../types';

interface ServicesViewProps {
  onOpenServiceModal: (service?: ServiceContract) => void;
  onOpenInvoiceModal: (service: ServiceContract) => void;
  onOpenProntuario?: (serviceId: string) => void;
}

export const ServicesView: React.FC<ServicesViewProps> = ({
  onOpenServiceModal,
  onOpenInvoiceModal,
  onOpenProntuario,
}) => {
  const { services, updateService, deleteService } = useData();

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedPaymentStatus, setSelectedPaymentStatus] = useState<string>('all');
  const [selectedProjectStatus, setSelectedProjectStatus] = useState<string>('all');

  const categories: ServiceCategory[] = [
    'Desenvolvimento Web/App',
    'Cloud & DevOps',
    'Inteligência Artificial',
    'Cybersecurity & Infra',
    'Consultoria & UI/UX',
    'Suporte & Manutenção'
  ];

  const filteredServices = services.filter(service => {
    const matchesSearch = 
      service.title.toLowerCase().includes(search.toLowerCase()) ||
      service.client.toLowerCase().includes(search.toLowerCase()) ||
      service.code.toLowerCase().includes(search.toLowerCase()) ||
      service.leadEngineer.toLowerCase().includes(search.toLowerCase());

    const matchesCat = selectedCategory === 'all' || service.category === selectedCategory;
    const matchesPay = selectedPaymentStatus === 'all' || service.paymentStatus === selectedPaymentStatus;
    const matchesProj = selectedProjectStatus === 'all' || service.projectStatus === selectedProjectStatus;

    return matchesSearch && matchesCat && matchesPay && matchesProj;
  });

  const totalGross = filteredServices.reduce((acc, s) => acc + s.grossValue, 0);
  const totalCost = filteredServices.reduce((acc, s) => acc + s.costAttributed, 0);
  const totalTax = filteredServices.reduce((acc, s) => acc + (s.grossValue * (s.taxRate / 100)), 0);
  const totalNet = totalGross - totalCost - totalTax;
  const avgMargin = totalGross > 0 ? (totalNet / totalGross) * 100 : 0;

  return (
    <div className="space-y-6 pb-12">
      {/* Header & New Service Action */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-cyan-400 uppercase tracking-wider">
            <Briefcase className="h-3.5 w-3.5" />
            <span>Gestão de Serviços & Faturamento</span>
          </div>
          <h2 className="mt-0.5 text-xl font-bold tracking-tight text-white">
            Serviços Prestados & Contratos
          </h2>
          <p className="text-xs text-slate-400">
            Acompanhamento de valores brutos, impostos, custos diretos de terceiros, horas faturadas e margem de lucro por projeto
          </p>
        </div>

        <button
          onClick={() => onOpenServiceModal()}
          className="flex items-center gap-1.5 rounded-xl bg-cyan-500 px-4 py-2 text-xs font-semibold text-slate-950 shadow-md transition-all hover:bg-cyan-400"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Cadastrar Novo Serviço</span>
        </button>
      </div>

      {/* Mini Summary Cards for Filtered Items */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-xl border border-slate-800 bg-slate-900/60">
          <div className="text-[11px] text-slate-400">Faturamento Bruto</div>
          <div className="mt-1 text-lg font-bold font-mono text-white">{formatCurrency(totalGross)}</div>
          <div className="mt-0.5 text-[10px] text-slate-500">{filteredServices.length} contratos listados</div>
        </div>

        <div className="p-3.5 rounded-xl border border-slate-800 bg-slate-900/60">
          <div className="text-[11px] text-slate-400">Custos Diretos Alocados</div>
          <div className="mt-1 text-lg font-bold font-mono text-rose-400">{formatCurrency(totalCost)}</div>
          <div className="mt-0.5 text-[10px] text-slate-500">Especialistas e recursos</div>
        </div>

        <div className="p-3.5 rounded-xl border border-slate-800 bg-slate-900/60">
          <div className="text-[11px] text-slate-400">Lucro Líquido do Escopo</div>
          <div className="mt-1 text-lg font-bold font-mono text-emerald-400">{formatCurrency(totalNet)}</div>
          <div className="mt-0.5 text-[10px] text-slate-500">Após deduções e impostos</div>
        </div>

        <div className="p-3.5 rounded-xl border border-slate-800 bg-slate-900/60">
          <div className="text-[11px] text-slate-400">Margem Média Líquida</div>
          <div className="mt-1 text-lg font-bold font-mono text-cyan-400">{avgMargin.toFixed(1)}%</div>
          <div className="mt-0.5 text-[10px] text-slate-500">Rentabilidade operacional</div>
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
            placeholder="Buscar por cliente, título, código ou responsável..."
            className="w-full rounded-lg border border-slate-800 bg-slate-950 py-1.5 pl-8 pr-3 text-xs text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
          />
        </div>

        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="rounded-lg border border-slate-800 bg-slate-950 px-3 py-1.5 text-xs text-slate-300 focus:border-cyan-500 focus:outline-none"
        >
          <option value="all">Todas as Categorias</option>
          {categories.map(c => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>

        <select
          value={selectedPaymentStatus}
          onChange={(e) => setSelectedPaymentStatus(e.target.value)}
          className="rounded-lg border border-slate-800 bg-slate-950 px-3 py-1.5 text-xs text-slate-300 focus:border-cyan-500 focus:outline-none"
        >
          <option value="all">Status de Pagamento</option>
          <option value="pago">Pago Total</option>
          <option value="em_faturamento">Em Faturamento</option>
          <option value="pendente">Pendente</option>
          <option value="atrasado">Atrasado</option>
        </select>

        <select
          value={selectedProjectStatus}
          onChange={(e) => setSelectedProjectStatus(e.target.value)}
          className="rounded-lg border border-slate-800 bg-slate-950 px-3 py-1.5 text-xs text-slate-300 focus:border-cyan-500 focus:outline-none"
        >
          <option value="all">Status do Projeto</option>
          <option value="planejamento">Planejamento</option>
          <option value="em_andamento">Em Andamento</option>
          <option value="em_revisao">Em Revisão</option>
          <option value="concluido">Concluído</option>
          <option value="pausado">Pausado</option>
        </select>
      </div>

      {/* Services Table */}
      <div className="rounded-xl border border-slate-800 bg-slate-950 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead className="border-b border-slate-800 bg-slate-900/80 text-slate-400">
              <tr>
                <th className="px-4 py-3 font-semibold">Código / Cliente</th>
                <th className="px-4 py-3 font-semibold">Escopo & Categoria</th>
                <th className="px-4 py-3 font-semibold text-right">Valor Bruto</th>
                <th className="px-4 py-3 font-semibold text-right">Custo Direto</th>
                <th className="px-4 py-3 font-semibold text-right">Lucro Líquido</th>
                <th className="px-4 py-3 font-semibold text-center">Horas</th>
                <th className="px-4 py-3 font-semibold">Status Pagamento</th>
                <th className="px-4 py-3 font-semibold">Status Projeto</th>
                <th className="px-4 py-3 font-semibold text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredServices.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-slate-500">
                    Nenhum serviço encontrado com os filtros selecionados.
                  </td>
                </tr>
              ) : (
                filteredServices.map(service => {
                  const taxAmount = service.grossValue * (service.taxRate / 100);
                  const netProfit = service.grossValue - service.costAttributed - taxAmount;
                  const margin = service.grossValue > 0 ? (netProfit / service.grossValue) * 100 : 0;
                  const payBadge = getStatusBadgeInfo(service.paymentStatus);
                  const projBadge = getStatusBadgeInfo(service.projectStatus);

                  return (
                    <tr key={service.id} className="hover:bg-slate-900/40 transition-colors">
                      <td className="px-4 py-3">
                        <div className="font-mono text-[11px] text-cyan-400 font-semibold">{service.code}</div>
                        <div className="font-semibold text-slate-200 mt-0.5">{service.client}</div>
                        <div className="text-[11px] text-slate-500">{service.leadEngineer}</div>
                      </td>

                      <td className="px-4 py-3 max-w-xs">
                        <div className="font-medium text-slate-300 line-clamp-2">{service.title}</div>
                        <div className="text-[11px] text-slate-500 mt-0.5">{service.category}</div>
                      </td>

                      <td className="px-4 py-3 text-right font-mono font-bold text-white tabular-nums">
                        {formatCurrency(service.grossValue)}
                      </td>

                      <td className="px-4 py-3 text-right font-mono text-rose-400 tabular-nums">
                        {formatCurrency(service.costAttributed)}
                      </td>

                      <td className="px-4 py-3 text-right tabular-nums">
                        <div className="font-mono font-bold text-emerald-400">{formatCurrency(netProfit)}</div>
                        <div className="text-[10px] font-mono text-slate-400">{margin.toFixed(1)}% margem</div>
                      </td>

                      <td className="px-4 py-3 text-center font-mono text-slate-300">
                        <span>{service.actualHours}</span>
                        <span className="text-slate-600"> / </span>
                        <span className="text-slate-500">{service.estimatedHours}h</span>
                      </td>

                      <td className="px-4 py-3">
                        <select
                          value={service.paymentStatus}
                          onChange={(e) => updateService(service.id, { paymentStatus: e.target.value as PaymentStatus })}
                          className={`rounded px-2 py-1 text-[11px] font-semibold border ${payBadge.color} bg-slate-900 focus:outline-none`}
                        >
                          <option value="pago">Pago</option>
                          <option value="em_faturamento">Em Faturamento</option>
                          <option value="pendente">Pendente</option>
                          <option value="atrasado">Atrasado</option>
                        </select>
                      </td>

                      <td className="px-4 py-3">
                        <select
                          value={service.projectStatus}
                          onChange={(e) => updateService(service.id, { projectStatus: e.target.value as ProjectStatus })}
                          className={`rounded px-2 py-1 text-[11px] font-semibold border ${projBadge.color} bg-slate-900 focus:outline-none`}
                        >
                          <option value="planejamento">Planejamento</option>
                          <option value="em_andamento">Em Andamento</option>
                          <option value="em_revisao">Em Revisão</option>
                          <option value="concluido">Concluído</option>
                          <option value="pausado">Pausado</option>
                        </select>
                      </td>

                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {onOpenProntuario && (
                            <button
                              onClick={() => onOpenProntuario(service.id)}
                              className="p-1.5 rounded-lg text-cyan-400 bg-cyan-950/40 border border-cyan-800/40 hover:bg-cyan-900/50 hover:text-white transition-colors"
                              title="Abrir Prontuário Clínico do Software"
                            >
                              <Stethoscope className="h-3.5 w-3.5" />
                            </button>
                          )}
                          <button
                            onClick={() => onOpenInvoiceModal(service)}
                            className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-cyan-400 transition-colors"
                            title="Visualizar Recibo / Proposta"
                          >
                            <FileText className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => onOpenServiceModal(service)}
                            className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
                            title="Editar Serviço"
                          >
                            <Edit2 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => {
                              if (window.confirm(`Deseja excluir o serviço ${service.code} (${service.title})?`)) {
                                deleteService(service.id);
                              }
                            }}
                            className="p-1.5 rounded-lg text-slate-400 hover:bg-rose-950/60 hover:text-rose-400 transition-colors"
                            title="Excluir Serviço"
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
