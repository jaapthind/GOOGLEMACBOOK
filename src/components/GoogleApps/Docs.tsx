import React, { useState, useEffect } from 'react';
import { FileText, Plus, Trash2, ExternalLink, RefreshCw } from 'lucide-react';
import { DocFile } from '../../types';
import { useGoogleAuth } from '../../context/GoogleAuthContext';
import { SyncGate } from './SyncGate';

export const Docs: React.FC = () => {
  const { accessToken } = useGoogleAuth();
  const [docs, setDocs] = useState<DocFile[]>([]);
  const [activeDoc, setActiveDoc] = useState<DocFile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);

  const fetchDocs = async () => {
    if (!accessToken) return;
    setLoading(true);
    try {
      const q = "mimeType = 'application/vnd.google-apps.document' and trashed = false";
      const res = await fetch(
        `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(q)}&fields=files(id,name,modifiedTime,webViewLink)&pageSize=30`,
        {
          headers: { Authorization: `Bearer ${accessToken}` },
        }
      );
      const data = await res.json();

      if (data.files) {
        const mapped: DocFile[] = data.files.map((file: any) => ({
          id: file.id,
          title: file.name,
          content: '', // Docs are cloud-based and open in separate tabs
          updatedAt: file.modifiedTime || new Date().toISOString(),
          webViewLink: file.webViewLink,
        }));
        setDocs(mapped);
        
        // Auto-select first document if available
        if (mapped.length > 0 && !activeDoc) {
          setActiveDoc(mapped[0]);
        }
      } else {
        setDocs([]);
      }
    } catch (err) {
      console.error('Error fetching Google Docs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (accessToken) {
      fetchDocs();
    }
  }, [accessToken]);

  const handleCreateDoc = async () => {
    if (!accessToken) return;
    
    const docName = window.prompt('Enter name for the new Google Document:', 'Untitled Document');
    if (docName === null) return; // Cancelled
    const finalName = docName.trim() || 'Untitled Document';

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
          mimeType: 'application/vnd.google-apps.document',
        }),
      });

      if (!res.ok) {
        throw new Error('Failed to create Document on Drive.');
      }

      const newDocData = await res.json();
      
      // Refresh list and auto-select new document
      await fetchDocs();
      
      if (newDocData.id && newDocData.webViewLink) {
        window.open(newDocData.webViewLink, '_blank');
      }
    } catch (err) {
      console.error('Error creating Google Doc:', err);
      alert('Error creating document.');
    } finally {
      setIsCreating(false);
    }
  };

  const handleDeleteDoc = async (id: string, title: string, e: React.MouseEvent) => {
    e.stopPropagation();
    
    // MANDATORY confirmation dialog
    const confirmed = window.confirm(`Are you sure you want to delete the Google Document "${title}"?`);
    if (!confirmed) return;

    // Optimistic delete
    setDocs(prev => prev.filter(d => d.id !== id));
    if (activeDoc && activeDoc.id === id) {
      setActiveDoc(null);
    }

    if (!accessToken) return;
    try {
      await fetch(`https://www.googleapis.com/drive/v3/files/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${accessToken}` },
      });
    } catch (err) {
      console.error('Error deleting document:', err);
      alert('Failed to delete document.');
      fetchDocs();
    }
  };

  return (
    <SyncGate
      appName="Google Docs"
      description="Access your live Google Docs files, spawn new documents directly, and load metadata synchronously inside this glassmorphic desktop environment."
      brandColor="blue"
      icon={<FileText className="w-8 h-8 text-blue-500" />}
    >
      <div className="flex flex-1 h-full text-white font-sans overflow-hidden">
        {/* Docs Sidebar List */}
        <div className="w-56 border-r border-white/10 bg-zinc-950/20 p-4 flex flex-col gap-4">
          <button
            onClick={handleCreateDoc}
            disabled={isCreating}
            className="w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-semibold text-xs flex items-center justify-center gap-2 shadow-lg transition-transform hover:scale-[1.02] active:scale-95 cursor-pointer disabled:opacity-50"
          >
            <Plus className="w-3.5 h-3.5" />
            {isCreating ? 'Creating Doc...' : 'New Document'}
          </button>

          <div className="flex-1 overflow-auto flex flex-col gap-1 text-xs">
            <div className="flex items-center justify-between px-2 mb-2 text-[10px] uppercase font-bold text-white/40">
              <span>My Documents</span>
              <button onClick={fetchDocs} className="hover:text-white" title="Refresh list">
                <RefreshCw className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`} />
              </button>
            </div>

            {loading && docs.length === 0 ? (
              <p className="text-center text-white/30 py-4">Syncing...</p>
            ) : docs.length === 0 ? (
              <p className="text-center text-white/30 py-4">No documents</p>
            ) : (
              docs.map(doc => (
                <div
                  key={doc.id}
                  onClick={() => setActiveDoc(doc)}
                  className={`p-3 rounded-lg flex items-center justify-between group cursor-pointer transition-colors ${
                    activeDoc?.id === doc.id ? 'bg-blue-600/10 text-blue-300 font-semibold' : 'text-white/60 hover:bg-white/5'
                  }`}
                >
                  <div className="flex items-center gap-2 truncate max-w-[80%]">
                    <FileText className="w-3.5 h-3.5 shrink-0 text-blue-400" />
                    <span className="truncate">{doc.title}</span>
                  </div>
                  <button
                    onClick={(e) => handleDeleteDoc(doc.id, doc.title, e)}
                    className="text-white/30 hover:text-red-400 p-1 rounded opacity-0 group-hover:opacity-100 transition-opacity"
                    title="Delete document"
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
          {activeDoc ? (
            <div className="w-full max-w-md border border-white/10 bg-gradient-to-b from-blue-500/5 to-blue-500/10 p-8 rounded-3xl backdrop-blur-3xl shadow-2xl relative text-center">
              <div className="w-14 h-14 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center mx-auto mb-5">
                <FileText className="w-8 h-8 text-blue-500" />
              </div>

              <h2 className="text-base font-bold text-white tracking-tight mb-2 truncate max-w-full px-2">
                {activeDoc.title}
              </h2>

              <p className="text-[11px] text-white/40 mb-6">
                Modified: {new Date(activeDoc.updatedAt).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
              </p>

              <button
                onClick={() => {
                  if (activeDoc.webViewLink) {
                    window.open(activeDoc.webViewLink, '_blank');
                  } else {
                    window.open(`https://docs.google.com/document/d/${activeDoc.id}/edit`, '_blank');
                  }
                }}
                className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs rounded-xl flex items-center justify-center gap-2 shadow-lg transition-all hover:scale-[1.01] active:scale-95 cursor-pointer"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Open in Google Docs
              </button>

              <p className="mt-4 text-[9px] text-white/30 leading-normal">
                This is a live Google Docs spreadsheet/document. Edits made in the opened workspace will sync instantly.
              </p>
            </div>
          ) : (
            <div className="text-center text-white/30">
              <FileText className="w-12 h-12 mb-3 opacity-30 mx-auto text-blue-400" />
              <p className="text-xs">Select or create a document to begin writing</p>
            </div>
          )}
        </div>
      </div>
    </SyncGate>
  );
};
