import React, { useState, useEffect } from 'react';
import { FileSpreadsheet, Plus, Trash2, ExternalLink, RefreshCw } from 'lucide-react';
import { SheetFile } from '../../types';
import { useGoogleAuth } from '../../context/GoogleAuthContext';
import { SyncGate } from './SyncGate';

export const Sheets: React.FC = () => {
  const { accessToken } = useGoogleAuth();
  const [sheets, setSheets] = useState<SheetFile[]>([]);
  const [activeSheet, setActiveSheet] = useState<SheetFile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);

  const fetchSheets = async () => {
    if (!accessToken) return;
    setLoading(true);
    try {
      const q = "mimeType = 'application/vnd.google-apps.spreadsheet' and trashed = false";
      const res = await fetch(
        `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(q)}&fields=files(id,name,modifiedTime,webViewLink)&pageSize=30`,
        {
          headers: { Authorization: `Bearer ${accessToken}` },
        }
      );
      const data = await res.json();

      if (data.files) {
        const mapped: SheetFile[] = data.files.map((file: any) => ({
          id: file.id,
          title: file.name,
          data: {}, // Sheets open directly in separate tabs
          updatedAt: file.modifiedTime || new Date().toISOString(),
          webViewLink: file.webViewLink,
        }));
        setSheets(mapped);
        
        if (mapped.length > 0 && !activeSheet) {
          setActiveSheet(mapped[0]);
        }
      } else {
        setSheets([]);
      }
    } catch (err) {
      console.error('Error fetching Google Sheets:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (accessToken) {
      fetchSheets();
    }
  }, [accessToken]);

  const handleCreateSheet = async () => {
    if (!accessToken) return;
    
    const name = window.prompt('Enter name for the new Google Sheet:', 'Untitled Spreadsheet');
    if (name === null) return;
    const finalName = name.trim() || 'Untitled Spreadsheet';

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
          mimeType: 'application/vnd.google-apps.spreadsheet',
        }),
      });

      if (!res.ok) {
        throw new Error('Failed to create Sheet on Drive.');
      }

      const newSheetData = await res.json();
      await fetchSheets();

      if (newSheetData.id && newSheetData.webViewLink) {
        window.open(newSheetData.webViewLink, '_blank');
      }
    } catch (err) {
      console.error('Error creating Google Sheet:', err);
      alert('Error creating spreadsheet.');
    } finally {
      setIsCreating(false);
    }
  };

  const handleDeleteSheet = async (id: string, title: string, e: React.MouseEvent) => {
    e.stopPropagation();
    
    // MANDATORY confirmation dialog
    const confirmed = window.confirm(`Are you sure you want to delete the Google Sheet "${title}"?`);
    if (!confirmed) return;

    setSheets(prev => prev.filter(s => s.id !== id));
    if (activeSheet && activeSheet.id === id) {
      setActiveSheet(null);
    }

    if (!accessToken) return;
    try {
      await fetch(`https://www.googleapis.com/drive/v3/files/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${accessToken}` },
      });
    } catch (err) {
      console.error('Error deleting sheet:', err);
      alert('Failed to delete spreadsheet.');
      fetchSheets();
    }
  };

  return (
    <SyncGate
      appName="Google Sheets"
      description="Connect to your live Google Sheets, spawn spreadsheet structures, and launch real spreadsheet matrices inside this glassmorphic layout."
      brandColor="green"
      icon={<FileSpreadsheet className="w-8 h-8 text-emerald-500" />}
    >
      <div className="flex flex-1 h-full text-white font-sans overflow-hidden">
        {/* Sidebar */}
        <div className="w-56 border-r border-white/10 bg-zinc-950/20 p-4 flex flex-col gap-4">
          <button
            onClick={handleCreateSheet}
            disabled={isCreating}
            className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-semibold text-xs flex items-center justify-center gap-2 shadow-lg transition-transform hover:scale-[1.02] active:scale-95 cursor-pointer disabled:opacity-50"
          >
            <Plus className="w-3.5 h-3.5" />
            {isCreating ? 'Creating Sheet...' : 'New Spreadsheet'}
          </button>

          <div className="flex-1 overflow-auto flex flex-col gap-1 text-xs">
            <div className="flex items-center justify-between px-2 mb-2 text-[10px] uppercase font-bold text-white/40">
              <span>My Spreadsheets</span>
              <button onClick={fetchSheets} className="hover:text-white" title="Refresh list">
                <RefreshCw className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`} />
              </button>
            </div>

            {loading && sheets.length === 0 ? (
              <p className="text-center text-white/30 py-4">Syncing...</p>
            ) : sheets.length === 0 ? (
              <p className="text-center text-white/30 py-4">No spreadsheets</p>
            ) : (
              sheets.map(sheet => (
                <div
                  key={sheet.id}
                  onClick={() => setActiveSheet(sheet)}
                  className={`p-3 rounded-lg flex items-center justify-between group cursor-pointer transition-colors ${
                    activeSheet?.id === sheet.id ? 'bg-emerald-600/10 text-emerald-300 font-semibold' : 'text-white/60 hover:bg-white/5'
                  }`}
                >
                  <div className="flex items-center gap-2 truncate max-w-[80%]">
                    <FileSpreadsheet className="w-3.5 h-3.5 shrink-0 text-emerald-400" />
                    <span className="truncate">{sheet.title}</span>
                  </div>
                  <button
                    onClick={(e) => handleDeleteSheet(sheet.id, sheet.title, e)}
                    className="text-white/30 hover:text-red-400 p-1 rounded opacity-0 group-hover:opacity-100 transition-opacity"
                    title="Delete spreadsheet"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Workspace panel */}
        <div className="flex-1 flex flex-col bg-zinc-900/10 p-6 overflow-auto items-center justify-center">
          {activeSheet ? (
            <div className="w-full max-w-md border border-white/10 bg-gradient-to-b from-emerald-500/5 to-emerald-500/10 p-8 rounded-3xl backdrop-blur-3xl shadow-2xl relative text-center">
              <div className="w-14 h-14 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center mx-auto mb-5">
                <FileSpreadsheet className="w-8 h-8 text-emerald-500" />
              </div>

              <h2 className="text-base font-bold text-white tracking-tight mb-2 truncate max-w-full px-2">
                {activeSheet.title}
              </h2>

              <p className="text-[11px] text-white/40 mb-6">
                Modified: {new Date(activeSheet.updatedAt).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
              </p>

              <button
                onClick={() => {
                  if (activeSheet.webViewLink) {
                    window.open(activeSheet.webViewLink, '_blank');
                  } else {
                    window.open(`https://docs.google.com/spreadsheets/d/${activeSheet.id}/edit`, '_blank');
                  }
                }}
                className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs rounded-xl flex items-center justify-center gap-2 shadow-lg transition-all hover:scale-[1.01] active:scale-95 cursor-pointer"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Open in Google Sheets
              </button>

              <p className="mt-4 text-[9px] text-white/30 leading-normal">
                This is a live Google Sheets spreadsheet/document. Edits made in the opened workspace will sync instantly.
              </p>
            </div>
          ) : (
            <div className="text-center text-white/30">
              <FileSpreadsheet className="w-12 h-12 mb-3 opacity-30 mx-auto text-emerald-400" />
              <p className="text-xs">Select or create a spreadsheet to begin calculating</p>
            </div>
          )}
        </div>
      </div>
    </SyncGate>
  );
};
