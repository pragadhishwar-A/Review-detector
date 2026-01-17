
import React, { useState, useCallback, useRef, useEffect } from 'react';
import { analyzeReview, summarizeReviews } from './services/geminiService';
import { AnalysisResult, ReviewHistoryItem, ReviewStatus } from './types';
import { AnalysisDashboard } from './components/AnalysisDashboard';
import { 
  ShieldCheck, Search, History, BrainCircuit, AlertTriangle, FileText, 
  ChevronRight, Sparkles, MessageSquareQuote, XCircle, Image as ImageIcon, 
  Upload, Trash2, Download, Moon, Sun
} from 'lucide-react';

const MAX_CHARS = 5000;

const App: React.FC = () => {
  const [inputText, setInputText] = useState('');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [history, setHistory] = useState<ReviewHistoryItem[]>([]);
  const [summary, setSummary] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isDark, setIsDark] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('theme') === 'dark';
    }
    return false;
  });
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDark]);

  const toggleDarkMode = () => setIsDark(!isDark);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setSelectedImage(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleAnalyze = async () => {
    if (!inputText.trim() && !selectedImage) {
      setError("Please provide either review text or a screenshot.");
      return;
    }
    
    if (inputText.length > MAX_CHARS) return;

    setIsAnalyzing(true);
    setError(null);
    try {
      const data = await analyzeReview(inputText, selectedImage || undefined);
      setResult(data);
      
      const newHistoryItem: ReviewHistoryItem = {
        id: Math.random().toString(36).substr(2, 9),
        text: inputText || "Image-based analysis",
        result: data,
        timestamp: Date.now(),
      };
      setHistory(prev => [newHistoryItem, ...prev].slice(0, 10));
    } catch (err) {
      setError("An error occurred during analysis. Ensure the image is clear or try again.");
      console.error(err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSummarize = async () => {
    if (history.length === 0) return;
    setIsSummarizing(true);
    try {
      const texts = history.map(h => h.text);
      const s = await summarizeReviews(texts);
      setSummary(s);
    } catch (err) {
      console.error("Summarization error:", err);
    } finally {
      setIsSummarizing(false);
    }
  };

  const clearResults = () => {
    setResult(null);
    setInputText('');
    removeImage();
  };

  const handleClearInput = () => {
    setInputText('');
    setResult(null);
  };

  const exportData = (format: 'json' | 'csv') => {
    if (history.length === 0) return;

    let content = '';
    let fileName = `review-analysis-${new Date().toISOString().split('T')[0]}`;
    let mimeType = '';

    if (format === 'json') {
      content = JSON.stringify(history, null, 2);
      fileName += '.json';
      mimeType = 'application/json';
    } else {
      const headers = ['ID', 'Timestamp', 'Review Text', 'Status', 'Confidence', 'Sentiment', 'Lexical Diversity', 'Intensity', 'Readability'];
      const rows = history.map(item => [
        item.id,
        new Date(item.timestamp).toLocaleString(),
        `"${item.text.replace(/"/g, '""')}"`,
        item.result.status,
        item.result.confidence,
        item.result.sentiment,
        item.result.metrics.lexicalDiversity,
        item.result.metrics.emotionalIntensity,
        item.result.metrics.readabilityScore
      ]);
      content = [headers, ...rows].map(e => e.join(",")).join("\n");
      fileName += '.csv';
      mimeType = 'text/csv';
    }

    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    link.click();
    URL.revokeObjectURL(url);
  };

  const isOverLimit = inputText.length > MAX_CHARS;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col transition-colors duration-300">
      {/* Centered Catchy Header */}
      <header className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 sticky top-0 z-20 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 h-20 flex items-center justify-between">
          <div className="w-10">
             {/* Spacer for centering */}
          </div>
          
          <div className="flex flex-col items-center gap-1 group">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-gradient-to-br from-indigo-600 to-violet-700 rounded-xl shadow-lg shadow-indigo-200 dark:shadow-none transform group-hover:scale-110 transition-transform">
                <ShieldCheck className="w-6 h-6 text-white" />
              </div>
              <h1 className="text-2xl md:text-3xl font-black tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 dark:from-indigo-400 dark:to-violet-400">
                REVIEW DETECTOR
              </h1>
            </div>
            <div className="flex items-center gap-2">
              <span className="h-[1px] w-4 bg-slate-200 dark:bg-slate-700"></span>
              <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-[0.3em]">
                AI-Powered Authenticity Shield
              </p>
              <span className="h-[1px] w-4 bg-slate-200 dark:bg-slate-700"></span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-4">
            <button 
              onClick={toggleDarkMode}
              className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-all border border-slate-200 dark:border-slate-700 shadow-sm"
              aria-label="Toggle dark mode"
            >
              {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
            <div className="hidden lg:block">
              <div className="px-3 py-1 bg-indigo-50 dark:bg-indigo-900/20 rounded-full border border-indigo-100 dark:border-indigo-800">
                <p className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 uppercase">Pro Edition</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-indigo-50 dark:bg-indigo-900/30 rounded-lg text-indigo-600 dark:text-indigo-400">
                  <BrainCircuit className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">Analyze Review</h2>
                  <p className="text-sm text-slate-500 dark:text-slate-400">Input text or upload a screenshot</p>
                </div>
              </div>
              {(inputText || selectedImage) && (
                <button 
                  onClick={handleClearInput}
                  className="flex items-center gap-1 text-xs text-slate-400 dark:text-slate-500 hover:text-rose-500 transition-colors font-medium"
                >
                  <XCircle className="w-4 h-4" />
                  Reset
                </button>
              )}
            </div>

            <div className="space-y-4">
              {/* Text Area */}
              <div className="relative">
                <textarea
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="Paste review text here..."
                  className={`w-full h-40 p-5 bg-slate-50 dark:bg-slate-800/50 border rounded-2xl focus:ring-4 outline-none transition-all resize-none text-slate-700 dark:text-slate-200 leading-relaxed ${
                    isOverLimit 
                    ? 'border-rose-400 focus:ring-rose-100 dark:focus:ring-rose-900/20' 
                    : 'border-slate-200 dark:border-slate-700 focus:ring-indigo-100 dark:focus:ring-indigo-900/20 focus:border-indigo-300 dark:focus:border-indigo-700'
                  }`}
                />
                <div className={`absolute bottom-5 right-5 text-[10px] font-bold ${isOverLimit ? 'text-rose-500' : 'text-slate-400 dark:text-slate-500'}`}>
                  {inputText.length.toLocaleString()} / {MAX_CHARS.toLocaleString()}
                </div>
              </div>

              {/* Image Upload Section */}
              <div className="flex flex-col gap-3">
                <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider px-1">Or Upload Screenshot</p>
                {!selectedImage ? (
                  <div 
                    onClick={() => fileInputRef.current?.click()}
                    className="border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl p-6 hover:border-indigo-300 dark:hover:border-indigo-700 hover:bg-indigo-50/30 dark:hover:bg-indigo-900/10 transition-all cursor-pointer flex flex-col items-center justify-center gap-2 group"
                  >
                    <div className="p-3 bg-slate-100 dark:bg-slate-800 rounded-full group-hover:bg-white dark:group-hover:bg-slate-700 transition-colors">
                      <Upload className="w-5 h-5 text-slate-400 dark:text-slate-500 group-hover:text-indigo-500" />
                    </div>
                    <div className="text-center">
                      <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">Click to upload image</p>
                      <p className="text-xs text-slate-400 dark:text-slate-500">PNG, JPG or WebP (Max 5MB)</p>
                    </div>
                    <input 
                      type="file" 
                      ref={fileInputRef} 
                      onChange={handleImageChange} 
                      className="hidden" 
                      accept="image/*" 
                    />
                  </div>
                ) : (
                  <div className="relative rounded-2xl overflow-hidden border border-indigo-100 dark:border-indigo-900/30 shadow-sm bg-slate-50 dark:bg-slate-800/30">
                    <img 
                      src={selectedImage} 
                      alt="Review screenshot" 
                      className="w-full h-48 object-contain" 
                    />
                    <div className="absolute top-3 right-3 flex gap-2">
                      <button 
                        onClick={removeImage}
                        className="p-2 bg-white dark:bg-slate-800 shadow-md text-rose-500 rounded-full hover:bg-rose-50 dark:hover:bg-rose-900/20 transition-colors border border-slate-100 dark:border-slate-700"
                        title="Remove Image"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="absolute bottom-3 left-3 flex items-center gap-2 px-3 py-1.5 bg-indigo-600 text-white rounded-full text-[10px] font-bold">
                      <ImageIcon className="w-3 h-3" />
                      Image Ready
                    </div>
                  </div>
                )}
              </div>
            </div>

            {error && (
              <div className="mt-4 p-3 bg-rose-50 dark:bg-rose-900/10 text-rose-600 dark:text-rose-400 text-sm rounded-xl flex items-center gap-2 border border-rose-100 dark:border-rose-900/30">
                <AlertTriangle className="w-4 h-4" />
                {error}
              </div>
            )}

            <button
              onClick={handleAnalyze}
              disabled={isAnalyzing || (!inputText.trim() && !selectedImage) || isOverLimit}
              className={`mt-6 w-full py-4 rounded-2xl font-bold flex items-center justify-center gap-2 transition-all ${
                isAnalyzing || (!inputText.trim() && !selectedImage) || isOverLimit
                ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-600 cursor-not-allowed border border-slate-200 dark:border-slate-700' 
                : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-xl shadow-indigo-100 dark:shadow-none active:scale-[0.98]'
              }`}
            >
              {isAnalyzing ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Verifying...
                </>
              ) : (
                <>
                  <Search className="w-5 h-5" />
                  Run Analysis
                </>
              )}
            </button>
          </div>

          {/* AI Consensus */}
          {history.length >= 2 && (
            <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800 border-l-4 border-l-indigo-500 transition-all">
               <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-indigo-500" />
                  <h3 className="font-bold text-slate-800 dark:text-slate-100">Consensus Insight</h3>
                </div>
                {!summary && !isSummarizing && (
                   <button 
                    onClick={handleSummarize}
                    className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 bg-indigo-50 dark:bg-indigo-900/20 px-3 py-1.5 rounded-full border border-indigo-100 dark:border-indigo-900/30"
                   >
                     Summarize History
                   </button>
                )}
              </div>
              
              {isSummarizing ? (
                <div className="flex items-center gap-3 py-4 text-slate-400">
                  <div className="w-4 h-4 border-2 border-indigo-200 border-t-indigo-500 rounded-full animate-spin" />
                  <span className="text-sm italic">Synthesizing...</span>
                </div>
              ) : summary ? (
                <div className="relative p-5 bg-indigo-50/40 dark:bg-indigo-900/10 rounded-2xl border border-indigo-100/50 dark:border-indigo-900/30">
                  <MessageSquareQuote className="w-8 h-8 text-indigo-100 dark:text-indigo-900 absolute -top-1 -left-1 rotate-12" />
                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed relative z-0 pl-6">
                    {summary}
                  </p>
                </div>
              ) : (
                <p className="text-xs text-slate-400 dark:text-slate-500 italic">Combine data from multiple analyzed reviews to see broader trends.</p>
              )}
            </div>
          )}

          {result && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">Detailed Report</h2>
                <button onClick={clearResults} className="text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300">Clear Result</button>
              </div>
              <AnalysisDashboard result={result} />
            </div>
          )}
        </div>

        {/* Right Column: History */}
        <div className="lg:col-span-5 self-stretch">
          <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800 h-full flex flex-col sticky top-24">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-amber-50 dark:bg-amber-900/20 rounded-lg text-amber-600 dark:text-amber-400">
                  <History className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-lg text-slate-800 dark:text-slate-100">History Log</h3>
              </div>
              <div className="flex items-center gap-2">
                {history.length > 0 && (
                  <div className="relative group">
                    <button 
                      className="p-2 bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 rounded-lg hover:bg-indigo-50 dark:hover:bg-indigo-900/30 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors border border-slate-200 dark:border-slate-700"
                      title="Export History"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                    <div className="absolute right-0 top-full mt-2 w-32 bg-white dark:bg-slate-800 shadow-xl border border-slate-100 dark:border-slate-700 rounded-xl py-1 hidden group-hover:block z-20 overflow-hidden">
                      <button onClick={() => exportData('csv')} className="w-full text-left px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">Export CSV</button>
                      <button onClick={() => exportData('json')} className="w-full text-left px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">Export JSON</button>
                    </div>
                  </div>
                )}
                {history.length > 0 && (
                  <span className="text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 px-2 py-1 rounded-md uppercase tracking-wider border border-slate-200 dark:border-slate-700">
                    {history.length} Items
                  </span>
                )}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto space-y-4 pr-1 custom-scrollbar">
              {history.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center p-8 space-y-4">
                  <div className="w-16 h-16 bg-slate-50 dark:bg-slate-800 rounded-full flex items-center justify-center">
                    <History className="w-8 h-8 text-slate-200 dark:text-slate-700" />
                  </div>
                  <div>
                    <p className="text-slate-800 dark:text-slate-200 font-bold">No Records</p>
                    <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 max-w-[200px] mx-auto">Analyze a text or image on the left to begin building your log.</p>
                  </div>
                </div>
              ) : (
                history.map((item) => (
                  <button 
                    key={item.id} 
                    className="w-full text-left p-5 bg-slate-50 dark:bg-slate-800/40 hover:bg-white dark:hover:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-800 hover:border-indigo-200 dark:hover:border-indigo-900/50 hover:shadow-md hover:shadow-indigo-50/50 dark:hover:shadow-none transition-all group relative"
                    onClick={() => {
                      setResult(item.result);
                      if (item.text !== "Image-based analysis") setInputText(item.text);
                    }}
                  >
                    <div className="flex justify-between items-start mb-3">
                      <span className={`text-[10px] uppercase font-bold px-3 py-1 rounded-full ${
                        item.result.status === ReviewStatus.GENUINE 
                        ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400' :
                        item.result.status === ReviewStatus.FAKE 
                        ? 'bg-rose-100 dark:bg-rose-900/30 text-rose-700 dark:text-rose-400' :
                        'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400'
                      }`}>
                        {item.result.status}
                      </span>
                      <span className="text-[10px] font-medium text-slate-400 dark:text-slate-500 tabular-nums">
                        {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    
                    <p className="text-sm text-slate-700 dark:text-slate-300 line-clamp-3 font-medium leading-relaxed mb-4 italic">
                      "{item.text}"
                    </p>
                    
                    <div className="flex items-center justify-between pt-3 border-t border-slate-200/60 dark:border-slate-700/60">
                      <div className="flex flex-wrap gap-1.5">
                        {item.result.linguisticMarkers.slice(0, 2).map((m, i) => (
                          <span key={i} className="text-[9px] font-bold text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-700 px-2 py-0.5 rounded border border-slate-200 dark:border-slate-600 uppercase">
                            {m}
                          </span>
                        ))}
                      </div>
                      <ChevronRight className="w-3 h-3 text-indigo-600 dark:text-indigo-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      </main>

      <footer className="py-10 text-center border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 mt-12">
        <p className="text-slate-400 dark:text-slate-500 text-xs font-medium uppercase tracking-widest">
          © 2025 Review Detector • Multimodal Verification
        </p>
      </footer>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 10px; }
        .dark .custom-scrollbar::-webkit-scrollbar-thumb { background: #1e293b; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #cbd5e1; }
        .dark .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #334155; }
      `}</style>
    </div>
  );
};

export default App;
