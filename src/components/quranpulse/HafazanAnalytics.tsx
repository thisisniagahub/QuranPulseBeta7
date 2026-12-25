import React from 'react';
import { Activity, AlertTriangle, TrendingDown, TrendingUp, BarChart2, Calendar, Target } from 'lucide-react';

// Mock Data
const heatmapData = Array.from({ length: 30 }, (_, i) => ({
  day: i + 1,
  score: Math.floor(Math.random() * 100), // 0-100 fluency score
}));

const tajweedTrend = [
  { label: 'Week 1', mistakes: 45 },
  { label: 'Week 2', mistakes: 32 },
  { label: 'Week 3', mistakes: 28 },
  { label: 'Week 4', mistakes: 15 },
];

const weakestAyahs = [
  { surah: 'Al-Mulk', ayah: 14, errorCount: 12, type: 'Tajweed (Ikhfa)' },
  { surah: 'Yasin', ayah: 35, errorCount: 8, type: 'Fluency' },
  { surah: 'Ar-Rahman', ayah: 12, errorCount: 6, type: 'Pronunciation' },
];

export const HafazanAnalytics: React.FC = () => {
  return (
    <div className="h-full w-full bg-black text-zinc-100 p-6 overflow-hidden flex flex-col font-sans">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-100 flex items-center gap-2">
            <Activity className="w-6 h-6 text-emerald-500" />
            Hafazan Analytics & Mistake History
          </h1>
          <p className="text-zinc-500 text-sm mt-1">Real-time performance and fluency tracking</p>
        </div>
        <div className="flex items-center gap-3">
          <button className="bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-zinc-300 px-4 py-2 rounded-lg text-sm transition-colors flex items-center gap-2">
            <Calendar className="w-4 h-4" />
            Last 30 Days
          </button>
        </div>
      </div>

      {/* Bento Grid */}
      <div className="flex-1 grid grid-cols-12 grid-rows-6 gap-4 min-h-0">
        
        {/* Heatmap Card (Spans 8 cols, 3 rows) */}
        <div className="col-span-8 row-span-3 bg-zinc-900/50 border border-zinc-800/80 rounded-2xl p-5 flex flex-col relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-3xl transform translate-x-10 -translate-y-10"></div>
          <div className="flex justify-between items-center mb-4 relative z-10">
            <h2 className="text-zinc-200 font-semibold flex items-center gap-2">
              <Target className="w-4 h-4 text-zinc-400" />
              30-Day Fluency Heatmap
            </h2>
            <span className="text-emerald-400 text-sm font-medium bg-emerald-400/10 px-2 py-1 rounded-md">
              Avg 86%
            </span>
          </div>
          
          <div className="flex-1 flex items-end gap-1.5 relative z-10">
            {heatmapData.map((data, idx) => (
              <div key={idx} className="flex-1 flex flex-col justify-end group/bar relative">
                <div 
                  className={`w-full rounded-sm transition-all duration-300 ${
                    data.score > 80 ? 'bg-emerald-500/80 hover:bg-emerald-400' : 
                    data.score > 50 ? 'bg-amber-500/80 hover:bg-amber-400' : 
                    'bg-red-500/80 hover:bg-red-400'
                  }`}
                  style={{ height: `${data.score}%` }}
                />
                <div className="opacity-0 group-hover/bar:opacity-100 absolute -top-8 left-1/2 -translate-x-1/2 bg-zinc-800 text-xs px-2 py-1 rounded shadow-lg pointer-events-none transition-opacity whitespace-nowrap z-20">
                  Day {data.day}: {data.score}%
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Weakest Ayahs Card (Spans 4 cols, 4 rows) */}
        <div className="col-span-4 row-span-4 bg-zinc-900/50 border border-zinc-800/80 rounded-2xl p-5 flex flex-col">
          <h2 className="text-zinc-200 font-semibold mb-4 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-red-500" />
            Critical Focus Areas
          </h2>
          
          <div className="flex-1 overflow-y-auto pr-2 space-y-3 custom-scrollbar">
            {weakestAyahs.map((item, idx) => (
              <div key={idx} className="bg-zinc-950/50 border border-zinc-800/50 p-4 rounded-xl hover:border-zinc-700 transition-colors">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h3 className="font-medium text-zinc-200">{item.surah}</h3>
                    <p className="text-xs text-zinc-500 mt-0.5">Ayah {item.ayah}</p>
                  </div>
                  <span className="bg-red-500/10 text-red-400 text-xs px-2 py-1 rounded-md font-medium">
                    {item.errorCount} Errors
                  </span>
                </div>
                <div className="flex items-center gap-2 mt-3">
                  <div className="h-1.5 flex-1 bg-zinc-800 rounded-full overflow-hidden">
                    <div className="h-full bg-red-500/80 w-3/4 rounded-full"></div>
                  </div>
                  <span className="text-xs text-zinc-400">{item.type}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Tajweed Mistake Trend (Spans 4 cols, 3 rows) */}
        <div className="col-span-4 row-span-3 bg-zinc-900/50 border border-zinc-800/80 rounded-2xl p-5 flex flex-col">
          <h2 className="text-zinc-200 font-semibold mb-4 flex items-center gap-2">
            <TrendingDown className="w-4 h-4 text-emerald-500" />
            Tajweed Mistake Trend
          </h2>
          <div className="flex-1 flex flex-col justify-end">
            <div className="flex items-end justify-between h-full pt-4 pb-2">
              {tajweedTrend.map((trend, idx) => (
                <div key={idx} className="flex flex-col items-center gap-2 w-1/5">
                  <div 
                    className="w-full bg-gradient-to-t from-zinc-800 to-zinc-700 rounded-t-md relative group cursor-pointer transition-all hover:to-zinc-600"
                    style={{ height: `${(trend.mistakes / 50) * 100}%` }}
                  >
                    <div className="opacity-0 group-hover:opacity-100 absolute -top-8 left-1/2 -translate-x-1/2 bg-zinc-800 text-xs px-2 py-1 rounded shadow-lg pointer-events-none transition-opacity">
                      {trend.mistakes}
                    </div>
                  </div>
                  <span className="text-[10px] text-zinc-500 uppercase tracking-wider">{trend.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Quick Stats (Spans 4 cols, 3 rows) */}
        <div className="col-span-4 row-span-3 grid grid-cols-2 gap-4">
          <div className="bg-zinc-900/50 border border-zinc-800/80 rounded-2xl p-5 flex flex-col justify-center items-center text-center relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-emerald-500/50"></div>
            <BarChart2 className="w-6 h-6 text-zinc-400 mb-2" />
            <span className="text-3xl font-bold text-zinc-100">89%</span>
            <span className="text-xs text-zinc-500 mt-1 uppercase tracking-wider">Overall Fluency</span>
          </div>
          <div className="bg-zinc-900/50 border border-zinc-800/80 rounded-2xl p-5 flex flex-col justify-center items-center text-center relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-amber-500/50"></div>
            <TrendingUp className="w-6 h-6 text-zinc-400 mb-2" />
            <span className="text-3xl font-bold text-zinc-100">+12%</span>
            <span className="text-xs text-zinc-500 mt-1 uppercase tracking-wider">W/W Improvement</span>
          </div>
        </div>

        {/* Action Panel (Spans 4 cols, 2 rows) - Bottom Right */}
        <div className="col-span-4 row-span-2 bg-gradient-to-br from-zinc-900 to-black border border-zinc-800 rounded-2xl p-5 flex items-center justify-between group cursor-pointer hover:border-zinc-700 transition-all">
          <div>
            <h3 className="font-semibold text-zinc-100 mb-1">Generate Report</h3>
            <p className="text-xs text-zinc-500">Export detailed analytics</p>
          </div>
          <div className="w-10 h-10 rounded-full bg-zinc-800 flex items-center justify-center group-hover:bg-zinc-700 group-hover:scale-105 transition-all">
            <Activity className="w-4 h-4 text-zinc-300" />
          </div>
        </div>

      </div>
    </div>
  );
};
