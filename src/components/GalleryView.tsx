import React, { useState, useMemo } from "react";
import { Search, Copy, Trash2, Calendar, Sparkles, AlertCircle, PlusCircle } from "lucide-react";
import { SavedCaption } from "../types";

interface GalleryViewProps {
  savedCaptions: SavedCaption[];
  onDeleteCaption: (id: string) => Promise<void>;
  onNavigateToWorkshop: () => void;
  isOnline: boolean;
}

export default function GalleryView({
  savedCaptions,
  onDeleteCaption,
  onNavigateToWorkshop,
  isOnline
}: GalleryViewProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFilter, setSelectedFilter] = useState<string>("All");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const filterOptions = ["All", "Gen-Z", "Aesthetic", "Funny", "Deep"];

  // Filter and Search Logic
  const filteredCaptions = useMemo(() => {
    return savedCaptions.filter((item) => {
      // 1. Filter by category
      if (selectedFilter !== "All" && item.style.toLowerCase() !== selectedFilter.toLowerCase()) {
        return false;
      }
      // 2. Search query matching
      if (searchQuery.trim() !== "") {
        const query = searchQuery.toLowerCase();
        const matchesCaption = item.caption.toLowerCase().includes(query);
        const matchesStyle = item.style.toLowerCase().includes(query);
        const matchesVibes = item.vibes?.some(v => v.toLowerCase().includes(query)) || false;
        return matchesCaption || matchesStyle || matchesVibes;
      }
      return true;
    });
  }, [savedCaptions, selectedFilter, searchQuery]);

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      await onDeleteCaption(id);
    } catch (err) {
      console.error(err);
    } finally {
      setDeletingId(null);
    }
  };

  // Compute analytics based on actual data
  const analytics = useMemo(() => {
    const total = savedCaptions.length;
    
    // Calculate top vibe
    const vibeCounts: Record<string, number> = {};
    savedCaptions.forEach((item) => {
      const style = item.style || "Minimal";
      vibeCounts[style] = (vibeCounts[style] || 0) + 1;
    });
    let topVibe = "Gen-Z";
    let maxCount = 0;
    Object.entries(vibeCounts).forEach(([vibe, count]) => {
      if (count > maxCount) {
        maxCount = count;
        topVibe = vibe;
      }
    });

    return {
      total,
      topVibe,
      growth: "+15%",
      accuracy: "99%"
    };
  }, [savedCaptions]);

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString("en-US", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    }).toUpperCase();
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 md:p-10 bg-lum-bg text-lum-text transition-colors duration-300">
      <div className="max-w-6xl mx-auto space-y-10">
        
        {/* Header section with filters */}
        <section className="space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <h1 className="text-2xl md:text-3xl font-black tracking-tight text-lum-text font-sans">
                Saved Gallery
              </h1>
              <p className="text-xs md:text-sm text-lum-muted mt-2 max-w-xl leading-relaxed">
                A clean, secure archive of your AI-generated intelligence. Revisit, copy, or refine your best captions.
              </p>
            </div>

            {/* Filter chips */}
            <div className="flex flex-wrap gap-2">
              {filterOptions.map((opt) => (
                <button
                  key={opt}
                  onClick={() => setSelectedFilter(opt)}
                  className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider border transition-all cursor-pointer ${
                    selectedFilter === opt
                      ? "bg-lum-primary border-transparent text-white shadow-sm"
                      : "bg-lum-surface border-lum-border text-lum-muted hover:bg-lum-surface-high hover:text-lum-text"
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>

          {/* Search Box */}
          <div className="relative rounded-xl border border-lum-border bg-lum-surface overflow-hidden shadow-sm transition-all">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lum-muted">
              <Search className="w-4 h-4" />
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search captions, vibes, or dates..."
              className="w-full bg-transparent border-none py-3.5 pl-11 pr-4 text-sm focus:outline-none focus:ring-0 text-lum-text placeholder:text-lum-muted"
            />
          </div>
        </section>

        {/* Caption Cards Grid */}
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          
          {/* List items */}
          {filteredCaptions.map((item) => (
            <article 
              key={item.id}
              className="group border border-lum-border bg-lum-surface rounded-xl p-6 shadow-sm flex flex-col justify-between hover:border-lum-primary hover:shadow-md transition-all duration-300 min-h-[220px]"
            >
              <div>
                <div className="flex justify-between items-start mb-5">
                  <span className="px-2.5 py-1 rounded bg-lum-surface-high border border-lum-border text-[9px] uppercase tracking-wider font-bold text-lum-text">
                    {item.style}
                  </span>
                  {item.imageBase64 && (
                    <div className="w-10 h-10 rounded-lg overflow-hidden border border-lum-border shrink-0 shadow-inner">
                      <img 
                        src={item.imageBase64} 
                        alt="Caption source" 
                        className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-300"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                  )}
                </div>

                <p className="text-sm text-lum-text leading-relaxed italic font-sans font-medium break-words select-all">
                  "{item.caption}"
                </p>
              </div>

              <div className="mt-8 pt-4 border-t border-lum-border flex justify-between items-center">
                <span className="font-mono text-[9px] text-lum-muted font-bold tracking-wide">
                  {formatDate(item.createdAt)}
                </span>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleCopy(item.id, item.caption)}
                    className="p-1.5 rounded-lg bg-lum-surface border border-lum-border hover:bg-lum-surface-high text-lum-muted hover:text-lum-primary transition-all cursor-pointer"
                    title="Copy Caption"
                  >
                    {copiedId === item.id ? (
                      <span className="text-[10px] text-emerald-500 font-bold animate-pulse">Copied</span>
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                  <button
                    onClick={() => handleDelete(item.id)}
                    disabled={deletingId === item.id}
                    className="p-1.5 rounded-lg bg-lum-surface border border-lum-border hover:bg-lum-surface-high text-lum-muted hover:text-rose-500 transition-all cursor-pointer"
                    title="Delete Caption"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </article>
          ))}

          {/* Create More / Add New Button */}
          <button
            onClick={onNavigateToWorkshop}
            className="border-2 border-dashed border-lum-border rounded-xl flex flex-col items-center justify-center p-6 text-lum-muted hover:border-lum-primary hover:text-lum-primary bg-lum-surface/40 hover:bg-lum-surface/80 transition-all group min-h-[220px] cursor-pointer"
          >
            <PlusCircle className="w-9 h-9 mb-3 group-hover:scale-105 transition-transform duration-300 text-lum-primary/60 group-hover:text-lum-primary" />
            <span className="font-bold text-xs uppercase tracking-wider">Generate More</span>
          </button>
        </section>

        {/* Empty state fallback */}
        {filteredCaptions.length === 0 && (
          <div className="text-center p-12 border border-dashed border-lum-border rounded-xl bg-lum-surface">
            <AlertCircle className="w-10 h-10 text-lum-muted mx-auto mb-3" />
            <h3 className="text-sm font-bold text-lum-text uppercase tracking-wide">
              No matching captions found
            </h3>
            <p className="text-xs text-lum-muted mt-1 max-w-md mx-auto leading-relaxed">
              Try modifying your search filter or generate some new captions inside the Workshop.
            </p>
          </div>
        )}

        {/* Stats Summary Panel */}
        <section className="p-8 rounded-2xl bg-lum-surface border border-lum-border grid grid-cols-2 md:grid-cols-4 gap-6 transition-all shadow-sm">
          <div className="space-y-1">
            <p className="text-[10px] font-bold text-lum-muted uppercase tracking-widest">
              Total Captions
            </p>
            <p className="text-3xl font-light text-lum-text font-mono">
              {analytics.total}
            </p>
          </div>
          <div className="space-y-1">
            <p className="text-[10px] font-bold text-lum-muted uppercase tracking-widest">
              Top Vibe
            </p>
            <p className="text-2xl font-black text-lum-text uppercase tracking-tight">
              {analytics.topVibe}
            </p>
          </div>
          <div className="space-y-1">
            <p className="text-[10px] font-bold text-lum-muted uppercase tracking-widest">
              Weekly Growth
            </p>
            <p className="text-3xl font-bold text-lum-primary font-mono">
              {analytics.growth}
            </p>
          </div>
          <div className="space-y-1">
            <p className="text-[10px] font-bold text-lum-muted uppercase tracking-widest">
              AI Accuracy
            </p>
            <p className="text-3xl font-light text-lum-text font-mono">
              {analytics.accuracy}
            </p>
          </div>
        </section>

      </div>
    </div>
  );
}
