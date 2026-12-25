import React, { useState, useEffect } from 'react';
import { Mic, Activity, CheckCircle, AlertTriangle, Zap, BarChart2 } from 'lucide-react';

// Mock ASR Data for Phoneme-level Tajweed
const mockTajweedData = [
  { id: 1, rule: 'Madd Asli', target: '2 harakat', actual: '1.8 harakat', score: 90, status: 'Sempurna', color: '#10b981' },
  { id: 2, rule: 'Ikhfa Haqiqi', target: 'Dengung penuh', actual: 'Kurang dengung', score: 45, status: 'Perlu Baiki', color: '#f59e0b' },
  { id: 3, rule: 'Qalqalah', target: 'Lantunan jelas', actual: 'Lantunan jelas', score: 95, status: 'Sempurna', color: '#10b981' },
  { id: 4, rule: 'Idgham Bighunnah', target: 'Dengung penuh', actual: 'Tiada dengung', score: 20, status: 'Kritikal', color: '#ef4444' },
];

export default function TajweedAnalyzerUI() {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (isAnalyzing) {
      const interval = setInterval(() => {
        setProgress(p => {
          if (p >= 100) {
            clearInterval(interval);
            return 100;
          }
          return p + 2;
        });
      }, 50);
      return () => clearInterval(interval);
    } else {
      setProgress(0);
    }
  }, [isAnalyzing]);

  return (
    <div className="flex flex-col h-full bg-[#000000] text-gray-100 font-sans p-6 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between mb-8 border-b border-[#333] pb-4">
        <div className="flex items-center gap-3">
          <Activity className="text-zinc-400" size={24} />
          <h1 className="text-xl font-semibold tracking-wide">Phoneme-Level Tajweed Analysis</h1>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-zinc-500 uppercase tracking-widest">Model: Wav2Vec2-Quran</span>
          <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-12 gap-4 flex-1">
        
        {/* Left Column - Audio Input & Waveform */}
        <div className="col-span-12 md:col-span-4 border border-[#222] bg-[#0a0a0a] rounded p-5 flex flex-col relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-[#111]">
            <div className="h-full bg-blue-500 transition-all duration-300" style={{ width: `${progress}%` }}></div>
          </div>
          
          <h2 className="text-sm text-zinc-400 mb-6 flex items-center gap-2 uppercase tracking-widest font-mono">
            <Mic size={14} /> Voice Capture
          </h2>
          
          <div className="flex-1 flex items-center justify-center">
             <button 
                onClick={() => setIsAnalyzing(!isAnalyzing)}
                className={`w-32 h-32 rounded-full border border-[#333] flex items-center justify-center transition-all duration-500 cursor-pointer outline-none ${isAnalyzing ? 'bg-[#111] shadow-[0_0_40px_rgba(59,130,246,0.2)]' : 'bg-[#000] hover:bg-[#111]'}`}
             >
                <Mic size={40} className={isAnalyzing ? 'text-blue-500 animate-bounce' : 'text-zinc-600'} />
             </button>
          </div>
          
          <div className="mt-6 flex justify-between items-end h-16 opacity-50 gap-1">
            {/* Fake Waveform */}
            {Array.from({ length: 30 }).map((_, i) => (
              <div 
                key={i} 
                className="flex-1 bg-zinc-700 rounded-t" 
                style={{ 
                  height: isAnalyzing ? `${Math.random() * 100}%` : '5%',
                  transition: 'height 0.1s ease'
                }}
              ></div>
            ))}
          </div>
        </div>

        {/* Right Column - Analysis Results Bento Box */}
        <div className="col-span-12 md:col-span-8 flex flex-col gap-4">
          
          {/* Top Row - Summary Cards */}
          <div className="grid grid-cols-3 gap-4 h-auto md:h-32">
            <div className="border border-[#222] bg-[#0a0a0a] rounded p-4 flex flex-col justify-between">
              <span className="text-xs text-zinc-500 uppercase tracking-wider font-mono">Accuracy</span>
              <div className="flex items-end gap-2 mt-4 md:mt-0">
                <span className="text-4xl font-light">{progress > 0 ? '87' : '--'}</span>
                <span className="text-sm text-emerald-500 mb-1">%</span>
              </div>
            </div>
            <div className="border border-[#222] bg-[#0a0a0a] rounded p-4 flex flex-col justify-between">
              <span className="text-xs text-zinc-500 uppercase tracking-wider font-mono">Errors Detected</span>
              <div className="flex items-end gap-2 mt-4 md:mt-0">
                <span className="text-4xl font-light">{progress > 0 ? '2' : '-'}</span>
                <span className="text-sm text-red-500 mb-1">kritis</span>
              </div>
            </div>
            <div className="border border-[#222] bg-[#0a0a0a] rounded p-4 flex flex-col justify-between">
              <span className="text-xs text-zinc-500 uppercase tracking-wider font-mono">A.I Confidence</span>
              <div className="flex items-end gap-2 mt-4 md:mt-0">
                <span className="text-4xl font-light">{progress > 0 ? '94' : '--'}</span>
                <span className="text-sm text-zinc-400 mb-1">%</span>
              </div>
            </div>
          </div>

          {/* Bottom Row - Detailed Analytics List */}
          <div className="border border-[#222] bg-[#0a0a0a] rounded p-5 flex-1 overflow-hidden flex flex-col">
            <h2 className="text-sm text-zinc-400 mb-4 flex items-center gap-2 uppercase tracking-widest font-mono">
              <BarChart2 size={14} /> Phoneme Evaluation
            </h2>
            
            <div className="flex flex-col gap-3 overflow-y-auto pr-2 custom-scrollbar">
              {mockTajweedData.map((item, idx) => (
                <div key={item.id} className="border border-[#1a1a1a] bg-[#050505] rounded p-4 flex items-center gap-6" style={{ opacity: progress > (idx * 20) ? 1 : 0.3, filter: progress > (idx * 20) ? 'none' : 'grayscale(100%)', transition: 'all 0.5s ease' }}>
                  
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <h3 className="font-medium text-zinc-200">{item.rule}</h3>
                      <span className="text-xs font-medium" style={{ color: item.color }}>{item.status}</span>
                    </div>
                    <div className="flex items-center justify-between text-xs text-zinc-500 mb-2">
                      <span>T: {item.target}</span>
                      <span>A: {item.actual}</span>
                    </div>
                    
                    {/* Meter Bar */}
                    <div className="h-1.5 w-full bg-[#111] rounded-full overflow-hidden">
                      <div 
                        className="h-full rounded-full transition-all duration-1000" 
                        style={{ 
                          width: progress > (idx * 20) ? `${item.score}%` : '0%', 
                          backgroundColor: item.color 
                        }}
                      ></div>
                    </div>
                  </div>
                  
                  <div className="w-12 flex justify-center items-center">
                    {item.score >= 80 ? (
                      <CheckCircle size={20} className="text-emerald-500" />
                    ) : item.score >= 40 ? (
                      <AlertTriangle size={20} className="text-amber-500" />
                    ) : (
                      <Zap size={20} className="text-red-500" />
                    )}
                  </div>
                  
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
      
      {/* Footer/Global style */}
      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #000;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #333;
          border-radius: 4px;
        }
      `}</style>
    </div>
  );
}
