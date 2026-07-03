import React, { useState, useEffect } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { collection, query, where, getDocs, addDoc, deleteDoc, doc, orderBy } from "firebase/firestore";
import { auth, db } from "./firebase";
import AuthScreen from "./components/AuthScreen";
import Sidebar from "./components/Sidebar";
import WorkshopView from "./components/WorkshopView";
import GalleryView from "./components/GalleryView";
import LabView from "./components/LabView";
import { SavedCaption, BrandSliders, UserProfile, GenerationResult } from "./types";
import { Sparkles, Sun, Moon, LogOut, LayoutGrid, Award, ShieldAlert, Cpu } from "lucide-react";

export default function App() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  // Tab State: "Workshop" | "Gallery" | "Lab"
  const [activeTab, setActiveTab] = useState<"Workshop" | "Gallery" | "Lab">("Workshop");
  
  // Left Sidebar Presets Selector
  const [activePreset, setActivePreset] = useState("recent");

  // Custom Personalization State (synchronizes with Generation inputs)
  const [sliders, setSliders] = useState<BrandSliders>({
    wit: 85,
    sarcasm: 32,
    professionalism: 60
  });
  const [personalContext, setPersonalContext] = useState("");

  // Saved Captions List
  const [savedCaptions, setSavedCaptions] = useState<SavedCaption[]>([]);
  const [captionsLoading, setCaptionsLoading] = useState(false);

  // Responsive Layout Theme (Dark/Light)
  const [darkMode, setDarkMode] = useState(() => {
    const cached = localStorage.getItem("caption_me_dark_mode");
    if (cached !== null) {
      return cached === "true";
    }
    return true; // Default is Dark Mode
  });

  // Offline status tracking
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  // Listen to Auth State
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser) {
        setUser({
          email: currentUser.email,
          uid: currentUser.uid,
          isAnonymous: currentUser.isAnonymous,
          displayName: currentUser.displayName || undefined
        });
      } else {
        setUser(null);
      }
      setAuthLoading(false);
    });
    return unsubscribe;
  }, []);

  // Monitor network connectivity
  useEffect(() => {
    const goOnline = () => setIsOnline(true);
    const goOffline = () => setIsOnline(false);

    window.addEventListener("online", goOnline);
    window.addEventListener("offline", goOffline);

    return () => {
      window.removeEventListener("online", goOnline);
      window.removeEventListener("offline", goOffline);
    };
  }, []);

  // Listen for preset change to map to styles
  useEffect(() => {
    if (activePreset === "minimalist") {
      setSliders({ wit: 40, sarcasm: 5, professionalism: 80 });
      setActiveTab("Workshop");
    } else if (activePreset === "cybernetic") {
      setSliders({ wit: 90, sarcasm: 55, professionalism: 30 });
      setActiveTab("Workshop");
    } else if (activePreset === "vintage") {
      setSliders({ wit: 65, sarcasm: 15, professionalism: 50 });
      setActiveTab("Workshop");
    } else if (activePreset === "recent") {
      setActiveTab("Workshop");
    } else if (activePreset === "editorial") {
      setSliders({ wit: 70, sarcasm: 0, professionalism: 95 });
      setActiveTab("Workshop");
    }
  }, [activePreset]);

  // Load Saved Captions
  useEffect(() => {
    if (!user) {
      setSavedCaptions([]);
      return;
    }

    const loadCaptions = async () => {
      setCaptionsLoading(true);
      
      // 1. If offline, load directly from local storage cache
      if (!isOnline) {
        const localCache = localStorage.getItem(`caption_me_cache_${user.uid}`);
        if (localCache) {
          setSavedCaptions(JSON.parse(localCache));
        }
        setCaptionsLoading(false);
        return;
      }

      // 2. If online, fetch from Cloud Firestore
      try {
        const q = query(
          collection(db, "captions"),
          where("userId", "==", user.uid),
          orderBy("createdAt", "desc")
        );
        const querySnapshot = await getDocs(q);
        const list: SavedCaption[] = [];
        querySnapshot.forEach((docSnap) => {
          list.push({
            id: docSnap.id,
            ...(docSnap.data() as Omit<SavedCaption, "id">)
          });
        });

        setSavedCaptions(list);
        
        // Cache backup in local storage
        localStorage.setItem(`caption_me_cache_${user.uid}`, JSON.stringify(list));
      } catch (err) {
        console.error("Firestore loading failed, falling back to cache:", err);
        const localCache = localStorage.getItem(`caption_me_cache_${user.uid}`);
        if (localCache) {
          setSavedCaptions(JSON.parse(localCache));
        }
      } finally {
        setCaptionsLoading(false);
      }
    };

    loadCaptions();
  }, [user, isOnline]);

  // Apply Dark/Light CSS Root class
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
    localStorage.setItem("caption_me_dark_mode", String(darkMode));
  }, [darkMode]);

  // Handle Log Out
  const handleSignOut = async () => {
    try {
      await signOut(auth);
      setUser(null);
    } catch (err) {
      console.error("Sign out failed:", err);
    }
  };

  // Handle Save New Caption
  const handleSaveCaption = async (
    captionText: string,
    style: string,
    imageBase64: string,
    resultDetails: GenerationResult
  ) => {
    if (!user) return;

    const newCaption: Omit<SavedCaption, "id"> = {
      userId: user.uid,
      caption: captionText,
      style: style,
      createdAt: Date.now(),
      resolution: resultDetails.metadata.resolution,
      lighting: resultDetails.metadata.lighting,
      dominantColor: resultDetails.metadata.dominantColor,
      vibes: resultDetails.vibes,
      imageBase64: imageBase64 // store low res preview
    };

    // 1. If offline, save locally
    if (!isOnline) {
      const offlineId = "offline_" + Math.random().toString(36).substr(2, 9);
      const updatedList = [{ id: offlineId, ...newCaption }, ...savedCaptions];
      setSavedCaptions(updatedList);
      localStorage.setItem(`caption_me_cache_${user.uid}`, JSON.stringify(updatedList));
      return;
    }

    // 2. If online, upload to Firestore
    try {
      const docRef = await addDoc(collection(db, "captions"), newCaption);
      const loadedCaption: SavedCaption = {
        id: docRef.id,
        ...newCaption
      };
      const updatedList = [loadedCaption, ...savedCaptions];
      setSavedCaptions(updatedList);
      localStorage.setItem(`caption_me_cache_${user.uid}`, JSON.stringify(updatedList));
    } catch (err) {
      console.error("Failed to upload caption to Firestore:", err);
      // Fallback local save
      const offlineId = "offline_" + Math.random().toString(36).substr(2, 9);
      const updatedList = [{ id: offlineId, ...newCaption }, ...savedCaptions];
      setSavedCaptions(updatedList);
    }
  };

  // Handle Delete Caption
  const handleDeleteCaption = async (id: string) => {
    if (!user) return;

    const updatedList = savedCaptions.filter(item => item.id !== id);
    setSavedCaptions(updatedList);
    localStorage.setItem(`caption_me_cache_${user.uid}`, JSON.stringify(updatedList));

    if (!isOnline || id.startsWith("offline_")) {
      // Local deletion complete
      return;
    }

    try {
      await deleteDoc(doc(db, "captions", id));
    } catch (err) {
      console.error("Failed to delete from Firestore:", err);
    }
  };

  // Handle Reset Presets
  const handleResetPresets = () => {
    setSliders({
      wit: 85,
      sarcasm: 32,
      professionalism: 60
    });
    setPersonalContext("");
    setActivePreset("recent");
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#131313] text-white flex flex-col items-center justify-center gap-4">
        <div className="w-10 h-10 border-4 border-blue-600/25 border-t-blue-500 rounded-full animate-spin" />
        <span className="text-xs font-mono uppercase tracking-widest text-slate-500 animate-pulse">
          Establishing Secure Session...
        </span>
      </div>
    );
  }

  if (!user) {
    return <AuthScreen onSuccess={() => {}} />;
  }

  return (
    <div className="min-h-screen bg-white dark:bg-[#0e0e0e] text-slate-900 dark:text-[#e5e2e1] flex flex-col font-sans transition-colors duration-300">
      
      {/* Top Header Shell */}
      <header className="fixed top-0 left-0 right-0 h-16 z-50 glass-panel border-b border-slate-200 dark:border-[#424656]/30 px-6 md:px-10 flex justify-between items-center transition-all duration-300">
        
        {/* Brand Logo */}
        <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => { setActiveTab("Workshop"); setActivePreset("recent"); }}>
          <span className="w-8 h-8 bg-blue-600 dark:bg-[#0f62fe] rounded-lg flex items-center justify-center text-white font-bold select-none shadow-md shadow-blue-500/10">
            <LayoutGrid className="w-4 h-4" />
          </span>
          <span className="font-bold text-lg tracking-tight text-slate-950 dark:text-white font-sans">
            Caption Me
          </span>
        </div>

        {/* Center navigation tabs */}
        <nav className="hidden md:flex gap-8 items-center h-full text-xs font-semibold tracking-wide uppercase">
          <button
            onClick={() => { setActiveTab("Workshop"); setActivePreset("recent"); }}
            className={`h-full border-b-2 px-1 transition-all flex items-center ${
              activeTab === "Workshop"
                ? "border-blue-600 dark:border-blue-400 text-blue-600 dark:text-blue-400 font-bold"
                : "border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
            }`}
          >
            Workshop
          </button>
          <button
            onClick={() => setActiveTab("Gallery")}
            className={`h-full border-b-2 px-1 transition-all flex items-center ${
              activeTab === "Gallery"
                ? "border-blue-600 dark:border-blue-400 text-blue-600 dark:text-blue-400 font-bold"
                : "border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
            }`}
          >
            Gallery
          </button>
          <button
            onClick={() => setActiveTab("Lab")}
            className={`h-full border-b-2 px-1 transition-all flex items-center ${
              activeTab === "Lab"
                ? "border-blue-600 dark:border-blue-400 text-blue-600 dark:text-blue-400 font-bold"
                : "border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
            }`}
          >
            Lab
          </button>
        </nav>

        {/* Right side controls */}
        <div className="flex items-center gap-4">
          
          {/* Dark Mode Switch */}
          <button
            onClick={() => setDarkMode(!darkMode)}
            className="p-2 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-[#424656]/30 text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-[#b4c5ff] transition-all"
            title={darkMode ? "Switch to light mode" : "Switch to dark mode"}
          >
            {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {/* User profile identifier / tab switcher */}
          <button 
            onClick={() => setActiveTab("Lab")}
            className="text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hidden sm:inline-block px-1"
          >
            Profile
          </button>

          {/* Sign Out Button */}
          <button
            onClick={handleSignOut}
            className="hidden sm:flex bg-slate-100 dark:bg-[#1c1b1b] text-slate-700 dark:text-[#e5e2e1] hover:bg-slate-200 dark:hover:bg-[#2a2a2a] border border-slate-200 dark:border-[#424656]/30 px-4 py-2 rounded-lg text-xs font-semibold transition-all items-center gap-1.5"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </header>

      {/* Main Workspace Frame */}
      <div className="flex-1 pt-16 flex overflow-hidden h-[calc(100vh-64px)]">
        
        {/* Left presets side bar (visible on screen-width > lg) */}
        <div className="hidden lg:block shrink-0">
          <Sidebar
            activePreset={activePreset}
            setActivePreset={setActivePreset}
            onNewVibeClick={() => { setActiveTab("Lab"); }}
            isOnline={isOnline}
          />
        </div>

        {/* View Router */}
        <main className="flex-1 h-full overflow-hidden flex flex-col bg-slate-50 dark:bg-[#0e0e0e] transition-colors duration-300">
          {activeTab === "Workshop" && (
            <WorkshopView
              onSaveCaption={handleSaveCaption}
              sliders={sliders}
              personalContext={personalContext}
              isOnline={isOnline}
            />
          )}

          {activeTab === "Gallery" && (
            <GalleryView
              savedCaptions={savedCaptions}
              onDeleteCaption={handleDeleteCaption}
              onNavigateToWorkshop={() => { setActiveTab("Workshop"); setActivePreset("recent"); }}
              isOnline={isOnline}
            />
          )}

          {activeTab === "Lab" && (
            <LabView
              sliders={sliders}
              setSliders={setSliders}
              personalContext={personalContext}
              setPersonalContext={setPersonalContext}
              user={user}
              onSignOut={handleSignOut}
              onResetPresets={handleResetPresets}
              savedCaptionsCount={savedCaptions.length}
            />
          )}
        </main>
      </div>

      {/* Floating Bottom Navigation (Only visible on mobile viewports for compact screen switching) */}
      <nav className="md:hidden fixed bottom-6 left-1/2 -translate-x-1/2 rounded-full px-5 py-2 bg-slate-900/90 dark:bg-[#121212]/95 text-white backdrop-blur-md border border-slate-800 dark:border-slate-800 shadow-2xl flex items-center gap-5 z-40 transition-all duration-300">
        <button
          onClick={() => { setActiveTab("Workshop"); setActivePreset("recent"); }}
          className={`flex flex-col items-center p-2 rounded-full ${activeTab === "Workshop" ? "text-blue-400" : "text-slate-400"}`}
        >
          <Sparkles className="w-5 h-5" />
          <span className="text-[8px] uppercase tracking-widest font-bold mt-0.5">Workshop</span>
        </button>
        <button
          onClick={() => setActiveTab("Gallery")}
          className={`flex flex-col items-center p-2 rounded-full ${activeTab === "Gallery" ? "text-blue-400" : "text-slate-400"}`}
        >
          <LayoutGrid className="w-5 h-5" />
          <span className="text-[8px] uppercase tracking-widest font-bold mt-0.5">Gallery</span>
        </button>
        <button
          onClick={() => setActiveTab("Lab")}
          className={`flex flex-col items-center p-2 rounded-full ${activeTab === "Lab" ? "text-blue-400" : "text-slate-400"}`}
        >
          <Award className="w-5 h-5" />
          <span className="text-[8px] uppercase tracking-widest font-bold mt-0.5">Lab</span>
        </button>
      </nav>

    </div>
  );
}
