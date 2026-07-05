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
    <div className="flex-1 overflow-y-auto p-6 md:p-10 bg-lum-bg text-lum-text transition-colors duration-300">
      <div className="max-w-6xl mx-auto space-y-10">
        
        {/* Header Title */}
        <header className="space-y-1.5">
          <div className="flex items-center gap-2">
            <span className="p-1 bg-lum-primary/10 rounded text-lum-primary">
              <Sliders className="w-4 h-4" />
            </span>
            <span className="text-[10px] font-bold text-lum-primary uppercase tracking-widest">
              SYSTEM CONTEXT
            </span>
          </div>
          <h1 className="text-2xl md:text-3xl font-black tracking-tight text-lum-text font-sans">
            The Lab
          </h1>
          <p className="text-xs md:text-sm text-lum-muted max-w-2xl leading-relaxed">
            Refine your digital persona. Adjust how the AI interprets your images and shapes your brand voice.
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Main Controls Panel (Left) */}
          <section className="lg:col-span-8 space-y-6">
            
            {/* Slider Parameters card */}
            <div className="p-8 rounded-2xl border border-lum-border bg-lum-surface shadow-sm transition-all">
              <div className="flex items-center gap-3 mb-8 border-b border-lum-border pb-5">
                <Sliders className="w-5 h-5 text-lum-primary" />
                <h2 className="text-sm font-bold font-sans uppercase tracking-wide text-lum-text">Brand Voice Tuning</h2>
              </div>

              <div className="space-y-8">
                {/* Wit Slider */}
                <div className="space-y-3">
                  <div className="flex justify-between items-center text-xs">
                    <label className="font-bold text-lum-text flex items-center gap-1.5 uppercase tracking-wider text-[10px]">
                      Wit
                      <div className="relative group">
                        <Info className="w-3.5 h-3.5 text-lum-muted hover:text-lum-text cursor-help" />
                        <span className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 hidden group-hover:block w-48 p-2 rounded bg-slate-950 text-[9px] text-white leading-normal shadow-md z-30 font-sans uppercase tracking-wider">
                          Higher levels generate more clever wordplay and punchy expressions.
                        </span>
                      </div>
                    </label>
                    <span className="font-mono font-bold text-lum-primary">{sliders.wit}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={sliders.wit}
                    onChange={(e) => handleSliderChange("wit", parseInt(e.target.value))}
                    className="w-full h-1 bg-lum-surface-high rounded-lg appearance-none cursor-pointer accent-lum-primary"
                  />
                </div>

                {/* Sarcasm Slider */}
                <div className="space-y-3">
                  <div className="flex justify-between items-center text-xs">
                    <label className="font-bold text-lum-text uppercase tracking-wider text-[10px]">
                      Sarcasm / Irony
                    </label>
                    <span className="font-mono font-bold text-lum-primary">{sliders.sarcasm}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={sliders.sarcasm}
                    onChange={(e) => handleSliderChange("sarcasm", parseInt(e.target.value))}
                    className="w-full h-1 bg-lum-surface-high rounded-lg appearance-none cursor-pointer accent-lum-primary"
                  />
                </div>

                {/* Professionalism Slider */}
                <div className="space-y-3">
                  <div className="flex justify-between items-center text-xs">
                    <label className="font-bold text-lum-text uppercase tracking-wider text-[10px]">
                      Professionalism
                    </label>
                    <span className="font-mono font-bold text-lum-primary">{sliders.professionalism}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={sliders.professionalism}
                    onChange={(e) => handleSliderChange("professionalism", parseInt(e.target.value))}
                    className="w-full h-1 bg-lum-surface-high rounded-lg appearance-none cursor-pointer accent-lum-primary"
                  />
                </div>
              </div>
            </div>

            {/* Context area card */}
            <div className="p-8 rounded-2xl border border-lum-border bg-lum-surface shadow-sm transition-all">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <PersonStanding className="w-5 h-5 text-lum-primary" />
                  <h2 className="text-sm font-bold font-sans uppercase tracking-wide text-lum-text">Context about me</h2>
                </div>
                <span className="px-2 py-0.5 bg-lum-primary/5 border border-lum-primary/20 text-[9px] text-lum-primary rounded font-bold uppercase tracking-wider">
                  AI Enhanced
                </span>
              </div>

              <textarea
                value={personalContext}
                onChange={(e) => setPersonalContext(e.target.value)}
                placeholder="e.g. I'm a minimalist photographer based in Tokyo. My brand focuses on urban solitude and high-contrast architecture. My captions should feel quiet and reflective."
                className="w-full bg-lum-surface-high border border-lum-border rounded-xl p-4 text-xs leading-relaxed text-lum-text placeholder:text-lum-muted focus:outline-none focus:ring-1 focus:ring-lum-primary min-h-[120px] resize-none transition-all"
              />
              <p className="text-[10px] text-lum-muted mt-3.5 italic leading-relaxed">
                Provide background about your lifestyle, industry, or writing niche to guide the vision engine toward more authentic captions.
              </p>
            </div>
          </section>

          {/* Sidebar Dashboards (Right) */}
          <aside className="lg:col-span-4 space-y-6">
            
            {/* Profile account card */}
            <div className="p-6 rounded-2xl border border-lum-border bg-lum-surface shadow-sm">
              <div className="flex items-center gap-4 mb-5 pb-5 border-b border-lum-border">
                <div className="w-12 h-12 rounded-xl overflow-hidden border border-lum-border bg-lum-surface-high flex items-center justify-center text-lum-muted shrink-0">
                  {user?.email ? (
                    <img
                      src={`https://api.dicebear.com/7.x/identicon/svg?seed=${user.uid}`}
                      alt="Avatar"
                      className="w-full h-full object-cover filter contrast-[1.05]"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="font-bold text-xs tracking-tighter uppercase font-mono">
                      GST
                    </div>
                  )}
                </div>
                <div>
                  <p className="font-bold text-lum-text text-sm truncate max-w-[150px]">
                    {user?.isAnonymous ? "Instant Guest" : user?.email || "Anonymous Profile"}
                  </p>
                  <p className="text-[9px] font-bold text-lum-muted uppercase tracking-widest mt-0.5">
                    {user?.isAnonymous ? "Sandbox Role" : "Admin Member"}
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-lum-muted">Status</span>
                  <span className="flex items-center gap-1.5 text-lum-text font-bold text-xs">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    Active
                  </span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-lum-muted">Service Plan</span>
                  <span className="text-lum-text font-bold">
                    {user?.isAnonymous ? "Sandbox Free" : "Creator Pro"}
                  </span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-lum-muted">Stored Captions</span>
                  <span className="text-lum-text font-bold font-mono">
                    {savedCaptionsCount}
                  </span>
                </div>
              </div>
            </div>

            {/* API Usage Panel */}
            <div className="p-6 rounded-2xl border border-lum-border bg-lum-surface shadow-sm">
              <div className="flex items-center gap-3 mb-4">
                <Server className="w-4 h-4 text-lum-muted" />
                <h3 className="text-xs font-bold font-sans uppercase tracking-wider text-lum-text">API Intelligence</h3>
              </div>

              <div className="space-y-3">
                <div className="w-full bg-lum-surface-high h-1.5 rounded-full overflow-hidden">
                  <div className="bg-lum-primary h-full w-[42%] rounded-full" />
                </div>
                <div className="flex justify-between font-mono text-[10px]">
                  <span className="text-lum-muted">Analysis: 420 / 1000</span>
                  <span className="text-lum-text font-bold">42%</span>
                </div>
              </div>

              <p className="mt-5 text-[9px] uppercase tracking-widest font-bold text-lum-muted leading-normal flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-lum-primary shrink-0" />
                <span>Gemini 2.5 Flash Vision</span>
              </p>
            </div>

            {/* Understated actions */}
            <div className="space-y-2 pt-2">
              <button
                onClick={onResetPresets}
                className="w-full py-2.5 bg-lum-surface border border-lum-border hover:bg-lum-surface-high text-lum-text rounded-lg transition-all text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer shadow-sm"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Reset Presets</span>
              </button>

              <button
                onClick={onSignOut}
                className="w-full py-2.5 bg-lum-surface border border-lum-border text-lum-muted hover:text-rose-500 hover:border-rose-500/30 hover:bg-rose-500/5 rounded-lg transition-all text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer shadow-sm"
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
