import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

interface StatsChartProps {
  easy: number;
  medium: number;
  hard: number;
}

const StatsChart: React.FC<StatsChartProps> = ({ easy, medium, hard }) => {
  const data = [
    { name: 'Easy', value: easy, color: '#00b8a3' }, // LeetCode Teal
    { name: 'Medium', value: medium, color: '#ffc01e' }, // LeetCode Yellow
    { name: 'Hard', value: hard, color: '#ff375f' }, // LeetCode Red
  ];

  return (
    <div className="w-full h-64 mt-8">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={80}
            paddingAngle={5}
            dataKey="value"
            stroke="none"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip 
            contentStyle={{ backgroundColor: '#1a1a1a', border: 'none', borderRadius: '8px', color: '#fff' }}
            itemStyle={{ color: '#fff' }}
          />
        </PieChart>
      </ResponsiveContainer>
      <div className="flex justify-center gap-4 mt-4 text-sm font-medium">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-[#00b8a3]"></div> Easy
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-[#ffc01e]"></div> Medium
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-[#ff375f]"></div> Hard
        </div>
      </div>
    </div>
  );
};

export default StatsChart;
