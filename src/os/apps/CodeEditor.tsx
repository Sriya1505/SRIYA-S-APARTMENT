import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Download,
  Edit3,
  FileCode2,
  FilePlus2,
  Play,
  Save,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useOS } from '../OSContext';
import { CodeFileLang } from '../osTypes';
import { PROJECTS_ID, detectLanguageFromName } from '../vfs';
import { CodePreview, PreviewConsoleEntry } from './CodePreview';

/** Lightweight token-based syntax highlighter for HTML, CSS, JS, TS, Python, JSON */
function highlightCodeHtml(code: string, lang: CodeFileLang, searchQuery: string): string {
  const esc = (s: string) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  let html = esc(code);

  if (lang === 'html') {
    html = html
      .replace(/(&lt;!--[\s\S]*?--&gt;)/g, '<span style="color:#6D77A8;font-style:italic">$1</span>')
      .replace(
        /(&lt;\/?)([a-zA-Z0-9-]+)([\s\S]*?)(\/?&gt;)/g,
        (_m, open, tag, attrs, close) => {
          const coloredAttrs = String(attrs).replace(
            /([a-zA-Z-:]+)(=)(&quot;[^&]*?&quot;|"[^"]*?"|'[^']*?')/g,
            '<span style="color:#CDBBFF">$1</span>$2<span style="color:#7CE0B8">$3</span>'
          );
          return `<span style="color:#6D77A8">${open}</span><span style="color:#FF9FCB;font-weight:600">${tag}</span>${coloredAttrs}<span style="color:#6D77A8">${close}</span>`;
        }
      );
  } else if (lang === 'css') {
    html = html
      .replace(/(\/\*[\s\S]*?\*\/)/g, '<span style="color:#6D77A8;font-style:italic">$1</span>')
      .replace(/([a-zA-Z-]+)(\s*:)/g, '<span style="color:#A8D8FF">$1</span>$2')
      .replace(/(#[0-9a-fA-F]{3,8}\b|\b\d+(?:\.\d+)?(?:px|rem|em|%|vh|vw|s|ms|deg)?\b)/g, '<span style="color:#FFD166">$1</span>')
      .replace(/([.#][a-zA-Z_-][a-zA-Z0-9_-]*)/g, '<span style="color:#FF9FCB">$1</span>');
  } else if (lang === 'json') {
    html = html
      .replace(/("([^"\\]|\\.)*")(\s*:)/g, '<span style="color:#A8D8FF">$1</span>$3')
      .replace(/(:\s*)("([^"\\]|\\.)*")/g, '$1<span style="color:#7CE0B8">$2</span>')
      .replace(/\b(true|false|null)\b/g, '<span style="color:#FF9FCB">$1</span>')
      .replace(/\b(-?\d+(?:\.\d+)?)\b/g, '<span style="color:#FFD166">$1</span>');
  } else if (lang === 'sql') {
    html = html
      .split('\n')
      .map((line) => {
        const cMatch = line.match(/(--.*)$/);
        const mainPart = cMatch ? line.slice(0, cMatch.index) : line;
        const commentPart = cMatch
          ? `<span style="color:#6D77A8;font-style:italic">${cMatch[1]}</span>`
          : '';
        const styledMain = mainPart
          .replace(/('(?:\\.|[^'])*')/g, '<span style="color:#7CE0B8">$1</span>')
          .replace(
            /\b(SELECT|FROM|WHERE|JOIN|LEFT|RIGHT|INNER|OUTER|ON|GROUP|BY|ORDER|ASC|DESC|INSERT|INTO|VALUES|UPDATE|SET|DELETE|CREATE|TABLE|ALTER|DROP|INDEX|PRIMARY|KEY|FOREIGN|REFERENCES|AS|AND|OR|NOT|NULL|LIMIT|DISTINCT|HAVING|COUNT|SUM|AVG|MAX|MIN)\b/gi,
            '<span style="color:#FF9FCB;font-weight:600">$1</span>'
          )
          .replace(/\b(\d+(?:\.\d+)?)\b/g, '<span style="color:#FFD166">$1</span>');
        return styledMain + commentPart;
      })
      .join('\n');
  } else if (lang === 'markdown') {
    html = html
      .split('\n')
      .map((line) => {
        if (/^#{1,6}\s/.test(line)) {
          return `<span style="color:#FF9FCB;font-weight:700">${line}</span>`;
        }
        return line
          .replace(/(`[^`]+`)/g, '<span style="color:#7CE0B8">$1</span>')
          .replace(/(\*\*[^*]+\*\*)/g, '<span style="color:#FFD166;font-weight:700">$1</span>');
      })
      .join('\n');
  } else if (
    lang === 'javascript' ||
    lang === 'typescript' ||
    lang === 'python' ||
    lang === 'java' ||
    lang === 'c' ||
    lang === 'cpp'
  ) {
    const kw =
      lang === 'python'
        ? /\b(def|class|return|if|elif|else|for|while|in|import|from|as|try|except|finally|with|yield|lambda|pass|break|continue|True|False|None|and|or|not|print)\b/g
        : lang === 'java'
        ? /\b(public|private|protected|class|interface|extends|implements|static|final|void|int|long|double|float|boolean|char|String|new|return|if|else|for|while|switch|case|break|continue|try|catch|finally|throw|throws|import|package|true|false|null|this|super)\b/g
        : lang === 'c' || lang === 'cpp'
        ? /\b(int|long|short|float|double|char|bool|void|struct|class|public|private|protected|namespace|using|std|template|typename|const|static|auto|return|if|else|for|while|do|switch|case|break|continue|sizeof|nullptr|true|false|new|delete|include|define)\b/g
        : /\b(const|let|var|function|return|if|else|for|while|switch|case|break|continue|class|extends|new|try|catch|finally|throw|async|await|import|export|from|default|type|interface|enum|implements|readonly|true|false|null|undefined|typeof|void)\b/g;

    // Highlight comments & strings safely line by line
    html = html
      .split('\n')
      .map((line) => {
        const commentRe = lang === 'python' ? /(#.*)$/ : /(\/\/.*)$/;
        const cMatch = line.match(commentRe);
        const mainPart = cMatch ? line.slice(0, cMatch.index) : line;
        const commentPart = cMatch
          ? `<span style="color:#6D77A8;font-style:italic">${cMatch[1]}</span>`
          : '';
        const styledMain = mainPart
          .replace(/(["'`])((?:\\.|(?!\1).)*)\1/g, '<span style="color:#7CE0B8">$&</span>')
          .replace(kw, '<span style="color:#FF9FCB;font-weight:600">$1</span>')
          .replace(/\b(\d+(?:\.\d+)?)\b/g, '<span style="color:#FFD166">$1</span>');
        return styledMain + commentPart;
      })
      .join('\n');
  }

  if (searchQuery.trim()) {
    const safeQ = esc(searchQuery).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    try {
      const re = new RegExp(`(${safeQ})(?![^<]*>)`, 'gi');
      html = html.replace(
        re,
        '<mark style="background:#FFD166;color:#161B33;border-radius:2px;padding:0 1px">$1</mark>'
      );
    } catch {
      // ignore invalid regex
    }
  }

  return html + '\n';
}

function getBasicDiagnostic(code: string, lang: CodeFileLang): string | null {
  if (!code.trim()) return null;
  if (lang === 'json') {
    try {
      JSON.parse(code);
      return null;
    } catch (e) {
      return `JSON Syntax Error: ${e instanceof Error ? e.message : String(e)}`;
    }
  }
  if (lang === 'javascript') {
    try {
      // Syntax-only validation via Function parser (does not invoke!)
      new Function(code);
      return null;
    } catch (e) {
      return `JS Syntax Warning: ${e instanceof Error ? e.message : String(e)}`;
    }
  }
  if (lang === 'html') {
    const openDivs = (code.match(/<div\b/gi) ?? []).length;
    const closeDivs = (code.match(/<\/div>/gi) ?? []).length;
    if (openDivs !== closeDivs) {
      return `HTML Notice: Unbalanced <div> tags (${openDivs} opened, ${closeDivs} closed).`;
    }
  }
  return null;
}

export const CodeEditor: React.FC = () => {
  const {
    vfsNodes,
    activeCodeFileId,
    openCodeTabIds,
    setActiveCodeFileId,
    closeCodeTab,
    createFile,
    saveFile,
    renameNode,
    deleteNode,
    recordProjectRun,
  } = useOS();

  const files = useMemo(
    () =>
      vfsNodes
        .filter((n) => n.type === 'file' && !n.mimeType?.startsWith('image/'))
        .sort((a, b) => b.updatedAt - a.updatedAt),
    [vfsNodes]
  );

  const activeFile = files.find((f) => f.id === activeCodeFileId) ?? null;
  const openTabs = useMemo(
    () =>
      openCodeTabIds
        .map((id) => files.find((f) => f.id === id))
        .filter((f): f is NonNullable<typeof f> => Boolean(f)),
    [openCodeTabIds, files]
  );

  const [draft, setDraft] = useState('');
  const [dirty, setDirty] = useState(false);
  const [autosaveStatus, setAutosaveStatus] = useState<string>('');
  const [newFileName, setNewFileName] = useState('');
  const [creating, setCreating] = useState(false);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [replaceQuery, setReplaceQuery] = useState('');
  const [saveAsOpen, setSaveAsOpen] = useState(false);
  const [saveAsName, setSaveAsName] = useState('');
  const [previewSrcDoc, setPreviewSrcDoc] = useState<string | null>(null);
  const [previewRefreshKey, setPreviewRefreshKey] = useState(0);
  const [consoleLogs, setConsoleLogs] = useState<PreviewConsoleEntry[]>([]);
  const [showPreview, setShowPreview] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const preRef = useRef<HTMLPreElement | null>(null);
  const gutterRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (activeFile) {
      setDraft(activeFile.content ?? '');
      setDirty(false);
      setAutosaveStatus('');
    } else {
      setDraft('');
      setDirty(false);
    }
  }, [activeFile?.id]);

  // Debounced real Autosave to IndexedDB
  useEffect(() => {
    if (!activeFile || !dirty) return;
    const timer = window.setTimeout(async () => {
      await saveFile(activeFile.id, draft, true);
      setDirty(false);
      setAutosaveStatus(`Autosaved ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}`);
    }, 1500);
    return () => window.clearTimeout(timer);
  }, [draft, dirty, activeFile, saveFile]);

  // Listen for real console output & runtime errors from sandboxed preview iframe
  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (!e.data || e.data.__dreamCodeConsole !== true) return;
      const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      setConsoleLogs((prev) => [
        ...prev.slice(-60),
        { level: e.data.level, text: String(e.data.text), time },
      ]);
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  const syncScroll = () => {
    const ta = textareaRef.current;
    if (!ta) return;
    if (preRef.current) {
      preRef.current.scrollTop = ta.scrollTop;
      preRef.current.scrollLeft = ta.scrollLeft;
    }
    if (gutterRef.current) {
      gutterRef.current.scrollTop = ta.scrollTop;
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newFileName.trim();
    if (!trimmed) return;
    const lang: CodeFileLang = detectLanguageFromName(trimmed);
    const created = await createFile(PROJECTS_ID, trimmed, '', lang);
    if (created) {
      setActiveCodeFileId(created.id);
      setNewFileName('');
      setCreating(false);
    }
  };

  const handleSave = useCallback(async () => {
    if (!activeFile) return;
    await saveFile(activeFile.id, draft, false);
    setDirty(false);
    setAutosaveStatus(`Saved ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`);
  }, [activeFile, draft, saveFile]);

  const handleFormatCode = () => {
    if (!activeFile) return;
    const activeLang = activeFile.language ?? detectLanguageFromName(activeFile.name);
    if (activeLang === 'json') {
      try {
        const formatted = JSON.stringify(JSON.parse(draft), null, 2);
        setDraft(formatted);
        setDirty(true);
        return;
      } catch {
        return;
      }
    }
    // Clean trailing spaces and normalize tabs to 2 spaces
    const normalized = draft
      .split('\n')
      .map((line) => line.replace(/\t/g, '  ').replace(/[ \t]+$/g, ''))
      .join('\n');
    setDraft(normalized);
    setDirty(true);
  };

  const handleSaveAs = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = saveAsName.trim();
    if (!clean) return;
    const created = await createFile(
      activeFile?.parentId || PROJECTS_ID,
      clean,
      draft,
      detectLanguageFromName(clean)
    );
    if (created) {
      setActiveCodeFileId(created.id);
      setSaveAsOpen(false);
      setSaveAsName('');
      setDirty(false);
    }
  };

  const handleDownload = () => {
    if (!activeFile) return;
    const blob = new Blob([draft], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = activeFile.name;
    a.click();
    URL.revokeObjectURL(url);
  };

  const buildConsoleBridge = () => `
    <script>
      (function(){
        function send(level, args){
          var txt = Array.prototype.slice.call(args).map(function(a){
            try { return typeof a === 'object' ? JSON.stringify(a) : String(a); }
            catch(e){ return String(a); }
          }).join(' ');
          parent.postMessage({ __dreamCodeConsole: true, level: level, text: txt }, '*');
        }
        var oLog = console.log, oWarn = console.warn, oErr = console.error;
        console.log = function(){ send('log', arguments); oLog.apply(console, arguments); };
        console.warn = function(){ send('warn', arguments); oWarn.apply(console, arguments); };
        console.error = function(){ send('error', arguments); oErr.apply(console, arguments); };
        window.onerror = function(msg, src, line){ send('error', [msg + ' (line ' + line + ')']); };
        window.addEventListener('unhandledrejection', function(ev){ send('error', ['Unhandled Promise Rejection: ' + (ev.reason || '')]); });
      })();
    </script>
  `;

  const handleRunPreview = async () => {
    if (!activeFile) return;
    if (dirty) {
      await saveFile(activeFile.id, draft, true);
      setDirty(false);
    }
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    setConsoleLogs([]);
    const lang = activeFile.language ?? detectLanguageFromName(activeFile.name);

    // Gather sibling CSS & JS in the same virtual folder for real multi-file web projects!
    const siblings = vfsNodes.filter(
      (n) => n.type === 'file' && n.parentId === activeFile.parentId && n.id !== activeFile.id
    );
    const siblingCss = siblings
      .filter((s) => (s.language ?? detectLanguageFromName(s.name)) === 'css')
      .map((s) => s.content ?? '')
      .join('\n');
    const siblingJs = siblings
      .filter((s) => (s.language ?? detectLanguageFromName(s.name)) === 'javascript')
      .map((s) => s.content ?? '')
      .join('\n');

    if (lang === 'html') {
      const styleInject = siblingCss ? `<style>${siblingCss}</style>` : '';
      const scriptInject = siblingJs ? `<script>try{\n${siblingJs}\n}catch(e){console.error(e.message||e);}</script>` : '';
      let doc = draft;
      if (doc.includes('<head>')) {
        doc = doc.replace('<head>', `<head>${buildConsoleBridge()}${styleInject}`);
      } else {
        doc = `${buildConsoleBridge()}${styleInject}${doc}`;
      }
      if (scriptInject) {
        doc = doc.includes('</body>') ? doc.replace('</body>', `${scriptInject}</body>`) : `${doc}${scriptInject}`;
      }
      setPreviewSrcDoc(doc);
      setPreviewRefreshKey((k) => k + 1);
      setShowPreview(true);
      recordProjectRun(activeFile.name);
      return;
    }

    if (lang === 'css') {
      const siblingHtml = siblings.find(
        (s) => (s.language ?? detectLanguageFromName(s.name)) === 'html'
      );
      const doc = siblingHtml
        ? `${buildConsoleBridge()}<style>${draft}</style>${siblingHtml.content ?? ''}`
        : `<!doctype html><html><head>${buildConsoleBridge()}<style>${draft}</style></head><body style="font-family:sans-serif;padding:16px"><h2>CSS Live Preview (${activeFile.name})</h2><p>Edit CSS rules to style this preview canvas, or add an index.html in the same folder.</p><button>Sample Button</button></body></html>`;
      setPreviewSrcDoc(doc);
      setPreviewRefreshKey((k) => k + 1);
      setShowPreview(true);
      recordProjectRun(activeFile.name);
      return;
    }

    if (lang === 'javascript') {
      const doc = `<!doctype html><html><head>${buildConsoleBridge()}${siblingCss ? `<style>${siblingCss}</style>` : ''}</head><body style="font-family:monospace;padding:14px;background:#fff8f5;color:#303b60"><div style="font-size:12px;opacity:.7;margin-bottom:8px">Sandboxed JS Runner · ${activeFile.name}</div><div id="app"></div><script>try {\n${draft}\n} catch(err){ console.error(err && err.message ? err.message : String(err)); }</script></body></html>`;
      setPreviewSrcDoc(doc);
      setPreviewRefreshKey((k) => k + 1);
      setShowPreview(true);
      recordProjectRun(activeFile.name);
      return;
    }

    if (lang === 'json') {
      try {
        const parsed = JSON.parse(draft);
        const count = Array.isArray(parsed) ? `${parsed.length} items` : `${Object.keys(parsed).length} keys`;
        setConsoleLogs([{ level: 'info', text: `✓ Valid JSON (${count})`, time: nowTime }]);
      } catch (err) {
        setConsoleLogs([
          { level: 'error', text: `JSON Error: ${err instanceof Error ? err.message : String(err)}`, time: nowTime },
        ]);
      }
      setShowPreview(true);
      setPreviewSrcDoc(null);
      return;
    }

    if (lang === 'markdown') {
      const escaped = draft
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/^### (.+)$/gm, '<h3>$1</h3>')
        .replace(/^## (.+)$/gm, '<h2>$1</h2>')
        .replace(/^# (.+)$/gm, '<h1>$1</h1>')
        .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
        .replace(/`([^`]+)`/g, '<code style="background:#f3e8ff;padding:2px 4px;border-radius:4px">$1</code>')
        .replace(/\n/g, '<br/>');
      setPreviewSrcDoc(
        `<!doctype html><html><body style="font-family:sans-serif;padding:18px;background:#fff8f5;color:#303b60;line-height:1.6">${escaped}</body></html>`
      );
      setPreviewRefreshKey((k) => k + 1);
      setShowPreview(true);
      recordProjectRun(activeFile.name);
      return;
    }

    if (
      lang === 'python' ||
      lang === 'typescript' ||
      lang === 'java' ||
      lang === 'c' ||
      lang === 'cpp' ||
      lang === 'sql'
    ) {
      setConsoleLogs([
        {
          level: 'info',
          text: `Saved ${activeFile.name} (${lang.toUpperCase()}). The browser sandbox executes HTML, CSS, JavaScript, and Markdown live—native compilers/engines for ${lang.toUpperCase()} are not simulated. Download this file to compile or run locally.`,
          time: nowTime,
        },
      ]);
      setShowPreview(true);
      setPreviewSrcDoc(null);
      return;
    }

    setConsoleLogs([{ level: 'info', text: `Saved ${activeFile.name}.`, time: nowTime }]);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
      e.preventDefault();
      handleSave();
    } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'f') {
      e.preventDefault();
      setSearchOpen(true);
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const next = draft.slice(0, start) + '  ' + draft.slice(end);
      setDraft(next);
      setDirty(true);
      window.requestAnimationFrame(() => {
        target.selectionStart = target.selectionEnd = start + 2;
      });
    }
  };

  const lang: CodeFileLang = activeFile
    ? activeFile.language ?? detectLanguageFromName(activeFile.name)
    : 'text';
  const lines = draft.split('\n');
  const diagnostic = useMemo(() => getBasicDiagnostic(draft, lang), [draft, lang]);
  const highlightedHtml = useMemo(
    () => highlightCodeHtml(draft, lang, searchOpen ? searchQuery : ''),
    [draft, lang, searchOpen, searchQuery]
  );

  const searchMatchesCount = useMemo(() => {
    if (!searchOpen || !searchQuery.trim()) return 0;
    const escaped = searchQuery.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return (draft.match(new RegExp(escaped, 'gi')) ?? []).length;
  }, [draft, searchOpen, searchQuery]);

  return (
    <div className="flex h-full bg-[#1C213D] text-[#FFF8F5] text-xs">
      {/* Left File Tree */}
      <aside className="w-48 shrink-0 border-r border-[#CDBBFF]/20 bg-[#161B33] flex flex-col">
        <div className="p-2.5 border-b border-[#CDBBFF]/15 flex items-center justify-between">
          <span className="font-pixel text-[10px] text-[#FF9FCB]">WORKSPACE</span>
          <button
            type="button"
            onClick={() => setCreating((v) => !v)}
            title="New Code File"
            className="p-1 rounded-lg bg-[#FF9FCB]/20 hover:bg-[#FF9FCB]/40 text-[#FF9FCB]"
          >
            <FilePlus2 className="w-3.5 h-3.5" />
          </button>
        </div>

        {creating && (
          <form onSubmit={handleCreate} className="p-2 border-b border-[#CDBBFF]/15 space-y-1.5">
            <input
              type="text"
              value={newFileName}
              onChange={(e) => setNewFileName(e.target.value)}
              placeholder="index.html, style.css, app.ts, main.py"
              autoFocus
              className="w-full px-2 py-1 rounded-lg bg-[#242B4F] text-[#FFF8F5] text-[11px] focus:outline-none ring-1 ring-[#FF9FCB]/50"
            />
            <button
              type="submit"
              className="w-full py-1 rounded-lg bg-[#FF6FAD] text-white font-pixel text-[9px]"
            >
              Create File
            </button>
          </form>
        )}

        <div className="flex-1 overflow-y-auto p-1.5 space-y-1">
          {files.length === 0 ? (
            <div className="p-3 text-[11px] opacity-60 leading-relaxed">
              Empty workspace. Click <strong>+</strong> to create HTML, CSS, JS, TS, Python, or JSON files.
            </div>
          ) : (
            files.map((f) => {
              const selected = f.id === activeFile?.id;
              return (
                <div
                  key={f.id}
                  className={`group flex items-center justify-between px-2 py-1.5 rounded-lg cursor-pointer ${
                    selected ? 'bg-[#FF9FCB]/25 text-[#FFF8F5]' : 'hover:bg-white/5 text-[#D9EEFF]'
                  }`}
                  onClick={() => setActiveCodeFileId(f.id)}
                >
                  {renamingId === f.id ? (
                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        if (renameDraft.trim()) await renameNode(f.id, renameDraft.trim());
                        setRenamingId(null);
                      }}
                      onClick={(e) => e.stopPropagation()}
                      className="flex items-center gap-1 flex-1"
                    >
                      <input
                        value={renameDraft}
                        onChange={(e) => setRenameDraft(e.target.value)}
                        autoFocus
                        className="w-full px-1.5 py-0.5 rounded bg-[#242B4F] text-white text-[11px] ring-1 ring-[#FF9FCB]"
                      />
                      <button type="submit" className="text-[#7CE0B8]" title="Confirm">
                        <Check className="w-3 h-3" />
                      </button>
                    </form>
                  ) : (
                    <>
                      <div className="flex items-center gap-1.5 truncate">
                        <FileCode2 className="w-3.5 h-3.5 text-[#A8D8FF] shrink-0" />
                        <span className="truncate font-mono text-[11px]">{f.name}</span>
                      </div>
                      <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100">
                        <button
                          type="button"
                          onClick={(ev) => {
                            ev.stopPropagation();
                            setRenamingId(f.id);
                            setRenameDraft(f.name);
                          }}
                          className="p-0.5 text-[#A8D8FF] hover:bg-white/10 rounded"
                          title="Rename file"
                        >
                          <Edit3 className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={(ev) => {
                            ev.stopPropagation();
                            deleteNode(f.id);
                          }}
                          className="p-0.5 text-[#FF6FAD] hover:bg-white/10 rounded"
                          title="Delete file"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </>
                  )}
                </div>
              );
            })
          )}
        </div>
      </aside>

      {/* Main Editor + Split Preview */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Multi-File Tabs Strip */}
        {openTabs.length > 0 && (
          <div className="flex items-center gap-0.5 px-2 pt-1.5 bg-[#161B33] border-b border-[#CDBBFF]/15 overflow-x-auto">
            {openTabs.map((t) => {
              const isAct = t.id === activeFile?.id;
              return (
                <div
                  key={t.id}
                  onClick={() => setActiveCodeFileId(t.id)}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-t-lg cursor-pointer text-[11px] font-mono shrink-0 border-t border-x ${
                    isAct
                      ? 'bg-[#232A4D] border-[#FF9FCB]/50 text-[#FFF8F5]'
                      : 'bg-[#1A203B] border-transparent text-[#A8D8FF]/70 hover:text-white'
                  }`}
                >
                  <span>{t.name}</span>
                  {isAct && dirty && <span className="text-[#FF9FCB]">●</span>}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      closeCodeTab(t.id);
                    }}
                    className="hover:text-[#FF6FAD]"
                    title="Close tab"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* Toolbar */}
        <div className="px-3 py-1.5 bg-[#232A4D] border-b border-[#CDBBFF]/20 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="font-mono font-bold text-[#A8D8FF] truncate">
              {activeFile ? activeFile.name : 'No file selected'}
            </span>
            {activeFile && (
              <span className="px-2 py-0.5 rounded bg-[#CDBBFF]/20 text-[#CDBBFF] font-pixel text-[9px] uppercase">
                {lang}
              </span>
            )}
            {autosaveStatus && !dirty && (
              <span className="text-[10px] text-[#7CE0B8]">{autosaveStatus}</span>
            )}
            {dirty && <span className="text-[10px] text-[#FF9FCB]">● Editing (autosave pending)</span>}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={!activeFile}
              onClick={() => setSearchOpen((v) => !v)}
              className={`px-2 py-1 rounded-lg disabled:opacity-40 flex items-center gap-1 ${
                searchOpen ? 'bg-[#FFD166]/25 text-[#FFD166]' : 'bg-white/10 hover:bg-white/20'
              }`}
              title="Search in file (Ctrl+F)"
            >
              <Search className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              disabled={!activeFile}
              onClick={handleFormatCode}
              className="px-2 py-1 rounded-lg bg-white/10 hover:bg-white/20 disabled:opacity-40 text-[10px] font-semibold"
              title="Format & normalize indentation"
            >
              Format
            </button>
            <button
              type="button"
              disabled={!activeFile}
              onClick={handleSave}
              className="px-2.5 py-1 rounded-lg bg-[#A8D8FF]/20 hover:bg-[#A8D8FF]/35 disabled:opacity-40 flex items-center gap-1 font-semibold"
            >
              <Save className="w-3.5 h-3.5 text-[#A8D8FF]" />
              Save
            </button>
            <button
              type="button"
              disabled={!activeFile}
              onClick={() => {
                setSaveAsName(activeFile ? `copy_${activeFile.name}` : 'untitled.txt');
                setSaveAsOpen((v) => !v);
              }}
              className="px-2 py-1 rounded-lg bg-white/10 hover:bg-white/20 disabled:opacity-40 text-[10px] font-semibold"
            >
              Save As
            </button>
            <button
              type="button"
              disabled={!activeFile}
              onClick={handleDownload}
              className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 disabled:opacity-40 flex items-center gap-1"
            >
              <Download className="w-3.5 h-3.5" />
              Download
            </button>
            <button
              type="button"
              disabled={!activeFile}
              onClick={handleRunPreview}
              className="px-3 py-1 rounded-lg bg-gradient-to-r from-[#FF6FAD] to-[#75BDF5] text-white disabled:opacity-40 font-pixel text-[10px] flex items-center gap-1"
            >
              <Play className="w-3 h-3 fill-current" />
              Run / Preview
            </button>
          </div>
        </div>

        {/* Save As Bar */}
        {saveAsOpen && activeFile && (
          <form
            onSubmit={handleSaveAs}
            className="px-3 py-1.5 bg-[#1A203B] border-b border-[#CDBBFF]/20 flex items-center gap-2"
          >
            <span className="text-[10px] text-[#A8D8FF] font-pixel">SAVE AS:</span>
            <input
              type="text"
              value={saveAsName}
              onChange={(e) => setSaveAsName(e.target.value)}
              placeholder="newfile.py / App.java / query.sql"
              autoFocus
              className="flex-1 bg-[#242B4F] px-2 py-0.5 rounded text-xs text-white focus:outline-none ring-1 ring-[#A8D8FF]/50"
            />
            <button
              type="submit"
              className="px-2.5 py-0.5 rounded bg-[#FF6FAD] text-white font-bold text-[10px]"
            >
              Save Copy
            </button>
            <button
              type="button"
              onClick={() => setSaveAsOpen(false)}
              className="text-white/60 hover:text-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </form>
        )}

        {/* Search & Replace Bar */}
        {searchOpen && activeFile && (
          <div className="px-3 py-1.5 bg-[#1A203B] border-b border-[#CDBBFF]/20 flex flex-wrap items-center gap-2">
            <Search className="w-3.5 h-3.5 text-[#FFD166]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search in file..."
              autoFocus
              className="flex-1 min-w-[110px] bg-[#242B4F] px-2 py-0.5 rounded text-xs text-white focus:outline-none ring-1 ring-[#FFD166]/40"
            />
            <input
              type="text"
              value={replaceQuery}
              onChange={(e) => setReplaceQuery(e.target.value)}
              placeholder="Replace with..."
              className="flex-1 min-w-[110px] bg-[#242B4F] px-2 py-0.5 rounded text-xs text-white focus:outline-none ring-1 ring-[#CDBBFF]/40"
            />
            <button
              type="button"
              disabled={!searchQuery}
              onClick={() => {
                if (!searchQuery) return;
                setDraft((prev) => prev.split(searchQuery).join(replaceQuery));
                setDirty(true);
              }}
              className="px-2 py-0.5 rounded bg-[#FF6FAD] text-white font-bold text-[10px] disabled:opacity-40"
            >
              Replace All
            </button>
            <span className="text-[10px] text-[#A8D8FF] font-mono">
              {searchQuery.trim() ? `${searchMatchesCount} match(es)` : ''}
            </span>
            <button type="button" onClick={() => setSearchOpen(false)} className="text-white/60 hover:text-white">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Diagnostic Banner */}
        {diagnostic && (
          <div className="px-3 py-1 bg-[#FF6FAD]/20 border-b border-[#FF6FAD]/40 text-[#FF9FCB] text-[11px] flex items-center gap-1.5 font-mono">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{diagnostic}</span>
          </div>
        )}

        {/* Split Syntax-Highlighted Editor + Sandboxed Live Preview */}
        {activeFile ? (
          <div className="flex-1 flex min-h-0">
            <div className="flex-1 flex min-w-0 bg-[#1B203B] overflow-hidden">
              {/* Line Numbers Gutter */}
              <div
                ref={gutterRef}
                className="w-11 py-3 px-2 bg-[#161A31] text-right font-mono text-[12px] text-[#6D77A8] select-none overflow-hidden shrink-0"
              >
                {lines.map((_, idx) => (
                  <div key={idx} className="leading-5">
                    {idx + 1}
                  </div>
                ))}
              </div>

              {/* Layered Syntax-Highlighted Pre + Transparent Caret Textarea */}
              <div className="relative flex-1 min-w-0 overflow-hidden">
                <pre
                  ref={preRef}
                  aria-hidden="true"
                  className="absolute inset-0 m-0 p-3 font-mono text-[12px] leading-5 whitespace-pre overflow-hidden pointer-events-none text-[#FFF8F5]"
                  dangerouslySetInnerHTML={{ __html: highlightedHtml }}
                />
                <textarea
                  ref={textareaRef}
                  value={draft}
                  onScroll={syncScroll}
                  onChange={(e) => {
                    setDraft(e.target.value);
                    setDirty(true);
                  }}
                  onKeyDown={handleKeyDown}
                  spellCheck={false}
                  autoCapitalize="off"
                  autoComplete="off"
                  placeholder={`Write your ${lang.toUpperCase()} code here... (Ctrl+S to save, Ctrl+F to search)`}
                  className="absolute inset-0 w-full h-full p-3 bg-transparent text-transparent caret-[#FF9FCB] font-mono text-[12px] leading-5 focus:outline-none resize-none overflow-auto whitespace-pre selection:bg-[#FF9FCB]/35"
                />
              </div>
            </div>

            {showPreview && (
              <div className="w-[46%] min-w-[260px] flex flex-col">
                <CodePreview
                  title={activeFile.name}
                  srcDoc={previewSrcDoc}
                  refreshKey={previewRefreshKey}
                  consoleLogs={consoleLogs}
                  onRefresh={handleRunPreview}
                  onClearConsole={() => setConsoleLogs([])}
                  onClosePreview={() => setShowPreview(false)}
                />
              </div>
            )}
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-6 text-center gap-3">
            <FileCode2 className="w-10 h-10 text-[#FF9FCB] opacity-80" />
            <div className="font-pixel text-xs text-[#FFF8F5]">DreamCode Studio</div>
            <p className="text-xs opacity-70 max-w-sm">
              Create HTML, CSS, JavaScript, TypeScript, Python, or JSON files with syntax highlighting, live sandbox preview, and IndexedDB persistence.
            </p>
            <button
              type="button"
              onClick={() => setCreating(true)}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#FF6FAD] to-[#75BDF5] text-white font-pixel text-[10px]"
            >
              + Create First File
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
