import React, { useState, useEffect } from 'react';
import { Folder, FileText, Search, Plus, Trash2, ArrowLeft, Eye, RefreshCw, ChevronRight } from 'lucide-react';
import { DriveItem } from '../../types';
import { useGoogleAuth } from '../../context/GoogleAuthContext';
import { SyncGate } from './SyncGate';

interface FolderBreadcrumb {
  id: string;
  name: string;
}

export const Drive: React.FC = () => {
  const { accessToken } = useGoogleAuth();
  const [items, setItems] = useState<DriveItem[]>([]);
  const [currentFolderId, setCurrentFolderId] = useState<string>('root');
  const [breadcrumbs, setBreadcrumbs] = useState<FolderBreadcrumb[]>([{ id: 'root', name: 'My Drive' }]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  // Creator modal
  const [newFileName, setNewFileName] = useState('');
  const [newFileType, setNewFileType] = useState<'file' | 'folder'>('file');
  const [showCreator, setShowCreator] = useState(false);
  const [isCreating, setIsCreating] = useState(false);

  // File Viewer
  const [viewingFile, setViewingFile] = useState<any | null>(null);
  const [fileContentEdit, setFileContentEdit] = useState('');
  const [loadingContent, setLoadingContent] = useState(false);
  const [isSavingContent, setIsSavingContent] = useState(false);

  const fetchDriveFiles = async () => {
    if (!accessToken) return;
    setLoading(true);
    try {
      // Build search query based on active folder
      const query = `trashed = false and '${currentFolderId}' in parents`;
      const res = await fetch(
        `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(query)}&fields=files(id,name,mimeType,size,modifiedTime,webViewLink)&pageSize=40`,
        {
          headers: { Authorization: `Bearer ${accessToken}` },
        }
      );
      const data = await res.json();

      if (data.files) {
        const mapped: DriveItem[] = data.files.map((file: any) => {
          const isFolder = file.mimeType === 'application/vnd.google-apps.folder';
          
          // Format size
          let sizeStr = '--';
          if (file.size) {
            const kb = parseFloat(file.size) / 1024;
            sizeStr = kb > 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${kb.toFixed(1)} KB`;
          }

          return {
            id: file.id,
            name: file.name,
            type: isFolder ? 'folder' : 'file',
            size: sizeStr,
            updatedAt: file.modifiedTime || new Date().toISOString(),
            mimeType: file.mimeType,
            webViewLink: file.webViewLink,
          };
        });
        setItems(mapped);
      } else {
        setItems([]);
      }
    } catch (err) {
      console.error('Error fetching drive files:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (accessToken) {
      fetchDriveFiles();
    }
  }, [accessToken, currentFolderId]);

  const navigateToFolder = (folderId: string, folderName: string) => {
    setCurrentFolderId(folderId);
    setBreadcrumbs(prev => {
      const idx = prev.findIndex(b => b.id === folderId);
      if (idx !== -1) {
        // If already in trail, cut trail back to this folder
        return prev.slice(0, idx + 1);
      } else {
        return [...prev, { id: folderId, name: folderName }];
      }
    });
  };

  const handleBreadcrumbClick = (id: string) => {
    const target = breadcrumbs.find(b => b.id === id);
    if (target) {
      navigateToFolder(target.id, target.name);
    }
  };

  const handleCreateItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFileName.trim() || !accessToken) return;
    setIsCreating(true);

    try {
      const ext = newFileType === 'file' ? '.txt' : '';
      const nameWithExt = newFileName.includes('.') || newFileType === 'folder' 
        ? newFileName 
        : `${newFileName}${ext}`;

      const mimeType = newFileType === 'folder' 
        ? 'application/vnd.google-apps.folder' 
        : 'text/plain';

      // Create file metadata
      const res = await fetch('https://www.googleapis.com/drive/v3/files', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: nameWithExt,
          mimeType: mimeType,
          parents: [currentFolderId],
        }),
      });

      const data = await res.json();
      
      if (newFileType === 'file' && data.id) {
        // Upload initial empty content for text files
        await fetch(`https://www.googleapis.com/upload/drive/v3/files/${data.id}?uploadType=media`, {
          method: 'PATCH',
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'text/plain',
          },
          body: 'New text file content...',
        });
      }

      setNewFileName('');
      setShowCreator(false);
      fetchDriveFiles();
    } catch (err) {
      console.error('Error creating item in Drive:', err);
      alert('Error creating item.');
    } finally {
      setIsCreating(false);
    }
  };

  const handleDeleteItem = async (id: string, name: string, e: React.MouseEvent) => {
    e.stopPropagation();

    // MANDATORY confirmation dialog
    const confirmed = window.confirm(`Are you sure you want to delete "${name}"?`);
    if (!confirmed) return;

    // Optimistic delete
    setItems(prev => prev.filter(item => item.id !== id));

    if (!accessToken) return;
    try {
      await fetch(`https://www.googleapis.com/drive/v3/files/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${accessToken}` },
      });
    } catch (err) {
      console.error('Error deleting file from Drive:', err);
      alert('Failed to delete file.');
      fetchDriveFiles();
    }
  };

  const handleOpenFile = async (item: any) => {
    // If it's a folder, navigate inside
    if (item.type === 'folder') {
      navigateToFolder(item.id, item.name);
      return;
    }

    // If it's a Workspace file (Doc, Sheet, Slide, etc.) let's open in another tab
    if (item.mimeType && item.mimeType.startsWith('application/vnd.google-apps.')) {
      if (item.webViewLink) {
        window.open(item.webViewLink, '_blank');
      } else {
        alert('Cannot open this file type in browser preview.');
      }
      return;
    }

    // For plain text files, download and display inside our editor!
    setViewingFile(item);
    setLoadingContent(true);
    setFileContentEdit('');

    if (!accessToken) return;
    try {
      const res = await fetch(`https://www.googleapis.com/drive/v3/files/${item.id}?alt=media`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (res.ok) {
        const txt = await res.text();
        setFileContentEdit(txt);
      } else {
        setFileContentEdit('Error loading content.');
      }
    } catch (e) {
      console.error('Error fetching file media:', e);
      setFileContentEdit('Could not load text file contents.');
    } finally {
      setLoadingContent(false);
    }
  };

  const handleSaveFileContent = async () => {
    if (!viewingFile || !accessToken) return;
    setIsSavingContent(true);

    try {
      // Upload updated media
      const res = await fetch(`https://www.googleapis.com/upload/drive/v3/files/${viewingFile.id}?uploadType=media`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'text/plain',
        },
        body: fileContentEdit,
      });

      if (!res.ok) {
        throw new Error('Failed to update file.');
      }

      setViewingFile(null);
      fetchDriveFiles();
    } catch (err) {
      console.error('Error saving file contents:', err);
      alert('Error saving text modifications to Google Drive.');
    } finally {
      setIsSavingContent(false);
    }
  };

  const filteredItems = items.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch;
  });

  return (
    <SyncGate
      appName="Google Drive"
      description="Connect to your live Google Drive files, organize directories in our file viewer, open Workspace docs in other tabs, or write files in-app."
      brandColor="blue"
      icon={
        <svg viewBox="0 0 24 24" className="w-8 h-8" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M19.344 16H8.656l-2.67-4.625L11.33.75h5.34l5.344 9.25L19.344 16z" fill="#FFC107"/>
          <path d="M11.33.75L6 9.99 8.656 16 14 6.75 11.33.75z" fill="#4CAF50"/>
          <path d="M19.344 16H8.656L6 11.375 16.688 11.35 19.344 16z" fill="#2196F3"/>
        </svg>
      }
    >
      <div className="flex flex-col flex-1 h-full bg-zinc-950/15 text-white font-sans overflow-hidden">
        {/* Top action header */}
        <div className="p-4 border-b border-white/10 bg-zinc-950/25 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          {/* Navigation Breadcrumbs */}
          <div className="flex items-center gap-1 overflow-x-auto whitespace-nowrap py-1">
            {breadcrumbs.map((b, i) => (
              <React.Fragment key={b.id}>
                {i > 0 && <ChevronRight className="w-3 h-3 text-white/30 shrink-0" />}
                <button
                  onClick={() => handleBreadcrumbClick(b.id)}
                  className={`text-xs hover:text-white transition-colors cursor-pointer shrink-0 ${
                    i === breadcrumbs.length - 1 ? 'text-white font-bold' : 'text-white/50'
                  }`}
                >
                  {b.name}
                </button>
              </React.Fragment>
            ))}
          </div>

          {/* Search & Actions */}
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-white/40" />
              <input
                type="text"
                placeholder="Search folder..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-white/5 border border-white/10 rounded-lg pl-8 pr-4 py-1.5 text-xs text-white placeholder-white/30 focus:outline-none focus:border-white/20 w-40 sm:w-48"
              />
            </div>

            <button
              onClick={fetchDriveFiles}
              disabled={loading}
              className="p-1.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-white/70 hover:text-white transition-all disabled:opacity-50"
              title="Refresh Drive"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            </button>

            <button
              onClick={() => { setNewFileType('file'); setShowCreator(true); }}
              className="py-1.5 px-3 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-medium text-xs flex items-center gap-1.5 shadow-lg transition-transform hover:scale-[1.02] active:scale-95 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              New
            </button>
          </div>
        </div>

        {/* Main Files Display */}
        <div className="flex-1 p-6 overflow-auto">
          {loading && items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-white/30 py-8 gap-2">
              <RefreshCw className="w-6 h-6 animate-spin opacity-50" />
              <p className="text-xs">Loading Live Files...</p>
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-white/30 p-12">
              <Folder className="w-12 h-12 mb-3 opacity-30" />
              <h3 className="text-xs font-semibold">Folder is Empty</h3>
              <p className="text-[11px] text-white/40 mt-1">Create text files or subfolders to organize your layout</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
              {filteredItems.map(item => (
                <div
                  key={item.id}
                  onClick={() => handleOpenFile(item)}
                  className="group relative flex flex-col items-center justify-center p-4 bg-white/[0.03] border border-white/10 rounded-xl cursor-pointer hover:bg-white/10 hover:border-white/20 shadow-md transition-all duration-200"
                >
                  {/* File/Folder icon */}
                  <div className="w-12 h-12 flex items-center justify-center mb-3">
                    {item.type === 'folder' ? (
                      <Folder className="w-10 h-10 text-yellow-500" fill="currentColor" fillOpacity={0.2} />
                    ) : (
                      <FileText className="w-10 h-10 text-blue-400" />
                    )}
                  </div>

                  {/* Title */}
                  <div className="text-center w-full">
                    <p className="text-xs font-medium text-white/90 truncate px-1">{item.name}</p>
                    <p className="text-[10px] text-white/40 mt-1">
                      {item.mimeType && item.mimeType.includes('document') ? 'Google Doc' :
                       item.mimeType && item.mimeType.includes('spreadsheet') ? 'Google Sheet' :
                       item.mimeType && item.mimeType.includes('presentation') ? 'Google Slide' :
                       item.type === 'file' ? item.size : 'Folder'}
                    </p>
                  </div>

                  {/* Hover Delete Action */}
                  <button
                    onClick={(e) => handleDeleteItem(item.id, item.name, e)}
                    className="absolute top-2 right-2 p-1 text-white/30 hover:text-red-400 hover:bg-white/10 rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-150"
                    title="Delete"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Create item Modal */}
        {showCreator && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-zinc-900 border border-white/20 rounded-2xl w-full max-w-sm shadow-2xl overflow-hidden animate-scale-up">
              <div className="bg-zinc-950/65 p-4 border-b border-white/10 flex items-center justify-between">
                <h3 className="text-xs font-semibold text-white">Create New Item</h3>
                <button onClick={() => setShowCreator(false)} className="text-white/40 hover:text-white cursor-pointer text-sm">×</button>
              </div>
              <form onSubmit={handleCreateItem} className="p-4 flex flex-col gap-4">
                <div>
                  <label className="block text-[10px] text-white/50 uppercase font-bold tracking-wider mb-2">Item Type</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setNewFileType('file')}
                      className={`p-3 border rounded-xl text-xs flex flex-col items-center gap-1 cursor-pointer transition-all ${
                        newFileType === 'file' ? 'bg-blue-600/20 border-blue-500 text-blue-300 font-semibold' : 'border-white/10 text-white/50 hover:bg-white/5'
                      }`}
                    >
                      <FileText className="w-5 h-5" />
                      Text File
                    </button>
                    <button
                      type="button"
                      onClick={() => setNewFileType('folder')}
                      className={`p-3 border rounded-xl text-xs flex flex-col items-center gap-1 cursor-pointer transition-all ${
                        newFileType === 'folder' ? 'bg-yellow-600/20 border-yellow-500 text-yellow-300 font-semibold' : 'border-white/10 text-white/50 hover:bg-white/5'
                      }`}
                    >
                      <Folder className="w-5 h-5" />
                      Folder
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] text-white/50 uppercase font-bold tracking-wider mb-2">Name</label>
                  <input
                    type="text"
                    placeholder={newFileType === 'file' ? 'notes' : 'Projects'}
                    value={newFileName}
                    onChange={(e) => setNewFileName(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-white/20"
                    required
                  />
                </div>

                <div className="flex justify-end gap-2 mt-2">
                  <button
                    type="button"
                    onClick={() => setShowCreator(false)}
                    className="px-4 py-2 bg-white/5 hover:bg-white/10 text-white rounded-lg text-xs font-medium cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isCreating}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-medium cursor-pointer disabled:opacity-50"
                  >
                    {isCreating ? 'Creating...' : 'Create'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* File Editor Modal */}
        {viewingFile && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-zinc-900 border border-white/20 rounded-2xl w-full max-w-xl h-[70vh] shadow-2xl overflow-hidden flex flex-col">
              <div className="bg-zinc-950/65 p-4 border-b border-white/10 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-blue-400" />
                  <h3 className="text-xs font-semibold text-white">{viewingFile.name}</h3>
                </div>
                <button onClick={() => setViewingFile(null)} className="text-white/40 hover:text-white cursor-pointer text-sm">×</button>
              </div>
              
              <div className="flex-1 p-4 bg-zinc-950/10">
                {loadingContent ? (
                  <div className="h-full flex items-center justify-center text-white/30 text-xs gap-2">
                    <RefreshCw className="w-4 h-4 animate-spin opacity-50" />
                    <span>Downloading Content...</span>
                  </div>
                ) : (
                  <textarea
                    value={fileContentEdit}
                    onChange={(e) => setFileContentEdit(e.target.value)}
                    className="w-full h-full bg-white/5 border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-white/20 resize-none font-sans leading-relaxed"
                  />
                )}
              </div>

              <div className="p-4 border-t border-white/10 bg-zinc-950/30 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setViewingFile(null)}
                  className="px-4 py-2 bg-white/5 hover:bg-white/10 text-white rounded-lg text-xs font-medium cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveFileContent}
                  disabled={isSavingContent || loadingContent}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-medium cursor-pointer shadow-lg disabled:opacity-50"
                >
                  {isSavingContent ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </SyncGate>
  );
};
