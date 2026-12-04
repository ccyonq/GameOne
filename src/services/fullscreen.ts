type FullscreenDocument = Document & {
  webkitFullscreenElement?: Element | null;
};

type FullscreenElement = HTMLElement & {
  webkitRequestFullscreen?: () => Promise<void> | void;
};

type LockableOrientation = ScreenOrientation & {
  lock?: (orientation: 'landscape' | 'landscape-primary' | 'any') => Promise<void>;
};

let fsRequestInFlight = false;

export function isFullscreenActive(): boolean {
  if (typeof document === 'undefined') return false;
  const doc = document as FullscreenDocument;
  return Boolean(doc.fullscreenElement || doc.webkitFullscreenElement);
}

export async function requestImmersiveFullscreen(): Promise<boolean> {
  if (typeof document === 'undefined') return false;
  if (fsRequestInFlight) return isFullscreenActive();

  const el = document.documentElement as FullscreenElement;

  if (!isFullscreenActive()) {
    fsRequestInFlight = true;
    try {
      if (el.requestFullscreen) {
        await el.requestFullscreen({ navigationUI: 'hide' });
      } else if (el.webkitRequestFullscreen) {
        await el.webkitRequestFullscreen();
      }
    } catch {
      // Browser may require a user gesture or disallow fullscreen in an embedded frame
    } finally {
      fsRequestInFlight = false;
    }
  }

  try {
    const orientation = window.screen?.orientation as LockableOrientation | undefined;
    if (orientation?.lock) {
      await orientation.lock('landscape');
    }
  } catch {
    // Orientation lock is best-effort
  }

  return isFullscreenActive();
}

/**
 * Forces fullscreen immediately on startup and re-enforces it on every user interaction
 * or app resume if the OS/browser exited fullscreen. No exit helper is exposed.
 */
export function enforceImmersiveFullscreen(): () => void {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return () => {};
  }

  // Attempt immediately on startup
  void requestImmersiveFullscreen();

  const handleInteraction = () => {
    if (!isFullscreenActive()) {
      void requestImmersiveFullscreen();
    }
  };

  const handleVisibility = () => {
    if (document.visibilityState === 'visible' && !isFullscreenActive()) {
      void requestImmersiveFullscreen();
    }
  };

  window.addEventListener('pointerdown', handleInteraction, { capture: true, passive: true });
  window.addEventListener('touchstart', handleInteraction, { capture: true, passive: true });
  window.addEventListener('click', handleInteraction, { capture: true, passive: true });
  window.addEventListener('keydown', handleInteraction, { capture: true, passive: true });
  document.addEventListener('visibilitychange', handleVisibility);

  return () => {
    window.removeEventListener('pointerdown', handleInteraction, { capture: true });
    window.removeEventListener('touchstart', handleInteraction, { capture: true });
    window.removeEventListener('click', handleInteraction, { capture: true });
    window.removeEventListener('keydown', handleInteraction, { capture: true });
    document.removeEventListener('visibilitychange', handleVisibility);
  };
}
