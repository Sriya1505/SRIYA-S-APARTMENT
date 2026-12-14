import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Cloud,
  CloudDownload,
  CloudUpload,
  Download,
  Gamepad2,
  RefreshCw,
  ShieldCheck,
  Sliders,
  Smartphone,
  Sparkles,
  Upload,
} from 'lucide-react';
import { ModalShell } from '../components/modals/ModalShell';
import { useApartment } from '../context/ApartmentContext';
import {
  ControlLayout,
  ControlSize,
  GraphicsQuality,
  OrientationPref,
  TouchControlVisibility,
  useMobile,
} from './MobileContext';
import {
  CrossDeviceSaveBundle,
  applySyncBundle,
  cloudFetchSave,
  cloudSignInSession,
  cloudUploadSave,
  createFullSyncBundle,
  evaluateSaveConflict,
  getLastSyncedTimestamp,
  isCloudSyncBackendConfigured,
} from './cloudSync';

type MobileHubTab = 'install' | 'controls' | 'sync';

interface MobileInstallAndSyncModalProps {
  onClose: () => void;
}

export const MobileInstallAndSyncModal: React.FC<MobileInstallAndSyncModalProps> = ({
  onClose,
}) => {
  const { state, pushToast } = useApartment();
  const {
    settings,
    updateSettings,
    isStandalonePWA,
    isIOS,
    isAndroid,
    canPromptInstall,
    triggerInstallPrompt,
    swUpdateReady,
    applySwUpdate,
    vibrate,
  } = useMobile();

  const [tab, setTab] = useState<MobileHubTab>('install');
  const [installFeedback, setInstallFeedback] = useState<string | null>(null);

  // Sync states
  const [lastSyncIso, setLastSyncIso] = useState<string | null>(() => getLastSyncedTimestamp());
  const [syncMessage, setSyncMessage] = useState<string | null>(null);
  const [syncBusy, setSyncBusy] = useState(false);
  const [pendingConflict, setPendingConflict] = useState<{
    bundle: CrossDeviceSaveBundle;
    localSavedAt: string;
    remoteSavedAt: string;
  } | null>(null);

  // Optional backend account form (only used when VITE_SYNC_API_URL is configured; never saved to localStorage!)
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [signedIn, setSignedIn] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const backendConfigured = isCloudSyncBackendConfigured();

  const handleInstallClick = async () => {
    vibrate(14);
    const outcome = await triggerInstallPrompt();
    if (outcome === 'accepted') {
      setInstallFeedback("Awesome! Sriya's World is being added to your home screen ♡");
      pushToast('📱', "Installing Sriya's World app!");
    } else if (outcome === 'dismissed') {
      setInstallFeedback('Install prompt dismissed — you can install anytime from this screen.');
    } else {
      setInstallFeedback(
        isIOS
          ? 'On iPhone/iPad Safari, tap the Share button (↑) and choose "Add to Home Screen".'
          : 'Use your browser menu (⋮) and tap "Install app" or "Add to Home screen".'
      );
    }
  };

  const handleExportBundle = async () => {
    setSyncBusy(true);
    try {
      const bundle = await createFullSyncBundle();
      const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `sriyas-world-save-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setLastSyncIso(bundle.savedAt);
      setSyncMessage(
        `Exported complete save (${Object.keys(bundle.entries).length} game modules + ${bundle.vfsNodes.length} PC files).`
      );
      pushToast('💾', 'Exported full cross-device save bundle!');
    } catch {
      setSyncMessage('Failed to export save bundle.');
    } finally {
      setSyncBusy(false);
    }
  };

  const inspectAndApplyBundle = async (bundle: CrossDeviceSaveBundle) => {
    const conflict = evaluateSaveConflict(lastSyncIso, bundle);
    if (conflict.status === 'conflict-remote-older') {
      setPendingConflict({
        bundle,
        localSavedAt: conflict.localSavedAt,
        remoteSavedAt: conflict.remoteSavedAt,
      });
      setSyncMessage('Save conflict detected: incoming save is older than your current device save.');
      return;
    }
    setSyncBusy(true);
    try {
      await applySyncBundle(bundle);
      setLastSyncIso(bundle.savedAt);
      setSyncMessage('Save restored! Reloading Sriya’s World so every room updates...');
      pushToast('✨', 'Cross-device save restored!');
      window.setTimeout(() => window.location.reload(), 900);
    } catch {
      setSyncMessage('Could not apply save bundle.');
      setSyncBusy(false);
    }
  };

  const handleFileImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as CrossDeviceSaveBundle;
      if (!parsed || typeof parsed !== 'object' || !parsed.entries || !parsed.savedAt) {
        setSyncMessage('Invalid save file format. Please select a Sriya’s World .json save bundle.');
        return;
      }
      await inspectAndApplyBundle(parsed);
    } catch {
      setSyncMessage('Failed to parse save file JSON.');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleConfirmOlderRestore = async () => {
    if (!pendingConflict) return;
    setSyncBusy(true);
    try {
      await applySyncBundle(pendingConflict.bundle);
      setPendingConflict(null);
      setSyncMessage('Backup saved locally & incoming save applied! Reloading...');
      window.setTimeout(() => window.location.reload(), 900);
    } catch {
      setSyncMessage('Failed to apply incoming save.');
      setSyncBusy(false);
    }
  };

  const handleCloudLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setSyncBusy(true);
    const res = await cloudSignInSession(email.trim(), password);
    setPassword(''); // Never retain plaintext password in memory or storage
    setSyncMessage(res.message);
    if (res.ok) setSignedIn(true);
    setSyncBusy(false);
  };

  const handleCloudUpload = async () => {
    setSyncBusy(true);
    const res = await cloudUploadSave();
    setSyncMessage(res.message);
    if (res.ok && res.savedAt) {
      setLastSyncIso(res.savedAt);
      pushToast('☁️', 'Progress uploaded to cloud!');
    }
    setSyncBusy(false);
  };

  const handleCloudDownload = async () => {
    setSyncBusy(true);
    const res = await cloudFetchSave();
    setSyncMessage(res.message);
    setSyncBusy(false);
    if (res.ok && res.bundle) {
      await inspectAndApplyBundle(res.bundle);
    }
  };

  const formatTime = (iso: string | null) => {
    if (!iso) return 'Not synced yet (saved locally on this device)';
    const d = new Date(iso);
    return Number.isNaN(d.getTime()) ? iso : d.toLocaleString();
  };

  return (
    <ModalShell
      title="Phone App (PWA), Touch Controls & Sync"
      subtitle="Play Sriya's World on Android, iPhone, Tablet & Desktop"
      icon={<Smartphone className="w-5 h-5" />}
      theme={state.timeOfDay === 'night' ? 'night' : 'day'}
      onClose={onClose}
      maxWidthClass="max-w-3xl"
    >
      {/* Top Tabs */}
      <div className="flex items-center gap-1.5 mb-4 overflow-x-auto pb-1">
        {[
          { id: 'install' as const, label: 'Install Phone App', icon: <Download className="w-3.5 h-3.5" /> },
          { id: 'controls' as const, label: 'Touch & Graphics', icon: <Gamepad2 className="w-3.5 h-3.5" /> },
          { id: 'sync' as const, label: 'Cross-Device Sync', icon: <Cloud className="w-3.5 h-3.5" /> },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              vibrate(8);
              setTab(t.id);
            }}
            className={`px-3.5 py-2 rounded-xl font-pixel text-[9px] shrink-0 flex items-center gap-1.5 transition ${
              tab === t.id
                ? 'bg-gradient-to-r from-[#FF6FAD] to-[#75BDF5] text-white shadow-sm'
                : 'bg-white/85 text-[#303B60] border border-[#D9EEFF] hover:bg-[#FFEBF4]'
            }`}
          >
            {t.icon}
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB 1: INSTALL PHONE APP (PWA) */}
      {tab === 'install' && (
        <div className="space-y-4 text-[#303B60]">
          {/* Live App Status Card */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-[#FFF0F7] via-[#F7EFFF] to-[#E8F5FF] border border-[#FF9FCB]/60 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <img
                src="/icons/sriya-icon-192.png"
                alt="Sriya's World App Icon"
                className="w-14 h-14 rounded-2xl border-2 border-white shadow-md shrink-0"
              />
              <div>
                <h3 className="font-pixel text-xs text-[#303B60]">SRIYA&apos;S WORLD</h3>
                <p className="text-xs opacity-80 mt-0.5">
                  {isStandalonePWA
                    ? 'Running as an installed standalone Home Screen App ♡'
                    : isIOS
                    ? 'iPhone / iPad detected · Add to Home Screen via Safari'
                    : isAndroid
                    ? 'Android detected · Installable Progressive Web App'
                    : 'Installable PWA for Android, iPhone & Desktop'}
                </p>
                <div className="flex flex-wrap gap-1.5 mt-1.5">
                  <span className="px-2 py-0.5 rounded-full bg-white/90 text-[10px] font-bold text-[#FF6FAD] border border-[#FF9FCB]/50">
                    Offline App Shell Ready
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-white/90 text-[10px] font-bold text-[#4A96DF] border border-[#A8D8FF]">
                    Full-Screen Safe Area
                  </span>
                </div>
              </div>
            </div>

            {!isStandalonePWA && canPromptInstall && (
              <button
                type="button"
                onClick={handleInstallClick}
                className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-[#FF6FAD] to-[#75BDF5] text-white font-pixel text-[10px] shadow-md hover:brightness-105 flex items-center gap-1.5"
              >
                <Download className="w-4 h-4" /> Install App
              </button>
            )}
          </div>

          {swUpdateReady && (
            <div className="p-3 rounded-2xl bg-[#E8F5FF] border border-[#75BDF5] flex items-center justify-between gap-3">
              <div className="text-xs font-semibold flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#4A96DF]" />
                A newer version of Sriya&apos;s World is cached and ready!
              </div>
              <button
                type="button"
                onClick={applySwUpdate}
                className="px-3 py-1.5 rounded-xl bg-[#4A96DF] text-white font-pixel text-[9px] flex items-center gap-1 shrink-0"
              >
                <RefreshCw className="w-3 h-3" /> Update Now
              </button>
            </div>
          )}

          {installFeedback && (
            <p className="text-xs font-semibold px-3 py-2 rounded-xl bg-[#FFF0F7] border border-[#FF9FCB]/60">
              {installFeedback}
            </p>
          )}

          {/* Honest Step-by-Step Install Instructions */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-3.5 rounded-2xl bg-white/90 border border-[#D9EEFF] space-y-2">
              <div className="font-pixel text-[10px] text-[#FF6FAD]">🤖 ANDROID (CHROME / EDGE)</div>
              <ol className="text-xs space-y-1.5 list-decimal list-inside opacity-90">
                <li>Open Sriya&apos;s World in Chrome over HTTPS (or local network).</li>
                <li>Tap <strong>Install App</strong> above, or tap the browser menu <strong>(⋮)</strong>.</li>
                <li>Select <strong>&quot;Install app&quot;</strong> or <strong>&quot;Add to Home screen&quot;</strong>.</li>
                <li>Launch anytime from your home screen with Sriya&apos;s custom icon!</li>
              </ol>
            </div>

            <div className="p-3.5 rounded-2xl bg-white/90 border border-[#FF9FCB]/60 space-y-2">
              <div className="font-pixel text-[10px] text-[#4A96DF]">🍎 IPHONE / IPAD (SAFARI)</div>
              <ol className="text-xs space-y-1.5 list-decimal list-inside opacity-90">
                <li>Open Sriya&apos;s World in <strong>Safari</strong> on iPhone or iPad.</li>
                <li>Tap the <strong>Share</strong> icon (square with upward arrow <strong>↑</strong>).</li>
                <li>Scroll down and tap <strong>&quot;Add to Home Screen&quot;</strong>.</li>
                <li>Tap <strong>Add</strong> — Safari requires this manual step (iOS does not auto-install PWAs).</li>
              </ol>
            </div>
          </div>

          <p className="text-[11px] opacity-75 px-1">
            Tip: Mobile browsers mute Web Audio until your first tap — tap anywhere or press the Music
            button to start Sriya&apos;s cozy soundtrack on phones.
          </p>
        </div>
      )}

      {/* TAB 2: TOUCH CONTROLS & PERFORMANCE SETTINGS */}
      {tab === 'controls' && (
        <div className="space-y-4 text-[#303B60]">
          {/* Touch Controls Visibility */}
          <div className="p-3.5 rounded-2xl bg-white/90 border border-[#D9EEFF] space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-pixel text-[10px] flex items-center gap-1.5">
                <Gamepad2 className="w-3.5 h-3.5 text-[#FF6FAD]" /> On-Screen Touch Controls
              </span>
              <span className="text-[11px] opacity-70">Virtual Joystick + Action Buttons</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'auto', label: 'Auto (Mobile)' },
                  { id: 'always', label: 'Always Show' },
                  { id: 'off', label: 'Hidden' },
                ] as { id: TouchControlVisibility; label: string }[]
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    vibrate(8);
                    updateSettings({ showTouchControls: opt.id });
                  }}
                  className={`py-2 px-2 rounded-xl text-xs font-bold transition ${
                    settings.showTouchControls === opt.id
                      ? 'bg-[#FF6FAD] text-white shadow-sm'
                      : 'bg-[#FFF8F5] border border-[#D9EEFF] hover:bg-[#FFEBF4]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Control Size + Left/Right Swap */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-3.5 rounded-2xl bg-white/90 border border-[#D9EEFF] space-y-2">
              <span className="font-pixel text-[10px]">Joystick &amp; Button Size</span>
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { id: 'sm', label: 'Small' },
                    { id: 'md', label: 'Medium' },
                    { id: 'lg', label: 'Large' },
                  ] as { id: ControlSize; label: string }[]
                ).map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => updateSettings({ controlSize: s.id })}
                    className={`py-1.5 rounded-xl text-xs font-bold ${
                      settings.controlSize === s.id
                        ? 'bg-[#75BDF5] text-white'
                        : 'bg-[#FFF8F5] border border-[#D9EEFF]'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-white/90 border border-[#D9EEFF] space-y-2">
              <span className="font-pixel text-[10px]">Control Hand Layout</span>
              <div className="grid grid-cols-2 gap-1.5">
                {(
                  [
                    { id: 'standard', label: 'Stick Left' },
                    { id: 'swapped', label: 'Stick Right' },
                  ] as { id: ControlLayout; label: string }[]
                ).map((l) => (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => updateSettings({ controlLayout: l.id })}
                    className={`py-1.5 rounded-xl text-xs font-bold ${
                      settings.controlLayout === l.id
                        ? 'bg-[#CDBBFF] text-[#303B60]'
                        : 'bg-[#FFF8F5] border border-[#D9EEFF]'
                    }`}
                  >
                    {l.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Touch Sensitivity & Haptic Vibration */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-3.5 rounded-2xl bg-white/90 border border-[#D9EEFF] space-y-2">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="font-pixel text-[10px] flex items-center gap-1">
                  <Sliders className="w-3.5 h-3.5 text-[#FF6FAD]" /> Sensitivity
                </span>
                <span>{Math.round(settings.touchSensitivity * 100)}%</span>
              </div>
              <input
                type="range"
                min={0.6}
                max={1.5}
                step={0.05}
                value={settings.touchSensitivity}
                onChange={(e) => updateSettings({ touchSensitivity: Number(e.target.value) })}
                className="w-full accent-[#FF6FAD]"
              />
            </div>

            <div className="p-3.5 rounded-2xl bg-white/90 border border-[#D9EEFF] flex items-center justify-between gap-2">
              <div>
                <p className="font-pixel text-[10px]">Haptic Vibration</p>
                <p className="text-[11px] opacity-70">Gentle tap feedback on supported phones</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  const next = !settings.vibrationEnabled;
                  updateSettings({ vibrationEnabled: next });
                  if (next && typeof navigator.vibrate === 'function') navigator.vibrate(14);
                }}
                className={`px-3.5 py-1.5 rounded-full font-pixel text-[9px] transition ${
                  settings.vibrationEnabled
                    ? 'bg-[#FF6FAD] text-white'
                    : 'bg-[#E2E8F0] text-[#303B60]'
                }`}
              >
                {settings.vibrationEnabled ? 'ON' : 'OFF'}
              </button>
            </div>
          </div>

          {/* Adaptive Mobile Graphics Quality & Orientation Preference */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-3.5 rounded-2xl bg-white/90 border border-[#FF9FCB]/60 space-y-2">
              <span className="font-pixel text-[10px]">Graphics Performance Mode</span>
              <p className="text-[11px] opacity-70">
                Lower modes reduce heavy blurs &amp; decorative animations for smooth 60fps on older phones.
              </p>
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { id: 'low', label: 'Low' },
                    { id: 'medium', label: 'Medium' },
                    { id: 'high', label: 'High' },
                  ] as { id: GraphicsQuality; label: string }[]
                ).map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => updateSettings({ graphicsQuality: g.id })}
                    className={`py-1.5 rounded-xl text-xs font-bold ${
                      settings.graphicsQuality === g.id
                        ? 'bg-gradient-to-r from-[#FF6FAD] to-[#75BDF5] text-white'
                        : 'bg-[#FFF8F5] border border-[#D9EEFF]'
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-white/90 border border-[#D9EEFF] space-y-2">
              <span className="font-pixel text-[10px]">Screen Orientation Support</span>
              <p className="text-[11px] opacity-70">
                Both Portrait and Landscape work automatically; choose your preferred hint.
              </p>
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { id: 'auto', label: 'Auto' },
                    { id: 'landscape', label: 'Landscape' },
                    { id: 'portrait', label: 'Portrait' },
                  ] as { id: OrientationPref; label: string }[]
                ).map((o) => (
                  <button
                    key={o.id}
                    type="button"
                    onClick={() => updateSettings({ orientationPref: o.id })}
                    className={`py-1.5 rounded-xl text-xs font-bold ${
                      settings.orientationPref === o.id
                        ? 'bg-[#75BDF5] text-white'
                        : 'bg-[#FFF8F5] border border-[#D9EEFF]'
                    }`}
                  >
                    {o.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: CROSS-DEVICE SAVE SYNC & TRANSFER */}
      {tab === 'sync' && (
        <div className="space-y-4 text-[#303B60]">
          {/* Sync Status Banner */}
          <div className="p-3.5 rounded-2xl bg-gradient-to-r from-[#FFF0F7] to-[#E8F5FF] border border-[#D9EEFF] flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-[#4A96DF] shrink-0" />
              <div>
                <p className="font-pixel text-[10px]">LOCAL + CROSS-DEVICE SAVE ENGINE</p>
                <p className="text-xs opacity-80">Last synced: {formatTime(lastSyncIso)}</p>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-white border border-[#D9EEFF]">
              {backendConfigured ? '☁️ Cloud API Connected' : '💾 Offline Local Storage Active'}
            </span>
          </div>

          {/* Conflict Resolution Prompt (Never blindly overwrites newer local progress!) */}
          {pendingConflict && (
            <div className="p-4 rounded-2xl bg-[#FFF4E5] border-2 border-[#F59E0B] space-y-2.5">
              <div className="flex items-center gap-2 font-bold text-xs text-[#92400E]">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                Save Conflict Detected — Newer Progress Protected!
              </div>
              <p className="text-xs text-[#78350F]">
                Your current device save (<strong>{formatTime(pendingConflict.localSavedAt)}</strong>)
                is newer than the incoming save (
                <strong>{formatTime(pendingConflict.remoteSavedAt)}</strong>). Nothing has been
                overwritten.
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setPendingConflict(null);
                    setSyncMessage('Kept your newer local save safely.');
                  }}
                  className="px-3 py-1.5 rounded-xl bg-[#303B60] text-white text-xs font-bold"
                >
                  Keep Newer Local Save
                </button>
                <button
                  type="button"
                  disabled={syncBusy}
                  onClick={handleConfirmOlderRestore}
                  className="px-3 py-1.5 rounded-xl bg-white border border-[#F59E0B] text-[#92400E] text-xs font-bold"
                >
                  Backup Local &amp; Load Older Save Anyway
                </button>
              </div>
            </div>
          )}

          {/* Working Today: Full Cross-Device Save Transfer (Includes PC IndexedDB Files!) */}
          <div className="p-4 rounded-2xl bg-white/92 border border-[#FF9FCB]/70 space-y-3">
            <div>
              <h3 className="font-pixel text-[10px] text-[#FF6FAD]">
                INSTANT PHONE ↔ PC SAVE TRANSFER (WORKS OFFLINE TODAY)
              </h3>
              <p className="text-xs opacity-80 mt-1">
                Exports 100% of your progress — apartment layout, purchased furniture, wardrobe outfits,
                library reading notes, city exploration, achievements, and Virtual Computer files
                — as a single timestamped bundle.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={syncBusy}
                onClick={handleExportBundle}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#FF6FAD] to-[#FF9FCB] text-white font-pixel text-[9px] flex items-center gap-1.5 shadow-sm"
              >
                <Upload className="w-3.5 h-3.5" /> Export Full Save (.json)
              </button>

              <button
                type="button"
                disabled={syncBusy}
                onClick={() => fileInputRef.current?.click()}
                className="px-4 py-2 rounded-xl bg-[#E8F5FF] text-[#303B60] border border-[#75BDF5] font-pixel text-[9px] flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" /> Import Save Bundle
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                onChange={handleFileImport}
                className="hidden"
              />
            </div>
          </div>

          {/* Honest Optional Cloud Account Sync Section */}
          <div className="p-4 rounded-2xl bg-white/92 border border-[#D9EEFF] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-pixel text-[10px] text-[#4A96DF]">
                OPTIONAL LIVE CLOUD ACCOUNT SYNC
              </h3>
              <span className="text-[10px] font-semibold opacity-70">HttpOnly Cookie Auth</span>
            </div>

            {backendConfigured ? (
              <div className="space-y-3">
                {!signedIn ? (
                  <form onSubmit={handleCloudLogin} className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Email"
                      className="px-3 py-2 rounded-xl border border-[#D9EEFF] text-xs bg-[#FFF8F5]"
                    />
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Password"
                      className="px-3 py-2 rounded-xl border border-[#D9EEFF] text-xs bg-[#FFF8F5]"
                    />
                    <button
                      type="submit"
                      disabled={syncBusy}
                      className="px-3 py-2 rounded-xl bg-[#303B60] text-white font-pixel text-[9px]"
                    >
                      Sign In Securely
                    </button>
                  </form>
                ) : (
                  <div className="flex items-center gap-2 text-xs font-bold text-[#15803D]">
                    <CheckCircle2 className="w-4 h-4" /> Signed in via secure HttpOnly cookie session
                  </div>
                )}

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={syncBusy}
                    onClick={handleCloudUpload}
                    className="px-3.5 py-2 rounded-xl bg-[#75BDF5] text-white font-pixel text-[9px] flex items-center gap-1.5"
                  >
                    <CloudUpload className="w-3.5 h-3.5" /> Upload to Cloud
                  </button>
                  <button
                    type="button"
                    disabled={syncBusy}
                    onClick={handleCloudDownload}
                    className="px-3.5 py-2 rounded-xl bg-[#FFF8F5] border border-[#75BDF5] text-[#303B60] font-pixel text-[9px] flex items-center gap-1.5"
                  >
                    <CloudDownload className="w-3.5 h-3.5" /> Sync from Cloud
                  </button>
                </div>
              </div>
            ) : (
              <div className="text-xs opacity-85 space-y-1.5 leading-relaxed">
                <p>
                  This frontend build saves everything automatically offline on your device using{' '}
                  <strong>IndexedDB + localStorage</strong>. Passwords and auth tokens are{' '}
                  <strong>never</strong> stored in browser storage.
                </p>
                <p>
                  To enable automatic multi-device cloud account sync, deploy a secure backend API
                  using the included reference contract (<code>server/cloud-sync-api.example.ts</code>)
                  with PostgreSQL/Neon/Supabase and set <code>VITE_SYNC_API_URL</code> in your
                  deployment environment.
                </p>
              </div>
            )}
          </div>

          {syncMessage && (
            <p className="text-xs font-semibold px-3 py-2 rounded-xl bg-[#F7EFFF] border border-[#CDBBFF]">
              {syncMessage}
            </p>
          )}
        </div>
      )}
    </ModalShell>
  );
};
