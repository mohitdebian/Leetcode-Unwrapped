import React from 'react';
import { motion } from 'framer-motion';

interface HeatmapProps {
  calendar: Record<string, number>;
}

const Heatmap: React.FC<HeatmapProps> = ({ calendar }) => {
  // Process data for the last 6 months (approx 26 weeks)
  const generateWeeks = () => {
    const weeks = [];
    const today = new Date();
    // Start from Sunday of the current week
    const currentDay = today.getDay();
    const endDate = new Date(today);
    
    // Calculate start date (26 weeks ago)
    const startDate = new Date(today);
    startDate.setDate(today.getDate() - (26 * 7) - currentDay);

    let currentDate = new Date(startDate);

    while (currentDate <= endDate) {
      const week = [];
      for (let i = 0; i < 7; i++) {
        // Unix timestamp key format used by LeetCode API (seconds)
        const timestampKey = Math.floor(currentDate.getTime() / 1000).toString();
        
        // Sometimes keys are slightly off due to timezones, simple lookup
        let count = calendar[timestampKey] || 0;
        
        // Fallback fuzzy search if exact timestamp missing (API inconsistency handling)
        if (count === 0) {
            const startOfDay = new Date(currentDate);
            startOfDay.setHours(0,0,0,0);
            const endOfDay = new Date(currentDate);
            endOfDay.setHours(23,59,59,999);
            
            const s = Math.floor(startOfDay.getTime() / 1000);
            const e = Math.floor(endOfDay.getTime() / 1000);

            const foundKey = Object.keys(calendar).find(k => {
                const t = parseInt(k);
                return t >= s && t <= e;
            });
            if (foundKey) count = calendar[foundKey];
        }

        week.push({ date: new Date(currentDate), count });
        currentDate.setDate(currentDate.getDate() + 1);
      }
      weeks.push(week);
    }
    return weeks;
  };

  const weeks = generateWeeks();
  const totalSubmissions = Object.values(calendar).reduce((a, b) => a + b, 0);

  // Animation variants
  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.03
      }
    }
  };

  const item = {
    hidden: { opacity: 0, scale: 0 },
    show: { opacity: 1, scale: 1 }
  };

  const getColor = (count: number) => {
    if (count === 0) return 'bg-gray-800';
    if (count <= 2) return 'bg-yellow-900';
    if (count <= 5) return 'bg-yellow-700';
    if (count <= 10) return 'bg-yellow-500';
    return 'bg-yellow-300';
  };

  return (
    <div className="w-full flex flex-col items-center">
      <div className="mb-8 text-center">
        <p className="text-gray-400 text-sm uppercase tracking-widest mb-2">Consistency Check</p>
        <h3 className="text-4xl font-bold text-white mb-2">{totalSubmissions}</h3>
        <p className="text-gray-500 text-sm">Total submissions recorded</p>
      </div>

      <motion.div 
        variants={container}
        initial="hidden"
        animate="show"
        className="flex gap-[2px] md:gap-1 p-3 md:p-4 bg-black/50 border border-gray-800 rounded-2xl overflow-x-auto max-w-full scrollbar-hide"
      >
        {weeks.map((week, wIndex) => (
          <div key={wIndex} className="flex flex-col gap-[2px] md:gap-1">
            {week.map((day, dIndex) => (
              <motion.div
                key={`${wIndex}-${dIndex}`}
                variants={item}
                className={`w-2 h-2 md:w-3 md:h-3 rounded-[1px] md:rounded-sm ${getColor(day.count)}`}
                title={`${day.date.toDateString()}: ${day.count} submissions`}
              />
            ))}
          </div>
        ))}
      </motion.div>
      
      <div className="flex gap-2 items-center mt-4 text-xs text-gray-500">
        <span>Less</span>
        <div className="flex gap-1">
            <div className="w-2 h-2 md:w-3 md:h-3 rounded-[1px] md:rounded-sm bg-gray-800"></div>
            <div className="w-2 h-2 md:w-3 md:h-3 rounded-[1px] md:rounded-sm bg-yellow-900"></div>
            <div className="w-2 h-2 md:w-3 md:h-3 rounded-[1px] md:rounded-sm bg-yellow-700"></div>
            <div className="w-2 h-2 md:w-3 md:h-3 rounded-[1px] md:rounded-sm bg-yellow-500"></div>
            <div className="w-2 h-2 md:w-3 md:h-3 rounded-[1px] md:rounded-sm bg-yellow-300"></div>
        </div>
        <span>More</span>
      </div>

      <style>{`
        .scrollbar-hide::-webkit-scrollbar {
            display: none;
        }
        .scrollbar-hide {
            -ms-overflow-style: none;
            scrollbar-width: none;
        }
      `}</style>
    </div>
  );
};

export default Heatmap;