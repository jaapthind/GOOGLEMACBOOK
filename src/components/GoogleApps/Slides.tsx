import React, { useState, useEffect } from 'react';
import { Presentation, Plus, Trash2, ExternalLink, RefreshCw } from 'lucide-react';
import { SlideFile } from '../../types';
import { useGoogleAuth } from '../../context/GoogleAuthContext';
import { SyncGate } from './SyncGate';

export const Slides: React.FC = () => {
  const { accessToken } = useGoogleAuth();
  const [presentations, setPresentations] = useState<SlideFile[]>([]);
  const [activePres, setActivePres] = useState<SlideFile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);

  const fetchSlides = async () => {
    if (!accessToken) return;
    setLoading(true);
    try {
      const q = "mimeType = 'application/vnd.google-apps.presentation' and trashed = false";
      const res = await fetch(
        `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(q)}&fields=files(id,name,modifiedTime,webViewLink)&pageSize=30`,
        {
          headers: { Authorization: `Bearer ${accessToken}` },
        }
      );
      const data = await res.json();

      if (data.files) {
        const mapped: SlideFile[] = data.files.map((file: any) => ({
          id: file.id,
          title: file.name,
          slides: [], // Slides open directly in separate tabs
          updatedAt: file.modifiedTime || new Date().toISOString(),
          webViewLink: file.webViewLink,
        }));
        setPresentations(mapped);
        
        if (mapped.length > 0 && !activePres) {
          setActivePres(mapped[0]);
        }
      } else {
        setPresentations([]);
      }
    } catch (err) {
      console.error('Error fetching Google Slides:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (accessToken) {
      fetchSlides();
    }
  }, [accessToken]);

  const handleCreatePres = async () => {
    if (!accessToken) return;
    
    const name = window.prompt('Enter name for the new Google Slideshow:', 'Untitled Presentation');
    if (name === null) return;
    const finalName = name.trim() || 'Untitled Presentation';

    setIsCreating(true);
    try {
      const res = await fetch('https://www.googleapis.com/drive/v3/files', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: finalName,
          mimeType: 'application/vnd.google-apps.presentation',
        }),
      });

      if (!res.ok) {
        throw new Error('Failed to create Presentation on Drive.');
      }

      const newPresData = await res.json();
      await fetchSlides();

      if (newPresData.id && newPresData.webViewLink) {
        window.open(newPresData.webViewLink, '_blank');
      }
    } catch (err) {
      console.error('Error creating Google Presentation:', err);
      alert('Error creating presentation slideshow.');
    } finally {
      setIsCreating(false);
    }
  };

  const handleDeletePres = async (id: string, title: string, e: React.MouseEvent) => {
    e.stopPropagation();
    
    // MANDATORY confirmation dialog
    const confirmed = window.confirm(`Are you sure you want to delete the Google Presentation "${title}"?`);
    if (!confirmed) return;

    setPresentations(prev => prev.filter(p => p.id !== id));
    if (activePres && activePres.id === id) {
      setActivePres(null);
    }

    if (!accessToken) return;
    try {
      await fetch(`https://www.googleapis.com/drive/v3/files/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${accessToken}` },
      });
    } catch (err) {
      console.error('Error deleting presentation:', err);
      alert('Failed to delete presentation slideshow.');
      fetchSlides();
    }
  };

  return (
    <SyncGate
      appName="Google Slides"
      description="Connect to your live Google Slides documents, design slideshow structures, and presentation files synced natively in real-time."
      brandColor="amber"
      icon={<Presentation className="w-8 h-8 text-amber-500" />}
    >
      <div className="flex flex-1 h-full text-white font-sans overflow-hidden">
        {/* Sidebar */}
        <div className="w-56 border-r border-white/10 bg-zinc-950/20 p-4 flex flex-col gap-4">
          <button
            onClick={handleCreatePres}
            disabled={isCreating}
            className="w-full py-2.5 px-4 bg-amber-600 hover:bg-amber-500 text-white rounded-xl font-semibold text-xs flex items-center justify-center gap-2 shadow-lg transition-transform hover:scale-[1.02] active:scale-95 cursor-pointer disabled:opacity-50"
          >
            <Plus className="w-3.5 h-3.5" />
            {isCreating ? 'Creating Presentation...' : 'New Presentation'}
          </button>

          <div className="flex-1 overflow-auto flex flex-col gap-1 text-xs">
            <div className="flex items-center justify-between px-2 mb-2 text-[10px] uppercase font-bold text-white/40">
              <span>My Presentations</span>
              <button onClick={fetchSlides} className="hover:text-white" title="Refresh list">
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              </button>
            </div>

            {loading && presentations.length === 0 ? (
              <p className="text-center text-white/30 py-4">Syncing...</p>
            ) : presentations.length === 0 ? (
              <p className="text-center text-white/30 py-4">No presentations</p>
            ) : (
              presentations.map(pres => (
                <div
                  key={pres.id}
                  onClick={() => setActivePres(pres)}
                  className={`p-3 rounded-lg flex items-center justify-between group cursor-pointer transition-colors ${
                    activePres?.id === pres.id ? 'bg-amber-600/10 text-amber-300 font-semibold' : 'text-white/60 hover:bg-white/5'
                  }`}
                >
                  <div className="flex items-center gap-2 truncate max-w-[80%]">
                    <Presentation className="w-3.5 h-3.5 shrink-0 text-amber-500" />
                    <span className="truncate">{pres.title}</span>
                  </div>
                  <button
                    onClick={(e) => handleDeletePres(pres.id, pres.title, e)}
                    className="text-white/30 hover:text-red-400 p-1 rounded opacity-0 group-hover:opacity-100 transition-opacity"
                    title="Delete presentation"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Workspace Display */}
        <div className="flex-1 flex flex-col bg-zinc-900/10 p-6 overflow-auto items-center justify-center">
          {activePres ? (
            <div className="w-full max-w-md border border-white/10 bg-gradient-to-b from-amber-500/5 to-amber-500/10 p-8 rounded-3xl backdrop-blur-3xl shadow-2xl relative text-center">
              <div className="w-14 h-14 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center mx-auto mb-5">
                <Presentation className="w-8 h-8 text-amber-500" />
              </div>

              <h2 className="text-base font-bold text-white tracking-tight mb-2 truncate max-w-full px-2">
                {activePres.title}
              </h2>

              <p className="text-[11px] text-white/40 mb-6">
                Modified: {new Date(activePres.updatedAt).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
              </p>

              <button
                onClick={() => {
                  if (activePres.webViewLink) {
                    window.open(activePres.webViewLink, '_blank');
                  } else {
                    window.open(`https://docs.google.com/presentation/d/${activePres.id}/edit`, '_blank');
                  }
                }}
                className="w-full py-3 bg-amber-600 hover:bg-amber-500 text-white font-semibold text-xs rounded-xl flex items-center justify-center gap-2 shadow-lg transition-all hover:scale-[1.01] active:scale-95 cursor-pointer"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Open in Google Slides
              </button>

              <p className="mt-4 text-[9px] text-white/30 leading-normal">
                This is a live Google Slides spreadsheet/document. Edits made in the opened workspace will sync instantly.
              </p>
            </div>
          ) : (
            <div className="text-center text-white/30">
              <Presentation className="w-12 h-12 mb-3 opacity-30 mx-auto text-amber-500" />
              <p className="text-xs">Select or create a slide presentation to begin design</p>
            </div>
          )}
        </div>
      </div>
    </SyncGate>
  );
};
