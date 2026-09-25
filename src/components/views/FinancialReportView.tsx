import React from 'react';
import { 
  FileText, 
  Printer, 
  Download, 
  TrendingUp, 
  ShieldCheck, 
  Building2, 
  Percent, 
  DollarSign,
  ArrowDownRight,
  Sparkles
} from 'lucide-react';
import { useData } from '../../context/DataContext';
import { formatCurrency, formatPercent } from '../../utils/formatters';

export const FinancialReportView: React.FC = () => {
  const { services, expenses, metrics, exportBackupJson } = useData();

  // DRE Calculations
  const receitaBruta = services.reduce((acc, s) => acc + s.grossValue, 0);
  const impostosDeducoes = services.reduce((acc, s) => acc + (s.grossValue * (s.taxRate / 100)), 0);
  const receitaLiquida = receitaBruta - impostosDeducoes;

  // Custos diretos de terceiros alocados a serviços (CSP)
  const custoServicosPrestados = expenses
    .filter(e => e.category === 'Equipe & Terceirizados')
    .reduce((acc, e) => acc + e.amount, 0);

  const lucroBruto = receitaLiquida - custoServicosPrestados;
  const margemBruta = receitaLiquida > 0 ? (lucroBruto / receitaLiquida) * 100 : 0;

  // Despesas Operacionais (OPEX)
  const despesasCloud = expenses
    .filter(e => e.category === 'Infraestrutura Cloud')
    .reduce((acc, e) => acc + e.amount, 0);

  const despesasSaaS = expenses
    .filter(e => e.category === 'Licenças & SaaS')
    .reduce((acc, e) => acc + e.amount, 0);

  const despesasMarketing = expenses
    .filter(e => e.category === 'Marketing & Comercial')
    .reduce((acc, e) => acc + e.amount, 0);

  const despesasAdministrativas = expenses
    .filter(e => e.category === 'Operacional & Escritório' || e.category === 'Impostos & Tributos')
    .reduce((acc, e) => acc + e.amount, 0);

  const totalOpex = despesasCloud + despesasSaaS + despesasMarketing + despesasAdministrativas;
  const lucroLiquidoRealizado = lucroBruto - totalOpex;
  const margemLiquida = receitaBruta > 0 ? (lucroLiquidoRealizado / receitaBruta) * 100 : 0;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header & Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4 no-print">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-cyan-400 uppercase tracking-wider">
            <FileText className="h-3.5 w-3.5" />
            <span>Demonstrativo Contábil & Gerencial</span>
          </div>
          <h2 className="mt-0.5 text-xl font-bold tracking-tight text-white">
            DRE - Demonstrativo de Resultado do Exercício
          </h2>
          <p className="text-xs text-slate-400">
            Relatório oficial estruturado com apuração de receitas, deduções, margem de contribuição e EBITDA
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700 transition-all shadow-sm"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>Imprimir / Gerar PDF</span>
          </button>
          <button
            onClick={exportBackupJson}
            className="flex items-center gap-1.5 rounded-xl bg-cyan-500 px-4 py-2 text-xs font-semibold text-slate-950 shadow-md transition-all hover:bg-cyan-400"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Exportar Dados</span>
          </button>
        </div>
      </div>

      {/* Printable Sheet */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-8 shadow-2xl print:bg-white print:text-black print:border-none print:shadow-none print:p-0">
        {/* Report Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800 print:border-slate-300">
          <div>
            <div className="text-lg font-bold text-white print:text-slate-900 tracking-tight flex items-center gap-2">
              <span className="p-1.5 rounded bg-cyan-500 text-slate-950 text-xs font-mono font-black">DT</span>
              <span>Datechnologia Soluções Tecnológicas Ltda.</span>
            </div>
            <p className="text-xs text-slate-400 print:text-slate-600 mt-0.5">
              CNPJ: 48.291.034/0001-89 · Regimes: Simples Nacional · Setor: Tecnologia & Consultoria
            </p>
          </div>

          <div className="text-left sm:text-right text-xs text-slate-400 print:text-slate-600 font-mono">
            <div>Período: <strong className="text-slate-200 print:text-black">Consolidação Anual / Mensal 2026</strong></div>
            <div>Emissão: <strong className="text-slate-200 print:text-black">{new Date().toLocaleDateString('pt-BR')}</strong></div>
          </div>
        </div>

        {/* DRE Line-by-Line Table */}
        <div className="mt-6 divide-y divide-slate-800/80 print:divide-slate-200 text-xs font-mono">
          {/* 1. Receita Bruta */}
          <div className="flex items-center justify-between py-3 font-semibold text-white print:text-black">
            <span className="text-sm">1. RECEITA OPERACIONAL BRUTA</span>
            <span className="text-sm text-cyan-400 print:text-blue-700 font-bold">{formatCurrency(receitaBruta)}</span>
          </div>

          {/* Deduções */}
          <div className="flex items-center justify-between py-2 text-slate-400 print:text-slate-600 pl-4">
            <span>(-) Deduções da Receita / Tributos Simples Nacional (6.0% Médio)</span>
            <span className="text-rose-400 print:text-red-600">({formatCurrency(impostosDeducoes)})</span>
          </div>

          {/* 2. Receita Líquida */}
          <div className="flex items-center justify-between py-3 font-semibold text-white print:text-black bg-slate-950/40 print:bg-slate-100 px-2 rounded">
            <span>2. (=) RECEITA OPERACIONAL LÍQUIDA</span>
            <span className="text-emerald-400 print:text-emerald-800 font-bold">{formatCurrency(receitaLiquida)}</span>
          </div>

          {/* 3. CSP */}
          <div className="flex items-center justify-between py-2 text-slate-400 print:text-slate-600 pl-4">
            <span>(-) Custos dos Serviços Prestados (CSP - Folha PJ de Especialistas)</span>
            <span className="text-rose-400 print:text-red-600">({formatCurrency(custoServicosPrestados)})</span>
          </div>

          {/* 4. Lucro Bruto */}
          <div className="flex items-center justify-between py-3 font-semibold text-white print:text-black bg-slate-950/40 print:bg-slate-100 px-2 rounded">
            <span>3. (=) LUCRO BRUTO (Margem Bruta: {margemBruta.toFixed(1)}%)</span>
            <span className="text-emerald-400 print:text-emerald-800 font-bold">{formatCurrency(lucroBruto)}</span>
          </div>

          {/* 5. Despesas Operacionais */}
          <div className="py-2 text-slate-300 print:text-black font-semibold">
            <span>4. (-) DESPESAS OPERACIONAIS (OPEX)</span>
          </div>

          <div className="flex items-center justify-between py-1.5 text-slate-400 print:text-slate-600 pl-4">
            <span>Infraestrutura Cloud & Servidores (AWS, GCP, Vercel)</span>
            <span>{formatCurrency(despesasCloud)}</span>
          </div>

          <div className="flex items-center justify-between py-1.5 text-slate-400 print:text-slate-600 pl-4">
            <span>Licenças & Ferramentas SaaS (GitHub, Figma, Slack)</span>
            <span>{formatCurrency(despesasSaaS)}</span>
          </div>

          <div className="flex items-center justify-between py-1.5 text-slate-400 print:text-slate-600 pl-4">
            <span>Marketing, Vendas & Tráfego B2B</span>
            <span>{formatCurrency(despesasMarketing)}</span>
          </div>

          <div className="flex items-center justify-between py-1.5 text-slate-400 print:text-slate-600 pl-4">
            <span>Despesas Administrativas, Escritório & Contabilidade</span>
            <span>{formatCurrency(despesasAdministrativas)}</span>
          </div>

          {/* Total OPEX */}
          <div className="flex items-center justify-between py-2 text-slate-400 print:text-slate-700 pl-4 font-semibold">
            <span>Total das Despesas Operacionais</span>
            <span className="text-rose-400 print:text-red-600">({formatCurrency(totalOpex)})</span>
          </div>

          {/* 6. Lucro Líquido Final */}
          <div className="flex items-center justify-between py-4 font-bold text-white print:text-black bg-cyan-950/40 print:bg-emerald-50 px-3 rounded-lg border border-cyan-500/30 print:border-emerald-300">
            <div className="flex flex-col">
              <span className="text-sm">5. (=) LUCRO LÍQUIDO FINAL DO EXERCÍCIO</span>
              <span className="text-[11px] text-cyan-400 print:text-emerald-700 font-normal">
                Margem Líquida Operacional: {margemLiquida.toFixed(1)}%
              </span>
            </div>
            <span className="text-lg text-emerald-400 print:text-emerald-700">{formatCurrency(lucroLiquidoRealizado)}</span>
          </div>
        </div>

        {/* Footnotes & Executive Signatures */}
        <div className="mt-8 pt-6 border-t border-slate-800 print:border-slate-300 grid grid-cols-1 sm:grid-cols-2 gap-8 text-xs text-slate-400 print:text-slate-600">
          <div>
            <span className="font-semibold text-slate-200 print:text-slate-800">Notas Explicativas:</span>
            <p className="mt-1 leading-relaxed">
              Demonstrativo apurado sob o regime de competência com conciliação das contas bancárias corporativas e lançamentos em tempo real no painel de gestão Datechnologia.
            </p>
          </div>
          <div className="flex flex-col items-center justify-end text-center">
            <div className="w-48 border-b border-slate-700 print:border-slate-400 pb-1 mb-1">
              <span className="font-semibold text-slate-200 print:text-black">Diretoria Executiva</span>
            </div>
            <span>Datechnologia Soluções Tecnológicas</span>
          </div>
        </div>
      </div>
    </div>
  );
};
