import React from "react";
import { History, Sparkles, Cpu, AlignLeft, Briefcase, Plus, Wifi, WifiOff } from "lucide-react";

interface SidebarProps {
  activePreset: string;
  setActivePreset: (preset: string) => void;
  onNewVibeClick: () => void;
  isOnline: boolean;
}

export default function Sidebar({
  activePreset,
  setActivePreset,
  onNewVibeClick,
  isOnline
}: SidebarProps) {
  const presets = [
    { id: "recent", label: "Recent Activity", icon: History },
    { id: "vintage", label: "Vintage Archive", icon: Sparkles },
    { id: "cybernetic", label: "Cybernetic", icon: Cpu },
    { id: "minimalist", label: "Minimalist", icon: AlignLeft },
    { id: "editorial", label: "Editorial", icon: Briefcase }
  ];

  return (
    <aside className="w-64 h-full bg-lum-surface border-r border-lum-border flex flex-col p-6 z-20 transition-all duration-300">
      
      {/* Network Status banner */}
      <div className="mb-6 flex items-center justify-between p-2 rounded bg-lum-surface-high border border-lum-border">
        <span className="text-[10px] uppercase font-bold tracking-wider text-lum-muted">
          Engine Mode
        </span>
        <div className="flex items-center gap-1">
          {isOnline ? (
            <>
              <Wifi className="w-3.5 h-3.5 text-emerald-500" />
              <span className="text-[10px] font-bold text-emerald-500 uppercase">Cloud</span>
            </>
          ) : (
            <>
              <WifiOff className="w-3.5 h-3.5 text-amber-500" />
              <span className="text-[10px] font-bold text-amber-500 uppercase">Local</span>
            </>
          )}
        </div>
      </div>

      <div className="mb-6 px-1">
        <span className="font-sans text-[11px] font-bold text-lum-muted uppercase tracking-widest block mb-1">
          PRESETS
        </span>
        <h2 className="text-sm font-semibold text-lum-text font-sans">
          Style History
        </h2>
      </div>

      <nav className="flex-1 space-y-1.5 overflow-y-auto pr-1">
        {presets.map((preset) => {
          const Icon = preset.icon;
          const isActive = activePreset === preset.id;
          return (
            <button
              key={preset.id}
              onClick={() => setActivePreset(preset.id)}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-semibold transition-all duration-200 relative group text-left ${
                isActive
                  ? "bg-lum-primary/5 text-lum-primary border border-lum-primary/20 font-bold"
                  : "text-lum-muted hover:bg-lum-surface-high hover:text-lum-text"
              }`}
            >
              {isActive && (
                <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 bg-lum-primary rounded-r-full" />
              )}
              <Icon className={`w-4 h-4 ${isActive ? "text-lum-primary" : "text-lum-muted group-hover:text-lum-text"}`} />
              <span className="truncate">{preset.label}</span>
            </button>
          );
        })}
      </nav>

      <button
        onClick={onNewVibeClick}
        className="mt-auto border border-lum-border text-lum-text w-full py-2.5 rounded-lg flex items-center justify-center gap-2 bg-lum-surface hover:bg-lum-surface-high hover:text-lum-text transition-all text-xs font-bold uppercase tracking-wider shadow-sm"
      >
        <Plus className="w-4 h-4" />
        <span>New Vibe</span>
      </button>
    </aside>
  );
}
