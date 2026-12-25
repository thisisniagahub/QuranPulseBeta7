import React, { useState } from 'react';

interface LeaderboardUser {
  id: string;
  name: string;
  avatar: string;
  points: number;
  rank: number;
  trend: 'up' | 'down' | 'same';
}

const mockGlobalData: LeaderboardUser[] = [
  { id: '1', name: 'Ahmad Faris', avatar: 'https://i.pravatar.cc/150?u=ahmad', points: 15400, rank: 1, trend: 'up' },
  { id: '2', name: 'Siti Nurhaliza', avatar: 'https://i.pravatar.cc/150?u=siti', points: 14200, rank: 2, trend: 'same' },
  { id: '3', name: 'Omar Mukhtar', avatar: 'https://i.pravatar.cc/150?u=omar', points: 13950, rank: 3, trend: 'up' },
  { id: '4', name: 'Aisyah Humaira', avatar: 'https://i.pravatar.cc/150?u=aisyah', points: 12100, rank: 4, trend: 'down' },
  { id: '5', name: 'Hafizuddin', avatar: 'https://i.pravatar.cc/150?u=hafiz', points: 11050, rank: 5, trend: 'up' },
];

const mockFamilyData: LeaderboardUser[] = [
  { id: '1', name: 'Ahmad Faris', avatar: 'https://i.pravatar.cc/150?u=ahmad', points: 15400, rank: 1, trend: 'same' },
  { id: '10', name: 'Ayah', avatar: 'https://i.pravatar.cc/150?u=ayah', points: 12000, rank: 2, trend: 'up' },
  { id: '11', name: 'Ibu', avatar: 'https://i.pravatar.cc/150?u=ibu', points: 11500, rank: 3, trend: 'down' },
  { id: '12', name: 'Adik', avatar: 'https://i.pravatar.cc/150?u=adik', points: 4200, rank: 4, trend: 'up' },
];

export const QuranLeaderboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'global' | 'family'>('global');
  
  const currentData = activeTab === 'global' ? mockGlobalData : mockFamilyData;

  return (
    <div className="w-full max-w-2xl mx-auto bg-[#0a0a0a] text-white rounded-3xl overflow-hidden shadow-2xl border border-zinc-800/50 font-sans backdrop-blur-xl">
      {/* Header Section */}
      <div className="p-8 pb-6 bg-gradient-to-b from-zinc-900/80 to-transparent">
        <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 to-cyan-500 mb-2 tracking-tight">
          Papan Pendahulu
        </h2>
        <p className="text-zinc-400 text-sm font-medium">
          Bersaing dalam kebaikan. Kumpul Hasanat dan tingkatkan kedudukan anda bersama Ummah.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex px-8 pb-4 gap-3 border-b border-zinc-800/50">
        <button
          onClick={() => setActiveTab('global')}
          className={`flex-1 py-3 px-4 rounded-xl font-semibold transition-all duration-300 flex items-center justify-center gap-2
            ${activeTab === 'global' 
              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shadow-[0_0_15px_rgba(16,185,129,0.1)]' 
              : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900/50 border border-transparent'}`}
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          Global
        </button>
        <button
          onClick={() => setActiveTab('family')}
          className={`flex-1 py-3 px-4 rounded-xl font-semibold transition-all duration-300 flex items-center justify-center gap-2
            ${activeTab === 'family' 
              ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 shadow-[0_0_15px_rgba(6,182,212,0.1)]' 
              : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900/50 border border-transparent'}`}
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
          </svg>
          Keluarga
        </button>
      </div>

      {/* List */}
      <div className="p-6 space-y-3">
        {currentData.map((user, index) => (
          <div 
            key={user.id}
            className="group flex items-center p-4 rounded-2xl bg-zinc-900/30 hover:bg-zinc-800/60 border border-zinc-800/30 hover:border-zinc-700/80 transition-all duration-300 transform hover:-translate-y-1 hover:shadow-xl relative overflow-hidden"
          >
            {/* Rank Number */}
            <div className="flex-shrink-0 w-8 h-8 flex items-center justify-center font-bold text-lg">
              {index === 0 && <span className="text-yellow-400 drop-shadow-[0_0_10px_rgba(250,204,21,0.6)]">1</span>}
              {index === 1 && <span className="text-zinc-300 drop-shadow-[0_0_10px_rgba(212,212,216,0.6)]">2</span>}
              {index === 2 && <span className="text-amber-600 drop-shadow-[0_0_10px_rgba(217,119,6,0.6)]">3</span>}
              {index > 2 && <span className="text-zinc-600">{user.rank}</span>}
            </div>

            {/* Avatar */}
            <div className="relative mx-5">
              <div className={`absolute inset-0 rounded-full blur-md opacity-40 group-hover:opacity-100 transition-opacity duration-300 ${
                index === 0 ? 'bg-yellow-400' : index === 1 ? 'bg-zinc-300' : index === 2 ? 'bg-amber-600' : 'bg-emerald-500'
              }`}></div>
              <img 
                src={user.avatar} 
                alt={user.name} 
                className="w-12 h-12 rounded-full border border-zinc-700 relative z-10 object-cover"
              />
              {user.trend === 'up' && (
                <div className="absolute -bottom-1 -right-1 bg-emerald-500/20 backdrop-blur-md rounded-full p-0.5 z-20 border border-emerald-500/50">
                  <svg className="w-3.5 h-3.5 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 15l7-7 7 7" />
                  </svg>
                </div>
              )}
            </div>

            {/* User Info */}
            <div className="flex-grow">
              <h3 className="font-semibold text-zinc-100 group-hover:text-white transition-colors text-base">{user.name}</h3>
              <p className="text-xs text-zinc-500 font-medium">Qari &bull; Level {(user.points / 1000).toFixed(0)}</p>
            </div>

            {/* Points */}
            <div className="text-right flex flex-col items-end">
              <div className="font-bold text-lg text-emerald-400 tracking-tight flex items-center gap-1">
                {user.points.toLocaleString()}
                <span className="text-emerald-500/50">XP</span>
              </div>
              <div className="text-[9px] text-zinc-500 uppercase tracking-widest font-bold">
                Hasanat
              </div>
            </div>

            {/* Hover Gradient Overlay */}
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-in-out z-0 pointer-events-none"></div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default QuranLeaderboard;
