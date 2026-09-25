import React from 'react';
import { X, Printer, Download, CheckCircle2, ShieldCheck, FileSpreadsheet } from 'lucide-react';
import { ServiceContract } from '../../types';
import { formatCurrency, formatDate } from '../../utils/formatters';

interface InvoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  service: ServiceContract | null;
}

export const InvoiceModal: React.FC<InvoiceModalProps> = ({ isOpen, onClose, service }) => {
  if (!isOpen || !service) return null;

  const taxAmount = service.grossValue * (service.taxRate / 100);
  const netValue = service.grossValue - taxAmount;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="w-full max-w-2xl rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl space-y-6 my-8 print:bg-white print:text-black print:border-none print:shadow-none print:p-0">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3 no-print">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded bg-cyan-500 text-slate-950 text-xs font-mono font-black">DT</span>
            <h3 className="text-sm font-bold text-white">Comprovante de Serviço & Faturamento</h3>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-800 text-xs text-slate-200 hover:bg-slate-700"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>Imprimir</span>
            </button>
            <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-white">
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Invoice Body */}
        <div className="space-y-6 text-xs">
          {/* Header Info */}
          <div className="flex justify-between items-start border-b border-slate-800 pb-4">
            <div>
              <h2 className="text-base font-bold text-white print:text-black">Datechnologia Soluções Ltda</h2>
              <p className="text-slate-400 print:text-slate-600 text-[11px]">Prestação de Serviços de TI & Engenharia de Software</p>
              <p className="text-slate-400 print:text-slate-600 text-[11px]">São Paulo - SP · CNPJ: 48.291.034/0001-89</p>
            </div>
            <div className="text-right font-mono">
              <div className="text-cyan-400 print:text-blue-700 font-bold">{service.code}</div>
              <div className="text-slate-400 print:text-slate-600 text-[11px]">Emissão: {formatDate(service.startDate)}</div>
              <div className="text-slate-400 print:text-slate-600 text-[11px]">Vencimento: {formatDate(service.deadline)}</div>
            </div>
          </div>

          {/* Client Box */}
          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
            <span className="text-[10px] uppercase font-bold text-slate-500">Tomador dos Serviços:</span>
            <div className="font-bold text-white print:text-black text-sm">{service.client}</div>
            <div className="text-slate-400 text-[11px]">Status Financeiro: <strong className="uppercase text-cyan-400">{service.paymentStatus}</strong></div>
          </div>

          {/* Scope details */}
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-500">Descrição dos Serviços Prestados:</span>
            <div className="mt-1 p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
              <div className="font-semibold text-white print:text-black text-sm">{service.title}</div>
              <div className="text-slate-400 text-xs">{service.notes || 'Serviços de desenvolvimento, consultoria técnica e suporte de engenharia.'}</div>
              <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400">
                <span>Categoria: {service.category}</span>
                <span>Responsável Técnico: {service.leadEngineer}</span>
                <span>Horas: {service.actualHours}h executadas</span>
              </div>
            </div>
          </div>

          {/* Values breakdown table */}
          <div className="rounded-xl border border-slate-800 bg-slate-950 overflow-hidden">
            <div className="flex items-center justify-between p-3 border-b border-slate-800">
              <span className="text-slate-400">Valor Bruto dos Serviços</span>
              <span className="font-mono font-bold text-white print:text-black text-sm">{formatCurrency(service.grossValue)}</span>
            </div>
            <div className="flex items-center justify-between p-2.5 px-3 border-b border-slate-800 text-slate-400">
              <span>(-) Retenção Tributária Simples Nacional ({service.taxRate}%)</span>
              <span className="font-mono text-rose-400">({formatCurrency(taxAmount)})</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-slate-900/60 font-bold text-white print:text-black">
              <span>(=) Valor Líquido Faturado</span>
              <span className="font-mono text-base text-emerald-400 print:text-emerald-700">{formatCurrency(netValue)}</span>
            </div>
          </div>

          {/* Bank details for payment */}
          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-[11px] text-slate-400 space-y-1">
            <div className="font-semibold text-slate-300">Dados para Pagamento Bancário / PIX:</div>
            <div>Chave PIX (CNPJ): <strong className="font-mono text-cyan-400">48.291.034/0001-89</strong></div>
            <div>Banco: Itaú Unibanco (341) · Agência: 0842 · Conta Corrente: 48920-1 · Datechnologia Ltda</div>
          </div>
        </div>

        <div className="flex justify-end pt-2 no-print">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-slate-800 text-xs font-semibold text-slate-200 hover:bg-slate-700"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
};
