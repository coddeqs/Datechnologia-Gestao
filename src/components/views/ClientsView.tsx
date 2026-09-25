import React, { useState } from 'react';
import { 
  Users, 
  Plus, 
  Search, 
  Briefcase, 
  TrendingUp, 
  Percent, 
  Mail, 
  Phone, 
  Star,
  ExternalLink,
  ShieldCheck
} from 'lucide-react';
import { useData } from '../../context/DataContext';
import { formatCurrency, formatPercent } from '../../utils/formatters';
import { ClientProfile } from '../../types';

interface ClientsViewProps {
  onSelectView: (view: string) => void;
}

export const ClientsView: React.FC<ClientsViewProps> = ({ onSelectView }) => {
  const { clients, services, expenses, addClient, updateClient } = useData();
  const [search, setSearch] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [newClient, setNewClient] = useState({
    name: '',
    industry: '',
    contactName: '',
    email: '',
    phone: '',
    status: 'ativo' as const,
    rating: 5
  });

  const filteredClients = clients.filter(c => 
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.industry.toLowerCase().includes(search.toLowerCase()) ||
    c.contactName.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-cyan-400 uppercase tracking-wider">
            <Users className="h-3.5 w-3.5" />
            <span>Portfólio de Contas & Rentabilidade</span>
          </div>
          <h2 className="mt-0.5 text-xl font-bold tracking-tight text-white">
            Clientes & Margens por Projeto
          </h2>
          <p className="text-xs text-slate-400">
            Análise consolidada de lucratividade, histórico de contratos e saúde da relação comercial
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-1.5 rounded-xl bg-cyan-500 px-4 py-2 text-xs font-semibold text-slate-950 shadow-md transition-all hover:bg-cyan-400"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Novo Cliente</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-500" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar cliente por nome, setor ou contato..."
          className="w-full rounded-lg border border-slate-800 bg-slate-950 py-1.5 pl-8 pr-3 text-xs text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
        />
      </div>

      {/* Clients Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredClients.map((client) => {
          // Calculate client metrics
          const clientServices = services.filter(s => s.client.toLowerCase() === client.name.toLowerCase());
          const totalBilled = clientServices.reduce((acc, s) => acc + s.grossValue, 0);
          const totalCost = clientServices.reduce((acc, s) => acc + s.costAttributed, 0);
          const totalTax = clientServices.reduce((acc, s) => acc + (s.grossValue * (s.taxRate / 100)), 0);
          const netProfit = totalBilled - totalCost - totalTax;
          const margin = totalBilled > 0 ? (netProfit / totalBilled) * 100 : 0;

          return (
            <div
              key={client.id}
              className="p-5 rounded-2xl border border-slate-800 bg-slate-900/60 hover:border-slate-700 transition-all space-y-4 shadow-xl"
            >
              {/* Header */}
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-base font-bold text-white">{client.name}</h3>
                  <p className="text-xs text-slate-400">{client.industry}</p>
                </div>
                <span className={`text-[10px] font-semibold px-2 py-0.5 rounded uppercase font-mono ${
                  client.status === 'ativo' 
                    ? 'bg-emerald-950/60 text-emerald-400 border border-emerald-800' 
                    : 'bg-slate-800 text-slate-400'
                }`}>
                  {client.status}
                </span>
              </div>

              {/* Financial Box */}
              <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800/80 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Total Faturado</span>
                  <span className="font-mono font-bold text-white">{formatCurrency(totalBilled)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Custos & Impostos</span>
                  <span className="font-mono text-rose-400">{formatCurrency(totalCost + totalTax)}</span>
                </div>
                <div className="flex items-center justify-between pt-1.5 border-t border-slate-800">
                  <span className="font-semibold text-slate-200">Lucro Líquido</span>
                  <div className="text-right">
                    <div className="font-mono font-bold text-emerald-400">{formatCurrency(netProfit)}</div>
                    <div className="text-[10px] font-mono text-cyan-400 font-semibold">{margin.toFixed(1)}% margem</div>
                  </div>
                </div>
              </div>

              {/* Contact Info */}
              <div className="space-y-1.5 text-xs text-slate-400">
                <div className="flex items-center gap-2">
                  <span className="text-slate-500 font-medium">Contato:</span>
                  <span className="text-slate-300 font-semibold">{client.contactName}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="h-3 w-3 text-slate-500" />
                  <span className="text-slate-300 truncate">{client.email}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="h-3 w-3 text-slate-500" />
                  <span className="text-slate-300">{client.phone}</span>
                </div>
              </div>

              {/* Active contracts count */}
              <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-xs">
                <span className="text-slate-500">{clientServices.length} contrato(s) registrado(s)</span>
                <button
                  onClick={() => onSelectView('services')}
                  className="text-cyan-400 hover:text-cyan-300 font-medium flex items-center gap-1"
                >
                  <span>Ver Contratos</span>
                  <ExternalLink className="h-3 w-3" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Client Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl space-y-4">
            <h3 className="text-base font-bold text-white">Cadastrar Novo Cliente</h3>

            <div className="space-y-3 text-xs">
              <div>
                <label className="text-slate-400">Razão Social / Nome Fantasia</label>
                <input
                  type="text"
                  value={newClient.name}
                  onChange={(e) => setNewClient({ ...newClient, name: e.target.value })}
                  placeholder="Ex: Grupo Tech Brasil"
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white focus:border-cyan-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-slate-400">Setor de Atuação</label>
                <input
                  type="text"
                  value={newClient.industry}
                  onChange={(e) => setNewClient({ ...newClient, industry: e.target.value })}
                  placeholder="Ex: Fintech, Varejo, Saúde..."
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white focus:border-cyan-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-slate-400">Nome do Contato / Diretor</label>
                <input
                  type="text"
                  value={newClient.contactName}
                  onChange={(e) => setNewClient({ ...newClient, contactName: e.target.value })}
                  placeholder="Ex: Marcelo Dias"
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white focus:border-cyan-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-slate-400">E-mail</label>
                  <input
                    type="email"
                    value={newClient.email}
                    onChange={(e) => setNewClient({ ...newClient, email: e.target.value })}
                    placeholder="contato@empresa.com"
                    className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white focus:border-cyan-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-slate-400">Telefone</label>
                  <input
                    type="text"
                    value={newClient.phone}
                    onChange={(e) => setNewClient({ ...newClient, phone: e.target.value })}
                    placeholder="(11) 99999-9999"
                    className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white focus:border-cyan-500 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
              <button
                onClick={() => setShowAddModal(false)}
                className="px-3 py-1.5 rounded-lg text-xs text-slate-400 hover:text-white"
              >
                Cancelar
              </button>
              <button
                onClick={() => {
                  if (newClient.name.trim()) {
                    addClient(newClient);
                    setShowAddModal(false);
                    setNewClient({
                      name: '',
                      industry: '',
                      contactName: '',
                      email: '',
                      phone: '',
                      status: 'ativo',
                      rating: 5
                    });
                  }
                }}
                className="px-4 py-1.5 rounded-lg bg-cyan-500 text-xs font-semibold text-slate-950 hover:bg-cyan-400"
              >
                Cadastrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
