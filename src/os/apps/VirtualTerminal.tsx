import React, { useEffect, useRef, useState } from 'react';
import { useOS } from '../OSContext';
import { HOME_ID, getVfsPath, resolveVfsPath } from '../vfs';

interface TermLine {
  type: 'cmd' | 'out' | 'err' | 'accent';
  text: string;
}

const SUPPORTED_COMMANDS = [
  'help',
  'clear',
  'date',
  'time',
  'pwd',
  'ls',
  'cd',
  'mkdir',
  'touch',
  'cat',
  'echo',
  'rm',
  'cp',
  'mv',
  'whoami',
  'tree',
];

export const VirtualTerminal: React.FC = () => {
  const { vfsNodes, createFolder, createFile, saveFile, deleteNode, moveNode, copyNode } = useOS();
  const [cwdId, setCwdId] = useState(HOME_ID);
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [histIdx, setHistIdx] = useState(-1);
  const [lines, setLines] = useState<TermLine[]>([
    {
      type: 'accent',
      text: 'DreamOS Safe Virtual Terminal · IndexedDB Virtual Filesystem (No host OS access).',
    },
    {
      type: 'out',
      text: 'Type "help" for all 16 commands · Use Tab for autocompletion & Up/Down for command history.',
    },
  ]);

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const cwdPath = getVfsPath(vfsNodes, cwdId);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [lines]);

  const append = (entries: TermLine[]) => setLines((prev) => [...prev, ...entries]);

  const buildTreeLines = (folderId: string, prefix = ''): string[] => {
    const children = vfsNodes
      .filter((n) => n.parentId === folderId)
      .sort((a, b) => {
        if (a.type !== b.type) return a.type === 'folder' ? -1 : 1;
        return a.name.localeCompare(b.name);
      });
    const out: string[] = [];
    children.forEach((child, idx) => {
      const isLast = idx === children.length - 1;
      const connector = isLast ? '└── ' : '├── ';
      out.push(`${prefix}${connector}${child.name}${child.type === 'folder' ? '/' : ''}`);
      if (child.type === 'folder') {
        out.push(...buildTreeLines(child.id, prefix + (isLast ? '    ' : '│   ')));
      }
    });
    return out;
  };

  const runCommand = async (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;

    setHistory((prev) => [trimmed, ...prev.slice(0, 50)]);
    setHistIdx(-1);
    append([{ type: 'cmd', text: `sriya@dreamos:${cwdPath}$ ${trimmed}` }]);

    // Handle echo ... > filename redirection
    const redirectMatch = trimmed.match(/^echo\s+(.+?)\s*>\s*(\S+)$/i);
    if (redirectMatch) {
      const content = redirectMatch[1].replace(/^["']|["']$/g, '');
      const fname = redirectMatch[2];
      const existing = vfsNodes.find(
        (n) => n.parentId === cwdId && n.type === 'file' && n.name === fname
      );
      if (existing) {
        await saveFile(existing.id, content);
      } else {
        await createFile(cwdId, fname, content);
      }
      append([{ type: 'out', text: `Wrote ${content.length} bytes to ${fname}` }]);
      return;
    }

    const parts = trimmed.split(/\s+/);
    const cmd = parts[0].toLowerCase();
    const arg = parts.slice(1).join(' ');

    switch (cmd) {
      case 'help':
        append([
          {
            type: 'out',
            text:
              'Supported Safe Virtual Terminal commands (16):\n' +
              '  help                  Show this command list\n' +
              '  clear                 Clear terminal output\n' +
              '  date                  Display current local date\n' +
              '  time                  Display current local time\n' +
              '  whoami                Display current DreamOS user\n' +
              '  pwd                   Print current virtual folder path\n' +
              '  ls [path]             List files and folders\n' +
              '  tree [path]           Display folder hierarchy tree\n' +
              '  cd <dir>              Change directory (.., ~, /, Projects/sub)\n' +
              '  mkdir <name>          Create a new virtual folder\n' +
              '  touch <file>          Create an empty virtual file\n' +
              '  cat <file>            Print contents of a virtual file\n' +
              '  echo <text> [> file]  Print text or write into a virtual file\n' +
              '  cp <src> <dest>       Copy file/folder to destination folder or name\n' +
              '  mv <item> <dir>       Move file/folder to another folder\n' +
              '  rm <name>             Delete a virtual file or folder',
          },
        ]);
        break;
      case 'clear':
        setLines([]);
        break;
      case 'whoami':
        append([{ type: 'accent', text: 'sriya (DreamOS Virtual Desktop User)' }]);
        break;
      case 'date':
        append([
          {
            type: 'out',
            text: new Date().toLocaleDateString(undefined, {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            }),
          },
        ]);
        break;
      case 'time':
        append([{ type: 'out', text: new Date().toLocaleTimeString() }]);
        break;
      case 'pwd':
        append([{ type: 'out', text: cwdPath }]);
        break;
      case 'ls': {
        const targetDir = arg
          ? resolveVfsPath(vfsNodes, cwdId, arg)
          : vfsNodes.find((n) => n.id === cwdId) ?? null;
        if (!targetDir || targetDir.type !== 'folder') {
          append([{ type: 'err', text: `ls: cannot access '${arg}': No such directory` }]);
          break;
        }
        const children = vfsNodes
          .filter((n) => n.parentId === targetDir.id)
          .sort((a, b) => a.name.localeCompare(b.name));
        if (children.length === 0) {
          append([{ type: 'out', text: '(empty directory)' }]);
        } else {
          append([
            {
              type: 'out',
              text: children
                .map((c) => (c.type === 'folder' ? `${c.name}/` : c.name))
                .join('   '),
            },
          ]);
        }
        break;
      }
      case 'tree': {
        const targetDir = arg
          ? resolveVfsPath(vfsNodes, cwdId, arg)
          : vfsNodes.find((n) => n.id === cwdId) ?? null;
        if (!targetDir || targetDir.type !== 'folder') {
          append([{ type: 'err', text: `tree: '${arg}': No such directory` }]);
          break;
        }
        const header = getVfsPath(vfsNodes, targetDir.id);
        const treeLines = buildTreeLines(targetDir.id);
        append([
          {
            type: 'out',
            text: treeLines.length > 0 ? `${header}\n${treeLines.join('\n')}` : `${header}\n(empty)`,
          },
        ]);
        break;
      }
      case 'cd': {
        const target = resolveVfsPath(vfsNodes, cwdId, arg || '~');
        if (!target || target.type !== 'folder') {
          append([{ type: 'err', text: `cd: directory not found: ${arg}` }]);
        } else {
          setCwdId(target.id);
        }
        break;
      }
      case 'mkdir': {
        if (!arg) {
          append([{ type: 'err', text: 'Usage: mkdir <folder-name>' }]);
          break;
        }
        const dup = vfsNodes.find((n) => n.parentId === cwdId && n.name === arg);
        if (dup) {
          append([{ type: 'err', text: `mkdir: '${arg}' already exists` }]);
          break;
        }
        await createFolder(cwdId, arg);
        append([{ type: 'out', text: `Created directory ${arg}/` }]);
        break;
      }
      case 'touch': {
        if (!arg) {
          append([{ type: 'err', text: 'Usage: touch <filename>' }]);
          break;
        }
        const exists = vfsNodes.find((n) => n.parentId === cwdId && n.name === arg);
        if (!exists) {
          await createFile(cwdId, arg, '');
        }
        append([{ type: 'out', text: `Touched ${arg}` }]);
        break;
      }
      case 'echo':
        append([{ type: 'out', text: arg.replace(/^["']|["']$/g, '') }]);
        break;
      case 'cat': {
        if (!arg) {
          append([{ type: 'err', text: 'Usage: cat <filename>' }]);
          break;
        }
        const file = resolveVfsPath(vfsNodes, cwdId, arg);
        if (!file || file.type !== 'file') {
          append([{ type: 'err', text: `cat: ${arg}: No such file` }]);
        } else {
          append([{ type: 'out', text: file.content || '(empty file)' }]);
        }
        break;
      }
      case 'cp': {
        if (parts.length < 3) {
          append([{ type: 'err', text: 'Usage: cp <source> <destination-folder-or-filename>' }]);
          break;
        }
        const src = resolveVfsPath(vfsNodes, cwdId, parts[1]);
        if (!src) {
          append([{ type: 'err', text: `cp: '${parts[1]}' not found` }]);
          break;
        }
        const destNode = resolveVfsPath(vfsNodes, cwdId, parts[2]);
        if (destNode && destNode.type === 'folder') {
          const ok = await copyNode(src.id, destNode.id);
          append([
            ok
              ? { type: 'out', text: `Copied ${src.name} -> ${getVfsPath(vfsNodes, destNode.id)}/` }
              : { type: 'err', text: `cp: unable to copy '${src.name}' into '${parts[2]}'` },
          ]);
        } else {
          const ok = await copyNode(src.id, cwdId, parts[2]);
          append([
            ok
              ? { type: 'out', text: `Copied ${src.name} -> ${parts[2]}` }
              : { type: 'err', text: `cp: unable to copy '${src.name}'` },
          ]);
        }
        break;
      }
      case 'mv': {
        if (parts.length < 3) {
          append([{ type: 'err', text: 'Usage: mv <item> <destination-folder>' }]);
          break;
        }
        const src = resolveVfsPath(vfsNodes, cwdId, parts[1]);
        const dest = resolveVfsPath(vfsNodes, cwdId, parts[2]);
        if (!src) {
          append([{ type: 'err', text: `mv: '${parts[1]}' not found` }]);
        } else if (!dest || dest.type !== 'folder') {
          append([{ type: 'err', text: `mv: destination '${parts[2]}' is not a folder` }]);
        } else {
          const ok = await moveNode(src.id, dest.id);
          append([
            ok
              ? { type: 'out', text: `Moved ${src.name} -> ${getVfsPath(vfsNodes, dest.id)}` }
              : { type: 'err', text: `mv: cannot move protected or parent folder '${src.name}'` },
          ]);
        }
        break;
      }
      case 'rm': {
        if (!arg) {
          append([{ type: 'err', text: 'Usage: rm <name>' }]);
          break;
        }
        const target = resolveVfsPath(vfsNodes, cwdId, arg);
        if (!target) {
          append([{ type: 'err', text: `rm: ${arg}: No such file or directory` }]);
        } else {
          await deleteNode(target.id);
          append([{ type: 'out', text: `Removed ${arg}` }]);
        }
        break;
      }
      default:
        append([
          {
            type: 'err',
            text: `Unsupported command: "${cmd}". DreamOS runs a safe virtual shell with no host OS execution. Type "help".`,
          },
        ]);
    }
  };

  const handleTabComplete = () => {
    const parts = input.split(' ');
    if (parts.length <= 1) {
      const prefix = parts[0].toLowerCase();
      const match = SUPPORTED_COMMANDS.find((c) => c.startsWith(prefix));
      if (match) setInput(match + ' ');
      return;
    }
    const last = parts[parts.length - 1];
    const children = vfsNodes.filter((n) => n.parentId === cwdId);
    const match = children.find((n) => n.name.toLowerCase().startsWith(last.toLowerCase()));
    if (match) {
      parts[parts.length - 1] = match.name;
      setInput(parts.join(' '));
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#161B33] text-[#D9EEFF] font-mono text-xs">
      <div className="px-3 py-1 bg-[#1E2547] border-b border-[#CDBBFF]/20 flex items-center justify-between text-[10px]">
        <span className="text-[#A8D8FF] font-bold">SAFE VIRTUAL TERMINAL (INDEXEDDB VFS)</span>
        <span className="text-[#FF9FCB]">{cwdPath}</span>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-3 space-y-1.5">
        {lines.map((l, idx) => (
          <div
            key={idx}
            className={
              l.type === 'cmd'
                ? 'text-[#FF9FCB] font-bold'
                : l.type === 'err'
                ? 'text-[#FF6FAD]'
                : l.type === 'accent'
                ? 'text-[#7CE0B8] font-semibold'
                : 'text-[#D9EEFF] whitespace-pre-wrap'
            }
          >
            {l.text}
          </div>
        ))}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          const cmd = input;
          setInput('');
          void runCommand(cmd);
        }}
        className="px-3 py-2 border-t border-[#CDBBFF]/25 bg-[#1C2242] flex items-center gap-2"
      >
        <span className="text-[#FF9FCB] font-bold shrink-0">sriya@dreamos:{cwdPath}$</span>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Tab') {
              e.preventDefault();
              handleTabComplete();
            } else if (e.key === 'ArrowUp') {
              e.preventDefault();
              const nextIdx = Math.min(history.length - 1, histIdx + 1);
              if (nextIdx >= 0 && history[nextIdx]) {
                setHistIdx(nextIdx);
                setInput(history[nextIdx]);
              }
            } else if (e.key === 'ArrowDown') {
              e.preventDefault();
              const nextIdx = histIdx - 1;
              if (nextIdx < 0) {
                setHistIdx(-1);
                setInput('');
              } else if (history[nextIdx]) {
                setHistIdx(nextIdx);
                setInput(history[nextIdx]);
              }
            }
          }}
          placeholder="Type command (help, ls, tree, mkdir, cp, mv, cat)..."
          autoFocus
          className="flex-1 bg-transparent text-[#FFF8F5] focus:outline-none"
        />
      </form>
    </div>
  );
};
