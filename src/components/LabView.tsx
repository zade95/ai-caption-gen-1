import React from "react";
import { Sliders, PersonStanding, CreditCard, RefreshCw, LogOut, Info, Sparkles, Server } from "lucide-react";
import { BrandSliders, UserProfile } from "../types";

interface LabViewProps {
  sliders: BrandSliders;
  setSliders: (sliders: BrandSliders) => void;
  personalContext: string;
  setPersonalContext: (context: string) => void;
  user: UserProfile | null;
  onSignOut: () => void;
  onResetPresets: () => void;
  savedCaptionsCount: number;
}

export default function LabView({
  sliders,
  setSliders,
  personalContext,
  setPersonalContext,
  user,
  onSignOut,
  onResetPresets,
  savedCaptionsCount
}: LabViewProps) {
  
  const handleSliderChange = (key: keyof BrandSliders, value: number) => {
    setSliders({
      ...sliders,
      [key]: value
    });
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 md:p-10 bg-slate-50 dark:bg-[#0e0e0e] text-slate-900 dark:text-slate-100 transition-colors duration-300">
      <div className="max-w-6xl mx-auto space-y-10">
        
        {/* Header Title */}
        <header className="space-y-2">
          <h1 className="text-2xl md:text-3xl font-bold text-slate-950 dark:text-white font-sans">
            The Lab
          </h1>
          <p className="text-sm md:text-base text-slate-500 dark:text-slate-400 max-w-2xl">
            Refine your digital persona. Adjust how the AI interprets your images and shapes your brand voice.
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Main Controls Panel (Left) */}
          <section className="lg:col-span-8 space-y-6">
            
            {/* Slider Parameters card */}
            <div className="glass-panel p-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121212] shadow-sm transition-all">
              <div className="flex items-center gap-3 mb-8 border-b border-slate-100 dark:border-slate-800/80 pb-5">
                <Sliders className="w-5 h-5 text-blue-600 dark:text-[#b4c5ff]" />
                <h2 className="text-base font-bold font-sans">Brand Voice Tuning</h2>
              </div>

              <div className="space-y-8">
                {/* Wit Slider */}
                <div className="space-y-3">
                  <div className="flex justify-between items-center text-xs">
                    <label className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                      Wit
                      <div className="relative group">
                        <Info className="w-3.5 h-3.5 text-slate-400 hover:text-slate-500 cursor-help" />
                        <span className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 hidden group-hover:block w-48 p-2 rounded bg-slate-900 dark:bg-slate-800 text-[10px] text-white leading-normal shadow-md z-30">
                          Higher levels generate more clever wordplay and punchy expressions.
                        </span>
                      </div>
                    </label>
                    <span className="font-mono font-bold text-blue-600 dark:text-[#b4c5ff]">{sliders.wit}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={sliders.wit}
                    onChange={(e) => handleSliderChange("wit", parseInt(e.target.value))}
                    className="w-full h-1 bg-slate-100 dark:bg-slate-900 rounded-lg appearance-none cursor-pointer accent-blue-600 dark:accent-blue-400"
                  />
                </div>

                {/* Sarcasm Slider */}
                <div className="space-y-3">
                  <div className="flex justify-between items-center text-xs">
                    <label className="font-semibold text-slate-700 dark:text-slate-300">
                      Sarcasm / Irony
                    </label>
                    <span className="font-mono font-bold text-blue-600 dark:text-[#b4c5ff]">{sliders.sarcasm}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={sliders.sarcasm}
                    onChange={(e) => handleSliderChange("sarcasm", parseInt(e.target.value))}
                    className="w-full h-1 bg-slate-100 dark:bg-slate-900 rounded-lg appearance-none cursor-pointer accent-blue-600 dark:accent-blue-400"
                  />
                </div>

                {/* Professionalism Slider */}
                <div className="space-y-3">
                  <div className="flex justify-between items-center text-xs">
                    <label className="font-semibold text-slate-700 dark:text-slate-300">
                      Professionalism
                    </label>
                    <span className="font-mono font-bold text-blue-600 dark:text-[#b4c5ff]">{sliders.professionalism}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={sliders.professionalism}
                    onChange={(e) => handleSliderChange("professionalism", parseInt(e.target.value))}
                    className="w-full h-1 bg-slate-100 dark:bg-slate-900 rounded-lg appearance-none cursor-pointer accent-blue-600 dark:accent-blue-400"
                  />
                </div>
              </div>
            </div>

            {/* Context area card */}
            <div className="glass-panel p-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121212] shadow-sm transition-all">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <PersonStanding className="w-5 h-5 text-blue-600 dark:text-[#b4c5ff]" />
                  <h2 className="text-base font-bold font-sans">Context about me</h2>
                </div>
                <span className="px-2 py-0.5 bg-blue-50 dark:bg-blue-900/40 border border-blue-200/50 dark:border-blue-800/40 text-[9px] text-blue-700 dark:text-blue-300 rounded font-bold uppercase tracking-wider">
                  AI Enhanced
                </span>
              </div>

              <textarea
                value={personalContext}
                onChange={(e) => setPersonalContext(e.target.value)}
                placeholder="e.g. I'm a minimalist photographer based in Tokyo. My brand focuses on urban solitude and high-contrast architecture. My captions should feel quiet and reflective."
                className="w-full bg-slate-50 dark:bg-[#1c1b1b] border border-slate-200 dark:border-[#424656]/30 rounded-xl p-4 text-xs leading-relaxed text-slate-800 dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500/20 min-h-[120px] resize-none transition-all"
              />
              <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-3.5 italic leading-relaxed">
                Provide background about your lifestyle, industry, or writing niche to guide the vision engine toward more authentic captions.
              </p>
            </div>
          </section>

          {/* Sidebar Dashboards (Right) */}
          <aside className="lg:col-span-4 space-y-6">
            
            {/* Profile account card */}
            <div className="glass-panel p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#1c1b1b] shadow-sm">
              <div className="flex items-center gap-4 mb-5 pb-5 border-b border-slate-100 dark:border-[#353534]/50">
                <div className="w-12 h-12 rounded-xl overflow-hidden border border-slate-200 dark:border-[#353534] bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 dark:text-slate-500">
                  {user?.email ? (
                    <img
                      src={`https://api.dicebear.com/7.x/identicon/svg?seed=${user.uid}`}
                      alt="Avatar"
                      className="w-full h-full object-cover filter contrast-[1.05]"
                    />
                  ) : (
                    <div className="font-bold text-sm tracking-tighter uppercase font-mono">
                      GST
                    </div>
                  )}
                </div>
                <div>
                  <p className="font-bold text-slate-900 dark:text-slate-100 text-sm truncate max-w-[150px]">
                    {user?.isAnonymous ? "Instant Guest" : user?.email || "Anonymous Profile"}
                  </p>
                  <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mt-0.5">
                    {user?.isAnonymous ? "Sandbox Role" : "Admin Member"}
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-400 dark:text-slate-500">Status</span>
                  <span className="flex items-center gap-1.5 text-slate-800 dark:text-slate-200 font-semibold text-xs">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    Active
                  </span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-400 dark:text-slate-500">Service Plan</span>
                  <span className="text-slate-800 dark:text-slate-200 font-semibold">
                    {user?.isAnonymous ? "Sandbox Free" : "Creator Pro"}
                  </span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-400 dark:text-slate-500">Stored Captions</span>
                  <span className="text-slate-800 dark:text-slate-200 font-semibold font-mono">
                    {savedCaptionsCount}
                  </span>
                </div>
              </div>
            </div>

            {/* API Usage Panel */}
            <div className="glass-panel p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#1c1b1b] shadow-sm">
              <div className="flex items-center gap-3 mb-4">
                <Server className="w-4.5 h-4.5 text-slate-400 dark:text-[#c3c6d8]/60" />
                <h3 className="text-xs font-bold font-sans">API Intelligence</h3>
              </div>

              <div className="space-y-3">
                <div className="w-full bg-slate-100 dark:bg-slate-900 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-slate-900 dark:bg-blue-400 h-full w-[42%]" />
                </div>
                <div className="flex justify-between font-mono text-[10px]">
                  <span className="text-slate-400">Analysis: 420 / 1000</span>
                  <span className="text-slate-800 dark:text-slate-200 font-semibold">42%</span>
                </div>
              </div>

              <p className="mt-5 text-[9px] uppercase tracking-widest font-bold text-slate-400 dark:text-[#c3c6d8]/40 leading-normal flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-blue-500 shrink-0" />
                <span>Gemini 2.5 Flash Vision</span>
              </p>
            </div>

            {/* Understated actions */}
            <div className="space-y-2 pt-2">
              <button
                onClick={onResetPresets}
                className="w-full py-2.5 bg-white dark:bg-transparent border border-slate-200 dark:border-[#424656]/30 rounded-lg text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-[#1c1b1b] hover:text-slate-900 dark:hover:text-slate-200 transition-all text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-2"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Reset Presets</span>
              </button>

              <button
                onClick={onSignOut}
                className="w-full py-2.5 bg-white dark:bg-transparent border border-slate-200 dark:border-slate-800 rounded-lg text-slate-500 hover:text-red-600 dark:hover:text-red-400 hover:bg-slate-50 dark:hover:bg-red-500/5 hover:border-red-500/30 transition-all text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-2"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>

          </aside>

        </div>
      </div>
    </div>
  );
}
