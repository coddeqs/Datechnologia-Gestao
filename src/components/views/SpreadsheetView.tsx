import React, { useState, useRef, useEffect, useMemo } from 'react';
import { 
  Plus, 
  Trash2, 
  Download, 
  Upload, 
  HelpCircle,
  FileSpreadsheet,
  Sigma,
  Calculator,
  RefreshCw,
  Copy,
  Table
} from 'lucide-react';
import { useData } from '../../context/DataContext';
import { evaluateCell, formatRenderedCell, indexToColumnLetter } from '../../utils/formulaEngine';
import { SpreadsheetCell } from '../../types';

export const SpreadsheetView: React.FC = () => {
  const { 
    spreadsheetTabs, 
    activeSheetId, 
    setActiveSheetId, 
    updateCell, 
    addRow, 
    deleteRow, 
    addColumn, 
    addSheet, 
    deleteSheet,
    importCsvToSheet
  } = useData();

  const currentSheet = spreadsheetTabs.find(s => s.id === activeSheetId) || spreadsheetTabs[0];

  const [selectedCell, setSelectedCell] = useState<{ row: number; col: string; colIndex: number } | null>({
    row: 0,
    col: currentSheet?.columns[0]?.id || 'A',
    colIndex: 0
  });

  const [isEditing, setIsEditing] = useState(false);
  const [formulaInputValue, setFormulaInputValue] = useState('');
  const [showFormulaHelper, setShowFormulaHelper] = useState(false);
  const [newSheetName, setNewSheetName] = useState('');
  const [showNewSheetModal, setShowNewSheetModal] = useState(false);
  const [newColTitle, setNewColTitle] = useState('');
  const [newColType, setNewColType] = useState<'text' | 'number' | 'currency' | 'percent'>('currency');
  const [showNewColModal, setShowNewColModal] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const cellInputRef = useRef<HTMLInputElement>(null);

  // Sync selected cell raw value to formula bar
  useEffect(() => {
    if (selectedCell && currentSheet) {
      const cell = currentSheet.rows[selectedCell.row]?.[selectedCell.col];
      setFormulaInputValue(cell?.raw || '');
    }
  }, [selectedCell, currentSheet]);

  // Focus input when editing
  useEffect(() => {
    if (isEditing && cellInputRef.current) {
      cellInputRef.current.focus();
      cellInputRef.current.select();
    }
  }, [isEditing]);

  const handleCellClick = (rowIndex: number, colId: string, colIndex: number) => {
    setSelectedCell({ row: rowIndex, col: colId, colIndex });
    setIsEditing(false);
  };

  const handleCellDoubleClick = (rowIndex: number, colId: string, colIndex: number) => {
    setSelectedCell({ row: rowIndex, col: colId, colIndex });
    setIsEditing(true);
  };

  const commitCellValue = (value: string) => {
    if (selectedCell && currentSheet) {
      updateCell(currentSheet.id, selectedCell.row, selectedCell.col, { raw: value });
    }
    setIsEditing(false);
  };

  const handleFormulaBarKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      commitCellValue(formulaInputValue);
    } else if (e.key === 'Escape') {
      if (selectedCell && currentSheet) {
        const cell = currentSheet.rows[selectedCell.row]?.[selectedCell.col];
        setFormulaInputValue(cell?.raw || '');
      }
      setIsEditing(false);
    }
  };

  // Quick insert formula
  const insertFormulaTemplate = (template: string) => {
    if (!selectedCell || !currentSheet) return;
    setFormulaInputValue(template);
    commitCellValue(template);
    setShowFormulaHelper(false);
  };

  // Export current sheet to CSV
  const handleExportCsv = () => {
    if (!currentSheet) return;
    const headerRow = currentSheet.columns.map(c => `"${c.title}"`).join(',');
    const dataRows = currentSheet.rows.map((row, rIdx) => {
      return currentSheet.columns.map((col, cIdx) => {
        const cell = row[col.id];
        const val = cell ? evaluateCell(cell.raw, currentSheet.rows, currentSheet.columns, rIdx, cIdx) : '';
        return `"${String(val).replace(/"/g, '""')}"`;
      }).join(',');
    });

    const csvContent = [headerRow, ...dataRows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${currentSheet.name.toLowerCase().replace(/\s+/g, '-')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Import CSV
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && currentSheet) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const content = event.target?.result as string;
        if (content) {
          importCsvToSheet(currentSheet.id, content);
        }
      };
      reader.readAsText(file);
    }
  };

  // Auto calculate stats for bottom bar
  const bottomBarStats = useMemo(() => {
    if (!currentSheet || !selectedCell) return null;
    const colId = selectedCell.col;
    let sum = 0;
    let count = 0;
    let numCount = 0;

    currentSheet.rows.forEach((row, rIdx) => {
      const cell = row[colId];
      if (cell && cell.raw) {
        count++;
        const evaluated = evaluateCell(cell.raw, currentSheet.rows, currentSheet.columns, rIdx, selectedCell.colIndex);
        const cleanStr = String(evaluated).replace(/[R$\s%]/g, '').replace(/\./g, '').replace(',', '.');
        const num = parseFloat(cleanStr);
        if (!isNaN(num)) {
          sum += num;
          numCount++;
        }
      }
    });

    return {
      sum: numCount > 0 ? sum : null,
      avg: numCount > 0 ? sum / numCount : null,
      count,
      rowCount: currentSheet.rows.length,
      colCount: currentSheet.columns.length
    };
  }, [currentSheet, selectedCell]);

  if (!currentSheet) {
    return <div className="p-8 text-center text-slate-400">Nenhuma planilha carregada.</div>;
  }

  const selectedColLetter = selectedCell ? indexToColumnLetter(selectedCell.colIndex) : 'A';
  const selectedCellLabel = selectedCell ? `${selectedColLetter}${selectedCell.row + 1}` : 'A1';

  return (
    <div className="space-y-4 pb-12">
      {/* Header & Sheet Tabs */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-3">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-cyan-400 uppercase tracking-wider">
            <FileSpreadsheet className="h-3.5 w-3.5" />
            <span>Planilha Excel Dinâmica em Tempo Real</span>
          </div>
          <h2 className="mt-0.5 text-xl font-bold tracking-tight text-white">
            {currentSheet.name}
          </h2>
          <p className="text-xs text-slate-400">
            {currentSheet.description} · Edição de células com suporte a fórmulas (=SOMA, =LUCRO, =MARGEM, expressões aritméticas)
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => addRow(currentSheet.id)}
            className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-700 transition-colors"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>+ Linha</span>
          </button>

          <button
            onClick={() => setShowNewColModal(true)}
            className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-700 transition-colors"
          >
            <Table className="h-3.5 w-3.5" />
            <span>+ Coluna</span>
          </button>

          {selectedCell && (
            <button
              onClick={() => deleteRow(currentSheet.id, selectedCell.row)}
              className="flex items-center gap-1.5 rounded-lg border border-rose-900/40 bg-rose-950/30 px-3 py-1.5 text-xs font-semibold text-rose-300 hover:bg-rose-900/40 transition-colors"
              title="Excluir linha selecionada"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Excluir Linha {selectedCell.row + 1}</span>
            </button>
          )}

          <button
            onClick={handleExportCsv}
            className="flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Exportar CSV</span>
          </button>

          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
          >
            <Upload className="h-3.5 w-3.5" />
            <span>Importar CSV</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv"
            onChange={handleFileUpload}
            className="hidden"
          />
        </div>
      </div>

      {/* Sheet Tabs Bar */}
      <div className="flex items-center gap-1.5 border-b border-slate-800/80 pb-2 overflow-x-auto">
        {spreadsheetTabs.map(tab => (
          <div key={tab.id} className="flex items-center group">
            <button
              onClick={() => {
                setActiveSheetId(tab.id);
                setSelectedCell({ row: 0, col: tab.columns[0]?.id || 'A', colIndex: 0 });
              }}
              className={`flex items-center gap-2 rounded-t-lg px-3.5 py-2 text-xs font-semibold transition-all ${
                tab.id === activeSheetId
                  ? 'border-b-2 border-cyan-400 bg-slate-900 text-cyan-300 shadow-sm'
                  : 'text-slate-400 hover:bg-slate-900/50 hover:text-slate-200'
              }`}
            >
              <FileSpreadsheet className="h-3.5 w-3.5 text-cyan-400" />
              <span>{tab.name}</span>
            </button>
            {spreadsheetTabs.length > 1 && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  if (window.confirm(`Deseja excluir a aba "${tab.name}"?`)) {
                    deleteSheet(tab.id);
                  }
                }}
                className="opacity-0 group-hover:opacity-100 p-1 text-slate-500 hover:text-rose-400 transition-opacity"
                title="Excluir aba"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            )}
          </div>
        ))}

        <button
          onClick={() => setShowNewSheetModal(true)}
          className="flex items-center gap-1 rounded-lg border border-dashed border-slate-700 px-2.5 py-1 text-xs text-slate-400 hover:border-cyan-500 hover:text-cyan-400 transition-colors ml-2"
        >
          <Plus className="h-3 w-3" />
          <span>Nova Aba</span>
        </button>
      </div>

      {/* Excel Formula Bar */}
      <div className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-900/90 p-2.5 shadow-inner">
        <div className="flex items-center justify-center min-w-[60px] px-2 py-1 rounded bg-slate-950 border border-slate-800 text-xs font-mono font-bold text-cyan-400">
          {selectedCellLabel}
        </div>

        <div className="flex items-center text-slate-500 font-mono text-sm">
          <Sigma className="h-4 w-4" />
        </div>

        <input
          type="text"
          value={formulaInputValue}
          onChange={(e) => setFormulaInputValue(e.target.value)}
          onKeyDown={handleFormulaBarKeyDown}
          onBlur={() => commitCellValue(formulaInputValue)}
          placeholder="Digite um valor ou fórmula (ex: =SOMA(C1:C7) ou =C1-D1 ou =LUCRO(C1, D1))"
          className="flex-1 bg-transparent px-2 py-1 text-xs font-mono text-white placeholder-slate-500 focus:outline-none"
        />

        <div className="relative">
          <button
            onClick={() => setShowFormulaHelper(!showFormulaHelper)}
            className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-300 hover:bg-slate-700 transition-colors"
          >
            <Calculator className="h-3.5 w-3.5 text-cyan-400" />
            <span>Fórmulas</span>
          </button>

          {showFormulaHelper && (
            <div className="absolute right-0 top-full mt-2 w-72 rounded-xl border border-slate-700 bg-slate-900 p-3 shadow-2xl z-50 space-y-2 text-xs">
              <div className="font-semibold text-slate-200 border-b border-slate-800 pb-1.5 flex items-center justify-between">
                <span>Fórmulas Rápidas</span>
                <span className="text-[10px] text-cyan-400 font-mono">Datechnologia Calc</span>
              </div>
              <div className="space-y-1">
                <button
                  onClick={() => insertFormulaTemplate(`=SOMA(C1:C${currentSheet.rows.length})`)}
                  className="w-full text-left p-1.5 rounded hover:bg-slate-800 text-slate-300 hover:text-white"
                >
                  <span className="font-mono text-cyan-400 font-semibold">=SOMA(C1:C{currentSheet.rows.length})</span>
                  <p className="text-[10px] text-slate-500">Soma valores do intervalo</p>
                </button>
                <button
                  onClick={() => insertFormulaTemplate(`=MEDIA(C1:C${currentSheet.rows.length})`)}
                  className="w-full text-left p-1.5 rounded hover:bg-slate-800 text-slate-300 hover:text-white"
                >
                  <span className="font-mono text-cyan-400 font-semibold">=MEDIA(C1:C{currentSheet.rows.length})</span>
                  <p className="text-[10px] text-slate-500">Média aritmética do intervalo</p>
                </button>
                <button
                  onClick={() => insertFormulaTemplate(`=LUCRO(C1, D1)`)}
                  className="w-full text-left p-1.5 rounded hover:bg-slate-800 text-slate-300 hover:text-white"
                >
                  <span className="font-mono text-emerald-400 font-semibold">=LUCRO(C1, D1)</span>
                  <p className="text-[10px] text-slate-500">Calcula Receita - Custo</p>
                </button>
                <button
                  onClick={() => insertFormulaTemplate(`=MARGEM(C1, D1)`)}
                  className="w-full text-left p-1.5 rounded hover:bg-slate-800 text-slate-300 hover:text-white"
                >
                  <span className="font-mono text-indigo-400 font-semibold">=MARGEM(C1, D1)</span>
                  <p className="text-[10px] text-slate-500">Percentual de margem ((C1-D1)/C1*100)</p>
                </button>
                <button
                  onClick={() => insertFormulaTemplate(`=C1*0.06`)}
                  className="w-full text-left p-1.5 rounded hover:bg-slate-800 text-slate-300 hover:text-white"
                >
                  <span className="font-mono text-amber-400 font-semibold">=C1*0.06</span>
                  <p className="text-[10px] text-slate-500">Alíquota Simples Nacional 6%</p>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Main Excel Spreadsheet Grid */}
      <div className="rounded-xl border border-slate-800 bg-slate-950 overflow-hidden shadow-2xl">
        <div className="overflow-x-auto max-h-[580px] overflow-y-auto">
          <table className="w-full border-collapse text-xs text-left">
            {/* Header with Columns A, B, C, D... */}
            <thead className="sticky top-0 z-20 bg-slate-900 border-b border-slate-800 select-none">
              <tr>
                {/* Top-left empty box */}
                <th className="w-12 border-r border-b border-slate-800 bg-slate-950 p-2 text-center text-slate-500 font-mono">
                  #
                </th>
                {currentSheet.columns.map((col, cIdx) => (
                  <th
                    key={col.id}
                    style={{ minWidth: col.width }}
                    className="border-r border-b border-slate-800 bg-slate-900 px-3 py-2 text-slate-300 font-semibold"
                  >
                    <div className="flex items-center justify-between">
                      <span className="truncate">{col.title}</span>
                      <span className="font-mono text-[10px] text-slate-500 uppercase ml-1">
                        {indexToColumnLetter(cIdx)}
                      </span>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>

            {/* Rows */}
            <tbody className="divide-y divide-slate-800/60 font-mono">
              {currentSheet.rows.map((row, rIdx) => {
                const isSelectedRow = selectedCell?.row === rIdx;

                return (
                  <tr 
                    key={rIdx} 
                    className={`hover:bg-slate-900/60 transition-colors ${
                      isSelectedRow ? 'bg-slate-900/30' : ''
                    }`}
                  >
                    {/* Row Index Indicator (1, 2, 3...) */}
                    <td className="w-12 border-r border-slate-800/80 bg-slate-950/80 p-2 text-center text-slate-500 select-none font-bold text-[11px]">
                      {rIdx + 1}
                    </td>

                    {/* Columns Cells */}
                    {currentSheet.columns.map((col, cIdx) => {
                      const cell = row[col.id] || { raw: '', type: col.type };
                      const isSelected = selectedCell?.row === rIdx && selectedCell?.col === col.id;
                      const evaluated = evaluateCell(cell.raw, currentSheet.rows, currentSheet.columns, rIdx, cIdx);
                      const formatted = formatRenderedCell(evaluated, cell.type || col.type);
                      const isFormula = String(cell.raw || '').startsWith('=');
                      const isBold = cell.isBold;

                      return (
                        <td
                          key={col.id}
                          onClick={() => handleCellClick(rIdx, col.id, cIdx)}
                          onDoubleClick={() => handleCellDoubleClick(rIdx, col.id, cIdx)}
                          className={`relative border-r border-slate-800/60 px-3 py-2 tabular-nums cursor-cell transition-all ${
                            isSelected
                              ? 'ring-2 ring-cyan-400 bg-cyan-950/20 text-cyan-200 z-10'
                              : 'text-slate-200'
                          } ${isBold ? 'font-bold bg-slate-900/40 text-white' : ''}`}
                        >
                          {isSelected && isEditing ? (
                            <input
                              ref={cellInputRef}
                              type="text"
                              value={formulaInputValue}
                              onChange={(e) => setFormulaInputValue(e.target.value)}
                              onKeyDown={handleFormulaBarKeyDown}
                              onBlur={() => commitCellValue(formulaInputValue)}
                              className="w-full bg-slate-900 px-1 py-0.5 text-xs text-white border border-cyan-400 rounded outline-none font-mono"
                            />
                          ) : (
                            <div className="flex items-center justify-between gap-1 overflow-hidden">
                              <span className={`truncate ${col.type === 'currency' || col.type === 'number' || col.type === 'percent' ? 'ml-auto font-mono' : ''}`}>
                                {formatted || <span className="text-slate-700 italic select-none">-</span>}
                              </span>
                              {isFormula && !isSelected && (
                                <span className="h-1.5 w-1.5 rounded-full bg-cyan-500 shrink-0 opacity-40" title="Célula com fórmula ativa" />
                              )}
                            </div>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Excel-style Status Bar at Bottom */}
        <div className="flex flex-wrap items-center justify-between border-t border-slate-800 bg-slate-950 px-4 py-2 text-xs text-slate-400 font-mono">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              <span>Pronto</span>
            </span>
            <span>Planilha: <strong className="text-slate-200">{currentSheet.name}</strong></span>
            <span>Total de Linhas: <strong className="text-slate-200">{currentSheet.rows.length}</strong></span>
          </div>

          {bottomBarStats && (
            <div className="flex items-center gap-4 text-[11px]">
              {bottomBarStats.sum !== null && (
                <span>
                  SOMA: <strong className="text-emerald-400 font-mono">{bottomBarStats.sum.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</strong>
                </span>
              )}
              {bottomBarStats.avg !== null && (
                <span>
                  MÉDIA: <strong className="text-cyan-400 font-mono">{bottomBarStats.avg.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</strong>
                </span>
              )}
              <span>CONTAGEM: <strong className="text-slate-300 font-mono">{bottomBarStats.count}</strong></span>
            </div>
          )}
        </div>
      </div>

      {/* New Sheet Modal */}
      {showNewSheetModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-xl border border-slate-800 bg-slate-900 p-5 shadow-2xl space-y-4">
            <h3 className="text-sm font-semibold text-white">Criar Nova Aba de Planilha</h3>
            <div>
              <label className="text-xs text-slate-400">Nome da Planilha</label>
              <input
                type="text"
                value={newSheetName}
                onChange={(e) => setNewSheetName(e.target.value)}
                placeholder="Ex: Projeção 2027, Detalhes de Terceiros..."
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-xs text-white focus:border-cyan-500 focus:outline-none"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setShowNewSheetModal(false)}
                className="px-3 py-1.5 rounded-lg text-xs text-slate-400 hover:text-white"
              >
                Cancelar
              </button>
              <button
                onClick={() => {
                  if (newSheetName.trim()) {
                    addSheet(newSheetName.trim(), 'Planilha customizada de controle');
                    setNewSheetName('');
                    setShowNewSheetModal(false);
                  }
                }}
                className="px-4 py-1.5 rounded-lg bg-cyan-500 text-xs font-semibold text-slate-950 hover:bg-cyan-400"
              >
                Criar Aba
              </button>
            </div>
          </div>
        </div>
      )}

      {/* New Column Modal */}
      {showNewColModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-xl border border-slate-800 bg-slate-900 p-5 shadow-2xl space-y-4">
            <h3 className="text-sm font-semibold text-white">Adicionar Nova Coluna</h3>
            <div>
              <label className="text-xs text-slate-400">Título da Coluna</label>
              <input
                type="text"
                value={newColTitle}
                onChange={(e) => setNewColTitle(e.target.value)}
                placeholder="Ex: Alíquota ISS, SLA em Horas, Responsável..."
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-xs text-white focus:border-cyan-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs text-slate-400">Tipo de Dado</label>
              <select
                value={newColType}
                onChange={(e) => setNewColType(e.target.value as any)}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-xs text-white focus:border-cyan-500 focus:outline-none"
              >
                <option value="currency">Moeda (R$)</option>
                <option value="number">Número</option>
                <option value="percent">Percentual (%)</option>
                <option value="text">Texto Livre</option>
              </select>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setShowNewColModal(false)}
                className="px-3 py-1.5 rounded-lg text-xs text-slate-400 hover:text-white"
              >
                Cancelar
              </button>
              <button
                onClick={() => {
                  if (newColTitle.trim()) {
                    addColumn(currentSheet.id, newColTitle.trim(), newColType);
                    setNewColTitle('');
                    setShowNewColModal(false);
                  }
                }}
                className="px-4 py-1.5 rounded-lg bg-cyan-500 text-xs font-semibold text-slate-950 hover:bg-cyan-400"
              >
                Adicionar Coluna
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
