import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

export const MOBILE_SETTINGS_KEY = 'sriyas-world-mobile-v1';

export type GraphicsQuality = 'low' | 'medium' | 'high';
export type ControlSize = 'sm' | 'md' | 'lg';
export type ControlLayout = 'standard' | 'swapped';
export type TouchControlVisibility = 'auto' | 'always' | 'off';
export type OrientationPref = 'auto' | 'landscape' | 'portrait';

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
}

const MobileContext = createContext<MobileContextValue | null>(null);

export const MobileProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<MobileSettings>(() => loadMobileSettings());
  const [isMobileViewport, setIsMobileViewport] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );
  const [isTouchDevice, setIsTouchDevice] = useState(() =>
    typeof window !== 'undefined'
      ? 'ontouchstart' in window || navigator.maxTouchPoints > 0
      : false
  );
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [swUpdateReady, setSwUpdateReady] = useState(false);
  const [waitingWorker, setWaitingWorker] = useState<ServiceWorker | null>(null);
  const [mobileHubOpen, setMobileHubOpen] = useState(false);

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

  // Responsive viewport listener
  useEffect(() => {
    const onResize = () => {
      setIsMobileViewport(window.innerWidth < 768);
      setIsTouchDevice('ontouchstart' in window || navigator.maxTouchPoints > 0);
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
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
