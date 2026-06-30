import React from 'react';

// Modern, high-fidelity, pixel-perfect official-style Google Workspace SVGs with rich gradients

export const GmailIcon: React.FC<{ className?: string }> = ({ className = 'w-full h-full' }) => (
  <svg viewBox="0 0 24 24" className={className} xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="gmailRed" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#EA4335" />
        <stop offset="100%" stopColor="#C5221F" />
      </linearGradient>
      <linearGradient id="gmailBlue" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#4285F4" />
        <stop offset="100%" stopColor="#2A65C9" />
      </linearGradient>
      <linearGradient id="gmailGreen" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#34A853" />
        <stop offset="100%" stopColor="#227E3B" />
      </linearGradient>
      <linearGradient id="gmailYellow" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FBBC05" />
        <stop offset="100%" stopColor="#EA9B00" />
      </linearGradient>
    </defs>
    {/* Gmail modern 'M' layout using overlapping gradient regions */}
    <g fillRule="evenodd" clipRule="evenodd">
      {/* Left Pillar (Blue) */}
      <path d="M4 20V8.5l4 3V20H4z" fill="url(#gmailBlue)" />
      {/* Right Pillar (Green) */}
      <path d="M20 20v-8.5l-4 3V20h4z" fill="url(#gmailGreen)" />
      {/* Top Left Shoulder (Yellow/Amber) */}
      <path d="M4 8.5V6c0-1.1.9-2 2-2h2l-4 4.5z" fill="url(#gmailYellow)" />
      {/* Top Right Shoulder (Red) */}
      <path d="M20 8.5V6c0-1.1-.9-2-2-2h-2l4 4.5z" fill="url(#gmailRed)" />
      {/* Center V-Shape (Red Envelope fold) */}
      <path d="M8 11.5L12 15l4-3.5V20H8v-8.5z" fill="url(#gmailRed)" />
      <path d="M12 15L4 8.5H20L12 15z" fill="#EA4335" />
    </g>
  </svg>
);

export const PhotosIcon: React.FC<{ className?: string }> = ({ className = 'w-full h-full' }) => (
  <svg viewBox="0 0 24 24" className={className} xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="photosRed" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FF6D60" />
        <stop offset="100%" stopColor="#EA4335" />
      </linearGradient>
      <linearGradient id="photosBlue" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#7BA4FF" />
        <stop offset="100%" stopColor="#4285F4" />
      </linearGradient>
      <linearGradient id="photosYellow" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FFE17D" />
        <stop offset="100%" stopColor="#FBBC05" />
      </linearGradient>
      <linearGradient id="photosGreen" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#6BCB77" />
        <stop offset="100%" stopColor="#34A853" />
      </linearGradient>
    </defs>
    <g fillRule="evenodd" clipRule="evenodd">
      {/* Beautiful 4-Petal Pinwheel with Soft Gradients */}
      <path d="M12 12c0-3.314-2.686-6-6-6S0 8.686 0 12h12z" fill="url(#photosRed)" />
      <path d="M12 12c3.314 0 6-2.686 6-6s-2.686-6-6-6v12z" fill="url(#photosBlue)" />
      <path d="M12 12c0 3.314 2.24 6 5.556 6S23.11 15.314 23.11 12H12z" fill="url(#photosYellow)" />
      <path d="M12 12c-3.314 0-6 2.686-6 6s2.686 6 6 6V12z" fill="url(#photosGreen)" />
    </g>
  </svg>
);

export const DriveIcon: React.FC<{ className?: string }> = ({ className = 'w-full h-full' }) => (
  <svg viewBox="0 0 24 24" className={className} xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="driveBlue" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#4285F4" />
        <stop offset="100%" stopColor="#1A5DC9" />
      </linearGradient>
      <linearGradient id="driveGreen" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#34A853" />
        <stop offset="100%" stopColor="#1B7A36" />
      </linearGradient>
      <linearGradient id="driveYellow" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FFD043" />
        <stop offset="100%" stopColor="#FBBC05" />
      </linearGradient>
    </defs>
    <g fillRule="evenodd" clipRule="evenodd">
      {/* Green diagonal section */}
      <path d="M8.6 15.6l5.4-9.3h6.9L15.5 15.6H8.6z" fill="url(#driveGreen)" />
      {/* Blue diagonal section */}
      <path d="M15.5 15.6L20.9 6.3l3.1 5.4c.5.9.5 2 0 2.9l-5.4 9.3h-3.1l4.5-7.9" fill="url(#driveBlue)" />
      {/* Yellow bottom horizontal section */}
      <path d="M8.6 15.6H1.7l3.1-5.4c.5-.9 1.5-1.5 2.6-1.5h10.8L12.8 14" fill="url(#driveYellow)" />
      {/* Center overlap geometry for flawless composition */}
      <path d="M1.7 15.6l3.1 5.4c.5.9 1.5 1.5 2.6 1.5h10.8l-5.4-9.3H1.7z" fill="url(#driveYellow)" />
    </g>
  </svg>
);

export const CalendarIcon: React.FC<{ className?: string }> = ({ className = 'w-full h-full' }) => {
  const currentDay = new Date().getDate();
  return (
    <svg viewBox="0 0 24 24" className={className} xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="calendarBorderBlue" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#4285F4" />
          <stop offset="100%" stopColor="#2A65C9" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="20" height="20" rx="5" fill="#FFFFFF" stroke="#E0E0E0" strokeWidth="0.5" />
      {/* Header Blue bar with gentle curve matching official design */}
      <path d="M2 6.5C2 4.01 4.01 2 6.5 2h11c2.49 0 4.5 2.01 4.5 4.5V8H2V6.5z" fill="url(#calendarBorderBlue)" />
      
      {/* Mini binder rings / decorative elements */}
      <rect x="6" y="1" width="2" height="2.5" rx="0.5" fill="#CCCCCC" />
      <rect x="16" y="1" width="2" height="2.5" rx="0.5" fill="#CCCCCC" />

      {/* Date text centered in the lower white section */}
      <text
        x="12"
        y="16"
        fill="#1A73E8"
        fontSize="9.5"
        fontWeight="bold"
        fontFamily="'Google Sans', 'Inter', sans-serif"
        textAnchor="middle"
        dominantBaseline="middle"
      >
        {currentDay}
      </text>
    </svg>
  );
};

export const MapsIcon: React.FC<{ className?: string }> = ({ className = 'w-full h-full' }) => (
  <svg viewBox="0 0 24 24" className={className} xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="mapsRed" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#EA4335" />
        <stop offset="100%" stopColor="#B31412" />
      </linearGradient>
    </defs>
    <g fillRule="evenodd" clipRule="evenodd">
      {/* Outer teardrop layout */}
      <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" fill="url(#mapsRed)" />
      {/* Inner segments to make the modern segmented color loop */}
      <path d="M12 9c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3z" fill="#4285F4" />
      <path d="M12 9c0 1.657-1.343 3-3 3s-3-1.343-3-3 1.343-3 3-3" fill="#34A853" />
      <path d="M12 9c1.657 0 3 1.343 3 3s-1.343 3-3 3" fill="#FBBC05" />
      <circle cx="12" cy="9" r="2.5" fill="#FFFFFF" />
      <circle cx="12" cy="9" r="1.2" fill="#4285F4" />
    </g>
  </svg>
);

export const YoutubeIcon: React.FC<{ className?: string }> = ({ className = 'w-full h-full' }) => (
  <svg viewBox="0 0 24 24" className={className} xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="ytRed" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FF0000" />
        <stop offset="100%" stopColor="#B30000" />
      </linearGradient>
    </defs>
    {/* High-fidelity Red rounded plate with inner white triangle */}
    <rect x="1" y="4" width="22" height="16" rx="4.5" fill="url(#ytRed)" />
    <path d="M9.5 8.5l6 3.5-6 3.5v-7z" fill="#FFFFFF" />
  </svg>
);

export const KeepIcon: React.FC<{ className?: string }> = ({ className = 'w-full h-full' }) => (
  <svg viewBox="0 0 24 24" className={className} xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="keepYellow" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FFD043" />
        <stop offset="100%" stopColor="#F4B400" />
      </linearGradient>
    </defs>
    <g fillRule="evenodd" clipRule="evenodd">
      {/* Warm Yellow Note Card */}
      <rect x="3" y="2" width="18" height="20" rx="3" fill="url(#keepYellow)" stroke="#E0A000" strokeWidth="0.5" />
      
      {/* Polished White Bulb */}
      <path d="M12 6a3 3 0 00-3 3c0 1.25.75 2.25 1.5 2.75v1.25a1.5 1.5 0 003 0v-1.25c.75-.5 1.5-1.5 1.5-2.75a3 3 0 00-3-3z" fill="#FFFFFF" />
      {/* Filament lines */}
      <line x1="11" y1="15.5" x2="13" y2="15.5" stroke="#F4B400" strokeWidth="1" strokeLinecap="round" />
      <line x1="10.5" y1="17" x2="13.5" y2="17" stroke="#F4B400" strokeWidth="1" strokeLinecap="round" />
    </g>
  </svg>
);

export const DocsIcon: React.FC<{ className?: string }> = ({ className = 'w-full h-full' }) => (
  <svg viewBox="0 0 24 24" className={className} xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="docsBlue" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#4285F4" />
        <stop offset="100%" stopColor="#1A5DC9" />
      </linearGradient>
    </defs>
    {/* Page shape with folded corner */}
    <path d="M19 2H5c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z" fill="url(#docsBlue)" />
    <path d="M14 2l7 7h-5c-1.1 0-2-.9-2-2V2z" fill="#D2E3FC" />
    {/* Crisp white horizontal lines */}
    <rect x="6" y="12" width="12" height="1.5" rx="0.5" fill="#FFFFFF" />
    <rect x="6" y="15" width="12" height="1.5" rx="0.5" fill="#FFFFFF" />
    <rect x="6" y="18" width="8" height="1.5" rx="0.5" fill="#FFFFFF" />
  </svg>
);

export const SheetsIcon: React.FC<{ className?: string }> = ({ className = 'w-full h-full' }) => (
  <svg viewBox="0 0 24 24" className={className} xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="sheetsGreen" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#0F9D58" />
        <stop offset="100%" stopColor="#0B6639" />
      </linearGradient>
    </defs>
    {/* Page shape with folded corner */}
    <path d="M19 2H5c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z" fill="url(#sheetsGreen)" />
    <path d="M14 2l7 7h-5c-1.1 0-2-.9-2-2V2z" fill="#CEEAD6" />
    {/* Inner grid representation */}
    <g fill="#FFFFFF" opacity="0.95">
      <rect x="6" y="12" width="3.5" height="2" rx="0.2" />
      <rect x="10.5" y="12" width="7.5" height="2" rx="0.2" />
      <rect x="6" y="15" width="3.5" height="2" rx="0.2" />
      <rect x="10.5" y="15" width="7.5" height="2" rx="0.2" />
      <rect x="6" y="18" width="3.5" height="2" rx="0.2" />
      <rect x="10.5" y="18" width="7.5" height="2" rx="0.2" />
    </g>
  </svg>
);

export const SlidesIcon: React.FC<{ className?: string }> = ({ className = 'w-full h-full' }) => (
  <svg viewBox="0 0 24 24" className={className} xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="slidesYellow" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#F4B400" />
        <stop offset="100%" stopColor="#B88500" />
      </linearGradient>
    </defs>
    {/* Page shape with folded corner */}
    <path d="M19 2H5c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z" fill="url(#slidesYellow)" />
    <path d="M14 2l7 7h-5c-1.1 0-2-.9-2-2V2z" fill="#FCE8B2" />
    {/* Slide presentation frame design */}
    <rect x="6.5" y="12" width="11" height="7" rx="0.7" fill="#FFFFFF" opacity="0.95" />
    <polygon points="11,14.5 14,14.5 12.5,16.5" fill="#F4B400" />
  </svg>
);

export const AppIcon: React.FC<{ name: string; className?: string }> = ({ name, className }) => {
  switch (name.toLowerCase()) {
    case 'gmail':
      return <GmailIcon className={className} />;
    case 'photos':
      return <PhotosIcon className={className} />;
    case 'drive':
      return <DriveIcon className={className} />;
    case 'calendar':
      return <CalendarIcon className={className} />;
    case 'maps':
      return <MapsIcon className={className} />;
    case 'youtube':
      return <YoutubeIcon className={className} />;
    case 'keep':
      return <KeepIcon className={className} />;
    case 'docs':
      return <DocsIcon className={className} />;
    case 'sheets':
      return <SheetsIcon className={className} />;
    case 'slides':
      return <SlidesIcon className={className} />;
    default:
      return null;
  }
};

