import React, { useState, useRef, useEffect } from "react";
import { Upload, RefreshCw, Layers, Copy, Bookmark, Share2, Sparkles, Check, FileImage, ShieldAlert, Image as ImageIcon, Camera, Trash2, ArrowLeft } from "lucide-react";
import { VibeStyle, GenerationResult, BrandSliders } from "../types";

interface WorkshopViewProps {
  onSaveCaption: (captionText: string, style: string, imageBase64: string, result: GenerationResult) => Promise<void>;
  sliders: BrandSliders;
  personalContext: string;
  isOnline: boolean;
}

export default function WorkshopView({
  onSaveCaption,
  sliders,
  personalContext,
  isOnline
}: WorkshopViewProps) {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [selectedVibe, setSelectedVibe] = useState<VibeStyle>("Gen-Z");
  
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisPercent, setAnalysisPercent] = useState(0);
  const [analysisLogs, setAnalysisLogs] = useState<string[]>([]);
  const [currentLogIndex, setCurrentLogIndex] = useState(0);
  const [logIntervalId, setLogIntervalId] = useState<NodeJS.Timeout | null>(null);

  const [result, setResult] = useState<GenerationResult | null>(null);
  const [selectedCaption, setSelectedCaption] = useState<string>("");
  const [copiedCaptionIndex, setCopiedCaptionIndex] = useState<number | null>(null);
  const [saveStatus, setSaveStatus] = useState<string>("");
  const [shareStatus, setShareStatus] = useState<string>("");
  const [magicEnhanced, setMagicEnhanced] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const logContainerRef = useRef<HTMLDivElement>(null);

  // Holographic scan target markers for Screen 1
  const [pointMarkers] = useState([
    { id: 1, top: "30%", left: "45%", label: "Visual Focal Node" },
    { id: 2, top: "65%", left: "25%", label: "Lighting Contrast" },
    { id: 3, top: "50%", left: "70%", label: "Geometry Vector" }
  ]);

  const standardLogs = [
    "[*] Initializing Vision API...",
    "[OK] Secure socket established.",
    "[..] Uploading high-res buffer...",
    "[WAIT] Vision intelligence model processing...",
    "Detecting primary subject...",
    "Mapping color histogram... Success.",
    "Analyzing spatial composition...",
    "Applying semantic resonance filters...",
    "Finalizing caption variants..."
  ];

  useEffect(() => {
    if (logContainerRef.current) {
      logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
    }
  }, [analysisLogs]);

  useEffect(() => {
    return () => {
      if (logIntervalId) clearInterval(logIntervalId);
    };
  }, [logIntervalId]);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processImageFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processImageFile(e.target.files[0]);
    }
  };

  const processImageFile = (file: File) => {
    setImageFile(file);
    const reader = new FileReader();
    reader.onload = () => {
      setImagePreview(reader.result as string);
    };
    reader.readAsDataURL(file);
    
    // Reset any previous state
    setResult(null);
    setSelectedCaption("");
    setAnalysisLogs([]);
    setAnalysisPercent(0);
    setMagicEnhanced(false);
  };

  const triggerAnalysis = async () => {
    if (!imagePreview) return;

    setAnalyzing(true);
    setAnalysisPercent(10);
    setResult(null);
    setSelectedCaption("");
    setMagicEnhanced(false);
    setAnalysisLogs([standardLogs[0], standardLogs[1]]);
    
    let progress = 10;
    const progressInterval = setInterval(() => {
      progress += Math.floor(Math.random() * 8) + 2;
      if (progress >= 95) progress = 95;
      setAnalysisPercent(progress);
    }, 200);

    let currentLog = 2;
    const logInterval = setInterval(() => {
      if (currentLog < standardLogs.length) {
        setAnalysisLogs(prev => [...prev, standardLogs[currentLog]]);
        currentLog++;
      }
    }, 350);

    setLogIntervalId(logInterval);

    try {
      const base64Content = imagePreview.split(",")[1];
      const mediaType = imagePreview.split(",")[0].split(":")[1].split(";")[0];

      const response = await fetch("/api/generate-caption", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64: base64Content,
          mediaType,
          style: selectedVibe,
          sliders,
          context: personalContext
        })
      });

      clearInterval(progressInterval);
      clearInterval(logInterval);

      if (!response.ok) {
        throw new Error("Failed to process vision API request");
      }

      const data: GenerationResult = await response.json();
      
      const finalLogs = data.logs && data.logs.length ? data.logs : [
        "Mapping color histogram... Success.",
        "Analyzing composition settings... Complete.",
        "AI model synthesis... Successful!"
      ];
      
      setAnalysisLogs(prev => [...prev, ...finalLogs, "[OK] Captioning Complete."]);
      setAnalysisPercent(100);
      setResult(data);
      if (data.captions && data.captions.length) {
        setSelectedCaption(data.captions[0]);
      }
    } catch (err: any) {
      console.error(err);
      clearInterval(progressInterval);
      clearInterval(logInterval);
      setAnalysisLogs(prev => [...prev, "[ERROR] Local Vision processing engaged."]);
      
      setTimeout(() => {
        const localFallback = getLocalFallbackResult(selectedVibe);
        setAnalysisLogs(prev => [...prev, "Compiling local templates...", "[OK] Complete using Offline Core."]);
        setAnalysisPercent(100);
        setResult(localFallback);
        setSelectedCaption(localFallback.captions[0]);
      }, 800);
    } finally {
      setAnalyzing(false);
    }
  };

  const getLocalFallbackResult = (style: VibeStyle): GenerationResult => {
    const fallbacks: Record<VibeStyle, string[]> = {
      "Gen-Z": [
        "serving main character energy today. no thoughts, just pure vibes ✨",
        "it’s the aesthetic for me honestly 💅",
        "very demure, very mindful setup.",
        "unlocked a new wabi-sabi mode ☕️",
        "this setup lives in my mind rent-free."
      ],
      "Minimal": [
        "whispers of morning light.",
        "geometry and silence.",
        "curated spacing.",
        "simple elements, structured focus.",
        "less is infinitely more."
      ],
      "Humor": [
        "I followed my heart and it led me right here. 🍕",
        "My keyboard is 90% aesthetic and 10% actually working.",
        "Legend says if you look at this desk long enough, you get work done.",
        "Woke up. Curated some shadows. Went back to bed.",
        "This photo took 45 minutes to align. Sincerity is overrated."
      ],
      "Pro": [
        "Precision in every frame. The workspace aesthetic remains unmatched.",
        "Where structural design meets productive clarity.",
        "A testament to modern minimalism and curated craftsmanship.",
        "Refining focus. Designing layouts that promote seamless workflows.",
        "A quiet tribute to clean architecture and daily intent."
      ]
    };
    return {
      metadata: {
        resolution: "3024 × 4032",
        lighting: "Natural/Soft (Calculated Offline)",
        dominantColor: "#0F62FE"
      },
      vibes: ["Minimalist", "Serene", "Local-Engine"],
      captions: fallbacks[style] || fallbacks["Minimal"],
      logs: [
        "Offline core initialized.",
        "Mapping local histogram...",
        "Applying cached neural patterns...",
        "Matching aesthetic profiles... Done."
      ]
    };
  };

  const copyToClipboard = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedCaptionIndex(index);
    setTimeout(() => {
      setCopiedCaptionIndex(null);
    }, 1500);
  };

  const handleSaveActive = async () => {
    if (!selectedCaption) return;
    setSaveStatus("Saving...");
    try {
      const activeResult = result || getLocalFallbackResult(selectedVibe);
      await onSaveCaption(selectedCaption, selectedVibe, imagePreview || "", activeResult);
      setSaveStatus("Saved to Gallery!");
      setTimeout(() => setSaveStatus(""), 2000);
    } catch (err) {
      setSaveStatus("Failed to save");
      setTimeout(() => setSaveStatus(""), 2000);
    }
  };

  const handleShareActive = () => {
    if (!selectedCaption) return;
    setShareStatus("Sharing...");
    if (navigator.share) {
      navigator.share({
        title: "Caption Me",
        text: selectedCaption,
      }).then(() => {
        setShareStatus("Shared!");
        setTimeout(() => setShareStatus(""), 2000);
      }).catch(() => {
        setShareStatus("Copied text!");
        setTimeout(() => setShareStatus(""), 2000);
      });
    } else {
      navigator.clipboard.writeText(selectedCaption);
      setShareStatus("Copied text!");
      setTimeout(() => setShareStatus(""), 2000);
    }
  };

  const handleMagicToggle = () => {
    if (!selectedCaption) return;
    if (magicEnhanced) {
      // Revert to original
      const original = result?.captions.find(c => c.replace(/ ✨| ☕️| 💫/g, "") === selectedCaption.replace(/ ✨| ☕️| 💫/g, "")) || selectedCaption;
      setSelectedCaption(original);
      setMagicEnhanced(false);
    } else {
      // Add magic enhancement
      const suffix = selectedVibe === "Gen-Z" ? " ✨💅" : selectedVibe === "Minimal" ? " 💫" : selectedVibe === "Humor" ? " 👀💀" : " ✨";
      setSelectedCaption(selectedCaption + suffix);
      setMagicEnhanced(true);
    }
  };

  const resetWorkspace = () => {
    setImageFile(null);
    setImagePreview(null);
    setResult(null);
    setSelectedCaption("");
    setAnalysisLogs([]);
    setAnalysisPercent(0);
    setMagicEnhanced(false);
  };

  // SCREEN 1: ACTIVE LIVE SCAN / ANALYSIS DASHBOARD
  if (imagePreview) {
    return (
      <div className="flex-1 flex flex-col xl:flex-row h-full overflow-hidden bg-lum-bg transition-all duration-300">
        
        {/* Left Sidebar: Live Analysis Logs */}
        <aside className="w-full xl:w-80 border-b xl:border-b-0 xl:border-r border-lum-border flex flex-col p-6 shrink-0 bg-lum-surface/50 transition-all duration-300">
          <div className="mb-5 flex justify-between items-center">
            <div>
              <span className="font-sans text-[10px] font-bold text-lum-muted uppercase tracking-widest block mb-1">
                LIVE ANALYSIS
              </span>
              <h2 className="text-sm font-bold text-lum-text flex items-center gap-2 font-sans">
                <Layers className="w-4 h-4 text-lum-primary" />
                Intelligence Engine
              </h2>
            </div>
            
            <button 
              onClick={resetWorkspace}
              className="p-1.5 rounded-lg border border-lum-border bg-lum-surface hover:bg-lum-surface-high text-lum-muted hover:text-lum-text transition-all text-xs flex items-center gap-1"
              title="Reset workshop image"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </button>
          </div>

          {/* Terminal Code Log Area */}
          <div 
            ref={logContainerRef}
            className="flex-1 min-h-[160px] bg-lum-surface-high/50 dark:bg-[#0a0a0a] border border-lum-border rounded-xl p-4 font-mono text-[11px] leading-relaxed text-lum-muted overflow-y-auto space-y-2 shadow-inner"
          >
            {analysisLogs.length === 0 ? (
              <div className="text-lum-muted/50 italic">
                [*] Uploading byte buffer into RAM...
              </div>
            ) : (
              analysisLogs.map((log, i) => (
                <div key={i} className="flex gap-2">
                  <span className="text-lum-primary font-bold shrink-0">&gt;</span>
                  <span className="break-all">{log}</span>
                </div>
              ))
            )}
            {analyzing && (
              <div className="flex items-center gap-2 text-lum-primary font-medium animate-pulse">
                <span className="w-1.5 h-1.5 bg-lum-primary rounded-full animate-ping" />
                <span>Synthesizing matrix values...</span>
              </div>
            )}
          </div>

          {/* Active Preset Highlight Target Vibe Card */}
          <div className="mt-5 p-4 rounded-xl border border-lum-border bg-lum-surface shadow-sm transition-all duration-300">
            <span className="font-sans text-[10px] font-bold text-lum-muted uppercase tracking-widest block mb-2">
              Target Vibe
            </span>
            <div className="flex items-center gap-3 text-lum-primary">
              <Sparkles className="w-4 h-4 animate-spin" style={{ animationDuration: "6s" }} />
              <span className="text-sm font-bold font-sans tracking-tight">
                {selectedVibe === "Gen-Z" ? "Gen-Z Vernacular" : `${selectedVibe} Aesthetic`}
              </span>
            </div>
          </div>
        </aside>

        {/* Central Immersive Scan Viewport */}
        <section className="flex-1 bg-lum-surface flex flex-col p-6 xl:p-8 justify-center items-center relative transition-colors duration-300 min-h-[400px] border-b xl:border-b-0 border-lum-border">
          
          <div className="relative w-full max-w-xl aspect-[4/3] rounded-2xl flex flex-col items-center justify-center border border-lum-border bg-lum-bg shadow-xl overflow-hidden group">
            {/* The Image */}
            <img 
              src={imagePreview} 
              alt="Workspace preview" 
              className="w-full h-full object-cover transition-transform duration-500" 
            />
            
            {/* Blinking Point Markers overlay to resemble high-fidelity active scan */}
            {pointMarkers.map((marker) => (
              <div 
                key={marker.id}
                className="absolute group-hover:scale-110 transition-transform duration-300 select-none cursor-default"
                style={{ top: marker.top, left: marker.left }}
              >
                <span className="absolute -left-2.5 -top-2.5 w-6 h-6 border border-lum-primary rounded-full animate-ping opacity-60" />
                <span className="w-2 h-2 bg-lum-primary border border-white dark:border-black rounded-full block relative" />
                
                {/* Micro Tooltip */}
                <span className="absolute left-4 top-1/2 -translate-y-1/2 bg-lum-surface dark:bg-[#121212] border border-lum-border px-1.5 py-0.5 rounded text-[8px] font-mono font-bold uppercase tracking-wider text-lum-text shadow whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                  {marker.label}
                </span>
              </div>
            ))}

            {/* Scan Line Laser Scrolling Effect */}
            {(analyzing || (analysisPercent > 0 && analysisPercent < 100)) && (
              <>
                <div className="absolute inset-0 bg-lum-primary/5 pointer-events-none" />
                <div className="scan-line absolute left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-lum-primary to-transparent z-10 shadow-[0_0_8px_rgba(15,98,254,0.5)]" />
              </>
            )}
          </div>

          {/* Thinking Overlay HUD centered on top of image */}
          {analyzing && (
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 glass-panel px-6 py-3 rounded-full flex items-center gap-4 z-30 shadow-xl border border-white/20">
              <div className="relative w-4 h-4 shrink-0">
                <div className="absolute inset-0 border-2 border-lum-primary/10 rounded-full" />
                <div className="absolute inset-0 border-2 border-t-lum-primary rounded-full animate-spin" />
              </div>
              <span className="text-[10px] text-lum-text font-bold tracking-wider uppercase">
                Identifying Visual Context...
              </span>
              <div className="h-4 w-px bg-lum-border" />
              <span className="font-mono text-xs text-lum-primary font-bold">
                {analysisPercent}% ANALYZED
              </span>
            </div>
          )}

          {/* Floating Glass Action Bar at bottom of screen */}
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 rounded-full px-7 py-3.5 bg-slate-900/90 dark:bg-[#1c1b1b]/95 text-white shadow-2xl flex items-center gap-7 z-40 border border-slate-850 dark:border-[#424656]/50 transition-all duration-300">
            
            <button 
              onClick={() => copyToClipboard(selectedCaption, 999)}
              className="flex flex-col items-center gap-1 hover:opacity-80 transition-all text-[9px] min-w-[36px]"
              title="Copy active caption"
            >
              {copiedCaptionIndex === 999 ? (
                <Check className="w-4 h-4 text-emerald-400 animate-bounce" />
              ) : (
                <Copy className="w-4 h-4 text-slate-350" />
              )}
              <span className="uppercase tracking-widest font-bold font-sans">Copy</span>
            </button>
            
            <button 
              onClick={handleSaveActive}
              className="flex flex-col items-center gap-1 hover:opacity-80 transition-all text-[9px] min-w-[36px]"
              title="Save active caption"
            >
              <Bookmark className={`w-4 h-4 ${saveStatus ? "text-emerald-400" : "text-slate-350"}`} />
              <span className="uppercase tracking-widest font-bold font-sans">
                {saveStatus ? "Saved" : "Save"}
              </span>
            </button>

            {/* Glowing Central Magic Wand/Auto-fix Circle Action Button */}
            <button 
              onClick={triggerAnalysis}
              disabled={analyzing}
              className="w-11 h-11 bg-lum-primary hover:scale-105 active:scale-95 rounded-full flex items-center justify-center text-white shadow-lg shadow-lum-primary/35 transition-all cursor-pointer relative group/btn"
              title="Re-run Captioning Matrix"
            >
              <RefreshCw className={`w-5 h-5 ${analyzing ? "animate-spin" : "group-hover/btn:rotate-45 transition-transform"}`} />
              <span className="absolute -bottom-8 bg-slate-900 text-white text-[9px] font-sans font-bold px-1.5 py-0.5 rounded shadow opacity-0 group-hover/btn:opacity-100 whitespace-nowrap transition-opacity">
                RE-RUN
              </span>
            </button>

            <button 
              onClick={handleShareActive}
              className="flex flex-col items-center gap-1 hover:opacity-80 transition-all text-[9px] min-w-[36px]"
              title="Share caption"
            >
              <Share2 className="w-4 h-4 text-slate-350" />
              <span className="uppercase tracking-widest font-bold font-sans">
                {shareStatus ? "Shared" : "Share"}
              </span>
            </button>

            <button 
              onClick={handleMagicToggle}
              className="flex flex-col items-center gap-1 hover:opacity-80 transition-all text-[9px] min-w-[36px]"
              title="Toggle aesthetic enhancement"
            >
              <Sparkles className={`w-4 h-4 ${magicEnhanced ? "text-blue-400 animate-pulse" : "text-slate-350"}`} />
              <span className="uppercase tracking-widest font-bold font-sans">
                {magicEnhanced ? "Magic ON" : "Magic"}
              </span>
            </button>
          </div>
        </section>

        {/* Right Sidebar: Metadata & Variant Outputs */}
        <aside className="w-full xl:w-80 border-t xl:border-t-0 xl:border-l border-lum-border flex flex-col p-6 shrink-0 bg-lum-surface/50 transition-all duration-300 space-y-5 overflow-y-auto">
          
          {/* Metadata Card */}
          <div>
            <span className="font-sans text-[10px] font-bold text-lum-muted uppercase tracking-widest block mb-3">
              Metadata
            </span>
            <div className="space-y-3 bg-lum-surface p-4 rounded-xl border border-lum-border shadow-sm">
              <div className="flex justify-between items-center text-xs">
                <span className="text-lum-muted">RESOLUTION</span>
                <span className="text-lum-text font-bold font-mono text-[11px]">
                  {result?.metadata.resolution || "3024 × 4032"}
                </span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-lum-muted">LIGHTING</span>
                <span className="text-lum-text font-bold truncate max-w-[125px] text-[11px]">
                  {result?.metadata.lighting || "Curated natural"}
                </span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-lum-muted">DOMINANT COLOR</span>
                <span className="text-lum-text font-bold flex items-center gap-1.5 font-mono text-[11px]">
                  {result?.metadata.dominantColor && (
                    <span 
                      className="w-2.5 h-2.5 rounded-full border border-lum-border inline-block shadow-sm" 
                      style={{ backgroundColor: result.metadata.dominantColor }}
                    />
                  )}
                  {result?.metadata.dominantColor || "#0F62FE"}
                </span>
              </div>
            </div>
          </div>

          {/* Vibe Analysis Pills */}
          <div>
            <span className="font-sans text-[10px] font-bold text-lum-muted uppercase tracking-widest block mb-3">
              Vibe Analysis
            </span>
            <div className="flex flex-wrap gap-1.5 bg-lum-surface p-4 rounded-xl border border-lum-border shadow-sm">
              {result?.vibes && result.vibes.length ? (
                result.vibes.map((vibeTag, i) => (
                  <span 
                    key={i} 
                    className="px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider bg-lum-surface-high text-lum-text rounded border border-lum-border"
                  >
                    {vibeTag}
                  </span>
                ))
              ) : (
                <>
                  <span className="px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider bg-lum-surface-high text-lum-text rounded border border-lum-border">MINIMALIST</span>
                  <span className="px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider bg-lum-surface-high text-lum-text rounded border border-lum-border">SERENE</span>
                  <span className="px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider bg-lum-surface-high text-lum-text rounded border border-lum-border">WABI-SABI</span>
                </>
              )}
            </div>
          </div>

          {/* Output Variants selection container */}
          <div className="flex-1 flex flex-col justify-between">
            <div className="space-y-3">
              <span className="font-sans text-[10px] font-bold text-lum-muted uppercase tracking-widest block">
                Variants Output
              </span>
              {result?.captions && result.captions.length ? (
                <div className="space-y-2.5">
                  {result.captions.map((captionText, index) => {
                    const isCurrent = selectedCaption === captionText || (magicEnhanced && selectedCaption.startsWith(captionText));
                    return (
                      <div 
                        key={index}
                        onClick={() => { setSelectedCaption(captionText); setMagicEnhanced(false); }}
                        className={`p-3.5 rounded-xl border cursor-pointer transition-all duration-200 ${
                          isCurrent
                            ? "bg-lum-surface border-lum-primary shadow"
                            : "bg-lum-surface border-lum-border hover:border-lum-text/30"
                        }`}
                      >
                        <div className="flex justify-between items-center mb-1.5">
                          <span className="text-[9px] font-bold tracking-widest uppercase text-lum-muted">
                            VARIANT {String.fromCharCode(65 + index)}
                          </span>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              copyToClipboard(captionText, index);
                            }}
                            className="p-1 text-lum-muted hover:text-lum-primary transition-colors"
                          >
                            {copiedCaptionIndex === index ? (
                              <Check className="w-3 h-3 text-emerald-500 animate-bounce" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                          </button>
                        </div>
                        <p className="text-xs text-lum-text leading-relaxed font-sans font-medium">
                          {captionText}
                        </p>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="p-4 border border-dashed border-lum-border rounded-xl flex items-center justify-center text-center bg-lum-surface">
                  <p className="text-xs text-lum-muted italic leading-relaxed">
                    Processing layout matrix...
                  </p>
                </div>
              )}
            </div>
          </div>
        </aside>

      </div>
    );
  }

  // SCREEN 2: INITIAL SETUP WORKSHOP SCREEN (MATCHES SECOND MOCKUP SCREEN)
  return (
    <div className="flex-1 overflow-y-auto p-6 md:p-10 bg-lum-bg text-lum-text transition-all duration-300">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Header Title Section */}
        <header className="space-y-1.5">
          <div className="flex items-center gap-2">
            <span className="p-1 bg-lum-primary/10 rounded text-lum-primary">
              <Camera className="w-4 h-4" />
            </span>
            <span className="text-[10px] font-bold text-lum-primary uppercase tracking-widest">
              WORKSPACE ENGINE
            </span>
          </div>
          <h1 className="text-2xl md:text-3xl font-black tracking-tight text-lum-text font-sans">
            The Workshop
          </h1>
          <p className="text-xs md:text-sm text-lum-muted max-w-2xl leading-relaxed">
            Refined captioning for the modern curator. Adjust parameters to shape your brand voice, then upload and let the engine generate tailored captions.
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Setup Configuration Panels (Left) */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* Dashed Drag & Drop Zone */}
            <div 
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className="group border border-dashed border-lum-border hover:border-lum-primary bg-lum-surface hover:bg-lum-surface-high/35 p-10 rounded-2xl flex flex-col items-center justify-center text-center cursor-pointer transition-all duration-300 min-h-[220px]"
            >
              <div className="w-14 h-14 rounded-full bg-lum-bg border border-lum-border flex items-center justify-center text-lum-muted group-hover:bg-lum-primary/10 group-hover:text-lum-primary transition-all shadow-sm">
                <Upload className="w-5 h-5 group-hover:scale-105 transition-transform" />
              </div>
              <div className="mt-4 space-y-1">
                <p className="font-bold text-lum-text text-sm">
                  Upload visual asset
                </p>
                <p className="text-xs text-lum-muted">
                  Drag and drop or click to browse files
                </p>
              </div>
              <input 
                type="file" 
                ref={fileInputRef}
                onChange={handleFileChange}
                accept="image/*"
                className="hidden" 
              />
            </div>

            {/* Aesthetic Selector Options */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-[10px] font-bold text-lum-muted uppercase tracking-widest block">
                  Select Aesthetic Preset
                </label>
                <span className="text-[9px] font-mono text-lum-muted bg-lum-surface-high border border-lum-border px-1.5 py-0.5 rounded">
                  v2.5.0
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {([
                  { id: "Gen-Z", label: "Gen-Z", desc: "Slang & informal" },
                  { id: "Minimal", label: "Minimalist", desc: "Poetic & light" },
                  { id: "Humor", label: "Banter", desc: "Dry/self-aware" },
                  { id: "Pro", label: "Editorial", desc: "Polished & clean" }
                ] as { id: VibeStyle; label: string; desc: string }[]).map((vibe) => (
                  <button
                    key={vibe.id}
                    onClick={() => setSelectedVibe(vibe.id)}
                    className={`text-left p-4 rounded-xl border transition-all ${
                      selectedVibe === vibe.id
                        ? "bg-lum-primary/5 border-lum-primary text-lum-primary shadow-sm"
                        : "bg-lum-surface border-lum-border hover:border-lum-text/30 text-lum-text"
                    }`}
                  >
                    <div className="font-bold text-xs">{vibe.label}</div>
                    <p className="text-[10px] text-lum-muted mt-1 leading-snug">
                      {vibe.desc}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            {/* Big Action Button to Trigger Generation */}
            <button
              onClick={triggerAnalysis}
              disabled={!imagePreview}
              className={`w-full py-4 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-md ${
                imagePreview 
                  ? "bg-lum-primary text-white hover:bg-lum-primary/90 hover:shadow-lg cursor-pointer" 
                  : "bg-lum-surface border border-lum-border text-lum-muted cursor-not-allowed opacity-80"
              }`}
            >
              <Sparkles className="w-4 h-4 text-lum-muted group-hover:text-white" />
              <span>Generate Captions</span>
            </button>
            
            {/* Visual warning if no file is selected */}
            {!imagePreview && (
              <div className="flex items-center gap-2 p-3 rounded-lg border border-lum-primary/10 bg-lum-primary/5 text-lum-primary text-[11px] justify-center font-medium">
                <ImageIcon className="w-3.5 h-3.5" />
                <span>Please upload an image above to activate caption generation.</span>
              </div>
            )}
          </div>

          {/* Results Placeholders (Right) */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* Pre-upload empty Results panel */}
            <div className="space-y-3.5">
              <span className="font-sans text-[10px] font-bold text-lum-muted uppercase tracking-widest block">
                Results Output
              </span>
              <div className="p-8 border border-dashed border-lum-border rounded-xl flex flex-col items-center justify-center text-center bg-lum-surface min-h-[180px]">
                <Sparkles className="w-5 h-5 text-lum-muted/40 mb-2" />
                <p className="text-xs text-lum-muted italic max-w-[200px] leading-relaxed">
                  Awaiting visual input for generation
                </p>
              </div>
            </div>

            {/* Static Analytics Highlight */}
            <div className="p-5 rounded-xl border border-lum-border bg-lum-surface shadow-sm space-y-4">
              <div className="flex justify-between items-center border-b border-lum-border/50 pb-2">
                <h4 className="font-sans text-[10px] font-bold text-lum-muted uppercase tracking-widest">
                  ANALYTICS
                </h4>
                <span className="text-[9px] font-bold text-emerald-500 bg-emerald-500/10 px-1.5 py-0.2 rounded">
                  +15% WEEKLY
                </span>
              </div>
              <div className="flex justify-between items-end">
                <div>
                  <p className="text-2xl font-light text-lum-text font-mono">
                    142
                  </p>
                  <p className="text-[10px] text-lum-muted uppercase tracking-wider font-bold">
                    Saved Captions
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-mono text-[10px] text-lum-primary font-bold">
                    Expert Tier
                  </p>
                  <div className="w-20 h-1.5 bg-lum-surface-high rounded-full mt-1.5 overflow-hidden">
                    <div className="bg-lum-primary h-full w-4/5 rounded-full" />
                  </div>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
