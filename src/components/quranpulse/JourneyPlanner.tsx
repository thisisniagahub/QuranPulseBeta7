import React, { useState, useMemo } from 'react';
import { 
  Calendar, 
  BookOpen, 
  Target, 
  Clock, 
  CheckCircle2, 
  ChevronRight,
  TrendingUp,
  MapPin
} from 'lucide-react';

interface Surah {
  id: number;
  name: string;
  ayatCount: number;
}

const SURAHS: Surah[] = [
  { id: 67, name: 'Al-Mulk', ayatCount: 30 },
  { id: 36, name: 'Yaseen', ayatCount: 83 },
  { id: 55, name: 'Ar-Rahman', ayatCount: 78 },
  { id: 56, name: 'Al-Waqi\'ah', ayatCount: 96 },
  { id: 18, name: 'Al-Kahf', ayatCount: 110 },
  { id: 32, name: 'As-Sajdah', ayatCount: 30 },
];

export const JourneyPlanner: React.FC = () => {
  const [selectedSurah, setSelectedSurah] = useState<number>(67);
  const [durationDays, setDurationDays] = useState<number>(14);

  const surah = useMemo(() => SURAHS.find(s => s.id === selectedSurah), [selectedSurah]);

  const schedule = useMemo(() => {
    if (!surah || durationDays <= 0) return [];
    
    const totalAyat = surah.ayatCount;
    const baseAyatPerDay = Math.floor(totalAyat / durationDays);
    const remainder = totalAyat % durationDays;

    const newSchedule: { day: number, startAyah: number, endAyah: number, count: number }[] = [];
    let currentAyah = 1;

    for (let day = 1; day <= durationDays; day++) {
      // Distribute the remainder across the first 'remainder' days
      const ayatThisDay = baseAyatPerDay + (day <= remainder ? 1 : 0);
      
      if (ayatThisDay > 0) {
        newSchedule.push({
          day,
          startAyah: currentAyah,
          endAyah: currentAyah + ayatThisDay - 1,
          count: ayatThisDay
        });
        currentAyah += ayatThisDay;
      } else {
        newSchedule.push({
          day,
          startAyah: 0,
          endAyah: 0,
          count: 0
        });
      }
    }

    return newSchedule;
  }, [surah, durationDays]);

  return (
    <div className="flex flex-col h-full w-full bg-[#000000] text-zinc-300 font-sans p-4 md:p-8 overflow-y-auto">
      {/* Header Section */}
      <div className="flex flex-col gap-2 mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-white flex items-center gap-3">
          <MapPin className="w-8 h-8 text-emerald-500" />
          Memorization Journey Planner
        </h1>
        <p className="text-zinc-500">Plan your Quranic memorization targets with precision and clarity.</p>
      </div>

      {/* Configuration Bento Box */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        
        {/* Surah Selection */}
        <div className="col-span-1 md:col-span-2 bg-[#111111] border border-zinc-800 rounded-xl p-6 flex flex-col gap-4">
          <div className="flex items-center gap-3 text-white">
            <BookOpen className="w-5 h-5 text-emerald-400" />
            <h2 className="text-lg font-semibold">Select Surah</h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mt-2">
            {SURAHS.map(s => (
              <button
                key={s.id}
                onClick={() => setSelectedSurah(s.id)}
                className={`flex flex-col p-3 rounded-lg border text-left transition-all ${
                  selectedSurah === s.id
                    ? 'border-emerald-500 bg-emerald-500/10 text-emerald-400'
                    : 'border-zinc-800 bg-[#0a0a0a] hover:border-zinc-600 hover:bg-zinc-900'
                }`}
              >
                <span className="font-medium text-white">{s.name}</span>
                <span className="text-xs text-zinc-500 mt-1">{s.ayatCount} Ayat</span>
              </button>
            ))}
          </div>
        </div>

        {/* Duration Configuration */}
        <div className="col-span-1 bg-[#111111] border border-zinc-800 rounded-xl p-6 flex flex-col gap-4 justify-between">
          <div>
            <div className="flex items-center gap-3 text-white mb-2">
              <Target className="w-5 h-5 text-emerald-400" />
              <h2 className="text-lg font-semibold">Set Target</h2>
            </div>
            <p className="text-sm text-zinc-400">How many days do you plan to memorize {surah?.name}?</p>
          </div>
          
          <div className="flex items-center justify-between bg-[#0a0a0a] border border-zinc-800 rounded-lg p-2">
            <button 
              onClick={() => setDurationDays(Math.max(1, durationDays - 1))}
              className="p-2 hover:bg-zinc-800 rounded-md text-zinc-400 hover:text-white transition-colors"
            >
              -
            </button>
            <div className="flex flex-col items-center">
              <span className="text-2xl font-bold text-white">{durationDays}</span>
              <span className="text-xs text-zinc-500 font-medium uppercase tracking-wider">Days</span>
            </div>
            <button 
              onClick={() => setDurationDays(Math.min(365, durationDays + 1))}
              className="p-2 hover:bg-zinc-800 rounded-md text-zinc-400 hover:text-white transition-colors"
            >
              +
            </button>
          </div>
        </div>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-[#111111] border border-zinc-800 rounded-xl p-5 flex items-center gap-4">
          <div className="bg-emerald-500/10 p-3 rounded-lg">
            <TrendingUp className="w-6 h-6 text-emerald-400" />
          </div>
          <div>
            <div className="text-xs text-zinc-500 uppercase tracking-wider font-semibold">Average Pace</div>
            <div className="text-xl font-bold text-white mt-1">
              {surah ? Math.ceil(surah.ayatCount / durationDays) : 0} <span className="text-sm font-normal text-zinc-400">ayat/day</span>
            </div>
          </div>
        </div>
        <div className="bg-[#111111] border border-zinc-800 rounded-xl p-5 flex items-center gap-4">
          <div className="bg-blue-500/10 p-3 rounded-lg">
            <Clock className="w-6 h-6 text-blue-400" />
          </div>
          <div>
            <div className="text-xs text-zinc-500 uppercase tracking-wider font-semibold">Total Duration</div>
            <div className="text-xl font-bold text-white mt-1">
              {durationDays} <span className="text-sm font-normal text-zinc-400">days</span>
            </div>
          </div>
        </div>
      </div>

      {/* Schedule Timeline */}
      <div className="bg-[#111111] border border-zinc-800 rounded-xl p-6 flex flex-col flex-1">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3 text-white">
            <Calendar className="w-5 h-5 text-emerald-400" />
            <h2 className="text-lg font-semibold">Your Action Plan</h2>
          </div>
          <button className="text-sm bg-zinc-800 hover:bg-zinc-700 text-white px-4 py-2 rounded-md transition-colors font-medium">
            Save Journey
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {schedule.map((entry, index) => (
            <div 
              key={index} 
              className="group relative bg-[#0a0a0a] border border-zinc-800 hover:border-emerald-500/50 rounded-xl p-5 transition-all flex flex-col justify-between overflow-hidden"
            >
              <div className="absolute top-0 left-0 w-1 h-full bg-zinc-800 group-hover:bg-emerald-500 transition-colors"></div>
              
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm font-bold text-zinc-400 group-hover:text-emerald-400 transition-colors">Day {entry.day}</span>
                {entry.count > 0 ? (
                  <span className="bg-zinc-800 text-zinc-300 text-xs px-2 py-1 rounded-full font-medium">
                    {entry.count} ayat
                  </span>
                ) : (
                  <span className="bg-zinc-900 text-zinc-600 text-xs px-2 py-1 rounded-full font-medium">
                    Rest
                  </span>
                )}
              </div>

              {entry.count > 0 ? (
                <div>
                  <div className="text-2xl font-bold text-white tracking-tight">
                    Ayat {entry.startAyah} {entry.count > 1 ? `- ${entry.endAyah}` : ''}
                  </div>
                  <div className="text-xs text-zinc-500 mt-2 flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> Mark complete
                  </div>
                </div>
              ) : (
                <div className="flex flex-col justify-center h-full">
                  <div className="text-lg font-medium text-zinc-500">Break day</div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default JourneyPlanner;
