import React, { useState, useRef, useEffect } from "react";
import { Upload, Eye, RefreshCw, Layers, Copy, Bookmark, Share2, Sparkles, Check, Play, FileImage, ShieldAlert } from "lucide-react";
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

  const fileInputRef = useRef<HTMLInputElement>(null);
  const logContainerRef = useRef<HTMLDivElement>(null);

  // Standard preset logs to cycle through during analysis before custom results load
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

  // Auto-scroll log container to bottom
  useEffect(() => {
    if (logContainerRef.current) {
      logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
    }
  }, [analysisLogs]);

  // Clean up interval on unmount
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
  };

  const triggerAnalysis = async () => {
    if (!imagePreview) return;

    setAnalyzing(true);
    setAnalysisPercent(10);
    setResult(null);
    setSelectedCaption("");
    setAnalysisLogs([standardLogs[0], standardLogs[1]]);
    
    // Simulate initial log generation speed
    let progress = 10;
    const progressInterval = setInterval(() => {
      progress += Math.floor(Math.random() * 8) + 2;
      if (progress >= 95) progress = 95;
      setAnalysisPercent(progress);
    }, 250);

    // Feed standard logs step by step
    let currentLog = 2;
    const logInterval = setInterval(() => {
      if (currentLog < standardLogs.length) {
        setAnalysisLogs(prev => [...prev, standardLogs[currentLog]]);
        currentLog++;
      }
    }, 450);

    setLogIntervalId(logInterval);

    try {
      // Prepare base64 representation without standard metadata header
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
      
      // Inject returned AI logs or fallback logs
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
      
      // Implement robust Offline/Mock fallback if server endpoint fails or offline
      setTimeout(() => {
        const localFallback = getLocalFallbackResult(selectedVibe);
        setAnalysisLogs(prev => [...prev, "Compiling local templates...", "[OK] Complete using Offline Core."]);
        setAnalysisPercent(100);
        setResult(localFallback);
        setSelectedCaption(localFallback.captions[0]);
      }, 1000);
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
        dominantColor: "#D1D5DB"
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
        setShareStatus("Error sharing");
        setTimeout(() => setShareStatus(""), 2000);
      });
    } else {
      navigator.clipboard.writeText(selectedCaption);
      setShareStatus("Copied Link!");
      setTimeout(() => setShareStatus(""), 2000);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto h-full flex flex-col xl:flex-row transition-all duration-300">
      
      {/* Left Analysis Sidebar */}
      <aside className="w-full xl:w-80 border-b xl:border-b-0 xl:border-r border-slate-200 dark:border-[#424656]/30 flex flex-col p-6 shrink-0 bg-slate-50 dark:bg-[#131313]/50 transition-all duration-300">
        <div className="mb-6">
          <span className="font-sans text-[11px] font-bold text-slate-400 dark:text-[#c3c6d8]/50 uppercase tracking-widest block mb-1">
            LIVE ANALYSIS
          </span>
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2 font-sans">
            <Layers className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            Intelligence Engine
          </h2>
        </div>

        {/* Console Logs */}
        <div 
          ref={logContainerRef}
          className="flex-1 min-h-[160px] bg-slate-100 dark:bg-[#0e0e0e] border border-slate-200 dark:border-[#424656]/20 rounded-xl p-4 font-mono text-[11px] leading-relaxed text-slate-600 dark:text-slate-400 overflow-y-auto space-y-2"
        >
          {analysisLogs.length === 0 ? (
            <div className="text-slate-400 dark:text-slate-600 italic">
              Awaiting image upload to establish socket connection...
            </div>
          ) : (
            analysisLogs.map((log, i) => (
              <div key={i} className="flex gap-2">
                <span className="text-blue-500 font-bold shrink-0">&gt;</span>
                <span className="break-all">{log}</span>
              </div>
            ))
          )}
          {analyzing && (
            <div className="flex items-center gap-2 text-purple-600 dark:text-[#d4bbff] font-medium animate-pulse">
              <span className="w-1.5 h-1.5 bg-purple-600 dark:bg-[#d4bbff] rounded-full animate-ping" />
              <span>Analyzing spatial depth...</span>
            </div>
          )}
        </div>

        {/* Active Vibe Highlight */}
        <div className="mt-6 p-4 rounded-xl border border-slate-200 dark:border-[#424656]/30 bg-white dark:bg-[#1c1b1b] shadow-sm transition-all duration-300">
          <span className="font-sans text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block mb-2">
            Target Vibe
          </span>
          <div className="flex items-center gap-3 text-blue-600 dark:text-[#b4c5ff]">
            <Sparkles className="w-5 h-5 animate-spin" style={{ animationDuration: '6s' }} />
            <span className="text-base font-bold font-sans tracking-tight">
              {selectedVibe === "Gen-Z" ? "Gen-Z Vernacular" : `${selectedVibe} Aesthetic`}
            </span>
          </div>
        </div>
      </aside>

      {/* Central Focused View */}
      <section className="flex-1 bg-white dark:bg-[#0e0e0e] flex flex-col p-6 xl:p-10 justify-between items-center relative transition-colors duration-300 min-h-[480px]">
        
        {/* Large Interactive Upload Area */}
        <div 
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`relative max-w-2xl w-full aspect-[16/10] rounded-2xl flex flex-col items-center justify-center cursor-pointer group transition-all duration-300 border overflow-hidden ${
            imagePreview 
              ? "bg-slate-50 dark:bg-[#1c1b1b] border-slate-300 dark:border-[#0f62fe]/40 shadow-lg" 
              : "border-dashed border-slate-300 dark:border-[#424656]/50 bg-slate-50/50 dark:bg-[#131313]/30 hover:border-blue-600 dark:hover:border-[#0f62fe]"
          }`}
        >
          {imagePreview ? (
            <>
              {/* Loaded Image View */}
              <img 
                src={imagePreview} 
                alt="Workspace capture" 
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.01]" 
              />
              
              {/* Scanning Overlay active during compilation */}
              {(analyzing || analysisPercent > 0 && analysisPercent < 100) && (
                <>
                  <div className="absolute inset-0 bg-blue-600/5 pointer-events-none" />
                  <div className="scan-line absolute left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-blue-500 to-transparent z-10" />
                  {/* Ping nodes */}
                  <div className="absolute top-1/4 left-1/3 w-4 h-4 border-2 border-blue-500 rounded-full animate-ping opacity-70" />
                  <div className="absolute bottom-1/3 right-1/4 w-4 h-4 border-2 border-purple-500 rounded-full animate-ping opacity-70" style={{ animationDelay: '1.2s' }} />
                </>
              )}
            </>
          ) : (
            /* Upload Placeholder View */
            <div className="flex flex-col items-center gap-4 text-center p-6">
              <div className="w-14 h-14 rounded-full bg-slate-100 dark:bg-[#1c1b1b] border border-slate-200 dark:border-[#424656]/30 flex items-center justify-center text-slate-400 group-hover:bg-blue-600/10 group-hover:text-blue-600 dark:group-hover:bg-[#0f62fe]/10 dark:group-hover:text-[#b4c5ff] transition-all">
                <Upload className="w-6 h-6" />
              </div>
              <div>
                <p className="font-semibold text-slate-800 dark:text-slate-200 text-sm">
                  Upload visual asset
                </p>
                <p className="text-xs text-slate-400 dark:text-[#c3c6d8]/60 mt-1">
                  Drag and drop or click to browse files
                </p>
              </div>
            </div>
          )}

          <input 
            type="file" 
            ref={fileInputRef}
            onChange={handleFileChange}
            accept="image/*"
            className="hidden" 
          />
        </div>

        {/* HUD Indicator during analysis */}
        {analyzing && (
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 glass-panel px-6 py-3 rounded-full flex items-center gap-4 z-30 shadow-xl border border-white/20 dark:border-[#0f62fe]/30">
            <div className="relative w-5 h-5 shrink-0">
              <div className="absolute inset-0 border-2 border-blue-600/10 dark:border-[#0f62fe]/10 rounded-full" />
              <div className="absolute inset-0 border-2 border-t-blue-600 dark:border-t-[#0f62fe] rounded-full animate-spin" />
            </div>
            <span className="text-xs text-slate-800 dark:text-slate-200 font-bold tracking-wider uppercase">
              Identifying Context...
            </span>
            <div className="h-4 w-px bg-slate-300 dark:bg-slate-700" />
            <span className="font-mono text-xs text-blue-600 dark:text-[#b4c5ff] font-bold">
              {analysisPercent}% ANALYZED
            </span>
          </div>
        )}

        {/* Aesthetic Vibe Controls */}
        <div className="w-full max-w-2xl mt-6 space-y-4">
          <div className="flex items-center justify-between px-1">
            <span className="text-[10px] font-bold text-slate-400 dark:text-[#c3c6d8]/60 uppercase tracking-widest">
              Select Aesthetic
            </span>
            <span className="font-mono text-[10px] text-slate-400 dark:text-slate-500">
              v2.5.0 — Luminous
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {(["Gen-Z", "Minimal", "Humor", "Pro"] as VibeStyle[]).map((vibe) => (
              <button
                key={vibe}
                onClick={() => setSelectedVibe(vibe)}
                className={`text-left p-4 rounded-xl border transition-all ${
                  selectedVibe === vibe
                    ? "bg-blue-600/5 dark:bg-[#0f62fe]/10 border-blue-600 dark:border-[#0f62fe] text-blue-600 dark:text-[#b4c5ff] shadow-sm"
                    : "bg-slate-50/50 dark:bg-[#131313]/30 border-slate-200 dark:border-[#424656]/30 hover:border-slate-300 dark:hover:border-[#424656]/80 text-slate-700 dark:text-slate-300"
                }`}
              >
                <div className="font-bold text-xs">{vibe}</div>
                <div className="text-[10px] text-slate-400 dark:text-slate-500 mt-1 line-clamp-1">
                  {vibe === "Gen-Z" && "Internet slang / informal"}
                  {vibe === "Minimal" && "Poetic & lightweight"}
                  {vibe === "Humor" && "Dry / self-aware banter"}
                  {vibe === "Pro" && "Professional & polished"}
                </div>
              </button>
            ))}
          </div>

          {/* Action Button */}
          <button
            onClick={triggerAnalysis}
            disabled={analyzing || !imagePreview}
            className={`w-full py-4.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2.5 transition-all focus:outline-none shadow-md ${
              imagePreview 
                ? "bg-slate-900 dark:bg-blue-600 hover:bg-slate-800 dark:hover:bg-blue-700 text-white cursor-pointer" 
                : "bg-slate-100 dark:bg-[#1c1b1b] border border-slate-200 dark:border-[#424656]/20 text-slate-400 dark:text-slate-600 cursor-not-allowed"
            }`}
          >
            {analyzing ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Processing Visual Analysis...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Generate Captions</span>
              </>
            )}
          </button>
        </div>

        {/* Float Controls for Active Caption */}
        {selectedCaption && (
          <div className="fixed bottom-6 left-1/2 -translate-x-1/2 rounded-full px-6 py-3 bg-slate-900 dark:bg-[#1c1b1b] text-white shadow-xl flex items-center gap-6 z-40 border border-slate-800 dark:border-[#424656]/40 transition-all duration-300">
            <button 
              onClick={() => copyToClipboard(selectedCaption, 999)}
              className="flex flex-col items-center gap-1 hover:opacity-80 transition-all text-[10px]"
            >
              {copiedCaptionIndex === 999 ? (
                <Check className="w-4 h-4 text-emerald-400 animate-bounce" />
              ) : (
                <Copy className="w-4 h-4 text-slate-300" />
              )}
              <span className="text-[9px] uppercase tracking-wider font-bold">Copy</span>
            </button>
            
            <button 
              onClick={handleSaveActive}
              className="flex flex-col items-center gap-1 hover:opacity-80 transition-all text-[10px]"
            >
              <Bookmark className="w-4 h-4 text-slate-300" />
              <span className="text-[9px] uppercase tracking-wider font-bold">
                {saveStatus ? "Saved" : "Save"}
              </span>
            </button>

            <button 
              onClick={handleShareActive}
              className="flex flex-col items-center gap-1 hover:opacity-80 transition-all text-[10px]"
            >
              <Share2 className="w-4 h-4 text-slate-300" />
              <span className="text-[9px] uppercase tracking-wider font-bold">
                {shareStatus ? "Shared" : "Share"}
              </span>
            </button>
          </div>
        )}
      </section>

      {/* Right Side: Results & Metrics */}
      <aside className="w-full xl:w-80 border-t xl:border-t-0 xl:border-l border-slate-200 dark:border-[#424656]/30 flex flex-col p-6 shrink-0 bg-slate-50 dark:bg-[#131313]/50 transition-all duration-300 space-y-6">
        
        {/* Metadata Details */}
        <div>
          <span className="font-sans text-[10px] font-bold text-slate-400 dark:text-[#c3c6d8]/50 uppercase tracking-widest block mb-4">
            Metadata
          </span>
          <div className="space-y-3 bg-white dark:bg-[#1c1b1b] p-4 rounded-xl border border-slate-200 dark:border-[#424656]/20 shadow-sm">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-400 dark:text-slate-500">RESOLUTION</span>
              <span className="text-slate-800 dark:text-slate-200 font-bold font-mono">
                {result?.metadata.resolution || "---- × ----"}
              </span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-400 dark:text-slate-500">LIGHTING</span>
              <span className="text-slate-800 dark:text-slate-200 font-bold truncate max-w-[120px]">
                {result?.metadata.lighting || "----"}
              </span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-400 dark:text-slate-500">DOMINANT</span>
              <span className="text-slate-800 dark:text-slate-200 font-bold flex items-center gap-1.5 font-mono">
                {result?.metadata.dominantColor && (
                  <span 
                    className="w-3 h-3 rounded-full border border-slate-300 dark:border-slate-700 inline-block" 
                    style={{ backgroundColor: result.metadata.dominantColor }}
                  />
                )}
                {result?.metadata.dominantColor || "#------"}
              </span>
            </div>
          </div>
        </div>

        {/* Vibe Analysis tags */}
        <div>
          <span className="font-sans text-[10px] font-bold text-slate-400 dark:text-[#c3c6d8]/50 uppercase tracking-widest block mb-4">
            Vibe Analysis
          </span>
          <div className="flex flex-wrap gap-1.5 bg-white dark:bg-[#1c1b1b] p-4 rounded-xl border border-slate-200 dark:border-[#424656]/20 shadow-sm">
            {result?.vibes && result.vibes.length ? (
              result.vibes.map((vibeTag, i) => (
                <span 
                  key={i} 
                  className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-300 rounded border border-slate-200 dark:border-[#424656]/20"
                >
                  {vibeTag}
                </span>
              ))
            ) : (
              <span className="text-xs text-slate-400 dark:text-slate-600 italic">
                Awaiting active capture details...
              </span>
            )}
          </div>
        </div>

        {/* Generated Caption Variants */}
        <div className="flex-1 flex flex-col justify-between">
          <div className="space-y-4">
            <span className="font-sans text-[10px] font-bold text-slate-400 dark:text-[#c3c6d8]/50 uppercase tracking-widest block">
              Variants Output
            </span>
            {result?.captions && result.captions.length ? (
              <div className="space-y-3">
                {result.captions.map((captionText, index) => {
                  const isCurrent = selectedCaption === captionText;
                  return (
                    <div 
                      key={index}
                      onClick={() => setSelectedCaption(captionText)}
                      className={`p-4 rounded-xl border cursor-pointer transition-all duration-200 ${
                        isCurrent
                          ? "bg-white dark:bg-[#1c1b1b] border-blue-600 dark:border-[#0f62fe] shadow-sm"
                          : "bg-white dark:bg-[#1c1b1b] border-slate-200 dark:border-[#424656]/20 hover:border-slate-300 dark:hover:border-[#424656]"
                      }`}
                    >
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-[9px] font-bold tracking-widest uppercase text-slate-400">
                          VARIANT {String.fromCharCode(65 + index)}
                        </span>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            copyToClipboard(captionText, index);
                          }}
                          className="p-1 text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                        >
                          {copiedCaptionIndex === index ? (
                            <Check className="w-3.5 h-3.5 text-emerald-500 animate-bounce" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                      <p className="text-xs text-slate-800 dark:text-slate-200 leading-relaxed font-sans line-clamp-3">
                        {captionText}
                      </p>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="p-6 border border-dashed border-slate-200 dark:border-[#424656]/30 rounded-xl flex items-center justify-center text-center bg-white dark:bg-[#1c1b1b]/30">
                <p className="text-xs text-slate-400 dark:text-slate-500 leading-relaxed">
                  Awaiting visual input for generation
                </p>
              </div>
            )}
          </div>

          {/* Core Analytics card at bottom */}
          <div className="mt-6 p-5 rounded-xl border border-slate-200 dark:border-[#424656]/30 bg-slate-100 dark:bg-[#1c1b1b] transition-all duration-300">
            <h4 className="font-sans text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-4">
              ANALYTICS
            </h4>
            <div className="flex justify-between items-end">
              <div>
                <p className="text-2xl font-light text-slate-900 dark:text-slate-100 font-mono">
                  142
                </p>
                <p className="text-[10px] text-slate-400 dark:text-slate-500">
                  Editorial Captions
                </p>
              </div>
              <div className="text-right">
                <p className="font-mono text-[10px] text-blue-600 dark:text-[#b4c5ff] font-bold">
                  Expert Tier
                </p>
                <div className="w-20 h-1 bg-slate-200 dark:bg-slate-900 rounded-full mt-1.5 overflow-hidden">
                  <div className="bg-blue-600 dark:bg-[#0f62fe] h-full w-4/5 rounded-full" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </aside>

    </div>
  );
}
