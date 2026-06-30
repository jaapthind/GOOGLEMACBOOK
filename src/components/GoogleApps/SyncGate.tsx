import React, { useState } from 'react';
import { useGoogleAuth } from '../../context/GoogleAuthContext';
import { Shield, Sparkles, RefreshCw } from 'lucide-react';

interface SyncGateProps {
  appName: string;
  description: string;
  icon: React.ReactNode;
  brandColor: string; // e.g., 'indigo', 'red', 'blue', 'emerald'
  buttonText?: string;
  children: React.ReactNode;
}

export const SyncGate: React.FC<SyncGateProps> = ({
  appName,
  description,
  icon,
  brandColor,
  buttonText = 'Connect Live Google Account',
  children,
}) => {
  const { accessToken, login } = useGoogleAuth();
  const [isSyncing, setIsSyncing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSync = async () => {
    setIsSyncing(true);
    setError(null);
    try {
      await login();
    } catch (err: any) {
      console.error(`Error connecting to ${appName}:`, err);
      setError(err?.message || 'Sync connection cancelled or failed.');
    } finally {
      setIsSyncing(false);
    }
  };

  // If we already have the token, render the real synced children!
  if (accessToken) {
    return <>{children}</>;
  }

  // Brand-specific accent mapping
  const accents: { [key: string]: { border: string; bg: string; text: string; button: string } } = {
    red: {
      border: 'border-red-500/20',
      bg: 'from-red-500/5 to-red-500/10',
      text: 'text-red-400',
      button: 'bg-red-600 hover:bg-red-500 shadow-red-950/40',
    },
    blue: {
      border: 'border-blue-500/20',
      bg: 'from-blue-500/5 to-blue-500/10',
      text: 'text-blue-400',
      button: 'bg-blue-600 hover:bg-blue-500 shadow-blue-950/40',
    },
    green: {
      border: 'border-emerald-500/20',
      bg: 'from-emerald-500/5 to-emerald-500/10',
      text: 'text-emerald-400',
      button: 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-950/40',
    },
    amber: {
      border: 'border-amber-500/20',
      bg: 'from-amber-500/5 to-amber-500/10',
      text: 'text-amber-400',
      button: 'bg-amber-600 hover:bg-amber-500 shadow-amber-950/40',
    },
    purple: {
      border: 'border-purple-500/20',
      bg: 'from-purple-500/5 to-purple-500/10',
      text: 'text-purple-400',
      button: 'bg-purple-600 hover:bg-purple-500 shadow-purple-950/40',
    },
  };

  const accent = accents[brandColor] || accents.blue;

  return (
    <div className="flex flex-col flex-1 items-center justify-center p-8 text-center h-full select-none text-white font-sans overflow-y-auto">
      <div className={`max-w-md w-full border ${accent.border} bg-gradient-to-b ${accent.bg} backdrop-blur-3xl p-8 rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] relative flex flex-col items-center`}>
        {/* Decorative background ambient dots */}
        <div className={`absolute -top-12 -left-12 w-24 h-24 bg-${brandColor}-500/10 rounded-full blur-2xl pointer-events-none`} />
        <div className={`absolute -bottom-12 -right-12 w-24 h-24 bg-${brandColor}-500/10 rounded-full blur-2xl pointer-events-none`} />

        {/* Brand App Icon Container */}
        <div className="w-14 h-14 rounded-2xl bg-white/5 border border-white/10 shadow-inner flex items-center justify-center mb-5">
          {icon}
        </div>

        <h2 className="text-base font-bold text-white tracking-tight leading-none mb-2">
          Sync {appName}
        </h2>
        
        <p className="text-xs text-white/50 leading-relaxed mb-6">
          {description}
        </p>

        {error && (
          <div className="mb-4 bg-red-500/10 border border-red-500/20 rounded-xl p-2.5 text-[10px] text-red-300 flex items-center gap-2 max-w-full">
            <span className="text-left font-medium">{error}</span>
          </div>
        )}

        <button
          onClick={handleSync}
          disabled={isSyncing}
          className={`w-full py-3 px-5 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 shadow-lg transition-all hover:scale-[1.01] active:scale-95 disabled:opacity-50 cursor-pointer ${accent.button}`}
        >
          {isSyncing ? (
            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Sparkles className="w-3.5 h-3.5" />
          )}
          {isSyncing ? 'Connecting to Google...' : buttonText}
        </button>

        <div className="mt-5 flex items-center gap-1.5 text-[9px] text-white/30">
          <Shield className="w-3 h-3" />
          <span>Secure Google OAuth • In-Memory Credentials Only</span>
        </div>
      </div>
    </div>
  );
};
