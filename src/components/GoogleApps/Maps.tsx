import React, { useState } from 'react';
import { Search, MapPin, Compass, Navigation, Info } from 'lucide-react';

export const Maps: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('Googleplex, Mountain View, CA');
  const [mapUrl, setMapUrl] = useState('Googleplex, Mountain View, CA');

  const presets = [
    { name: 'Googleplex, Mountain View', query: 'Googleplex, Mountain View, CA', description: 'Google Global HQ' },
    { name: 'New York City, NY', query: 'New York City, NY', description: 'Manhattan, New York' },
    { name: 'Eiffel Tower, Paris', query: 'Eiffel Tower, Paris, France', description: 'Historic Monument' },
    { name: 'Tokyo Tower, Japan', query: 'Tokyo Tower, Tokyo, Japan', description: 'Minato City landmark' },
    { name: 'Sydney Opera House', query: 'Sydney Opera House, Sydney, Australia', description: 'Multi-venue performing arts centre' }
  ];

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setMapUrl(searchQuery);
    }
  };

  const handlePresetSelect = (query: string) => {
    setSearchQuery(query);
    setMapUrl(query);
  };

  const embedSrc = `https://maps.google.com/maps?q=${encodeURIComponent(mapUrl)}&t=&z=14&ie=UTF8&iwloc=&output=embed`;

  return (
    <div className="flex flex-1 h-full text-white font-sans overflow-hidden">
      {/* Sidebar presets */}
      <div className="w-64 border-r border-white/10 bg-zinc-950/20 p-4 flex flex-col gap-4">
        <div className="flex items-center gap-2 border-b border-white/10 pb-2">
          <Compass className="w-4 h-4 text-emerald-400 animate-spin-slow" />
          <h3 className="text-xs font-bold text-white uppercase tracking-wider">Explore Places</h3>
        </div>

        <div className="flex-1 overflow-auto flex flex-col gap-2">
          {presets.map(place => (
            <button
              key={place.name}
              onClick={() => handlePresetSelect(place.query)}
              className={`p-3 rounded-xl border text-left flex flex-col gap-1 transition-all cursor-pointer ${
                mapUrl === place.query
                  ? 'bg-emerald-600/10 border-emerald-500/30 text-emerald-300'
                  : 'bg-white/[0.02] border-white/5 text-white/70 hover:bg-white/5 hover:text-white'
              }`}
            >
              <div className="flex items-center gap-1.5 text-xs font-semibold">
                <MapPin className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{place.name}</span>
              </div>
              <span className="text-[10px] text-white/40 truncate">{place.description}</span>
            </button>
          ))}
        </div>

        {/* Quick specs card */}
        <div className="p-3.5 bg-white/[0.03] border border-white/5 rounded-xl text-[10px] leading-relaxed text-white/50 flex gap-2">
          <Info className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
          <span>This map frame uses live Google Maps data streams to fetch locations dynamically from around the globe.</span>
        </div>
      </div>

      {/* Main Map iframe area */}
      <div className="flex-1 flex flex-col bg-zinc-900/10">
        {/* Search header */}
        <form onSubmit={handleSearch} className="p-3 border-b border-white/10 bg-zinc-950/25 flex items-center gap-2">
          <div className="relative flex-1 max-w-md">
            <MapPin className="w-3.5 h-3.5 absolute left-3 top-2.5 text-white/40" />
            <input
              type="text"
              placeholder="Search Google Maps..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-lg pl-8 pr-4 py-1.5 text-xs text-white placeholder-white/30 focus:outline-none focus:border-white/20"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer transition-colors shadow-lg"
          >
            <Navigation className="w-3.5 h-3.5" />
            Go
          </button>
        </form>

        {/* Map iframe container */}
        <div className="flex-1 relative bg-zinc-950">
          <iframe
            title="Google Maps"
            src={embedSrc}
            className="absolute inset-0 w-full h-full border-0 rounded-b-xl"
            allowFullScreen
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </div>
    </div>
  );
};
