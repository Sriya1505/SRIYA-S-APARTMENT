import React from 'react';
import { RefreshCw, Terminal as TerminalIcon, Trash2, X } from 'lucide-react';

export interface PreviewConsoleEntry {
  level: 'log' | 'warn' | 'error' | 'info';
  text: string;
  time: string;
}

interface CodePreviewProps {
  title: string;
  srcDoc: string | null;
  refreshKey: number;
  consoleLogs: PreviewConsoleEntry[];
  onRefresh: () => void;
  onClearConsole: () => void;
  onClosePreview?: () => void;
}

/**
 * Sandboxed Live HTML / CSS / JavaScript Preview + Runtime Console Panel.
 * Uses `<iframe sandbox="allow-scripts">` so user code NEVER executes in the host app context.
 */
export const CodePreview: React.FC<CodePreviewProps> = ({
  title,
  srcDoc,
  refreshKey,
  consoleLogs,
  onRefresh,
  onClearConsole,
  onClosePreview,
}) => {
  return (
    <div className="flex flex-col h-full bg-white border-l border-[#CDBBFF]/30">
      {/* Preview Toolbar */}
      <div className="px-2.5 py-1.5 bg-[#F7EFFF] text-[#303B60] flex items-center justify-between gap-2 text-[10px] font-pixel border-b border-[#FF9FCB]/40">
        <span className="truncate">LIVE PREVIEW · {title}</span>
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={onRefresh}
            className="px-2 py-0.5 rounded-lg bg-white border border-[#D9EEFF] hover:bg-[#FFEBF4] flex items-center gap-1 font-sans font-bold text-[10px]"
            title="Refresh sandbox preview"
          >
            <RefreshCw className="w-3 h-3 text-[#75BDF5]" />
            Refresh
          </button>
          {onClosePreview && (
            <button
              type="button"
              onClick={onClosePreview}
              className="p-1 rounded-lg hover:bg-[#FFE4F0] text-[#FF6FAD]"
              title="Hide preview"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Sandboxed Iframe Viewport */}
      <div className="flex-1 min-h-0 bg-white relative">
        {srcDoc ? (
          <iframe
            key={refreshKey}
            title={`Sandboxed Preview - ${title}`}
            sandbox="allow-scripts"
            srcDoc={srcDoc}
            className="w-full h-full border-0 bg-white"
          />
        ) : (
          <div className="h-full flex items-center justify-center p-6 text-center text-xs text-[#303B60]/60">
            Click <strong>Run / Preview</strong> on an HTML, CSS, or JavaScript file to execute it inside the secure sandbox.
          </div>
        )}
      </div>

      {/* Runtime Console Panel */}
      <div className="h-28 border-t border-[#CDBBFF]/30 bg-[#14182E] text-[#FFF8F5] p-2 font-mono text-[11px] flex flex-col">
        <div className="flex items-center justify-between text-[10px] font-pixel text-[#A8D8FF] mb-1 shrink-0">
          <span className="flex items-center gap-1.5">
            <TerminalIcon className="w-3 h-3" />
            SANDBOX CONSOLE ({consoleLogs.length})
          </span>
          <button
            type="button"
            onClick={onClearConsole}
            className="flex items-center gap-1 text-[#FF9FCB] hover:underline font-sans text-[10px]"
          >
            <Trash2 className="w-3 h-3" />
            Clear
          </button>
        </div>
        <div className="flex-1 overflow-y-auto space-y-0.5">
          {consoleLogs.length === 0 ? (
            <div className="opacity-45">
              Console ready. Runtime logs and errors from the sandboxed iframe appear here.
            </div>
          ) : (
            consoleLogs.map((entry, idx) => (
              <div
                key={idx}
                className={
                  entry.level === 'error'
                    ? 'text-[#FF6FAD]'
                    : entry.level === 'warn'
                    ? 'text-[#FFD166]'
                    : entry.level === 'info'
                    ? 'text-[#A8D8FF]'
                    : 'text-[#7CE0B8]'
                }
              >
                <span className="opacity-45 mr-1.5">{entry.time}</span>
                [{entry.level}] {entry.text}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
