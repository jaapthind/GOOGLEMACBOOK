import React, { useState, useEffect } from 'react';
import { Search, Heart, Eye, ZoomIn, Calendar, Trash2, RefreshCw, Image as ImageIcon } from 'lucide-react';
import { useGoogleAuth } from '../../context/GoogleAuthContext';
import { SyncGate } from './SyncGate';

interface PhotoItem {
  id: string;
  url: string;
  title: string;
  category: string;
  date: string;
  isFavorite: boolean;
}

export const Photos: React.FC = () => {
  const { accessToken } = useGoogleAuth();
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPhoto, setSelectedPhoto] = useState<PhotoItem | null>(null);
  const [photos, setPhotos] = useState<PhotoItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [usingRealPhotos, setUsingRealPhotos] = useState(false);

  const defaultPhotos: PhotoItem[] = [
    {
      id: '1',
      url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80',
      title: 'Ocean Sunset Bliss',
      category: 'Nature',
      date: '2026-06-15',
      isFavorite: true,
    },
    {
      id: '2',
      url: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=800&q=80',
      title: 'Foggy Forest Mountain',
      category: 'Nature',
      date: '2026-06-12',
      isFavorite: false,
    },
    {
      id: '3',
      url: 'https://images.unsplash.com/photo-1449034446853-66c86144b0ad?auto=format&fit=crop&w=800&q=80',
      title: 'Golden Gate Architecture',
      category: 'Cities',
      date: '2026-05-20',
      isFavorite: true,
    },
    {
      id: '4',
      url: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=800&q=80',
      title: 'Glass City Skyscrapers',
      category: 'Cities',
      date: '2026-05-18',
      isFavorite: false,
    },
    {
      id: '5',
      url: 'https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&w=800&q=80',
      title: 'Fluid Neon Abstract',
      category: 'Abstract',
      date: '2026-04-10',
      isFavorite: false,
    },
    {
      id: '6',
      url: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?auto=format&fit=crop&w=800&q=80',
      title: 'Minimalist Monochrome Geometry',
      category: 'Abstract',
      date: '2026-03-24',
      isFavorite: true,
    },
  ];

  const fetchGooglePhotos = async () => {
    if (!accessToken) return;
    setLoading(true);
    try {
      const res = await fetch('https://photoslibrary.googleapis.com/v1/mediaItems?pageSize=24', {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      
      if (res.ok) {
        const data = await res.json();
        if (data.mediaItems && data.mediaItems.length > 0) {
          const mapped: PhotoItem[] = data.mediaItems.map((item: any) => ({
            id: item.id,
            url: item.baseUrl || '',
            title: item.filename || 'Untitled Photo',
            category: 'Google Photos',
            date: item.mediaMetadata?.creationTime 
              ? new Date(item.mediaMetadata.creationTime).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })
              : 'Unknown Date',
            isFavorite: false,
          }));
          setPhotos(mapped);
          setUsingRealPhotos(true);
        } else {
          setPhotos(defaultPhotos);
          setUsingRealPhotos(false);
        }
      } else {
        // Fall back gracefully to high res defaults if Photos API needs activation
        setPhotos(defaultPhotos);
        setUsingRealPhotos(false);
      }
    } catch (e) {
      console.error('Error listing Google Photos:', e);
      setPhotos(defaultPhotos);
      setUsingRealPhotos(false);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (accessToken) {
      fetchGooglePhotos();
    }
  }, [accessToken]);

  const toggleFavorite = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setPhotos(prev => prev.map(p => p.id === id ? { ...p, isFavorite: !p.isFavorite } : p));
    if (selectedPhoto && selectedPhoto.id === id) {
      setSelectedPhoto(prev => prev ? { ...prev, isFavorite: !prev.isFavorite } : null);
    }
  };

  const deletePhoto = (id: string, title: string, e: React.MouseEvent) => {
    e.stopPropagation();

    // MANDATORY confirmation dialog
    const confirmed = window.confirm(`Are you sure you want to delete "${title}"?`);
    if (!confirmed) return;

    setPhotos(prev => prev.filter(p => p.id !== id));
    if (selectedPhoto && selectedPhoto.id === id) {
      setSelectedPhoto(null);
    }
  };

  const filteredPhotos = photos.filter(photo => {
    const matchesCategory = activeCategory === 'All' || photo.category === activeCategory || usingRealPhotos;
    const matchesSearch = photo.title.toLowerCase().includes(searchQuery.toLowerCase()) || photo.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <SyncGate
      appName="Google Photos"
      description="Fetch your live Google Photos Library and stream high-res images, organized chronologically with deep zooming grids."
      brandColor="blue"
      icon={<ImageIcon className="w-8 h-8 text-blue-500" />}
    >
      <div className="flex flex-col flex-1 h-full bg-zinc-950/10 text-white font-sans overflow-hidden">
        {/* Top Menu Bar */}
        <div className="p-4 border-b border-white/10 bg-zinc-950/30 flex flex-wrap items-center justify-between gap-3">
          {/* Category filters */}
          <div className="flex items-center gap-2">
            {!usingRealPhotos ? (
              <div className="flex gap-1.5 overflow-x-auto text-xs font-medium">
                {['All', 'Nature', 'Cities', 'Abstract'].map(cat => (
                  <button
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    className={`px-3.5 py-1.5 rounded-lg transition-colors cursor-pointer ${
                      activeCategory === cat ? 'bg-blue-600 text-white shadow-md' : 'text-white/60 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            ) : (
              <span className="text-xs bg-blue-500/10 border border-blue-500/20 text-blue-400 px-3 py-1 rounded-full font-semibold">
                Live Google Photos Stream
              </span>
            )}

            <button
              onClick={fetchGooglePhotos}
              disabled={loading}
              className="p-1.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-white/70 hover:text-white transition-all disabled:opacity-50"
              title="Refresh Photos"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>

          {/* Search */}
          <div className="relative w-full max-w-xs sm:w-auto">
            <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-white/40" />
            <input
              type="text"
              placeholder="Search photo titles..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full sm:w-56 bg-white/5 border border-white/10 rounded-lg pl-8 pr-4 py-1.5 text-xs text-white placeholder-white/30 focus:outline-none focus:border-white/20"
            />
          </div>
        </div>

        {/* Grid Display */}
        <div className="flex-1 p-6 overflow-auto">
          {loading && photos.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-white/30 py-8 gap-2">
              <RefreshCw className="w-6 h-6 animate-spin opacity-50" />
              <p className="text-xs">Streaming Media Items...</p>
            </div>
          ) : filteredPhotos.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-white/30">
              <Search className="w-10 h-10 mb-2 opacity-30" />
              <p className="text-xs">No photos match your query</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6">
              {filteredPhotos.map(photo => (
                <div
                  key={photo.id}
                  onClick={() => setSelectedPhoto(photo)}
                  className="group relative rounded-xl overflow-hidden bg-white/5 border border-white/10 shadow-lg cursor-pointer transition-all duration-300 hover:shadow-2xl hover:border-white/25 hover:scale-[1.02]"
                >
                  {/* Photo container */}
                  <div className="aspect-[4/3] w-full overflow-hidden relative">
                    <img
                      src={photo.url}
                      alt={photo.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    {/* Subtle dark gradient overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4" />
                  </div>

                  {/* Info panel */}
                  <div className="p-3 bg-zinc-950/40 border-t border-white/5 flex items-center justify-between">
                    <div className="truncate max-w-[70%]">
                      <h3 className="text-xs font-semibold text-white truncate">{photo.title}</h3>
                      <p className="text-[10px] text-white/40 mt-0.5">{photo.category}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={(e) => toggleFavorite(photo.id, e)}
                        className="p-1 hover:bg-white/10 rounded-md text-white/40 hover:text-red-400 transition-colors"
                      >
                        <Heart className={`w-3.5 h-3.5 ${photo.isFavorite ? 'fill-red-500 text-red-500' : ''}`} />
                      </button>
                      <button
                        onClick={(e) => deletePhoto(photo.id, photo.title, e)}
                        className="p-1 hover:bg-white/10 rounded-md text-white/40 hover:text-red-400 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Photo Lightbox */}
        {selectedPhoto && (
          <div
            onClick={() => setSelectedPhoto(null)}
            className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-4 cursor-zoom-out animate-fade-in"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative bg-zinc-900 border border-white/15 rounded-2xl w-full max-w-4xl max-h-[85vh] shadow-2xl overflow-hidden flex flex-col cursor-default"
            >
              <div className="flex-1 bg-black flex items-center justify-center relative overflow-hidden">
                <img
                  src={selectedPhoto.url}
                  alt={selectedPhoto.title}
                  referrerPolicy="no-referrer"
                  className="max-w-full max-h-[60vh] object-contain"
                />
                <button
                  onClick={() => setSelectedPhoto(null)}
                  className="absolute top-4 right-4 bg-black/60 text-white rounded-full p-1.5 hover:bg-black/80 cursor-pointer text-sm"
                >
                  ×
                </button>
              </div>

              <div className="p-5 bg-zinc-950 border-t border-white/10 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-white">{selectedPhoto.title}</h3>
                  <div className="flex items-center gap-3 mt-1.5 text-xs text-white/40">
                    <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {selectedPhoto.date}</span>
                    <span className="bg-white/10 px-2 py-0.5 rounded-full text-[10px]">{selectedPhoto.category}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={(e) => toggleFavorite(selectedPhoto.id, e)}
                    className={`px-3 py-1.5 border border-white/10 rounded-lg text-xs font-medium flex items-center gap-1.5 cursor-pointer hover:bg-white/5 transition-colors ${
                      selectedPhoto.isFavorite ? 'text-red-400 border-red-500/20 bg-red-500/5' : 'text-white/60'
                    }`}
                  >
                    <Heart className={`w-3.5 h-3.5 ${selectedPhoto.isFavorite ? 'fill-red-500 text-red-500' : ''}`} />
                    {selectedPhoto.isFavorite ? 'Favorited' : 'Favorite'}
                  </button>
                  <a
                    href={selectedPhoto.url}
                    target="_blank"
                    rel="noreferrer"
                    className="px-4 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-medium flex items-center gap-1 cursor-pointer shadow-lg"
                  >
                    <ZoomIn className="w-3.5 h-3.5" /> High Res
                  </a>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </SyncGate>
  );
};
