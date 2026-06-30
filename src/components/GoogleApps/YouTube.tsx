import React, { useState, useEffect } from 'react';
import { Search, Tv, RefreshCw, Play } from 'lucide-react';
import { useGoogleAuth } from '../../context/GoogleAuthContext';
import { SyncGate } from './SyncGate';

interface RealVideoItem {
  id: string;
  title: string;
  channel: string;
  thumbnail: string;
  publishedAt: string;
}

export const YouTube: React.FC = () => {
  const { accessToken } = useGoogleAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedVideo, setSelectedVideo] = useState<RealVideoItem>({
    id: 'jfKfPfyJRdk',
    title: 'Lofi Girl - Chill Beats for Studying/Relaxing',
    channel: 'Lofi Girl',
    thumbnail: 'https://images.unsplash.com/photo-1518495973542-4542c06a5843?auto=format&fit=crop&w=400&q=80',
    publishedAt: '',
  });
  const [videos, setVideos] = useState<RealVideoItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchTrendingVideos = async () => {
    if (!accessToken) return;
    setLoading(true);
    try {
      // Fetch popular trending videos in US
      const res = await fetch(
        'https://www.googleapis.com/youtube/v3/videos?part=snippet&chart=mostPopular&maxResults=15&regionCode=US',
        {
          headers: { Authorization: `Bearer ${accessToken}` },
        }
      );
      const data = await res.json();

      if (data.items && data.items.length > 0) {
        const mapped: RealVideoItem[] = data.items.map((item: any) => ({
          id: item.id,
          title: item.snippet?.title || 'Untitled Video',
          channel: item.snippet?.channelTitle || 'Unknown Channel',
          thumbnail: item.snippet?.thumbnails?.medium?.url || item.snippet?.thumbnails?.high?.url || '',
          publishedAt: item.snippet?.publishedAt ? new Date(item.snippet.publishedAt).toLocaleDateString() : '',
        }));
        setVideos(mapped);
        
        // Auto-select first trending video
        if (mapped.length > 0) {
          setSelectedVideo(mapped[0]);
        }
      }
    } catch (e) {
      console.error('Error fetching popular YouTube videos:', e);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim() || !accessToken) return;

    setLoading(true);
    try {
      const res = await fetch(
        `https://www.googleapis.com/youtube/v3/search?part=snippet&maxResults=15&q=${encodeURIComponent(searchQuery)}&type=video`,
        {
          headers: { Authorization: `Bearer ${accessToken}` },
        }
      );
      const data = await res.json();

      if (data.items && data.items.length > 0) {
        const mapped: RealVideoItem[] = data.items
          .filter((item: any) => item.id?.videoId)
          .map((item: any) => ({
            id: item.id.videoId,
            title: item.snippet?.title || 'Untitled Video',
            channel: item.snippet?.channelTitle || 'Unknown Channel',
            thumbnail: item.snippet?.thumbnails?.medium?.url || item.snippet?.thumbnails?.high?.url || '',
            publishedAt: item.snippet?.publishedAt ? new Date(item.snippet.publishedAt).toLocaleDateString() : '',
          }));
        setVideos(mapped);
        
        if (mapped.length > 0) {
          setSelectedVideo(mapped[0]);
        }
      }
    } catch (e) {
      console.error('Error searching YouTube videos:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (accessToken) {
      fetchTrendingVideos();
    }
  }, [accessToken]);

  const embedUrl = `https://www.youtube.com/embed/${selectedVideo.id}?autoplay=1&rel=0`;

  return (
    <SyncGate
      appName="YouTube"
      description="Connect your real YouTube channel, search for live broadcasts, retrieve current global trends, and stream video content in our translucent home-theater app."
      brandColor="red"
      icon={<Tv className="w-8 h-8 text-red-500" />}
    >
      <div className="flex flex-col flex-1 h-full bg-zinc-950/15 text-white font-sans overflow-hidden">
        {/* Search Header */}
        <div className="p-4 border-b border-white/10 bg-zinc-950/35 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Tv className="w-5 h-5 text-red-500" />
            <h2 className="text-xs font-semibold uppercase tracking-wider text-red-500">YouTube Player</h2>
          </div>

          <form onSubmit={handleSearch} className="relative w-full max-w-xs sm:w-auto flex gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-white/40" />
              <input
                type="text"
                placeholder="Search live YouTube videos..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-white/5 border border-white/10 rounded-lg pl-8 pr-4 py-1.5 text-xs text-white placeholder-white/30 focus:outline-none focus:border-white/20 w-44 sm:w-56"
              />
            </div>
            <button type="submit" className="px-3 py-1.5 bg-red-600 hover:bg-red-500 text-white text-xs font-semibold rounded-lg shadow-lg cursor-pointer transition-colors shrink-0">
              Search
            </button>
            <button
              type="button"
              onClick={fetchTrendingVideos}
              className="p-1.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-white/70 hover:text-white transition-all disabled:opacity-50 shrink-0"
              title="Trending Videos"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </form>
        </div>

        <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
          {/* Main Cinema Player */}
          <div className="flex-1 p-5 flex flex-col gap-4 overflow-auto bg-zinc-950/5">
            <div className="aspect-video w-full bg-black rounded-2xl overflow-hidden border border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.6)] relative">
              <iframe
                title="YouTube Player"
                src={embedUrl}
                className="w-full h-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
            <div className="px-1">
              <h1 className="text-sm font-semibold leading-relaxed text-white">
                {selectedVideo.title}
              </h1>
              <p className="text-[11px] text-white/40 mt-1">
                Channel: <span className="text-red-400 font-medium">{selectedVideo.channel}</span> {selectedVideo.publishedAt ? `• Published ${selectedVideo.publishedAt}` : ''}
              </p>
            </div>
          </div>

          {/* Video Recommendations side queue */}
          <div className="w-full md:w-80 border-t md:border-t-0 md:border-l border-white/10 bg-zinc-950/20 p-4 overflow-auto flex flex-col gap-3">
            <div className="text-[10px] text-white/40 font-bold uppercase tracking-widest pb-1 border-b border-white/5 mb-1">
              {searchQuery ? `Results for "${searchQuery}"` : 'Popular Recommendations'}
            </div>

            <div className="flex flex-col gap-3">
              {loading && videos.length === 0 ? (
                <div className="h-48 flex items-center justify-center text-white/35 text-xs gap-1.5">
                  <RefreshCw className="w-4.5 h-4.5 animate-spin opacity-50" />
                  <span>Loading videos...</span>
                </div>
              ) : videos.length === 0 ? (
                <p className="text-center text-xs text-white/40 py-8">No videos found.</p>
              ) : (
                videos.map(video => (
                  <div
                    key={video.id}
                    onClick={() => setSelectedVideo(video)}
                    className={`flex gap-3 p-2 rounded-xl cursor-pointer hover:bg-white/5 transition-all border ${
                      selectedVideo.id === video.id ? 'border-red-500/25 bg-red-500/5' : 'border-transparent'
                    }`}
                  >
                    <div className="w-24 aspect-video rounded-lg overflow-hidden shrink-0 relative bg-zinc-950 shadow-inner">
                      <img
                        src={video.thumbnail}
                        alt={video.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex flex-col justify-center overflow-hidden">
                      <h3 className="text-[11px] font-semibold text-white line-clamp-2 leading-tight hover:text-red-400">
                        {video.title}
                      </h3>
                      <p className="text-[9px] text-white/50 mt-1 truncate">{video.channel}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </SyncGate>
  );
};
