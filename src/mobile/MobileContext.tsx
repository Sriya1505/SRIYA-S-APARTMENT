import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';

export const MOBILE_SETTINGS_KEY = 'sriyas-world-mobile-v1';

export type GraphicsQuality = 'low' | 'medium' | 'high';
export type ControlSize = 'sm' | 'md' | 'lg';
export type ControlLayout = 'standard' | 'swapped';
export type TouchControlVisibility = 'auto' | 'always' | 'off';
export type OrientationPref = 'auto' | 'landscape' | 'portrait';
export type DeviceLayoutMode = 'mobile-portrait' | 'mobile-landscape' | 'tablet' | 'desktop';

export interface MobileSettings {
  graphicsQuality: GraphicsQuality;
  vibrationEnabled: boolean;
  touchSensitivity: number; // 0.6..1.5
  controlSize: ControlSize;
  controlLayout: ControlLayout;
  showTouchControls: TouchControlVisibility;
  orientationPref: OrientationPref;
}

const DEFAULT_MOBILE_SETTINGS: MobileSettings = {
  graphicsQuality: 'high',
  vibrationEnabled: true,
  touchSensitivity: 1,
  controlSize: 'md',
  controlLayout: 'standard',
  showTouchControls: 'auto',
  orientationPref: 'auto',
};

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

function loadMobileSettings(): MobileSettings {
  try {
    const raw = window.localStorage.getItem(MOBILE_SETTINGS_KEY);
    if (!raw) return DEFAULT_MOBILE_SETTINGS;
    return { ...DEFAULT_MOBILE_SETTINGS, ...(JSON.parse(raw) as Partial<MobileSettings>) };
  } catch {
    return DEFAULT_MOBILE_SETTINGS;
  }
}

interface MobileContextValue {
  settings: MobileSettings;
  updateSettings: (patch: Partial<MobileSettings>) => void;
  viewportWidth: number;
  viewportHeight: number;
  deviceLayout: DeviceLayoutMode;
  isMobileViewport: boolean;
  isTouchDevice: boolean;
  shouldShowTouchControls: boolean;
  isStandalonePWA: boolean;
  isIOS: boolean;
  isAndroid: boolean;
  canPromptInstall: boolean;
  triggerInstallPrompt: () => Promise<'accepted' | 'dismissed' | 'unavailable'>;
  swUpdateReady: boolean;
  applySwUpdate: () => void;
  vibrate: (ms?: number) => void;
  mobileHubOpen: boolean;
  setMobileHubOpen: React.Dispatch<React.SetStateAction<boolean>>;
  /** Live finger-drag direction vector ref (zero re-render per frame!) */
  fingerDragDirRef: React.MutableRefObject<{ dx: number; dy: number }>;
  setFingerDragDir: (dx: number, dy: number) => void;
}

const MobileContext = createContext<MobileContextValue | null>(null);

function computeDeviceLayout(w: number, h: number): DeviceLayoutMode {
  if (w < 768 && h >= w) return 'mobile-portrait';
  if (h < 540 && w > h) return 'mobile-landscape';
  if (w < 1024) return 'tablet';
  return 'desktop';
}

export const MobileProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<MobileSettings>(() => loadMobileSettings());
  const [viewport, setViewport] = useState(() => ({
    w: typeof window !== 'undefined' ? window.innerWidth : 1440,
    h: typeof window !== 'undefined' ? window.innerHeight : 900,
  }));
  const [isTouchDevice, setIsTouchDevice] = useState(() =>
    typeof window !== 'undefined'
      ? 'ontouchstart' in window || navigator.maxTouchPoints > 0
      : false
  );
  const deviceLayout = computeDeviceLayout(viewport.w, viewport.h);
  const isMobileViewport = deviceLayout === 'mobile-portrait' || deviceLayout === 'mobile-landscape';
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [swUpdateReady, setSwUpdateReady] = useState(false);
  const [waitingWorker, setWaitingWorker] = useState<ServiceWorker | null>(null);
  const [mobileHubOpen, setMobileHubOpen] = useState(false);
  const fingerDragDirRef = useRef<{ dx: number; dy: number }>({ dx: 0, dy: 0 });
  const setFingerDragDir = useCallback((dx: number, dy: number) => {
    fingerDragDirRef.current = { dx, dy };
  }, []);

  const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
  const isIOS = /iPad|iPhone|iPod/.test(ua);
  const isAndroid = /Android/i.test(ua);
  const isStandalonePWA =
    typeof window !== 'undefined' &&
    (window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true);

  // Persist mobile settings & apply adaptive graphics quality class on <html>
  useEffect(() => {
    try {
      window.localStorage.setItem(MOBILE_SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // ignore
    }
    const root = document.documentElement;
    root.classList.remove('gfx-low', 'gfx-medium', 'gfx-high');
    root.classList.add(`gfx-${settings.graphicsQuality}`);
  }, [settings]);

  // Responsive viewport & orientation listener
  useEffect(() => {
    const onResize = () => {
      setViewport({ w: window.innerWidth, h: window.innerHeight });
      setIsTouchDevice('ontouchstart' in window || navigator.maxTouchPoints > 0);
    };
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onResize);
    };
  }, []);

  // Capture Android Chrome PWA install prompt (never auto-installs!)
  useEffect(() => {
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    return () => window.removeEventListener('beforeinstallprompt', onBeforeInstall);
  }, []);

  // Register Service Worker & detect updates cleanly
  useEffect(() => {
    if (!('serviceWorker' in navigator)) return;
    navigator.serviceWorker
      .register('/sw.js')
      .then((reg) => {
        if (reg.waiting) {
          setWaitingWorker(reg.waiting);
          setSwUpdateReady(true);
        }
        reg.addEventListener('updatefound', () => {
          const installing = reg.installing;
          if (!installing) return;
          installing.addEventListener('statechange', () => {
            if (installing.state === 'installed' && navigator.serviceWorker.controller) {
              setWaitingWorker(installing);
              setSwUpdateReady(true);
            }
          });
        });
      })
      .catch(() => {
        // SW registration optional in local dev/restricted contexts
      });
  }, []);

  const updateSettings = useCallback((patch: Partial<MobileSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const triggerInstallPrompt = useCallback(async () => {
    if (!deferredPrompt) return 'unavailable' as const;
    await deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;
    if (choice.outcome === 'accepted') {
      setDeferredPrompt(null);
    }
    return choice.outcome;
  }, [deferredPrompt]);

  const applySwUpdate = useCallback(() => {
    if (waitingWorker) {
      waitingWorker.postMessage({ type: 'SKIP_WAITING' });
    }
    window.location.reload();
  }, [waitingWorker]);

  const vibrate = useCallback(
    (ms = 12) => {
      if (!settings.vibrationEnabled) return;
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        try {
          navigator.vibrate(ms);
        } catch {
          // ignore
        }
      }
    },
    [settings.vibrationEnabled]
  );

  const shouldShowTouchControls =
    settings.showTouchControls === 'always' ||
    (settings.showTouchControls === 'auto' && (isMobileViewport || isTouchDevice));

  return (
    <MobileContext.Provider
      value={{
        settings,
        updateSettings,
        viewportWidth: viewport.w,
        viewportHeight: viewport.h,
        deviceLayout,
        isMobileViewport,
        isTouchDevice,
        shouldShowTouchControls,
        isStandalonePWA,
        isIOS,
        isAndroid,
        canPromptInstall: Boolean(deferredPrompt),
        triggerInstallPrompt,
        swUpdateReady,
        applySwUpdate,
        vibrate,
        mobileHubOpen,
        setMobileHubOpen,
        fingerDragDirRef,
        setFingerDragDir,
      }}
    >
      {children}
    </MobileContext.Provider>
  );
};

export function useMobile() {
  const ctx = useContext(MobileContext);
  if (!ctx) throw new Error('useMobile must be used within MobileProvider');
  return ctx;
}
