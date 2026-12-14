import React, { useMemo, useState } from 'react';
import { HardDrive, Info, Monitor, Palette, RotateCcw, Volume2 } from 'lucide-react';
import { useOS } from '../OSContext';
import { OSWallpaperId } from '../osTypes';

const WALLPAPERS: { id: OSWallpaperId; label: string; preview: string }[] = [
  { id: 'cotton-candy', label: 'Cotton Candy', preview: 'linear-gradient(135deg,#FF9FCB,#CDBBFF,#A8D8FF)' },
  { id: 'sakura-sky', label: 'Sakura Sky', preview: 'linear-gradient(180deg,#A8D8FF,#D9EEFF,#FFD6EB)' },
  { id: 'lavender-mist', label: 'Lavender Mist', preview: 'linear-gradient(135deg,#CDBBFF,#FFF8F5,#FF9FCB)' },
  { id: 'peach-clouds', label: 'Peach Clouds', preview: 'linear-gradient(135deg,#FFD1A9,#FFEBF4,#CDBBFF)' },
  { id: 'midnight-rgb', label: 'Midnight RGB', preview: 'linear-gradient(135deg,#1A203B,#303B60,#6E478A)' },
  { id: 'pastel-grid', label: 'Pixel Grid', preview: 'linear-gradient(135deg,#FFEBF4,#D9EEFF)' },
];

const ACCENT_COLORS = ['#FF6FAD', '#75BDF5', '#9C83F0', '#5CC99F', '#F59E0B', '#EC4899'];

export const OSSettingsApp: React.FC = () => {
  const {
    settings,
    updateSettings,
    resetDesktopPreferences,
    vfsNodes,
    notes,
    todos,
    clearNotifications,
    openApp,
  } = useOS();

  const [section, setSection] = useState<'appearance' | 'desktop' | 'storage' | 'about'>(
    'appearance'
  );
  const [confirmReset, setConfirmReset] = useState(false);

  const storageInfo = useMemo(() => {
    let lsBytes = 0;
    try {
      for (let i = 0; i < window.localStorage.length; i++) {
        const key = window.localStorage.key(i) || '';
        lsBytes += key.length + (window.localStorage.getItem(key) || '').length;
      }
    } catch {
      // ignore
    }
    const vfsBytes = vfsNodes.reduce(
      (sum, n) => sum + (n.name?.length || 0) + (n.content?.length || 0),
      0
    );
    const fileCount = vfsNodes.filter((n) => n.type === 'file').length;
    const folderCount = vfsNodes.filter((n) => n.type === 'folder').length;
    return {
      lsKB: Math.round((lsBytes * 2) / 1024),
      vfsKB: Math.round(vfsBytes / 1024),
      fileCount,
      folderCount,
    };
  }, [vfsNodes]);

  return (
    <div className="flex h-full bg-[#FFF8F5] text-[#303B60] text-xs">
      {/* Left Navigation */}
      <aside className="w-40 shrink-0 bg-[#F7EFFF]/75 border-r border-[#CDBBFF]/40 p-2 space-y-1">
        {(
          [
            ['appearance', 'Appearance', Palette],
            ['desktop', 'Desktop & Sound', Monitor],
            ['storage', 'Storage', HardDrive],
            ['about', 'System', Info],
          ] as const
        ).map(([id, label, Icon]) => (
          <button
            key={id}
            type="button"
            onClick={() => setSection(id)}
            className={`w-full px-2.5 py-2 rounded-xl font-bold flex items-center gap-2 text-left ${
              section === id ? 'bg-white shadow-sm text-[#FF6FAD]' : 'hover:bg-white/60'
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
            {label}
          </button>
        ))}
      </aside>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {section === 'appearance' && (
          <>
            <div>
              <h3 className="font-pixel text-[11px] text-[#FF6FAD] mb-2">DESKTOP WALLPAPER</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {WALLPAPERS.map((wp) => (
                  <button
                    key={wp.id}
                    type="button"
                    onClick={() => updateSettings({ wallpaper: wp.id })}
                    className={`rounded-2xl p-2 border-2 text-left transition ${
                      settings.wallpaper === wp.id ? 'border-[#FF6FAD] shadow-sm' : 'border-[#D9EEFF]'
                    }`}
                  >
                    <div className="h-12 rounded-xl mb-1.5" style={{ background: wp.preview }} />
                    <div className="font-bold text-[11px]">{wp.label}</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3 rounded-2xl bg-white border border-[#D9EEFF] space-y-2">
                <div className="font-pixel text-[10px]">OS THEME</div>
                {(['pastel-day', 'lavender-dusk', 'midnight-navy'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => updateSettings({ theme: t })}
                    className={`w-full px-3 py-1.5 rounded-xl text-left font-bold ${
                      settings.theme === t ? 'bg-[#FF9FCB] text-[#303B60]' : 'bg-[#F7EFFF]'
                    }`}
                  >
                    {t}
                  </button>
                ))}

                <div className="pt-2">
                  <div className="font-pixel text-[10px] mb-1.5">ACCENT COLOR</div>
                  <div className="flex gap-2">
                    {ACCENT_COLORS.map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        onClick={() => updateSettings({ accentColor: hex })}
                        className={`w-6 h-6 rounded-full border-2 ${
                          settings.accentColor === hex ? 'border-[#303B60] scale-110' : 'border-white'
                        }`}
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                </div>
              </div>

              <div className="p-3 rounded-2xl bg-white border border-[#D9EEFF] space-y-3">
                <div>
                  <div className="font-pixel text-[10px] mb-1.5">FONT STYLE</div>
                  <div className="flex gap-1.5">
                    {(['sans', 'mono', 'pixel'] as const).map((f) => (
                      <button
                        key={f}
                        type="button"
                        onClick={() => updateSettings({ fontFamily: f })}
                        className={`flex-1 py-1 rounded-lg font-bold capitalize ${
                          settings.fontFamily === f ? 'bg-[#A8D8FF]' : 'bg-[#F7EFFF]'
                        }`}
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="font-pixel text-[10px] mb-1.5">FONT SIZE</div>
                  <div className="flex gap-1.5">
                    {(['sm', 'md', 'lg'] as const).map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => updateSettings({ fontSize: s })}
                        className={`flex-1 py-1 rounded-lg font-bold uppercase ${
                          settings.fontSize === s ? 'bg-[#FF9FCB]' : 'bg-[#F7EFFF]'
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="font-pixel text-[10px] mb-1.5">DESKTOP ICON SIZE</div>
                  <div className="flex gap-1.5">
                    {(['sm', 'md', 'lg'] as const).map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => updateSettings({ iconSize: s })}
                        className={`flex-1 py-1 rounded-lg font-bold uppercase ${
                          settings.iconSize === s ? 'bg-[#CDBBFF]' : 'bg-[#F7EFFF]'
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

        {section === 'desktop' && (
          <div className="space-y-3">
            <div className="p-3.5 rounded-2xl bg-white border border-[#D9EEFF] space-y-3">
              <div className="font-pixel text-[10px] text-[#FF6FAD]">DESKTOP &amp; TASKBAR</div>
              <label className="flex items-center justify-between cursor-pointer">
                <span className="font-bold">Show Desktop Icons</span>
                <input
                  type="checkbox"
                  checked={settings.showDesktopIcons}
                  onChange={(e) => updateSettings({ showDesktopIcons: e.target.checked })}
                  className="accent-[#FF6FAD] w-4 h-4"
                />
              </label>

              <div>
                <div className="font-bold mb-1">Taskbar Style</div>
                <div className="flex gap-1.5">
                  {(['pastel', 'glass', 'dark'] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => updateSettings({ taskbarStyle: st })}
                      className={`flex-1 py-1.5 rounded-xl font-bold capitalize ${
                        settings.taskbarStyle === st ? 'bg-[#303B60] text-white' : 'bg-[#F7EFFF]'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="font-bold mb-1">Clock Format</div>
                <div className="flex gap-1.5">
                  {(['12h', '24h'] as const).map((fmt) => (
                    <button
                      key={fmt}
                      type="button"
                      onClick={() => updateSettings({ clockFormat: fmt })}
                      className={`flex-1 py-1.5 rounded-xl font-bold ${
                        settings.clockFormat === fmt ? 'bg-[#A8D8FF]' : 'bg-[#F7EFFF]'
                      }`}
                    >
                      {fmt === '12h' ? '12-Hour (AM/PM)' : '24-Hour'}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-white border border-[#D9EEFF] space-y-3">
              <div className="font-pixel text-[10px] text-[#75BDF5] flex items-center gap-1.5">
                <Volume2 className="w-3.5 h-3.5" /> SOUND &amp; VOLUME
              </div>
              <label className="flex items-center justify-between cursor-pointer">
                <span className="font-bold">System Sound Effects</span>
                <input
                  type="checkbox"
                  checked={settings.soundEnabled}
                  onChange={(e) => updateSettings({ soundEnabled: e.target.checked })}
                  className="accent-[#FF6FAD] w-4 h-4"
                />
              </label>
              <div>
                <div className="flex justify-between font-bold mb-1">
                  <span>Volume</span>
                  <span>{settings.volume}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={settings.volume}
                  onChange={(e) => updateSettings({ volume: Number(e.target.value) })}
                  className="w-full accent-[#FF6FAD]"
                />
              </div>
            </div>
          </div>
        )}

        {section === 'storage' && (
          <div className="space-y-3">
            <div className="p-4 rounded-2xl bg-white border border-[#D9EEFF] space-y-2.5">
              <h3 className="font-pixel text-[11px] text-[#75BDF5]">REAL BROWSER STORAGE USAGE</h3>
              <div className="grid grid-cols-2 gap-2">
                <div className="p-2.5 rounded-xl bg-[#F7EFFF]">
                  <div className="text-[10px] opacity-70">IndexedDB Virtual Disk</div>
                  <div className="font-bold text-sm">{storageInfo.vfsKB} KB</div>
                  <div className="text-[10px] opacity-65">
                    {storageInfo.fileCount} files · {storageInfo.folderCount} folders
                  </div>
                </div>
                <div className="p-2.5 rounded-xl bg-[#E6F4FF]">
                  <div className="text-[10px] opacity-70">LocalStorage Settings &amp; Data</div>
                  <div className="font-bold text-sm">{storageInfo.lsKB} KB</div>
                  <div className="text-[10px] opacity-65">
                    {notes.length} notes · {todos.length} tasks
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => openApp('files')}
                  className="px-3 py-1.5 rounded-xl bg-[#303B60] text-white font-bold"
                >
                  Manage Virtual Files
                </button>
                <button
                  type="button"
                  onClick={clearNotifications}
                  className="px-3 py-1.5 rounded-xl bg-[#FFEBF4] text-[#FF6FAD] font-bold"
                >
                  Clear Notifications Cache
                </button>
              </div>
            </div>
          </div>
        )}

        {section === 'about' && (
          <div className="space-y-3">
            <div className="p-4 rounded-2xl bg-white border border-[#D9EEFF] space-y-2">
              <h3 className="font-pixel text-xs text-[#FF6FAD]">SRIYA&apos;S DREAM OS v2.0</h3>
              <p className="text-[11px] opacity-80 leading-relaxed">
                A 12-app browser desktop operating system backed by IndexedDB &amp; LocalStorage persistence, with zero fake files, zero fake tasks, and zero exposed tokens.
              </p>
              <div className="text-[10px] font-mono opacity-65">
                Apps: Code Editor · Calendar · File Explorer · Calculator · Terminal · Image Viewer · Notes · Browser · Text Editor · GitHub · To-Do · Settings
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[#FFF4F8] border border-[#FF9FCB] space-y-2">
              <div className="font-bold text-[#C81E68] flex items-center gap-1.5">
                <RotateCcw className="w-3.5 h-3.5" /> Reset Desktop Preferences
              </div>
              <p className="text-[11px] opacity-75">
                Restores default wallpaper, theme, taskbar, and icon layout (keeps your saved Virtual Disk files, Notes, and To-Do items safe).
              </p>
              {confirmReset ? (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      resetDesktopPreferences();
                      setConfirmReset(false);
                    }}
                    className="px-3 py-1.5 rounded-xl bg-[#E11D48] text-white font-bold"
                  >
                    Confirm Reset
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="px-3 py-1.5 rounded-xl bg-white border border-[#D9EEFF] font-bold"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="px-3 py-1.5 rounded-xl bg-white border border-[#FF9FCB] text-[#C81E68] font-bold"
                >
                  Reset Desktop Appearance
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
