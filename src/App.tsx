import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, 
  Image as ImageIcon, 
  Download, 
  RefreshCw, 
  Monitor, 
  Smartphone, 
  ChevronRight,
  Loader2,
  Info,
  Palette,
  Layout
} from 'lucide-react';
import { STYLES, enhancePrompt, generateWallpaper, EnhancedPrompt } from './services/geminiService';
import { cn, getDeviceAspectRatio } from './utils';

export default function App() {
  const [prompt, setPrompt] = useState('');
  const [selectedStyle, setSelectedStyle] = useState(STYLES[0].id);
  const [customStyle, setCustomStyle] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [enhancedPrompt, setEnhancedPrompt] = useState<EnhancedPrompt | null>(null);
  const [aspectRatio, setAspectRatio] = useState<"1:1" | "9:16" | "16:9" | "3:4" | "4:3">("9:16");
  const [error, setError] = useState<string | null>(null);
  const [progressMessage, setProgressMessage] = useState("");

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setAspectRatio(getDeviceAspectRatio());
  }, []);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    
    setIsGenerating(true);
    setError(null);
    setGeneratedImage(null);
    
    try {
      setProgressMessage("Agentic reasoning: Enhancing your prompt...");
      const enhanced = await enhancePrompt(prompt, selectedStyle, customStyle);
      setEnhancedPrompt(enhanced);
      
      setProgressMessage("Visual Synthesis: Orchestrating pixels...");
      const imageUrl = await generateWallpaper(enhanced, aspectRatio);
      setGeneratedImage(imageUrl);
    } catch (err) {
      console.error(err);
      setError("Failed to generate wallpaper. Please try again.");
    } finally {
      setIsGenerating(false);
      setProgressMessage("");
    }
  };

  const downloadImage = () => {
    if (!generatedImage) return;
    const link = document.createElement('a');
    link.href = generatedImage;
    link.download = `aura-wallpaper-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans selection:bg-emerald-500/30 overflow-x-hidden">
      {/* Background Atmosphere */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-emerald-500/10 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-500/10 blur-[120px] rounded-full" />
      </div>

      <main className="relative z-10 max-w-7xl mx-auto px-4 py-8 md:py-12">
        {/* Header */}
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-3"
          >
            <div className="w-12 h-12 bg-emerald-500 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-500/20">
              <Sparkles className="text-black w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Aura</h1>
              <p className="text-xs text-zinc-500 uppercase tracking-widest font-semibold">AI Wallpaper Studio</p>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-2 p-1 bg-zinc-900/50 border border-zinc-800 rounded-xl backdrop-blur-md"
          >
            {[
              { id: "9:16", icon: Smartphone, label: "Mobile" },
              { id: "16:9", icon: Monitor, label: "Desktop" },
              { id: "1:1", icon: Layout, label: "Square" }
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => setAspectRatio(item.id as any)}
                className={cn(
                  "flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm transition-all",
                  aspectRatio === item.id 
                    ? "bg-zinc-800 text-white shadow-sm" 
                    : "text-zinc-500 hover:text-zinc-300"
                )}
              >
                <item.icon className="w-4 h-4" />
                <span className="hidden sm:inline">{item.label}</span>
              </button>
            ))}
          </motion.div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Column: Controls */}
          <div className="lg:col-span-5 space-y-8">
            <section className="space-y-4">
              <div className="flex items-center gap-2 text-emerald-400">
                <Palette className="w-4 h-4" />
                <h2 className="text-xs font-bold uppercase tracking-widest">Artistic Style</h2>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {STYLES.map((style) => (
                  <button
                    key={style.id}
                    onClick={() => setSelectedStyle(style.id)}
                    className={cn(
                      "group relative aspect-[3/4] rounded-2xl overflow-hidden border-2 transition-all",
                      selectedStyle === style.id 
                        ? "border-emerald-500 ring-4 ring-emerald-500/10" 
                        : "border-zinc-800 hover:border-zinc-700"
                    )}
                  >
                    <img 
                      src={style.preview} 
                      alt={style.name}
                      className="absolute inset-0 w-full h-full object-cover opacity-60 group-hover:opacity-80 transition-opacity"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
                    <div className="absolute bottom-3 left-3 right-3">
                      <p className="text-sm font-bold truncate">{style.name}</p>
                    </div>
                  </button>
                ))}
              </div>

              <AnimatePresence>
                {selectedStyle === 'custom' && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="pt-2">
                      <input
                        type="text"
                        value={customStyle}
                        onChange={(e) => setCustomStyle(e.target.value)}
                        placeholder="Describe your custom style (e.g. 'Vaporwave', 'Oil Painting')..."
                        className="w-full bg-zinc-900/50 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all"
                      />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </section>

            <section className="space-y-4">
              <div className="flex items-center gap-2 text-emerald-400">
                <Sparkles className="w-4 h-4" />
                <h2 className="text-xs font-bold uppercase tracking-widest">Creative Intent</h2>
              </div>
              <div className="relative group">
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="Describe the scene you want to manifest..."
                  className="w-full h-32 bg-zinc-900/50 border border-zinc-800 rounded-2xl p-4 text-white placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all resize-none"
                />
                <button
                  onClick={handleGenerate}
                  disabled={isGenerating || !prompt.trim()}
                  className="absolute bottom-4 right-4 bg-emerald-500 hover:bg-emerald-400 disabled:bg-zinc-800 disabled:text-zinc-600 text-black font-bold px-6 py-2 rounded-xl flex items-center gap-2 transition-all shadow-lg shadow-emerald-500/20 active:scale-95"
                >
                  {isGenerating ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <ChevronRight className="w-4 h-4" />
                  )}
                  <span>{isGenerating ? "Generating..." : "Generate"}</span>
                </button>
              </div>
              
              <div className="flex flex-wrap gap-2">
                {["Cyberpunk Forest", "Minimalist Space", "Ethereal Mountains", "Neon Samurai"].map((sug) => (
                  <button
                    key={sug}
                    onClick={() => setPrompt(sug)}
                    className="text-xs px-3 py-1.5 bg-zinc-900 border border-zinc-800 rounded-full text-zinc-400 hover:text-white hover:border-zinc-600 transition-all"
                  >
                    {sug}
                  </button>
                ))}
              </div>
            </section>

            {enhancedPrompt && (
              <motion.section 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-4 bg-zinc-900/30 border border-zinc-800 rounded-2xl space-y-3"
              >
                <div className="flex items-center gap-2 text-zinc-500">
                  <Info className="w-3 h-3" />
                  <h3 className="text-[10px] font-bold uppercase tracking-widest">Agentic Enhancement</h3>
                </div>
                <p className="text-xs text-zinc-400 leading-relaxed italic">
                  "{enhancedPrompt.primary_prompt}"
                </p>
              </motion.section>
            )}
          </div>

          {/* Right Column: Preview */}
          <div className="lg:col-span-7 flex flex-col items-center justify-center min-h-[500px] lg:min-h-[700px]">
            <AnimatePresence mode="wait">
              {isGenerating ? (
                <motion.div
                  key="loading"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 1.05 }}
                  className="flex flex-col items-center gap-6"
                >
                  <div className="relative w-24 h-24">
                    <div className="absolute inset-0 border-4 border-emerald-500/20 rounded-full" />
                    <div className="absolute inset-0 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
                    <Sparkles className="absolute inset-0 m-auto w-8 h-8 text-emerald-500 animate-pulse" />
                  </div>
                  <div className="text-center space-y-2">
                    <p className="text-lg font-medium text-emerald-400">{progressMessage}</p>
                    <p className="text-sm text-zinc-500">This may take up to 20 seconds...</p>
                  </div>
                </motion.div>
              ) : generatedImage ? (
                <motion.div
                  key="preview"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="w-full max-w-md space-y-6"
                >
                  <div 
                    className={cn(
                      "relative rounded-3xl overflow-hidden shadow-2xl shadow-emerald-500/10 border border-zinc-800 bg-zinc-900",
                      aspectRatio === "9:16" ? "aspect-[9/16]" : 
                      aspectRatio === "16:9" ? "aspect-[16/9]" : "aspect-square"
                    )}
                  >
                    <img 
                      src={generatedImage} 
                      alt="Generated Wallpaper" 
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent pointer-events-none" />
                  </div>

                  <div className="flex items-center gap-4">
                    <button
                      onClick={downloadImage}
                      className="flex-1 bg-white hover:bg-zinc-200 text-black font-bold py-4 rounded-2xl flex items-center justify-center gap-3 transition-all active:scale-95"
                    >
                      <Download className="w-5 h-5" />
                      <span>Download 8K</span>
                    </button>
                    <button
                      onClick={handleGenerate}
                      className="w-16 h-16 bg-zinc-900 border border-zinc-800 hover:border-zinc-700 rounded-2xl flex items-center justify-center transition-all active:scale-95"
                    >
                      <RefreshCw className="w-6 h-6 text-zinc-400" />
                    </button>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-center space-y-6 max-w-sm"
                >
                  <div className="w-20 h-20 bg-zinc-900 border border-zinc-800 rounded-3xl flex items-center justify-center mx-auto">
                    <ImageIcon className="w-8 h-8 text-zinc-700" />
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-xl font-bold">Manifest Your Vision</h3>
                    <p className="text-zinc-500 text-sm">
                      Enter a prompt and select a style to generate a bespoke high-resolution wallpaper for your device.
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {error && (
              <motion.p 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="mt-6 text-red-500 text-sm font-medium"
              >
                {error}
              </motion.p>
            )}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="max-w-7xl mx-auto px-4 py-12 mt-12 border-t border-zinc-900">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 text-zinc-600 text-xs font-bold uppercase tracking-widest">
          <p>© 2026 Aura Systems. All rights reserved.</p>
          <div className="flex items-center gap-8">
            <a href="#" className="hover:text-emerald-500 transition-colors">Privacy</a>
            <a href="#" className="hover:text-emerald-500 transition-colors">Terms</a>
            <a href="#" className="hover:text-emerald-500 transition-colors">API Status</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
