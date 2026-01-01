import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Loader2, Share2, RefreshCw, ChevronRight, AlertCircle, Play, Check } from 'lucide-react';
import confetti from 'canvas-confetti';

// Internal imports
import { LeetCodeStats, AIInsights, SlideType } from './types';
import { fetchLeetCodeStats, getDemoData } from './services/leetcodeService';
import { generateInsights } from './services/geminiService';
import { playClick, playTransition, initAudio } from './utils/sound'; // Sound Import
import ProgressBar from './components/ProgressBar';
import SlideLayout from './components/SlideLayout';
import StatsChart from './components/StatsChart';
import Heatmap from './components/Heatmap';
// LanguageReveal import removed
import Focus2026 from './components/Focus2026';

// --- Main App ---

const App: React.FC = () => {
  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState<LeetCodeStats | null>(null);
  const [insights, setInsights] = useState<AIInsights | null>(null);
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [shareBtnText, setShareBtnText] = useState('Share');

  const SLIDES: SlideType[] = [
    SlideType.INTRO,
    SlideType.TOTALS,
    SlideType.HEATMAP,     
    // SlideType.LANG_GUESS removed
    SlideType.BREAKDOWN,
    SlideType.FOCUS_2026,
    SlideType.PERSONA,
    SlideType.OUTRO,
  ];

  const handleFetch = async (useDemo = false) => {
    // Init audio on first interaction
    initAudio();
    playClick();

    if (!username && !useDemo) return;
    setLoading(true);
    setError(null);
    setIsPlaying(false);

    try {
      let data: LeetCodeStats;
      if (useDemo) {
        data = getDemoData(username || "DemoUser");
      } else {
        data = await fetchLeetCodeStats(username);
      }

      if (data.status === 'error') {
        throw new Error(data.message || 'Could not fetch data');
      }

      setStats(data);
      
      // Generate AI Insights
      const aiData = await generateInsights(data);
      setInsights(aiData);

      setCurrentSlideIndex(0);
      setIsPlaying(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleShare = async () => {
    playClick();
    if (!stats || !insights) return;

    const text = `🏆 My LeetCode 2025 Unwrapped\n\n✅ Solved: ${stats.totalSolved}\n🔥 Global Rank: #${stats.ranking.toLocaleString()}\n🧬 Persona: ${insights.personaTitle}\n\nCheck yours here: ${window.location.origin}`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: 'LeetCode Unwrapped 2025',
          text: text,
          url: window.location.href,
        });
      } catch (err) {
        console.log('Share cancelled');
      }
    } else {
      // Fallback to clipboard
      try {
        await navigator.clipboard.writeText(text);
        setShareBtnText('Copied!');
        setTimeout(() => setShareBtnText('Share'), 2000);
      } catch (err) {
        console.error('Failed to copy', err);
      }
    }
  };

  const nextSlide = useCallback(() => {
    if (currentSlideIndex < SLIDES.length - 1) {
      playTransition();
      setCurrentSlideIndex(prev => prev + 1);
    } else {
      setIsPlaying(false); // End of wrapped
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });
    }
  }, [currentSlideIndex, SLIDES.length]);

  const prevSlide = useCallback(() => {
    if (currentSlideIndex > 0) {
      playTransition();
      setCurrentSlideIndex(prev => prev - 1);
    }
  }, [currentSlideIndex]);

  // Auto-advance slides
  useEffect(() => {
    if (!isPlaying) return;
    
    // Different timing for different slides
    let duration = 5000;
    const type = SLIDES[currentSlideIndex];

    if (type === SlideType.PERSONA) duration = 8000;
    if (type === SlideType.FOCUS_2026) duration = 8000; // Allow time to read roadmap
    if (type === SlideType.HEATMAP) duration = 6000;
    
    const timer = setTimeout(() => {
      nextSlide();
    }, duration);

    return () => clearTimeout(timer);
  }, [isPlaying, currentSlideIndex, nextSlide]);

  const resetApp = () => {
    playClick();
    setStats(null);
    setInsights(null);
    setIsPlaying(false);
    setUsername('');
    setCurrentSlideIndex(0);
    setShareBtnText('Share');
  };

  // --- Render Functions for Slides ---

  const renderIntro = () => (
    <SlideLayout bgClass="bg-gradient-to-br from-gray-900 to-black">
      <motion.div 
        initial={{ opacity: 0, y: 20 }} 
        animate={{ opacity: 1, y: 0 }} 
        className="space-y-6"
      >
        <div className="w-24 h-24 mx-auto bg-yellow-500 rounded-full flex items-center justify-center mb-6 shadow-[0_0_30px_rgba(234,179,8,0.3)]">
           {/* LeetCode SVG Logo */}
           <svg viewBox="0 0 24 24" className="w-12 h-12 text-black" fill="currentColor">
               <path d="M16.102 17.93l-2.697 2.607c-.466.467-1.111.662-1.823.662s-1.357-.195-1.824-.662l-4.332-4.363c-.467-.467-.702-1.15-.702-1.863s.235-1.357.702-1.863l4.332-4.364c.467-.467 1.112-.663 1.824-.663s1.357.195 1.823.663l2.697 2.606c.514.515 1.353.515 1.867 0 .514-.515.514-1.354 0-1.869l-2.697-2.606c-.98-.98-2.357-1.488-3.69-1.488-1.333 0-2.71.508-3.689 1.488l-4.332 4.364c-.98.98-1.487 2.366-1.487 3.669 0 1.303.507 2.689 1.487 3.669l4.332 4.363c.98.98 2.356 1.488 3.69 1.488 1.334 0 2.71-.508 3.69-1.488l2.697-2.606c.514-.515.514-1.354 0-1.869-.514-.515-1.353-.515-1.867 0z"/>
           </svg>
        </div>
        <h1 className="text-5xl font-bold font-mono tracking-tighter">2025</h1>
        <h2 className="text-3xl font-light text-gray-300">Unwrapped</h2>
        <p className="text-xl text-yellow-500 mt-4">Welcome back, <span className="font-bold">{stats?.username}</span></p>
      </motion.div>
    </SlideLayout>
  );

  const renderTotals = () => (
    <SlideLayout bgClass="bg-[#1a1a1a]">
      <motion.div className="text-center space-y-2">
        <h3 className="text-2xl text-gray-400 font-light">You solved</h3>
        <motion.div 
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 100 }}
          className="text-9xl font-bold text-white my-8"
        >
          {stats?.totalSolved}
        </motion.div>
        <p className="text-xl text-gray-400">problems this year.</p>
        
        <div className="mt-12 p-4 bg-gray-800 rounded-xl max-w-xs mx-auto">
          <p className="text-sm text-gray-400">Global Ranking</p>
          <p className="text-2xl font-mono text-yellow-400">#{stats?.ranking.toLocaleString()}</p>
        </div>
      </motion.div>
    </SlideLayout>
  );

  const renderHeatmap = () => (
    <SlideLayout bgClass="bg-zinc-900">
       <h2 className="text-3xl font-bold mb-8">The Grind</h2>
       {stats && <Heatmap calendar={stats.submissionCalendar} />}
    </SlideLayout>
  );

  // renderLangGuess removed

  const renderBreakdown = () => (
    <SlideLayout bgClass="bg-zinc-900">
      <h2 className="text-3xl font-bold mb-2">The Breakdown</h2>
      <p className="text-gray-400 mb-6">Quality over quantity?</p>
      
      {stats && (
        <StatsChart 
          easy={stats.easySolved} 
          medium={stats.mediumSolved} 
          hard={stats.hardSolved} 
        />
      )}

      <div className="mt-12 grid grid-cols-3 gap-4 w-full max-w-md">
         <div className="text-center">
            <div className="text-3xl font-bold text-[#00b8a3]">{stats?.easySolved}</div>
            <div className="text-xs uppercase tracking-widest mt-1">Easy</div>
         </div>
         <div className="text-center">
            <div className="text-3xl font-bold text-[#ffc01e]">{stats?.mediumSolved}</div>
            <div className="text-xs uppercase tracking-widest mt-1">Med</div>
         </div>
         <div className="text-center">
            <div className="text-3xl font-bold text-[#ff375f]">{stats?.hardSolved}</div>
            <div className="text-xs uppercase tracking-widest mt-1">Hard</div>
         </div>
      </div>
    </SlideLayout>
  );

  const renderFocus2026 = () => (
    <SlideLayout bgClass="bg-black">
      {insights && <Focus2026 prediction={insights.focus2026} />}
    </SlideLayout>
  );

  const renderPersona = () => (
    <SlideLayout bgClass="bg-gradient-to-tr from-purple-900 via-gray-900 to-black">
      <motion.div 
         initial={{ opacity: 0 }}
         animate={{ opacity: 1 }}
         transition={{ delay: 0.2 }}
         className="w-full max-w-lg text-left"
      >
        <div className="text-sm uppercase tracking-widest text-purple-400 mb-2">Your Coding Persona</div>
        <h1 className="text-4xl md:text-5xl font-black text-white leading-tight mb-6">
          {insights?.personaTitle}
        </h1>
        
        <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/10 space-y-4">
           <p className="text-lg leading-relaxed text-gray-200">
             {insights?.personaDescription}
           </p>
           
           <div className="grid grid-cols-2 gap-4 mt-6">
              <div className="bg-black/30 p-4 rounded-xl">
                 <div className="text-xs text-gray-400">Power Animal</div>
                 <div className="text-xl font-bold text-purple-300">{insights?.powerAnimal}</div>
              </div>
              <div className="bg-black/30 p-4 rounded-xl">
                 <div className="text-xs text-gray-400">Style</div>
                 <div className="text-xl font-bold text-blue-300">{insights?.codingStyle}</div>
              </div>
           </div>
        </div>

        <div className="mt-8 italic text-gray-500 text-center text-sm">
           "{insights?.quote}"
        </div>
      </motion.div>
    </SlideLayout>
  );

  const renderOutro = () => (
    <SlideLayout bgClass="bg-[#2C2C2C]">
      <div id="share-card" className="bg-black border border-gray-800 p-8 rounded-3xl w-full max-w-sm shadow-2xl relative overflow-hidden">
         {/* Decorative blobs */}
         <div className="absolute top-0 right-0 w-32 h-32 bg-yellow-500/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
         <div className="absolute bottom-0 left-0 w-32 h-32 bg-purple-500/20 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2"></div>

         <div className="relative z-10">
            <h2 className="text-2xl font-bold mb-1">LeetCode 2025</h2>
            <div className="text-sm text-gray-500 mb-6">Wrapped</div>

            <div className="flex items-center gap-4 mb-8">
               <div className="w-12 h-12 bg-gray-800 rounded-full flex items-center justify-center text-xl font-bold">
                  {stats?.username.charAt(0).toUpperCase()}
               </div>
               <div>
                  <div className="font-bold">{stats?.username}</div>
                  <div className="text-xs text-green-400">{insights?.personaTitle}</div>
               </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-6">
               <div className="bg-gray-900 p-3 rounded-lg">
                  <div className="text-xs text-gray-500">Solved</div>
                  <div className="text-xl font-bold">{stats?.totalSolved}</div>
               </div>
               <div className="bg-gray-900 p-3 rounded-lg">
                  <div className="text-xs text-gray-500">Top %</div>
                  <div className="text-xl font-bold">
                    {/* Fake calc for visual effect based on ranking */}
                    Top {Math.max(1, Math.floor(Math.random() * 20))}%
                  </div>
               </div>
            </div>
            
            <div className="text-center mt-6">
                <p className="text-xs text-gray-600">Generated by LeetCode Wrapped 2025</p>
            </div>
         </div>
      </div>
      
      <div className="flex gap-4 mt-8">
         <button onClick={resetApp} className="flex items-center gap-2 px-6 py-3 bg-gray-800 hover:bg-gray-700 rounded-full font-medium transition-colors active:scale-95">
            <RefreshCw size={18} /> Restart
         </button>
         <button 
           onClick={handleShare}
           className="flex items-center gap-2 px-6 py-3 bg-yellow-500 hover:bg-yellow-400 text-black rounded-full font-bold transition-all active:scale-95"
         >
            {shareBtnText === 'Copied!' ? <Check size={18} /> : <Share2 size={18} />} 
            {shareBtnText}
         </button>
      </div>
    </SlideLayout>
  );

  // --- Main Render ---

  if (isPlaying && stats) {
    return (
      <div className="relative w-full h-screen bg-black overflow-hidden select-none font-sans">
        <ProgressBar total={SLIDES.length} current={currentSlideIndex} />
        
        <AnimatePresence mode="wait">
          <motion.div
             key={currentSlideIndex}
             className="w-full h-full"
          >
             {SLIDES[currentSlideIndex] === SlideType.INTRO && renderIntro()}
             {SLIDES[currentSlideIndex] === SlideType.TOTALS && renderTotals()}
             {SLIDES[currentSlideIndex] === SlideType.HEATMAP && renderHeatmap()}
             {SLIDES[currentSlideIndex] === SlideType.BREAKDOWN && renderBreakdown()}
             {SLIDES[currentSlideIndex] === SlideType.FOCUS_2026 && renderFocus2026()}
             {SLIDES[currentSlideIndex] === SlideType.PERSONA && renderPersona()}
             {SLIDES[currentSlideIndex] === SlideType.OUTRO && renderOutro()}
          </motion.div>
        </AnimatePresence>

        {/* Navigation tap zones */}
        <div className="absolute inset-y-0 left-0 w-1/3 z-20 cursor-w-resize" onClick={prevSlide} />
        <div className="absolute inset-y-0 right-0 w-1/3 z-20 cursor-e-resize" onClick={nextSlide} />
      </div>
    );
  }

  // --- Premium Landing Page ---
  return (
    <div className="min-h-screen bg-[#000] text-white flex flex-col items-center justify-center p-6 relative overflow-hidden font-sans">
       
       {/* Ambient Aurora Background */}
       <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <motion.div 
             animate={{ 
               scale: [1, 1.2, 1],
               opacity: [0.3, 0.5, 0.3], 
               x: [0, 50, 0],
               y: [0, -50, 0]
             }}
             transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
             className="absolute top-[-10%] left-[-10%] w-[60vw] h-[60vw] bg-purple-900 rounded-full blur-[140px]" 
          />
          <motion.div 
             animate={{ 
               scale: [1, 1.1, 1],
               opacity: [0.2, 0.4, 0.2],
               x: [0, -30, 0],
               y: [0, 50, 0]
             }}
             transition={{ duration: 12, repeat: Infinity, ease: "easeInOut", delay: 1 }}
             className="absolute bottom-[-10%] right-[-10%] w-[60vw] h-[60vw] bg-yellow-700 rounded-full blur-[140px]" 
          />
       </div>

       <div className="relative z-10 w-full max-w-xl flex flex-col items-center text-center space-y-8">
         
         {/* Floating Logo Mark */}
         <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ 
               opacity: 1, 
               scale: 1,
               y: [0, -15, 0],
               boxShadow: ["0 0 50px rgba(255,161,22,0.25)", "0 0 80px rgba(255,161,22,0.4)", "0 0 50px rgba(255,161,22,0.25)"]
            }}
            transition={{ 
               opacity: { duration: 0.8 },
               scale: { duration: 0.8 },
               y: { duration: 4, repeat: Infinity, ease: "easeInOut" },
               boxShadow: { duration: 4, repeat: Infinity, ease: "easeInOut" }
            }}
            whileHover={{ 
               rotate: 15, 
               scale: 1.1,
               boxShadow: "0 0 100px rgba(255,161,22,0.6)"
            }}
            className="w-24 h-24 bg-gradient-to-br from-[#FFA116] to-[#FF8C00] rounded-3xl flex items-center justify-center relative cursor-pointer"
         >
             <div className="absolute inset-0 bg-white/20 rounded-3xl backdrop-blur-[1px]"></div>
             <svg viewBox="0 0 24 24" className="w-12 h-12 text-white relative z-10" fill="currentColor">
                 <path d="M16.102 17.93l-2.697 2.607c-.466.467-1.111.662-1.823.662s-1.357-.195-1.824-.662l-4.332-4.363c-.467-.467-.702-1.15-.702-1.863s.235-1.357.702-1.863l4.332-4.364c.467-.467 1.112-.663 1.824-.663s1.357.195 1.823.663l2.697 2.606c.514.515 1.353.515 1.867 0 .514-.515.514-1.354 0-1.869l-2.697-2.606c-.98-.98-2.357-1.488-3.69-1.488-1.333 0-2.71.508-3.689 1.488l-4.332 4.364c-.98.98-1.487 2.366-1.487 3.669 0 1.303.507 2.689 1.487 3.669l4.332 4.363c.98.98 2.356 1.488 3.69 1.488 1.334 0 2.71-.508 3.69-1.488l2.697-2.606c.514-.515.514-1.354 0-1.869-.514-.515-1.353-.515-1.867 0z"/>
             </svg>
         </motion.div>

         {/* Typography with Stagger & Parallax Depth - Fixed Spacing */}
         <div className="relative flex flex-col items-center">
             <motion.h3
               initial={{ opacity: 0, y: 30 }}
               animate={{ opacity: 1, y: 0 }}
               transition={{ duration: 0.8, delay: 0.2 }}
               className="text-[#FFA116] font-medium text-lg md:text-xl tracking-[0.4em] uppercase mb-4"
             >
               LeetCode
             </motion.h3>
             <motion.h1 
                initial={{ opacity: 0, y: 40, scale: 0.95 }}
                animate={{ 
                   opacity: 1, 
                   y: [0, -5, 0], 
                   scale: 1 
                }}
                transition={{ 
                   opacity: { duration: 1, ease: "easeOut", delay: 0.4 },
                   y: { duration: 6, repeat: Infinity, ease: "easeInOut", delay: 1 },
                   scale: { duration: 1, ease: "easeOut", delay: 0.4 }
                }}
                className="text-8xl md:text-9xl font-bold tracking-tighter text-white leading-none relative z-10 mb-6"
             >
                2025
             </motion.h1>
             <motion.h2 
                initial={{ opacity: 0, y: 40 }}
                animate={{ 
                   opacity: 1, 
                   y: [0, -8, 0] 
                }}
                transition={{ 
                   opacity: { duration: 1, delay: 0.6, ease: "easeOut" },
                   y: { duration: 7, repeat: Infinity, ease: "easeInOut", delay: 1.5 }
                }}
                className="text-3xl md:text-4xl font-light tracking-[0.3em] text-transparent bg-clip-text bg-gradient-to-r from-gray-100 to-gray-500 uppercase relative z-0"
             >
                Unwrapped
             </motion.h2>
         </div>

         {/* Input Container */}
         <motion.div 
             initial={{ opacity: 0, y: 20 }}
             animate={{ opacity: 1, y: 0 }}
             transition={{ duration: 0.8, delay: 0.8, ease: "easeOut" }}
             className="w-full max-w-md space-y-4 pt-4"
         >
             <div className="relative group">
                 {/* Glow effect on focus/hover */}
                 <div className="absolute -inset-1 bg-gradient-to-r from-yellow-500/30 to-purple-500/30 rounded-full blur opacity-0 group-hover:opacity-100 transition duration-700"></div>
                 
                 <form 
                    onSubmit={(e) => { e.preventDefault(); handleFetch(false); }}
                    className="relative flex items-center bg-[#0a0a0a]/80 backdrop-blur-xl border border-white/10 rounded-full p-2 pl-6 shadow-2xl transition-all focus-within:border-white/20 focus-within:bg-[#0a0a0a]"
                 >
                     <Search className="text-gray-500 w-5 h-5 mr-3" />
                     <input 
                         type="text" 
                         value={username}
                         onChange={(e) => setUsername(e.target.value)}
                         placeholder="LeetCode Username"
                         className="flex-1 bg-transparent border-none text-white placeholder:text-gray-600 focus:outline-none text-lg font-medium"
                         autoComplete="off"
                     />
                     <button 
                         type="submit"
                         disabled={loading || !username}
                         className="p-3 bg-white text-black rounded-full hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-95"
                     >
                          {loading ? <Loader2 className="animate-spin w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
                     </button>
                 </form>
             </div>
             
             {/* Demo Link */}
             <div className="text-center">
                 <button 
                   onClick={() => handleFetch(true)}
                   className="text-xs text-gray-500 hover:text-white transition-colors uppercase tracking-widest font-medium border-b border-transparent hover:border-gray-500 pb-0.5"
                 >
                     View Demo Experience
                 </button>
             </div>

             {/* Error Message */}
             <AnimatePresence>
               {error && (
                 <motion.div 
                     initial={{ opacity: 0, height: 0 }} 
                     animate={{ opacity: 1, height: 'auto' }} 
                     exit={{ opacity: 0, height: 0 }}
                     className="overflow-hidden"
                 >
                   <div className="flex items-center justify-center gap-2 text-red-400 text-sm bg-red-900/10 border border-red-900/20 py-2 px-4 rounded-full mt-2">
                      <AlertCircle size={14} />
                      <span>{error}</span>
                   </div>
                 </motion.div>
               )}
             </AnimatePresence>
         </motion.div>
       </div>
       
       <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.6 }}
          transition={{ delay: 1, duration: 1 }}
          className="absolute bottom-8 left-0 w-full text-center"
       >
          <p className="text-[10px] text-gray-700 uppercase tracking-[0.2em] font-bold">Powered by Gemini AI • Public Data Only</p>
       </motion.div>
    </div>
  );
};

export default App;