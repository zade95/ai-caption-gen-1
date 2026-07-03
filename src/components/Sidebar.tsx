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
    <aside className="w-64 h-full bg-slate-50 dark:bg-[#131313] border-r border-slate-200 dark:border-[#424656]/30 flex flex-col p-6 z-20 transition-all duration-300">
      
      {/* Network Status banner */}
      <div className="mb-6 flex items-center justify-between p-2 rounded bg-slate-100 dark:bg-[#1c1b1b] border border-slate-200 dark:border-[#353534]">
        <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500 dark:text-slate-400">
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
        <span className="font-sans text-[11px] font-bold text-slate-400 dark:text-[#c3c6d8]/50 uppercase tracking-widest block mb-1">
          PRESETS
        </span>
        <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-200 font-sans">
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
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-all duration-200 relative group text-left ${
                isActive
                  ? "bg-slate-200/60 dark:bg-slate-900 text-blue-600 dark:text-blue-400 border border-slate-200 dark:border-blue-500/20 font-semibold"
                  : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-[#1c1b1b] hover:text-slate-900 dark:hover:text-slate-200"
              }`}
            >
              {isActive && (
                <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 bg-blue-600 dark:bg-blue-400 rounded-r-full" />
              )}
              <Icon className={`w-4 h-4 ${isActive ? "text-blue-600 dark:text-blue-400" : "text-slate-400 group-hover:text-slate-500 dark:group-hover:text-slate-300"}`} />
              <span className="truncate">{preset.label}</span>
            </button>
          );
        })}
      </nav>

      <button
        onClick={onNewVibeClick}
        className="mt-auto border border-slate-300 dark:border-[#424656] text-slate-600 dark:text-slate-400 w-full py-2.5 rounded-lg flex items-center justify-center gap-2 hover:bg-slate-100 dark:hover:bg-[#1c1b1b] hover:text-slate-900 dark:hover:text-slate-200 transition-all text-xs font-semibold uppercase tracking-wider"
      >
        <Plus className="w-4 h-4" />
        <span>New Vibe</span>
      </button>
    </aside>
  );
}
