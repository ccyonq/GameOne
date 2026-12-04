import React, { useEffect, useState } from 'react';
import { RefreshCw, Smartphone } from 'lucide-react';
import { t } from '../data/i18n';
import { Language } from '../types/game';

interface LandscapeGuardProps {
  lang: Language;
}

export const LandscapeGuard: React.FC<LandscapeGuardProps> = ({ lang }) => {
  const [isPortrait, setIsPortrait] = useState(false);

  useEffect(() => {
    const check = () => {
      // Strictly enforce landscape orientation when height exceeds width
      setIsPortrait(window.innerHeight > window.innerWidth);
    };
    check();
    window.addEventListener('resize', check);
    window.addEventListener('orientationchange', check);
    return () => {
      window.removeEventListener('resize', check);
      window.removeEventListener('orientationchange', check);
    };
  }, []);

  if (!isPortrait) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#0b0714] px-8 text-center"
    >
      <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-2xl border border-rose-500/35 bg-rose-950/30 text-rose-300">
        <Smartphone className="h-10 w-10 rotate-90 transition-transform duration-500" />
      </div>
      <h2 className="font-display text-2xl font-bold tracking-wide text-slate-100">
        {t(lang, 'rotateTitle')}
      </h2>
      <p className="mt-3 max-w-xs text-sm leading-relaxed text-slate-400">
        {t(lang, 'rotateDesc')}
      </p>
    </div>
  );
};

interface VersionUpdateModalProps {
  lang: Language;
  visible: boolean;
  remoteVersion: string;
}

export const VersionUpdateModal: React.FC<VersionUpdateModalProps> = ({
  lang,
  visible,
  remoteVersion,
}) => {
  if (!visible) return null;

  return (
    <div
      role="alertdialog"
      aria-modal="true"
      className="fixed inset-0 z-[110] flex items-center justify-center bg-black/85 p-6 backdrop-blur-sm"
    >
      <div className="w-full max-w-md rounded-xl border border-amber-500/40 bg-[#150e24] p-6 text-center shadow-2xl">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-amber-500/15 text-amber-300">
          <RefreshCw className="h-6 w-6 animate-spin" />
        </div>
        <h3 className="font-display text-xl font-bold text-amber-200">
          {t(lang, 'updateTitle')}
        </h3>
        <p className="mt-2 text-sm text-slate-300">{t(lang, 'updateDesc')}</p>
        <p className="font-mono-num mt-3 text-xs text-slate-400">v{remoteVersion}</p>
      </div>
    </div>
  );
};

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class GameErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message || 'Unexpected error' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full w-full flex-col items-center justify-center bg-[#0b0714] p-6 text-center text-slate-200">
          <h2 className="font-display text-xl font-bold text-rose-400">
            Spirit Realm Disrupted
          </h2>
          <p className="mt-2 max-w-md text-xs text-slate-400">{this.state.message}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-5 rounded-lg bg-rose-700 px-5 py-2 text-sm font-semibold text-white hover:bg-rose-600"
          >
            Reload Game
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
