import React, { useCallback, useEffect, useState } from 'react';
import { History, Trash2 } from 'lucide-react';

interface CalcHistoryEntry {
  expr: string;
  result: string;
}

/**
 * Safe recursive-descent math expression parser & evaluator (zero eval / Function!).
 * Supports +, -, *, /, %, ^, parentheses, unary +/-, pi, e, sqrt, sin, cos, tan, log, ln, abs.
 */
function evaluateMathExpression(raw: string): number {
  const input = raw
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/−/g, '-')
    .replace(/π/g, 'pi')
    .replace(/\s+/g, '');

  if (!input) return 0;

  let pos = 0;

  const peek = () => input[pos] ?? '';
  const consume = () => input[pos++] ?? '';

  const parseExpression = (): number => {
    let left = parseTerm();
    while (peek() === '+' || peek() === '-') {
      const op = consume();
      const right = parseTerm();
      left = op === '+' ? left + right : left - right;
    }
    return left;
  };

  const parseTerm = (): number => {
    let left = parsePower();
    while (peek() === '*' || peek() === '/' || peek() === '%') {
      const op = consume();
      const right = parsePower();
      if (op === '*') left *= right;
      else if (op === '/') {
        if (right === 0) throw new Error('Division by zero');
        left /= right;
      } else {
        left %= right;
      }
    }
    return left;
  };

  const parsePower = (): number => {
    let base = parseUnary();
    if (peek() === '^') {
      consume();
      const exp = parsePower();
      base = Math.pow(base, exp);
    }
    return base;
  };

  const parseUnary = (): number => {
    if (peek() === '+') {
      consume();
      return parseUnary();
    }
    if (peek() === '-') {
      consume();
      return -parseUnary();
    }
    return parsePrimary();
  };

  const parsePrimary = (): number => {
    if (peek() === '(') {
      consume();
      const val = parseExpression();
      if (peek() === ')') consume();
      else throw new Error('Missing closing parenthesis');
      return val;
    }

    // Number literal
    if (/[0-9.]/.test(peek())) {
      const start = pos;
      while (/[0-9.]/.test(peek())) consume();
      const num = Number(input.slice(start, pos));
      if (Number.isNaN(num)) throw new Error('Invalid number');
      return num;
    }

    // Identifier (function or constant)
    if (/[a-zA-Z]/.test(peek())) {
      const start = pos;
      while (/[a-zA-Z]/.test(peek())) consume();
      const ident = input.slice(start, pos).toLowerCase();
      if (ident === 'pi') return Math.PI;
      if (ident === 'e') return Math.E;

      if (peek() !== '(') throw new Error(`Expected '(' after ${ident}`);
      consume();
      const arg = parseExpression();
      if (peek() === ')') consume();
      else throw new Error('Missing closing parenthesis');

      switch (ident) {
        case 'sqrt':
          if (arg < 0) throw new Error('Negative sqrt');
          return Math.sqrt(arg);
        case 'sin':
          return Math.sin((arg * Math.PI) / 180);
        case 'cos':
          return Math.cos((arg * Math.PI) / 180);
        case 'tan':
          return Math.tan((arg * Math.PI) / 180);
        case 'log':
          return Math.log10(arg);
        case 'ln':
          return Math.log(arg);
        case 'abs':
          return Math.abs(arg);
        default:
          throw new Error(`Unknown function: ${ident}`);
      }
    }

    throw new Error(`Unexpected token "${peek()}"`);
  };

  const result = parseExpression();
  if (pos < input.length) throw new Error('Unexpected trailing input');
  if (!Number.isFinite(result)) throw new Error('Math error');
  return result;
}

export const CalculatorApp: React.FC = () => {
  const [expr, setExpr] = useState('');
  const [result, setResult] = useState('0');
  const [error, setError] = useState<string | null>(null);
  const [scientific, setScientific] = useState(true);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [history, setHistory] = useState<CalcHistoryEntry[]>([]);

  const appendToken = useCallback((token: string) => {
    setError(null);
    setExpr((prev) => prev + token);
  }, []);

  const clearAll = useCallback(() => {
    setExpr('');
    setResult('0');
    setError(null);
  }, []);

  const backspace = useCallback(() => {
    setError(null);
    setExpr((prev) => prev.slice(0, -1));
  }, []);

  const evaluate = useCallback(() => {
    if (!expr.trim()) return;
    try {
      const val = evaluateMathExpression(expr);
      const formatted = Number(val.toFixed(10)).toString();
      setResult(formatted);
      setError(null);
      setHistory((prev) => [{ expr, result: formatted }, ...prev.slice(0, 24)]);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error');
    }
  }, [expr]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (/^[0-9.+\-*/%^()]$/.test(e.key)) appendToken(e.key);
      else if (e.key === 'Enter' || e.key === '=') {
        e.preventDefault();
        evaluate();
      } else if (e.key === 'Backspace') backspace();
      else if (e.key === 'Escape') clearAll();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [appendToken, evaluate, backspace, clearAll]);

  const sciButtons = [
    { label: '(', token: '(' },
    { label: ')', token: ')' },
    { label: 'x^y', token: '^' },
    { label: '√', token: 'sqrt(' },
    { label: 'sin', token: 'sin(' },
    { label: 'cos', token: 'cos(' },
    { label: 'tan', token: 'tan(' },
    { label: 'log', token: 'log(' },
    { label: 'ln', token: 'ln(' },
    { label: 'π', token: 'pi' },
    { label: 'e', token: 'e' },
    { label: '%', token: '%' },
  ];

  const mainButtons = [
    { label: 'C', action: clearAll, tone: 'pink' },
    { label: '⌫', action: backspace, tone: 'lavender' },
    { label: 'ANS', action: () => appendToken(result), tone: 'lavender' },
    { label: '÷', action: () => appendToken('/'), tone: 'blue' },
    { label: '7', action: () => appendToken('7') },
    { label: '8', action: () => appendToken('8') },
    { label: '9', action: () => appendToken('9') },
    { label: '×', action: () => appendToken('*'), tone: 'blue' },
    { label: '4', action: () => appendToken('4') },
    { label: '5', action: () => appendToken('5') },
    { label: '6', action: () => appendToken('6') },
    { label: '−', action: () => appendToken('-'), tone: 'blue' },
    { label: '1', action: () => appendToken('1') },
    { label: '2', action: () => appendToken('2') },
    { label: '3', action: () => appendToken('3') },
    { label: '+', action: () => appendToken('+'), tone: 'blue' },
    { label: '00', action: () => appendToken('00') },
    { label: '0', action: () => appendToken('0') },
    { label: '.', action: () => appendToken('.') },
    { label: '=', action: evaluate, tone: 'accent' },
  ];

  return (
    <div className="h-full flex flex-col p-3 bg-gradient-to-b from-[#FFF8F5] to-[#E6F4FF] text-[#303B60] text-xs">
      {/* Mode & History Toolbar */}
      <div className="flex items-center justify-between mb-2">
        <button
          type="button"
          onClick={() => setScientific((s) => !s)}
          className={`px-2 py-0.5 rounded-lg text-[10px] font-bold ${
            scientific ? 'bg-[#303B60] text-white' : 'bg-white border border-[#D9EEFF]'
          }`}
        >
          {scientific ? 'Scientific (DEG)' : 'Standard'}
        </button>
        <button
          type="button"
          onClick={() => setHistoryOpen((h) => !h)}
          className="px-2 py-0.5 rounded-lg bg-white border border-[#D9EEFF] text-[10px] font-bold flex items-center gap-1"
        >
          <History className="w-3 h-3 text-[#FF6FAD]" /> History ({history.length})
        </button>
      </div>

      {/* Expression & Result Display */}
      <div className="rounded-2xl bg-[#303B60] text-[#FFF8F5] p-3 mb-2.5 text-right shadow-inner">
        <input
          type="text"
          value={expr}
          onChange={(e) => {
            setExpr(e.target.value);
            setError(null);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              evaluate();
            }
          }}
          placeholder="Type expression (e.g. sqrt(144)+2^3)"
          className="w-full bg-transparent text-right text-[11px] font-mono text-[#A8D8FF] focus:outline-none"
        />
        <div className={`font-pixel text-xl truncate mt-1 ${error ? 'text-[#FF9FCB] text-xs' : ''}`}>
          {error ?? result}
        </div>
      </div>

      {historyOpen ? (
        <div className="flex-1 overflow-y-auto bg-white/85 rounded-2xl border border-[#D9EEFF] p-2 space-y-1.5">
          <div className="flex items-center justify-between pb-1 border-b border-[#EFE6F7]">
            <span className="font-pixel text-[9px] text-[#6A739C]">HISTORY</span>
            {history.length > 0 && (
              <button
                type="button"
                onClick={() => setHistory([])}
                className="text-[10px] text-[#FF6FAD] flex items-center gap-0.5 font-bold"
              >
                <Trash2 className="w-3 h-3" /> Clear
              </button>
            )}
          </div>
          {history.length === 0 ? (
            <p className="text-center py-6 opacity-55">No calculations yet.</p>
          ) : (
            history.map((item, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setExpr(item.expr);
                  setResult(item.result);
                  setHistoryOpen(false);
                }}
                className="w-full p-2 rounded-xl bg-[#FFF8F5] hover:bg-[#FFEBF4] text-right block"
              >
                <div className="font-mono text-[10px] opacity-70">{item.expr}</div>
                <div className="font-bold text-xs">= {item.result}</div>
              </button>
            ))
          )}
        </div>
      ) : (
        <div className="flex-1 flex flex-col gap-1.5">
          {scientific && (
            <div className="grid grid-cols-4 gap-1">
              {sciButtons.map((b) => (
                <button
                  key={b.label}
                  type="button"
                  onClick={() => appendToken(b.token)}
                  className="py-1 rounded-lg bg-[#F7EFFF] hover:bg-[#EBDDFD] font-mono font-bold text-[10px] text-[#303B60]"
                >
                  {b.label}
                </button>
              ))}
            </div>
          )}

          <div className="grid grid-cols-4 gap-1.5 flex-1">
            {mainButtons.map((b) => (
              <button
                key={b.label}
                type="button"
                onClick={b.action}
                className={`rounded-xl font-pixel text-xs transition active:scale-95 ${
                  b.tone === 'accent'
                    ? 'bg-gradient-to-br from-[#FF6FAD] to-[#75BDF5] text-white shadow-sm'
                    : b.tone === 'blue'
                    ? 'bg-[#A8D8FF] text-[#303B60] hover:brightness-95'
                    : b.tone === 'pink'
                    ? 'bg-[#FF9FCB] text-[#303B60] hover:brightness-95'
                    : b.tone === 'lavender'
                    ? 'bg-[#CDBBFF] text-[#303B60] hover:brightness-95'
                    : 'bg-white border border-[#D9EEFF] hover:bg-[#FFEBF4]'
                }`}
              >
                {b.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
