import React, { useState, useEffect } from 'react';
import { Plus, Pin, Trash2, Search, CheckSquare, Square, Palette } from 'lucide-react';
import { KeepNote } from '../../types';
import { loadCollectionData, saveDocumentData, deleteDocumentData } from '../../services/firestoreService';
import { auth } from '../../firebase';

export const Keep: React.FC = () => {
  const [notes, setNotes] = useState<KeepNote[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  // Note creator state
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [noteColor, setNoteColor] = useState('bg-zinc-900');
  const [isPinned, setIsPinned] = useState(false);

  // Checklist item helper
  const [isChecklistMode, setIsChecklistMode] = useState(false);
  const [checklistText, setChecklistText] = useState('');
  const [listItems, setListItems] = useState<{ id: string; text: string; completed: boolean }[]>([]);

  const defaultNotes: KeepNote[] = [
    {
      id: 'k1',
      title: 'Operating System Specs',
      content: 'Make sure backdrop-blur-3xl is supported on safari and chrome. Replicate the liquid glass mica wallpaper and support premium spring animation effects.',
      color: 'bg-amber-600/15 border-amber-500/30',
      isPinned: true,
      updatedAt: new Date().toISOString()
    },
    {
      id: 'k2',
      title: 'Database Tasks',
      content: '',
      color: 'bg-emerald-600/15 border-emerald-500/30',
      isPinned: false,
      listItems: [
        { id: '1', text: 'Define Firestore rules rules_version 2', completed: true },
        { id: '2', text: 'Integrate UserPreference schema models', completed: true },
        { id: '3', text: 'Audit security rules for Update-Gaps', completed: false }
      ],
      updatedAt: new Date().toISOString()
    },
    {
      id: 'k3',
      title: 'Google Services Checklist',
      content: 'Verify if iframes block embeddings and implement highly interactive client replicas for Calendar, Keep, Sheets, Docs, and Slides.',
      color: 'bg-indigo-600/15 border-indigo-500/30',
      isPinned: false,
      updatedAt: new Date().toISOString()
    }
  ];

  useEffect(() => {
    async function loadKeepNotes() {
      const uid = auth.currentUser?.uid;
      if (!uid) {
        setNotes(defaultNotes);
        setLoading(false);
        return;
      }

      try {
        const data = await loadCollectionData('keep_notes', uid);
        if (data && data.length > 0) {
          setNotes(data);
        } else {
          for (const note of defaultNotes) {
            await saveDocumentData('keep_notes', note.id, note);
          }
          setNotes(defaultNotes);
        }
      } catch (e) {
        console.error('Error loading keep notes:', e);
        setNotes(defaultNotes);
      } finally {
        setLoading(false);
      }
    }

    loadKeepNotes();
  }, []);

  const handleAddChecklistItem = () => {
    if (!checklistText.trim()) return;
    setListItems(prev => [...prev, { id: String(Date.now()), text: checklistText.trim(), completed: false }]);
    setChecklistText('');
  };

  const handleCreateNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() && !content.trim() && listItems.length === 0) return;

    const newNote: KeepNote = {
      id: `note_${Date.now()}`,
      title: title.trim() || 'Untitled Note',
      content: content.trim(),
      color: noteColor,
      isPinned,
      listItems: isChecklistMode ? listItems : undefined,
      updatedAt: new Date().toISOString()
    };

    const updatedNotes = [newNote, ...notes];
    setNotes(updatedNotes);

    const uid = auth.currentUser?.uid;
    if (uid) {
      await saveDocumentData('keep_notes', newNote.id, newNote);
    }

    // Reset inputs
    setTitle('');
    setContent('');
    setListItems([]);
    setIsPinned(false);
    setIsChecklistMode(false);
    setNoteColor('bg-zinc-900');
  };

  const handleDeleteNote = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setNotes(prev => prev.filter(note => note.id !== id));

    const uid = auth.currentUser?.uid;
    if (uid) {
      await deleteDocumentData('keep_notes', id);
    }
  };

  const handleTogglePin = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = notes.map(note => {
      if (note.id === id) {
        const pinState = !note.isPinned;
        const updatedNote = { ...note, isPinned: pinState, updatedAt: new Date().toISOString() };
        
        // Save async to DB
        const uid = auth.currentUser?.uid;
        if (uid) {
          saveDocumentData('keep_notes', id, updatedNote);
        }
        return updatedNote;
      }
      return note;
    });
    setNotes(updated);
  };

  const handleToggleChecklistCheckbox = async (noteId: string, itemId: string) => {
    const updated = notes.map(note => {
      if (note.id === noteId && note.listItems) {
        const updatedList = note.listItems.map(item => 
          item.id === itemId ? { ...item, completed: !item.completed } : item
        );
        const updatedNote = { ...note, listItems: updatedList, updatedAt: new Date().toISOString() };
        
        const uid = auth.currentUser?.uid;
        if (uid) {
          saveDocumentData('keep_notes', noteId, updatedNote);
        }
        return updatedNote;
      }
      return note;
    });
    setNotes(updated);
  };

  const filteredNotes = notes.filter(note => {
    const term = searchQuery.toLowerCase();
    return note.title.toLowerCase().includes(term) || note.content.toLowerCase().includes(term);
  });

  const pinnedNotes = filteredNotes.filter(n => n.isPinned);
  const unpinnedNotes = filteredNotes.filter(n => !n.isPinned);

  return (
    <div className="flex flex-col flex-1 h-full bg-zinc-950/15 text-white font-sans overflow-hidden">
      {/* Search Header */}
      <div className="p-4 border-b border-white/10 bg-zinc-950/35 flex items-center justify-between gap-3">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-yellow-500">Google Keep Notes</h2>
        
        <div className="relative">
          <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-white/40" />
          <input
            type="text"
            placeholder="Search notes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="bg-white/5 border border-white/10 rounded-lg pl-8 pr-4 py-1.5 text-xs text-white placeholder-white/30 focus:outline-none focus:border-white/20 w-48 sm:w-64"
          />
        </div>
      </div>

      <div className="flex-1 p-6 overflow-auto flex flex-col gap-6">
        {/* Creation panel */}
        <div className="w-full max-w-xl mx-auto bg-zinc-900/50 border border-white/10 rounded-xl shadow-xl overflow-hidden p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <input
              type="text"
              placeholder="Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="bg-transparent text-xs font-semibold text-white focus:outline-none placeholder-white/40 w-full"
            />
            <button
              type="button"
              onClick={() => setIsPinned(!isPinned)}
              className={`p-1.5 rounded-lg hover:bg-white/5 transition-colors cursor-pointer ${isPinned ? 'text-yellow-400' : 'text-white/40'}`}
              title="Pin note"
            >
              <Pin className="w-3.5 h-3.5" />
            </button>
          </div>

          {!isChecklistMode ? (
            <textarea
              placeholder="Take a note..."
              rows={3}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="bg-transparent text-xs text-white/80 focus:outline-none placeholder-white/30 resize-none leading-relaxed"
            />
          ) : (
            <div className="flex flex-col gap-2">
              {listItems.map(item => (
                <div key={item.id} className="flex items-center gap-2 text-xs">
                  <Square className="w-3.5 h-3.5 text-white/40 shrink-0" />
                  <span className="text-white/80">{item.text}</span>
                </div>
              ))}
              <div className="flex gap-2 items-center mt-1">
                <input
                  type="text"
                  placeholder="Add item"
                  value={checklistText}
                  onChange={(e) => setChecklistText(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddChecklistItem(); } }}
                  className="bg-transparent text-xs text-white placeholder-white/30 focus:outline-none flex-1 border-b border-white/10 pb-1"
                />
                <button
                  type="button"
                  onClick={handleAddChecklistItem}
                  className="px-2 py-0.5 bg-white/10 hover:bg-white/15 text-[10px] font-medium rounded cursor-pointer"
                >
                  Add
                </button>
              </div>
            </div>
          )}

          {/* Creation Toolbar options */}
          <div className="flex items-center justify-between border-t border-white/5 pt-3">
            <div className="flex gap-1">
              {/* Color selectors */}
              {[
                { bg: 'bg-zinc-900 border-white/10', name: 'Dark' },
                { bg: 'bg-red-950/40 border-red-500/20', name: 'Red' },
                { bg: 'bg-emerald-950/40 border-emerald-500/20', name: 'Green' },
                { bg: 'bg-amber-950/40 border-amber-500/20', name: 'Orange' },
                { bg: 'bg-indigo-950/40 border-indigo-500/20', name: 'Blue' }
              ].map(color => (
                <button
                  key={color.bg}
                  type="button"
                  onClick={() => setNoteColor(color.bg)}
                  className={`w-5 h-5 rounded-full border transition-transform cursor-pointer ${color.bg} ${
                    noteColor === color.bg ? 'scale-110 ring-2 ring-white/20' : 'opacity-70 hover:opacity-100'
                  }`}
                  title={color.name}
                />
              ))}

              <button
                type="button"
                onClick={() => setIsChecklistMode(!isChecklistMode)}
                className={`p-1.5 rounded-lg hover:bg-white/5 text-xs font-semibold ml-2 flex items-center gap-1 cursor-pointer ${
                  isChecklistMode ? 'text-blue-400 bg-white/5' : 'text-white/40'
                }`}
              >
                <CheckSquare className="w-3.5 h-3.5" />
                List
              </button>
            </div>

            <button
              onClick={handleCreateNote}
              className="py-1 px-3 bg-yellow-500 hover:bg-yellow-400 text-black font-semibold rounded-lg text-xs cursor-pointer shadow-md transition-all active:scale-95"
            >
              Add Note
            </button>
          </div>
        </div>

        {/* Display section */}
        {loading ? (
          <p className="text-center text-[11px] text-white/30">Syncing Keep Notes database...</p>
        ) : filteredNotes.length === 0 ? (
          <p className="text-center text-[11px] text-white/30 py-8">No notes found</p>
        ) : (
          <div className="flex flex-col gap-6">
            {/* Pinned section */}
            {pinnedNotes.length > 0 && (
              <div>
                <h3 className="text-[10px] text-white/40 font-bold uppercase tracking-widest mb-3">Pinned</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {pinnedNotes.map(note => (
                    <div
                      key={note.id}
                      className={`p-4 rounded-xl border flex flex-col justify-between group h-fit relative transition-all duration-200 hover:shadow-lg ${note.color}`}
                    >
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="text-xs font-bold text-white leading-tight">{note.title}</h4>
                          <button
                            onClick={(e) => handleTogglePin(note.id, e)}
                            className="text-yellow-400 p-1 hover:bg-white/10 rounded-md cursor-pointer"
                          >
                            <Pin className="w-3.5 h-3.5 fill-yellow-400" />
                          </button>
                        </div>
                        
                        {note.content && <p className="text-[11px] text-white/70 leading-relaxed whitespace-pre-wrap">{note.content}</p>}

                        {note.listItems && (
                          <div className="flex flex-col gap-1.5 mt-2">
                            {note.listItems.map(item => (
                              <div
                                key={item.id}
                                onClick={() => handleToggleChecklistCheckbox(note.id, item.id)}
                                className="flex items-center gap-2 cursor-pointer text-[11px] select-none text-white/80"
                              >
                                {item.completed ? (
                                  <CheckSquare className="w-3.5 h-3.5 text-yellow-400 shrink-0" />
                                ) : (
                                  <Square className="w-3.5 h-3.5 text-white/30 shrink-0" />
                                )}
                                <span className={item.completed ? 'line-through text-white/30' : ''}>{item.text}</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="flex justify-end gap-2 mt-4 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={(e) => handleDeleteNote(note.id, e)}
                          className="p-1 text-white/30 hover:text-red-400 hover:bg-white/10 rounded-md cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Unpinned section */}
            {unpinnedNotes.length > 0 && (
              <div>
                <h3 className="text-[10px] text-white/40 font-bold uppercase tracking-widest mb-3">Notes</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {unpinnedNotes.map(note => (
                    <div
                      key={note.id}
                      className={`p-4 rounded-xl border flex flex-col justify-between group h-fit relative transition-all duration-200 hover:shadow-lg ${note.color}`}
                    >
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="text-xs font-bold text-white leading-tight">{note.title}</h4>
                          <button
                            onClick={(e) => handleTogglePin(note.id, e)}
                            className="text-white/30 hover:text-yellow-400 p-1 hover:bg-white/10 rounded-md cursor-pointer"
                          >
                            <Pin className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        
                        {note.content && <p className="text-[11px] text-white/70 leading-relaxed whitespace-pre-wrap">{note.content}</p>}

                        {note.listItems && (
                          <div className="flex flex-col gap-1.5 mt-2">
                            {note.listItems.map(item => (
                              <div
                                key={item.id}
                                onClick={() => handleToggleChecklistCheckbox(note.id, item.id)}
                                className="flex items-center gap-2 cursor-pointer text-[11px] select-none text-white/80"
                              >
                                {item.completed ? (
                                  <CheckSquare className="w-3.5 h-3.5 text-yellow-400 shrink-0" />
                                ) : (
                                  <Square className="w-3.5 h-3.5 text-white/30 shrink-0" />
                                )}
                                <span className={item.completed ? 'line-through text-white/30' : ''}>{item.text}</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="flex justify-end gap-2 mt-4 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={(e) => handleDeleteNote(note.id, e)}
                          className="p-1 text-white/30 hover:text-red-400 hover:bg-white/10 rounded-md cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
