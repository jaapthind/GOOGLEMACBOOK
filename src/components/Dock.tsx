import React, { useRef } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'motion/react';
import { AppIcon } from './GoogleIcons';

interface DockItemProps {
  mouseX: any;
  appName: string;
  label: string;
  onClick: () => void;
  isRunning: boolean;
}

const DockItem: React.FC<DockItemProps> = ({ mouseX, appName, label, onClick, isRunning }) => {
  const ref = useRef<HTMLDivElement>(null);

  // Track distance between mouse X and center of this item
  const distance = useTransform(mouseX, (val: number) => {
    const bounds = ref.current?.getBoundingClientRect();
    if (!bounds) return 999;
    return val - (bounds.x + bounds.width / 2);
  });

  // Scale map based on distance (closer = bigger)
  const widthTransform = useTransform(distance, [-120, 0, 120], [54, 88, 54]);
  const heightTransform = useTransform(distance, [-120, 0, 120], [54, 88, 54]);

  const width = useSpring(widthTransform, { mass: 0.1, stiffness: 200, damping: 15 });
  const height = useSpring(heightTransform, { mass: 0.1, stiffness: 200, damping: 15 });

  return (
    <div className="flex flex-col items-center relative group select-none">
      <motion.div
        ref={ref}
        style={{ width, height }}
        onClick={onClick}
        className="flex items-center justify-center rounded-2xl bg-white/10 hover:bg-white/20 border border-white/20 shadow-lg backdrop-blur-md cursor-pointer transition-shadow duration-150 hover:shadow-2xl hover:border-white/40 active:scale-95"
      >
        <AppIcon name={appName} className="w-[85%] h-[85%] object-contain" />
        
        {/* Tooltip */}
        <span className="absolute -top-12 scale-0 group-hover:scale-100 transition-all duration-150 px-3 py-1.5 text-xs bg-black/75 border border-white/10 text-white rounded-lg whitespace-nowrap z-50 pointer-events-none font-sans font-medium backdrop-blur-md shadow-xl">
          {label}
        </span>
      </motion.div>

      {/* Indicator Dot */}
      <div className="h-1.5 mt-1.5 flex items-center justify-center">
        {isRunning && (
          <motion.div
            layoutId={`dot-${appName}`}
            className="w-1.5 h-1.5 bg-white/90 rounded-full shadow-md"
            transition={{ type: 'spring', stiffness: 300, damping: 20 }}
          />
        )}
      </div>
    </div>
  );
};

interface DockProps {
  openApp: (appName: string, title: string) => void;
  runningApps: string[];
}

export const Dock: React.FC<DockProps> = ({ openApp, runningApps }) => {
  const mouseX = useMotionValue(9999);
  const dockRef = useRef<HTMLDivElement>(null);

  const apps = [
    { appName: 'gmail', label: 'Gmail', title: 'Gmail Inbox' },
    { appName: 'photos', label: 'Photos', title: 'Google Photos' },
    { appName: 'drive', label: 'Drive', title: 'Google Drive' },
    { appName: 'calendar', label: 'Calendar', title: 'Google Calendar' },
    { appName: 'maps', label: 'Maps', title: 'Google Maps' },
    { appName: 'youtube', label: 'YouTube', title: 'YouTube Player' },
    { appName: 'keep', label: 'Keep', title: 'Google Keep' },
    { appName: 'docs', label: 'Docs', title: 'Google Docs' },
    { appName: 'sheets', label: 'Sheets', title: 'Google Sheets' },
    { appName: 'slides', label: 'Slides', title: 'Google Slides' },
  ];

  return (
    <div className="fixed bottom-4 left-0 right-0 flex justify-center z-50 px-4">
      <motion.div
        ref={dockRef}
        onMouseMove={(e) => mouseX.set(e.clientX)}
        onMouseLeave={() => mouseX.set(9999)}
        className="flex items-end gap-3.5 px-5 pt-3 pb-1 rounded-3xl bg-neutral-900/35 border border-white/10 shadow-[0_24px_50px_rgba(0,0,0,0.5)] backdrop-blur-2xl relative"
        initial={{ y: 80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.3, type: 'spring', stiffness: 100, damping: 15 }}
      >
        {/* Subtle glass gloss highlight reflection inside dock */}
        <div className="absolute inset-0 rounded-3xl bg-gradient-to-b from-white/10 to-transparent pointer-events-none" />

        {apps.map((app, index) => (
          <React.Fragment key={app.appName}>
            {/* Visual separator before productivity tools */}
            {index === 6 && (
              <div className="h-12 w-[1px] bg-white/20 self-center mb-4 mx-1" />
            )}
            <DockItem
              mouseX={mouseX}
              appName={app.appName}
              label={app.label}
              onClick={() => openApp(app.appName, app.title)}
              isRunning={runningApps.includes(app.appName)}
            />
          </React.Fragment>
        ))}
      </motion.div>
    </div>
  );
};
