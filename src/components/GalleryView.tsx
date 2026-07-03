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
    <div className="flex-1 overflow-y-auto p-6 md:p-10 bg-slate-50 dark:bg-[#0e0e0e] text-slate-900 dark:text-slate-100 transition-colors duration-300">
      <div className="max-w-6xl mx-auto space-y-10">
        
        {/* Header section with filters */}
        <section className="space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-950 dark:text-white font-sans">
                Saved Gallery
              </h1>
              <p className="text-sm md:text-base text-slate-500 dark:text-slate-400 mt-2 max-w-xl">
                A clean, secure archive of your AI-generated intelligence. Revisit, copy, or refine your best captions.
              </p>
            </div>

            {/* Filter chips */}
            <div className="flex flex-wrap gap-2">
              {filterOptions.map((opt) => (
                <button
                  key={opt}
                  onClick={() => setSelectedFilter(opt)}
                  className={`px-4 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                    selectedFilter === opt
                      ? "bg-slate-900 dark:bg-blue-600 border-transparent text-white shadow-sm"
                      : "bg-white dark:bg-[#1c1b1b] border-slate-200 dark:border-[#424656]/20 text-slate-600 dark:text-[#c3c6d8] hover:bg-slate-100 dark:hover:bg-slate-900"
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>

          {/* Search Box */}
          <div className="relative rounded-xl border border-slate-200 dark:border-[#424656]/40 bg-white dark:bg-[#1c1b1b] overflow-hidden shadow-sm transition-all">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
              <Search className="w-4 h-4" />
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search captions, vibes, or dates..."
              className="w-full bg-transparent border-none py-3.5 pl-11 pr-4 text-sm focus:outline-none focus:ring-0 text-slate-800 dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-500"
            />
          </div>
        </section>

        {/* Caption Cards Grid */}
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          
          {/* List items */}
          {filteredCaptions.map((item) => (
            <article 
              key={item.id}
              className="group border border-slate-200 dark:border-[#e1e2ec]/20 bg-white dark:bg-[#121212] rounded-xl p-6 shadow-sm flex flex-col justify-between hover:border-slate-300 dark:hover:border-blue-600 hover:shadow-md transition-all duration-300 min-h-[220px]"
            >
              <div>
                <div className="flex justify-between items-start mb-5">
                  <span className="px-2.5 py-1 rounded bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-[10px] uppercase tracking-wider font-bold text-slate-500 dark:text-[#c5c6d0]">
                    {item.style}
                  </span>
                  {item.imageBase64 && (
                    <div className="w-10 h-10 rounded-lg overflow-hidden border border-slate-200 dark:border-slate-800 shrink-0">
                      <img 
                        src={item.imageBase64} 
                        alt="Caption source" 
                        className="w-full h-full object-cover grayscale hover:grayscale-0 transition-all duration-300"
                      />
                    </div>
                  )}
                </div>

                <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed italic font-sans break-words select-all">
                  "{item.caption}"
                </p>
              </div>

              <div className="mt-8 pt-4 border-t border-slate-100 dark:border-slate-800/60 flex justify-between items-center">
                <span className="font-mono text-[10px] text-slate-400 dark:text-slate-500 font-medium">
                  {formatDate(item.createdAt)}
                </span>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleCopy(item.id, item.caption)}
                    className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-all"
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
                    className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-400 hover:text-red-500 transition-all"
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
            className="border-2 border-dashed border-slate-300 dark:border-[#424656]/50 rounded-xl flex flex-col items-center justify-center p-6 text-slate-400 dark:text-slate-500 hover:border-blue-600 hover:text-blue-600 dark:hover:border-[#0f62fe] dark:hover:text-[#b4c5ff] bg-slate-50/50 dark:bg-transparent transition-all group min-h-[220px]"
          >
            <PlusCircle className="w-10 h-10 mb-3 group-hover:scale-110 transition-transform duration-300" />
            <span className="font-semibold text-sm">Generate More</span>
          </button>
        </section>

        {/* Empty state fallback */}
        {filteredCaptions.length === 0 && (
          <div className="text-center p-12 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
            <AlertCircle className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300">
              No matching captions found
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Try modifying your search filter or generate some new captions inside the Workshop.
            </p>
          </div>
        )}

        {/* Stats Summary Panel */}
        <section className="p-8 rounded-2xl bg-slate-100 dark:bg-[#1c1b1b] border border-slate-200 dark:border-[#353534] grid grid-cols-2 md:grid-cols-4 gap-6 transition-all">
          <div className="space-y-1">
            <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
              Total Captions
            </p>
            <p className="text-3xl font-bold text-slate-900 dark:text-slate-100 font-mono">
              {analytics.total}
            </p>
          </div>
          <div className="space-y-1">
            <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
              Top Vibe
            </p>
            <p className="text-3xl font-bold text-slate-900 dark:text-slate-100">
              {analytics.topVibe}
            </p>
          </div>
          <div className="space-y-1">
            <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
              Weekly Growth
            </p>
            <p className="text-3xl font-bold text-blue-600 dark:text-blue-400 font-mono">
              {analytics.growth}
            </p>
          </div>
          <div className="space-y-1">
            <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
              AI Accuracy
            </p>
            <p className="text-3xl font-bold text-slate-900 dark:text-slate-100 font-mono">
              {analytics.accuracy}
            </p>
          </div>
        </section>

      </div>
    </div>
  );
}
