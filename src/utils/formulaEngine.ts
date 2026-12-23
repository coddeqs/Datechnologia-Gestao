import { formatCurrency, formatPercent } from './formatters';
import { SpreadsheetColumn, SpreadsheetCell } from '../types';

/**
 * Parses and evaluates Excel-style formulas and cell references in a spreadsheet grid.
 */
export function columnLetterToIndex(colStr: string): number {
  let col = 0;
  for (let i = 0; i < colStr.length; i++) {
    col = col * 26 + (colStr.charCodeAt(i) - 64);
  }
  return col - 1;
}

export function indexToColumnLetter(index: number): string {
  let letter = '';
  let temp = index;
  while (temp >= 0) {
    letter = String.fromCharCode((temp % 26) + 65) + letter;
    temp = Math.floor(temp / 26) - 1;
  }
  return letter;
}

export function getCellValueNumber(
  rows: Record<string, SpreadsheetCell>[],
  columns: SpreadsheetColumn[],
  colIndex: number,
  rowIndex: number,
  visited: Set<string> = new Set()
): number {
  if (rowIndex < 0 || rowIndex >= rows.length || colIndex < 0 || colIndex >= columns.length) {
    return 0;
  }

  const col = columns[colIndex];
  if (!col) return 0;

  const cell = rows[rowIndex]?.[col.id];
  if (!cell || !cell.raw) return 0;

  const evaluated = evaluateCell(cell.raw, rows, columns, rowIndex, colIndex, visited);
  const cleanStr = String(evaluated)
    .replace(/[R$\s%]/g, '')
    .replace(/\./g, '')
    .replace(',', '.');
  const parsed = parseFloat(cleanStr);
  return isNaN(parsed) ? 0 : parsed;
}

export function evaluateCell(
  rawVal: string,
  rows: Record<string, SpreadsheetCell>[],
  columns: SpreadsheetColumn[],
  currentRowIndex: number,
  currentColIndex: number,
  visited: Set<string> = new Set()
): string | number {
  if (!rawVal) return '';
  const trimmed = String(rawVal).trim();

  if (!trimmed.startsWith('=')) {
    return rawVal;
  }

  const cellKey = `${currentColIndex},${currentRowIndex}`;
  if (visited.has(cellKey)) {
    return '#CIRCULAR!';
  }
  const nextVisited = new Set(visited);
  nextVisited.add(cellKey);

  const formula = trimmed.substring(1).trim();
  const upper = formula.toUpperCase();

  try {
    const sumMatch = upper.match(/^(?:SOMA|SUM)\(([A-Z]+)(\d+):([A-Z]+)(\d+)\)$/i);
    if (sumMatch) {
      const startCol = columnLetterToIndex(sumMatch[1]);
      const startRow = parseInt(sumMatch[2], 10) - 1;
      const endCol = columnLetterToIndex(sumMatch[3]);
      const endRow = parseInt(sumMatch[4], 10) - 1;

      let sum = 0;
      for (let r = Math.min(startRow, endRow); r <= Math.max(startRow, endRow); r++) {
        for (let c = Math.min(startCol, endCol); c <= Math.max(startCol, endCol); c++) {
          sum += getCellValueNumber(rows, columns, c, r, nextVisited);
        }
      }
      return sum;
    }

    const avgMatch = upper.match(/^(?:MEDIA|AVG|AVERAGE)\(([A-Z]+)(\d+):([A-Z]+)(\d+)\)$/i);
    if (avgMatch) {
      const startCol = columnLetterToIndex(avgMatch[1]);
      const startRow = parseInt(avgMatch[2], 10) - 1;
      const endCol = columnLetterToIndex(avgMatch[3]);
      const endRow = parseInt(avgMatch[4], 10) - 1;

      let sum = 0;
      let count = 0;
      for (let r = Math.min(startRow, endRow); r <= Math.max(startRow, endRow); r++) {
        for (let c = Math.min(startCol, endCol); c <= Math.max(startCol, endCol); c++) {
          sum += getCellValueNumber(rows, columns, c, r, nextVisited);
          count++;
        }
      }
      return count > 0 ? sum / count : 0;
    }

    const profitMatch = upper.match(/^(?:LUCRO|PROFIT)\(([A-Z]+)(\d+)\s*,\s*([A-Z]+)(\d+)\)$/i);
    if (profitMatch) {
      const revCol = columnLetterToIndex(profitMatch[1]);
      const revRow = parseInt(profitMatch[2], 10) - 1;
      const costCol = columnLetterToIndex(profitMatch[3]);
      const costRow = parseInt(profitMatch[4], 10) - 1;

      const rev = getCellValueNumber(rows, columns, revCol, revRow, nextVisited);
      const cost = getCellValueNumber(rows, columns, costCol, costRow, nextVisited);
      return rev - cost;
    }

    const marginMatch = upper.match(/^(?:MARGEM|MARGIN)\(([A-Z]+)(\d+)\s*,\s*([A-Z]+)(\d+)\)$/i);
    if (marginMatch) {
      const revCol = columnLetterToIndex(marginMatch[1]);
      const revRow = parseInt(marginMatch[2], 10) - 1;
      const costCol = columnLetterToIndex(marginMatch[3]);
      const costRow = parseInt(marginMatch[4], 10) - 1;

      const rev = getCellValueNumber(rows, columns, revCol, revRow, nextVisited);
      const cost = getCellValueNumber(rows, columns, costCol, costRow, nextVisited);
      if (rev === 0) return 0;
      return ((rev - cost) / rev) * 100;
    }

    let expr = formula;
    expr = expr.replace(/\b([A-Z]+)(\d+)\b/gi, (match, colLetters, rowNumber) => {
      const colIdx = columnLetterToIndex(colLetters.toUpperCase());
      const rowIdx = parseInt(rowNumber, 10) - 1;
      const numVal = getCellValueNumber(rows, columns, colIdx, rowIdx, nextVisited);
      return String(numVal);
    });

    expr = expr.replace(/(\d+),(\d+)/g, '$1.$2');

    if (/^[0-9+\-*/().\s]+$/.test(expr)) {
      // eslint-disable-next-line no-eval
      const result = Function(`'use strict'; return (${expr})`)();
      if (typeof result === 'number' && !isNaN(result) && isFinite(result)) {
        return Math.round(result * 100) / 100;
      }
    }

    return '#VALOR!';
  } catch (err) {
    return '#ERRO!';
  }
}

export function formatRenderedCell(
  value: string | number,
  type?: 'text' | 'number' | 'currency' | 'percent' | 'formula'
): string {
  if (typeof value === 'number') {
    if (type === 'currency') return formatCurrency(value);
    if (type === 'percent') return formatPercent(value);
    return value.toLocaleString('pt-BR');
  }
  return String(value);
}
