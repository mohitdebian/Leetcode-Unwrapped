import React from 'react';
import { motion } from 'framer-motion';

interface LanguageRevealProps {
  stats: Array<{ languageName: string; problemsSolved: number }>;
}

const LanguageReveal: React.FC<LanguageRevealProps> = ({ stats }) => {
  // Sort stats to get top languages
  const sortedStats = [...stats].sort((a, b) => b.problemsSolved - a.problemsSolved).slice(0, 5);
  
  // Calculate total from the available stats to ensure percentages sum correctly relative to known languages
  const total = stats.reduce((acc, curr) => acc + curr.problemsSolved, 0);

  return (
    <div className="w-full max-w-lg mx-auto p-4">
      <div className="text-center mb-8">
        <motion.div
           initial={{ scale: 0, rotate: -90 }}
           animate={{ scale: 1, rotate: 0 }}
           className="w-16 h-16 bg-yellow-500/10 rounded-2xl flex items-center justify-center mx-auto mb-6 text-2xl border border-yellow-500/20"
        >
          {'</>'}
        </motion.div>
        <h2 className="text-3xl font-bold mb-2">Top Languages</h2>
        <p className="text-gray-400">Your syntax of choice</p>
      </div>

      <div className="space-y-6">
        {sortedStats.map((lang, index) => {
          const percentage = total > 0 ? (lang.problemsSolved / total) * 100 : 0;
          
          return (
            <motion.div 
              key={lang.languageName}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.15 }}
            >
              <div className="flex justify-between items-end mb-2">
                 <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-500 font-mono">0{index + 1}</span>
                    <span className="text-lg font-medium">{lang.languageName}</span>
                 </div>
                 <div className="text-right flex items-baseline gap-2">
                    <span className="text-xl font-bold text-yellow-500">{percentage.toFixed(1)}%</span>
                    <span className="text-xs text-gray-500">({lang.problemsSolved})</span>
                 </div>
              </div>
              <div className="w-full bg-gray-800 rounded-full h-2 overflow-hidden">
                <motion.div 
                  className={`h-full rounded-full ${index === 0 ? 'bg-yellow-500' : 'bg-gray-600'}`}
                  initial={{ width: 0 }}
                  animate={{ width: `${percentage}%` }}
                  transition={{ duration: 1.2, ease: "easeOut", delay: 0.5 + (index * 0.1) }}
                />
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

export default LanguageReveal;