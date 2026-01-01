import React from 'react';
import { motion } from 'framer-motion';
import { Target, ArrowRight, CheckCircle2 } from 'lucide-react';
import { FocusPrediction } from '../types';

interface Focus2026Props {
  prediction: FocusPrediction;
}

const Focus2026: React.FC<Focus2026Props> = ({ prediction }) => {
  return (
    <div className="w-full h-full flex flex-col items-center justify-center max-w-md mx-auto relative z-10">
      {/* Header Section */}
      <motion.div
        initial={{ scale: 0.8, opacity: 0, y: -20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="flex flex-col items-center text-center mb-6 flex-shrink-0"
      >
        <div className="relative mb-4">
          <div className="absolute inset-0 bg-red-500/20 blur-xl rounded-full animate-pulse"></div>
          <div className="relative bg-black border border-red-500/30 p-3 rounded-full shadow-[0_0_15px_rgba(239,68,68,0.4)]">
            <Target className="w-8 h-8 text-red-500" />
          </div>
        </div>
        
        <h3 className="text-xs md:text-sm font-bold uppercase tracking-[0.3em] text-red-500 mb-1 drop-shadow-sm">
          Mission Objective
        </h3>
        <h2 className="text-4xl md:text-5xl font-black text-white tracking-tighter">
          2026 Focus
        </h2>
      </motion.div>

      {/* Main Card */}
      <motion.div 
        initial={{ y: 50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2, duration: 0.5 }}
        className="w-full flex-1 min-h-0 bg-[#111] border border-white/10 rounded-3xl p-6 md:p-8 shadow-2xl flex flex-col overflow-hidden"
      >
        {/* Scrollable Content Area */}
        <div className="overflow-y-auto no-scrollbar flex-1 -mr-4 pr-4">
          <h4 className="text-2xl md:text-3xl font-bold text-white mb-4 text-center leading-tight">
            {prediction.title}
          </h4>
          
          <p className="text-gray-400 text-center text-sm md:text-base mb-8 leading-relaxed px-2">
            {prediction.description}
          </p>

          <div className="space-y-3">
            {prediction.roadmap.map((step, index) => (
              <motion.div
                key={index}
                initial={{ x: -20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.5 + (index * 0.15) }}
                className="flex items-start gap-4 bg-black/40 p-4 rounded-xl border border-white/5 hover:border-white/10 transition-colors group"
              >
                <div className="flex-shrink-0 mt-0.5">
                  <CheckCircle2 className="w-5 h-5 text-green-500/90 group-hover:text-green-400 transition-colors" />
                </div>
                <span className="text-sm font-medium text-gray-200 leading-snug">
                  {step}
                </span>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2 }}
          className="mt-6 pt-4 border-t border-white/5 flex justify-center flex-shrink-0"
        >
          <div className="text-[10px] text-gray-600 uppercase tracking-widest flex items-center gap-1.5 font-medium">
             AI Generated Roadmap <ArrowRight size={10} className="text-gray-500" />
          </div>
        </motion.div>
      </motion.div>

      {/* Styles for hiding scrollbar but allowing functionality */}
      <style>{`
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .no-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </div>
  );
};

export default Focus2026;
