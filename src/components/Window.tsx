import React, { useRef, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { WindowState } from '../types';

interface WindowProps {
  window: WindowState;
  activeWindowId: string;
  onClose: (id: string) => void;
  onMinimize: (id: string) => void;
  onMaximize: (id: string) => void;
  onFocus: (id: string) => void;
  onPositionChange: (id: string, x: number, y: number, width: number, height: number) => void;
  children: React.ReactNode;
}

export const Window: React.FC<WindowProps> = ({
  window,
  activeWindowId,
  onClose,
  onMinimize,
  onMaximize,
  onFocus,
  onPositionChange,
  children
}) => {
  const windowRef = useRef<HTMLDivElement>(null);
  const isFocused = activeWindowId === window.id;

  const [pos, setPos] = useState({ x: window.x, y: window.y });
  const [size, setSize] = useState({ width: window.width, height: window.height });

  // Sync state if window prop updates (e.g., preference loaded)
  useEffect(() => {
    setPos({ x: window.x, y: window.y });
  }, [window.x, window.y]);

  useEffect(() => {
    setSize({ width: window.width, height: window.height });
  }, [window.width, window.height]);

  const handleHeaderPointerDown = (e: React.PointerEvent) => {
    if (window.isMaximized) return; // Disable dragging when maximized
    onFocus(window.id);

    // Only allow drag on header background, not on buttons or menus
    const target = e.target as HTMLElement;
    if (target.closest('.no-drag')) return;

    e.preventDefault();
    const startX = e.clientX - pos.x;
    const startY = e.clientY - pos.y;

    const handlePointerMove = (moveEvent: PointerEvent) => {
      // Boundaries check
      let newX = moveEvent.clientX - startX;
      let newY = moveEvent.clientY - startY;

      // Keep window title visible on screen
      newY = Math.max(30, Math.min(newY, window.innerHeight ?? windowRef.current?.ownerDocument.defaultView?.innerHeight ? (windowRef.current.ownerDocument.defaultView.innerHeight - 80) : 600));
      newX = Math.max(-size.width + 100, Math.min(newX, window.innerWidth ?? windowRef.current?.ownerDocument.defaultView?.innerWidth ? (windowRef.current.ownerDocument.defaultView.innerWidth - 100) : 800));

      setPos({ x: newX, y: newY });
    };

    const handlePointerUp = () => {
      document.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('pointerup', handlePointerUp);
      // Trigger update to persist layout in App state / Firestore
      onPositionChange(window.id, pos.x, pos.y, size.width, size.height);
    };

    document.addEventListener('pointermove', handlePointerMove);
    document.addEventListener('pointerup', handlePointerUp);
  };

  const handleResizePointerDown = (e: React.PointerEvent) => {
    if (window.isMaximized) return;
    e.preventDefault();
    e.stopPropagation();
    onFocus(window.id);

    const startWidth = size.width;
    const startHeight = size.height;
    const startX = e.clientX;
    const startY = e.clientY;

    const handlePointerMove = (moveEvent: PointerEvent) => {
      const newWidth = Math.max(350, startWidth + (moveEvent.clientX - startX));
      const newHeight = Math.max(250, startHeight + (moveEvent.clientY - startY));

      setSize({ width: newWidth, height: newHeight });
    };

    const handlePointerUp = () => {
      document.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('pointerup', handlePointerUp);
      onPositionChange(window.id, pos.x, pos.y, size.width, size.height);
    };

    document.addEventListener('pointermove', handlePointerMove);
    document.addEventListener('pointerup', handlePointerUp);
  };

  if (window.isMinimized) return null;

  return (
    <motion.div
      ref={windowRef}
      onPointerDown={() => onFocus(window.id)}
      style={{
        width: window.isMaximized ? '100vw' : size.width,
        height: window.isMaximized ? 'calc(100vh - 28px)' : size.height,
        left: window.isMaximized ? 0 : pos.x,
        top: window.isMaximized ? 28 : pos.y,
        zIndex: window.zIndex,
      }}
      initial={{ scale: 0.85, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0.85, opacity: 0 }}
      transition={{ type: 'spring', stiffness: 220, damping: 20 }}
      className={`fixed rounded-xl overflow-hidden flex flex-col border shadow-2xl transition-all duration-100 ${
        isFocused
          ? 'shadow-[0_25px_55px_rgba(0,0,0,0.55)] border-white/20'
          : 'shadow-[0_15px_30px_rgba(0,0,0,0.3)] border-white/10 opacity-90'
      } bg-zinc-900/50 backdrop-blur-3xl`}
    >
      {/* Dynamic light highlight across liquid glass */}
      <div className="absolute inset-0 rounded-xl bg-gradient-to-tr from-white/2 via-transparent to-white/5 pointer-events-none" />

      {/* Header bar */}
      <div
        onPointerDown={handleHeaderPointerDown}
        className="h-10 px-4 flex items-center justify-between select-none cursor-grab active:cursor-grabbing border-b border-white/10 bg-zinc-950/40"
      >
        {/* Apple macOS style window dots */}
        <div className="flex items-center gap-2 no-drag">
          <button
            onClick={() => onClose(window.id)}
            className="w-3 h-3 rounded-full bg-[#FF5F56] border border-[#E0443E] flex items-center justify-center text-[8px] text-red-950/60 font-bold group cursor-pointer"
            title="Close"
          >
            <span className="hidden group-hover:block leading-none mt-[-1px] select-none">×</span>
          </button>
          <button
            onClick={() => onMinimize(window.id)}
            className="w-3 h-3 rounded-full bg-[#FFBD2E] border border-[#DEA123] flex items-center justify-center text-[8px] text-yellow-950/60 font-bold group cursor-pointer"
            title="Minimize"
          >
            <span className="hidden group-hover:block leading-none mt-[-2px] select-none">−</span>
          </button>
          <button
            onClick={() => onMaximize(window.id)}
            className="w-3 h-3 rounded-full bg-[#27C93F] border border-[#1AAB29] flex items-center justify-center text-[8px] text-green-950/60 font-bold group cursor-pointer"
            title="Maximize"
          >
            <span className="hidden group-hover:block leading-none mt-[-1px] select-none">＋</span>
          </button>
        </div>

        {/* Title */}
        <div className="text-xs font-sans font-medium text-white/70 select-none pointer-events-none truncate max-w-[60%]">
          {window.title}
        </div>

        {/* Dummy menu block to align */}
        <div className="w-12" />
      </div>

      {/* Inner View Area */}
      <div className="flex-1 bg-neutral-900/25 relative overflow-auto select-text flex flex-col">
        {children}
      </div>

      {/* Resize corner handle (disabled when maximized) */}
      {!window.isMaximized && (
        <div
          onPointerDown={handleResizePointerDown}
          className="absolute bottom-0 right-0 w-4 h-4 cursor-se-resize z-50 flex items-end justify-end p-0.5"
        >
          <svg width="8" height="8" viewBox="0 0 8 8" className="text-white/30">
            <line x1="6" y1="0" x2="6" y2="6" stroke="currentColor" strokeWidth="1.2" />
            <line x1="0" y1="6" x2="6" y2="6" stroke="currentColor" strokeWidth="1.2" />
            <line x1="6" y1="3" x2="3" y2="6" stroke="currentColor" strokeWidth="1" />
          </svg>
        </div>
      )}
    </motion.div>
  );
};
