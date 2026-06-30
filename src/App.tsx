/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { User } from 'firebase/auth';
import { saveUserPreferences, getUserPreferences } from './services/firestoreService';
import { WindowState, UserPreferences } from './types';
import { useGoogleAuth } from './context/GoogleAuthContext';

// Google Apps Custom Clones
import { Gmail } from './components/GoogleApps/Gmail';
import { Photos } from './components/GoogleApps/Photos';
import { Drive } from './components/GoogleApps/Drive';
import { Calendar } from './components/GoogleApps/Calendar';
import { Maps } from './components/GoogleApps/Maps';
import { YouTube } from './components/GoogleApps/YouTube';
import { Keep } from './components/GoogleApps/Keep';
import { Docs } from './components/GoogleApps/Docs';
import { Sheets } from './components/GoogleApps/Sheets';
import { Slides } from './components/GoogleApps/Slides';

// Components
import { Window } from './components/Window';
import { Dock } from './components/Dock';

// Icons
import { LogOut, Settings, Image as ImageIcon, Sparkles, Battery, Wifi, ShieldAlert, Laptop } from 'lucide-react';

export default function App() {
  const { user, accessToken, authLoading, authError, login, logout } = useGoogleAuth();

  // Layout Preference states
  const [wallpaper, setWallpaper] = useState<string>('monterey'); // 'monterey' | 'aurora' | 'deep-space'
  const [theme, setTheme] = useState<'light' | 'dark'>('dark');

  // Window list state
  const [windows, setWindows] = useState<WindowState[]>([]);
  const [activeWindowId, setActiveWindowId] = useState<string>('');
  const [maxZIndex, setMaxZIndex] = useState(10);

  // Status Bar Menu states
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const [showSettingsPanel, setShowSettingsPanel] = useState(false);
  const [currentTime, setCurrentTime] = useState('');
  const [currentDate, setCurrentDate] = useState('');

  // Wallpaper catalogs
  const wallpapers = {
    monterey: 'bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-700',
    aurora: 'bg-gradient-to-tr from-teal-950 via-emerald-950 to-neutral-950',
    'deep-space': 'bg-gradient-to-b from-neutral-950 via-zinc-900 to-neutral-950',
    'liquid-wave': 'bg-gradient-to-tr from-violet-950 via-fuchsia-950 to-emerald-950 animate-gradient',
    'cosmic-nebula': 'bg-gradient-to-r from-purple-950 via-pink-950 to-slate-950 animate-gradient',
    'golden-dunes': 'bg-gradient-to-bl from-amber-950 via-orange-950 to-stone-950 animate-gradient',
    'arctic-lights': 'bg-gradient-to-tr from-cyan-950 via-emerald-950 to-sky-950 animate-gradient',
    'sunset-shore': 'bg-gradient-to-br from-rose-950 via-red-950 to-orange-950 animate-gradient',
    'cyberpunk': 'bg-gradient-to-r from-zinc-950 via-fuchsia-950 to-blue-950 animate-gradient',
    'emerald-forest': 'bg-gradient-to-tl from-emerald-950 via-teal-950 to-stone-950 animate-gradient',
    'rainbow-wave': 'bg-gradient-to-r from-red-900 via-orange-800 via-yellow-900 via-green-900 via-blue-900 via-indigo-900 to-purple-900 animate-gradient',
    'sunset-lavender': 'bg-gradient-to-tr from-pink-950 via-purple-950 to-indigo-950 animate-gradient',
    'midnight-matrix': 'bg-gradient-to-b from-green-950 via-zinc-950 to-neutral-950 animate-gradient'
  };

  const wallpaperList = [
    { key: 'monterey', name: 'Monterey', class: 'bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-700' },
    { key: 'aurora', name: 'Aurora', class: 'bg-gradient-to-tr from-teal-950 via-emerald-950 to-neutral-950' },
    { key: 'deep-space', name: 'Space', class: 'bg-gradient-to-b from-neutral-950 via-zinc-900 to-neutral-950' },
    { key: 'liquid-wave', name: '🌊 Liquid', class: 'bg-gradient-to-tr from-violet-950 via-fuchsia-950 to-emerald-950 animate-gradient' },
    { key: 'cosmic-nebula', name: '🌌 Nebula', class: 'bg-gradient-to-r from-purple-950 via-pink-950 to-slate-950 animate-gradient' },
    { key: 'golden-dunes', name: '🏜️ Dunes', class: 'bg-gradient-to-bl from-amber-950 via-orange-950 to-stone-950 animate-gradient' },
    { key: 'arctic-lights', name: '✨ Lights', class: 'bg-gradient-to-tr from-cyan-950 via-emerald-950 to-sky-950 animate-gradient' },
    { key: 'sunset-shore', name: '🌅 Sunset', class: 'bg-gradient-to-br from-rose-950 via-red-950 to-orange-950 animate-gradient' },
    { key: 'cyberpunk', name: '🤖 Cyber', class: 'bg-gradient-to-r from-zinc-950 via-fuchsia-950 to-blue-950 animate-gradient' },
    { key: 'emerald-forest', name: '🌲 Forest', class: 'bg-gradient-to-tl from-emerald-950 via-teal-950 to-stone-950 animate-gradient' },
    { key: 'rainbow-wave', name: '🌈 Rainbow', class: 'bg-gradient-to-r from-red-900 via-orange-800 via-yellow-900 via-green-900 via-blue-900 via-indigo-900 to-purple-900 animate-gradient' },
    { key: 'sunset-lavender', name: '💜 Lavender', class: 'bg-gradient-to-tr from-pink-950 via-purple-950 to-indigo-950 animate-gradient' },
    { key: 'midnight-matrix', name: '📟 Matrix', class: 'bg-gradient-to-b from-green-950 via-zinc-950 to-neutral-950 animate-gradient' }
  ];

  // 1. Listen for user changes to load preferences
  useEffect(() => {
    if (user) {
      const loadPrefs = async () => {
        try {
          const prefs = await getUserPreferences(user.uid);
          if (prefs) {
            if (prefs.wallpaper) setWallpaper(prefs.wallpaper);
            if (prefs.theme) setTheme(prefs.theme);
            
            // Reconstruct window layouts from saved positions if existing
            if (prefs.windowPositions) {
              const reconstructed: WindowState[] = Object.entries(prefs.windowPositions).map(([appName, pos], index) => ({
                id: `win_${appName}`,
                appName,
                title: appName.charAt(0).toUpperCase() + appName.slice(1),
                x: pos.x,
                y: pos.y,
                width: pos.width,
                height: pos.height,
                isMinimized: true, // Start minimized so they can load cleanly
                isMaximized: false,
                zIndex: 10 + index
              }));
              setWindows(reconstructed);
            }
          }
        } catch (err) {
          console.error('Error fetching layout preferences:', err);
        }
      };
      loadPrefs();
    } else {
      setWindows([]);
    }
  }, [user]);

  // 2. Clock update interval
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
      setCurrentDate(now.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // 3. Login with Google
  const handleSignIn = async () => {
    try {
      await login();
    } catch (err) {
      console.error('Google Sign-In Error:', err);
    }
  };

  const handleSignOut = async () => {
    try {
      await logout();
    } catch (err) {
      console.error('Sign-Out Error:', err);
    }
  };

  // 4. Save Layout Window positions to Firestore
  const savePositionsToFirestore = async (currentWindows: WindowState[]) => {
    if (!user) return;

    const positions: { [appName: string]: { x: number; y: number; width: number; height: number } } = {};
    currentWindows.forEach(win => {
      positions[win.appName] = {
        x: win.x,
        y: win.y,
        width: win.width,
        height: win.height
      };
    });

    try {
      await saveUserPreferences(user.uid, {
        windowPositions: positions,
        wallpaper,
        theme
      });
    } catch (err) {
      console.error('Failed saving preferences to DB:', err);
    }
  };

  // 5. Open an App window
  const openApp = (appName: string, title: string) => {
    setWindows(prev => {
      const exists = prev.find(w => w.appName === appName);
      const nextZ = maxZIndex + 1;
      setMaxZIndex(nextZ);
      setActiveWindowId(`win_${appName}`);

      let updated: WindowState[];

      if (exists) {
        // If minimized, restore it
        updated = prev.map(w => 
          w.appName === appName 
            ? { ...w, isMinimized: false, zIndex: nextZ } 
            : w
        );
      } else {
        // Calculate centered initial positions
        const screenW = typeof window !== 'undefined' ? window.innerWidth : 1024;
        const screenH = typeof window !== 'undefined' ? window.innerHeight : 768;
        
        const width = 780;
        const height = 520;
        const x = Math.max(40, (screenW - width) / 2 + (prev.length * 20));
        const y = Math.max(80, (screenH - height) / 2 + (prev.length * 20));

        const newWin: WindowState = {
          id: `win_${appName}`,
          appName,
          title,
          x,
          y,
          width,
          height,
          isMinimized: false,
          isMaximized: false,
          zIndex: nextZ
        };
        updated = [...prev, newWin];
      }

      // Persist to firestore asynchronously
      savePositionsToFirestore(updated);
      return updated;
    });
  };

  const handleWindowClose = (id: string) => {
    setWindows(prev => {
      const updated = prev.filter(w => w.id !== id);
      savePositionsToFirestore(updated);
      return updated;
    });
  };

  const handleWindowMinimize = (id: string) => {
    setWindows(prev => {
      const updated = prev.map(w => w.id === id ? { ...w, isMinimized: true } : w);
      savePositionsToFirestore(updated);
      return updated;
    });
  };

  const handleWindowMaximize = (id: string) => {
    setWindows(prev => {
      const updated = prev.map(w => w.id === id ? { ...w, isMaximized: !w.isMaximized } : w);
      savePositionsToFirestore(updated);
      return updated;
    });
  };

  const handleWindowFocus = (id: string) => {
    setActiveWindowId(id);
    const nextZ = maxZIndex + 1;
    setMaxZIndex(nextZ);
    setWindows(prev => prev.map(w => w.id === id ? { ...w, zIndex: nextZ } : w));
  };

  const handleWindowPositionChange = (id: string, x: number, y: number, width: number, height: number) => {
    setWindows(prev => {
      const updated = prev.map(w => w.id === id ? { ...w, x, y, width, height } : w);
      savePositionsToFirestore(updated);
      return updated;
    });
  };

  const handleChangeWallpaper = async (wpKey: string) => {
    setWallpaper(wpKey);
    if (user) {
      try {
        await saveUserPreferences(user.uid, { wallpaper: wpKey, theme });
      } catch (e) {
        console.error(e);
      }
    }
  };

  const renderAppContent = (appName: string) => {
    switch (appName) {
      case 'gmail':
        return <Gmail />;
      case 'photos':
        return <Photos />;
      case 'drive':
        return <Drive />;
      case 'calendar':
        return <Calendar />;
      case 'maps':
        return <Maps />;
      case 'youtube':
        return <YouTube />;
      case 'keep':
        return <Keep />;
      case 'docs':
        return <Docs />;
      case 'sheets':
        return <Sheets />;
      case 'slides':
        return <Slides />;
      default:
        return <div className="p-4 text-white">Application Loading Error</div>;
    }
  };

  if (authLoading) {
    return (
      <div className="h-screen w-screen bg-neutral-950 flex flex-col items-center justify-center text-white gap-4 font-sans select-none">
        <div className="w-10 h-10 border-4 border-t-blue-500 border-white/10 rounded-full animate-spin" />
        <p className="text-xs text-white/50 tracking-wider">Loading Google Web OS...</p>
      </div>
    );
  }

  // 1. Render Lock Screen if user is NOT authenticated
  if (!user) {
    return (
      <div className="h-screen w-screen bg-gradient-to-br from-indigo-950 via-purple-950 to-neutral-950 flex items-center justify-center relative overflow-hidden font-sans">
        {/* Ambient background glass refractions */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-pink-500/10 rounded-full filter blur-[120px]" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500/10 rounded-full filter blur-[120px]" />

        {/* Lock Screen dialog card */}
        <div className="bg-zinc-900/35 border border-white/15 p-10 rounded-3xl w-full max-w-md backdrop-blur-3xl shadow-[0_30px_70px_rgba(0,0,0,0.6)] flex flex-col items-center text-center relative">
          <div className="absolute inset-0 rounded-3xl bg-gradient-to-tr from-white/1 to-white/5 pointer-events-none" />

          {/* Logo element */}
          <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 shadow-inner flex items-center justify-center mb-6">
            <svg viewBox="0 0 24 24" className="w-10 h-10" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.1c-.22-.66-.35-1.36-.35-2.1s.13-1.44.35-2.1V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l3.66-2.84z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/>
            </svg>
          </div>

          <h1 className="text-xl font-bold text-white tracking-tight leading-none mb-2">Google Services OS</h1>
          <p className="text-xs text-white/50 leading-relaxed mb-8 max-w-xs">
            A high-fidelity unified desktop dashboard. Log in with Google to sync notes, layouts, documents, and spreadsheets.
          </p>

          {/* Error messages */}
          {authError && (
            <div className="mb-4 bg-red-500/10 border border-red-500/20 rounded-xl p-3 text-[10px] text-red-300 flex items-center gap-2 max-w-full">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <span className="truncate text-left">{authError}</span>
            </div>
          )}

          <button
            onClick={handleSignIn}
            className="w-full py-3.5 px-6 bg-white hover:bg-neutral-100 text-neutral-900 font-bold text-xs rounded-2xl flex items-center justify-center gap-3 shadow-xl transition-all hover:scale-[1.01] active:scale-95 cursor-pointer select-none"
          >
            <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.1c-.22-.66-.35-1.36-.35-2.1s.13-1.44.35-2.1V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l3.66-2.84z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/>
            </svg>
            Sign in with Google
          </button>
        </div>
      </div>
    );
  }

  // 2. Render Desktop dashboard if authenticated
  return (
    <div className={`h-screen w-screen overflow-hidden relative select-none font-sans ${wallpapers[wallpaper as keyof typeof wallpapers] || wallpapers.monterey}`}>
      {/* Background Liquid Glass dynamic highlight meshes */}
      <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-white/5 via-transparent to-transparent pointer-events-none" />

      {/* Top Desktop Status Bar */}
      <div className="h-7 w-full fixed top-0 left-0 right-0 bg-neutral-900/35 border-b border-white/5 backdrop-blur-2xl z-50 flex items-center justify-between px-4 text-xs font-sans text-white/95 shadow-md select-none">
        {/* Left side brand options */}
        <div className="flex items-center gap-4">
          <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#FFF"/>
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#FFF"/>
            <path d="M5.84 14.1c-.22-.66-.35-1.36-.35-2.1s.13-1.44.35-2.1V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l3.66-2.84z" fill="#FFF"/>
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#FFF"/>
          </svg>
          
          <span className="font-semibold cursor-pointer hover:bg-white/10 px-2 py-0.5 rounded transition-colors">Workspace</span>
          <span className="hidden sm:inline text-white/50 cursor-default">File</span>
          <span className="hidden sm:inline text-white/50 cursor-default">Edit</span>
          <span className="hidden sm:inline text-white/50 cursor-default">View</span>
          <span className="hidden sm:inline text-white/50 cursor-default">Help</span>
        </div>

        {/* Right side widgets and profile */}
        <div className="flex items-center gap-4 font-medium">
          <div className="flex items-center gap-3 text-white/70">
            <Wifi className="w-3.5 h-3.5 cursor-pointer hover:text-white" />
            <Battery className="w-4 h-4 cursor-pointer hover:text-white" />
          </div>

          <span className="text-[11px] cursor-default">{currentDate}</span>
          <span className="text-[11px] font-semibold cursor-default">{currentTime}</span>

          {/* User profile picture trigger */}
          <div className="relative">
            <button
              onClick={() => setShowUserDropdown(!showUserDropdown)}
              className="flex items-center gap-2 hover:bg-white/10 px-2 py-0.5 rounded-lg transition-colors cursor-pointer select-none active:scale-95"
            >
              {user.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={user.displayName || 'Profile'}
                  referrerPolicy="no-referrer"
                  className="w-5 h-5 rounded-full border border-white/20 object-cover"
                />
              ) : (
                <div className="w-5 h-5 rounded-full bg-blue-600/30 flex items-center justify-center font-bold text-[10px] text-blue-300">
                  {user.displayName?.charAt(0) || 'G'}
                </div>
              )}
            </button>

            {/* Profile context dropdown menu */}
            {showUserDropdown && (
              <div className="absolute right-0 top-8 w-56 bg-zinc-900/90 border border-white/15 rounded-2xl p-4 shadow-2xl backdrop-blur-3xl z-50 flex flex-col gap-3 animate-scale-up">
                <div className="flex items-center gap-3 pb-3 border-b border-white/10">
                  {user.photoURL ? (
                    <img src={user.photoURL} alt="User Avatar" referrerPolicy="no-referrer" className="w-10 h-10 rounded-full object-cover border border-white/10" />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-blue-600/30 flex items-center justify-center font-bold text-sm text-blue-200">
                      {user.displayName?.charAt(0) || 'G'}
                    </div>
                  )}
                  <div className="truncate">
                    <p className="text-xs font-bold text-white truncate">{user.displayName}</p>
                    <p className="text-[10px] text-white/40 truncate">{user.email}</p>
                  </div>
                </div>

                <div className="flex flex-col gap-1 text-xs">
                  <button
                    onClick={() => { setShowSettingsPanel(true); setShowUserDropdown(false); }}
                    className="flex items-center gap-2.5 px-3 py-2 text-white/70 hover:text-white hover:bg-white/5 rounded-lg text-left cursor-pointer transition-colors"
                  >
                    <Settings className="w-4 h-4 text-white/40" />
                    <span>Change Theme</span>
                  </button>
                  <button
                    onClick={handleSignOut}
                    className="flex items-center gap-2.5 px-3 py-2 text-red-400 hover:bg-red-500/10 rounded-lg text-left cursor-pointer transition-colors"
                  >
                    <LogOut className="w-4 h-4 shrink-0" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Desktop Workspace Stage */}
      <div className="absolute inset-0 pt-7 pb-24 overflow-hidden z-10 flex flex-col justify-between">
        {/* Render draggable, resizable windows */}
        {windows.map(win => (
          <Window
            key={win.id}
            window={win}
            activeWindowId={activeWindowId}
            onClose={handleWindowClose}
            onMinimize={handleWindowMinimize}
            onMaximize={handleWindowMaximize}
            onFocus={handleWindowFocus}
            onPositionChange={handleWindowPositionChange}
          >
            {renderAppContent(win.appName)}
          </Window>
        ))}

        {/* Center Welcome graphic or clean desktop */}
        {windows.filter(w => !w.isMinimized).length === 0 && (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8 select-none pointer-events-none animate-fade-in">
            <Laptop className="w-16 h-16 text-white/10 mb-4" />
            <h1 className="text-2xl font-black text-white/20 tracking-tight leading-none mb-2">Google Desktop OS</h1>
            <p className="text-xs text-white/15 max-w-xs leading-relaxed">
              Frosted mica glassmorphism. Open any application from the dock below to get started.
            </p>
          </div>
        )}
      </div>

      {/* Settings / Wallpaper Customizer Modal */}
      {showSettingsPanel && (
        <div className="fixed inset-0 bg-black/45 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-white/20 rounded-2xl w-full max-w-sm shadow-2xl overflow-hidden">
            <div className="bg-zinc-950/65 p-4 border-b border-white/10 flex items-center justify-between">
              <h3 className="text-xs font-semibold text-white">Desktop Customization</h3>
              <button onClick={() => setShowSettingsPanel(false)} className="text-white/40 hover:text-white cursor-pointer text-sm">×</button>
            </div>
            <div className="p-4 flex flex-col gap-4">
              <div>
                <label className="block text-[10px] text-white/40 uppercase font-bold tracking-wider mb-2">Change Wallpaper ({wallpaperList.length} options)</label>
                <div className="grid grid-cols-3 gap-2 max-h-56 overflow-y-auto pr-1">
                  {wallpaperList.map(wp => (
                    <button
                      key={wp.key}
                      onClick={() => handleChangeWallpaper(wp.key)}
                      className={`h-16 rounded-xl relative overflow-hidden border-2 transition-all cursor-pointer ${wp.class} ${
                        wallpaper === wp.key ? 'border-white scale-[1.03]' : 'border-transparent opacity-85 hover:opacity-100'
                      }`}
                      title={wp.name}
                    >
                      <div className="absolute inset-0 bg-black/10 hover:bg-transparent transition-colors" />
                      <span className="absolute bottom-1 left-1.5 text-[8px] font-bold text-white tracking-tight drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">
                        {wp.name}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[10px] text-white/40 uppercase font-bold tracking-wider mb-2">Diagnostic Data</label>
                <div className="p-3 bg-zinc-950/40 rounded-xl border border-white/5 text-[9px] text-white/50 leading-relaxed">
                  <p>Secured Project ID: <strong className="text-white/80">marine-backbone-bcf5x</strong></p>
                  <p className="mt-1">Firestore ID: <strong className="text-white/80">ai-studio-0cef...</strong></p>
                </div>
              </div>

              <div className="flex justify-end gap-2 mt-2">
                <button
                  type="button"
                  onClick={() => setShowSettingsPanel(false)}
                  className="px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/5 text-white rounded-lg text-xs font-medium cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Floating macOS Dock */}
      <Dock openApp={openApp} runningApps={windows.map(w => w.appName)} />
    </div>
  );
}
