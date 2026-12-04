export const CURRENT_APP_VERSION = '1.1.0';

export interface VersionCheckResult {
  upToDate: boolean;
  remoteVersion: string;
  currentVersion: string;
}

export async function checkForUpdate(): Promise<VersionCheckResult> {
  try {
    const response = await fetch(`./version.json?t=${Date.now()}`, {
      cache: 'no-store',
      headers: {
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        Pragma: 'no-cache',
      },
    });

    if (!response.ok) {
      return {
        upToDate: true,
        remoteVersion: CURRENT_APP_VERSION,
        currentVersion: CURRENT_APP_VERSION,
      };
    }

    const data = (await response.json()) as { version?: string };
    const remoteVersion = typeof data.version === 'string' ? data.version.trim() : CURRENT_APP_VERSION;

    return {
      upToDate: remoteVersion === CURRENT_APP_VERSION,
      remoteVersion,
      currentVersion: CURRENT_APP_VERSION,
    };
  } catch {
    // Offline or network unreachable — allow offline PWA play
    return {
      upToDate: true,
      remoteVersion: CURRENT_APP_VERSION,
      currentVersion: CURRENT_APP_VERSION,
    };
  }
}

export async function forceUpdateAndReload(): Promise<void> {
  try {
    if ('caches' in window) {
      const cacheNames = await caches.keys();
      await Promise.all(cacheNames.map((name) => caches.delete(name)));
    }
    if ('serviceWorker' in navigator) {
      const registrations = await navigator.serviceWorker.getRegistrations();
      await Promise.all(registrations.map((reg) => reg.unregister()));
    }
  } catch {
    // Best effort cache/SW wipe before hard reload
  }

  setTimeout(() => {
    window.location.reload();
  }, 650);
}
