import React, { useState, useEffect, useRef } from 'react';
import { Bell, BellOff, Volume2, VolumeX, X, Moon, Settings2, CheckCircle2 } from 'lucide-react';

// Mock prayer times (format HH:mm)
const MOCK_PRAYER_TIMES = {
  Subuh: '05:45',
  Zohor: '13:15',
  Asar: '16:30',
  Maghrib: '19:20',
  Isyak: '20:35',
};

export function AzanNotifier() {
  const [azanEnabled, setAzanEnabled] = useState(true);
  const [fastingNotificationEnabled, setFastingNotificationEnabled] = useState(true);
  
  const [showSettings, setShowSettings] = useState(false);
  const [activeNotification, setActiveNotification] = useState<{
    type: 'azan' | 'fasting';
    title: string;
    message: string;
  } | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    // Create an audio element for the Azan
    // Note: In a real app, you'd use a real Azan MP3 file URL.
    audioRef.current = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3');
    
    const interval = setInterval(() => {
      const now = new Date();
      const hours = now.getHours().toString().padStart(2, '0');
      const minutes = now.getMinutes().toString().padStart(2, '0');
      const currentTime = `${hours}:${minutes}`;
      const currentSeconds = now.getSeconds();

      // Check for Azan
      if (azanEnabled && currentSeconds === 0) { // Only trigger at the start of the minute
        for (const [prayer, time] of Object.entries(MOCK_PRAYER_TIMES)) {
          if (time === currentTime) {
            triggerAzan(prayer);
          }
        }
      }

      // Check for fasting reminder (e.g., 30 mins before Maghrib for Iftar or early morning for Sahur)
      // Mocking it for 19:00 as an example for Iftar reminder
      if (fastingNotificationEnabled && currentSeconds === 0) {
        if (currentTime === '19:00') {
          triggerFastingNotification('Peringatan Berbuka Puasa', 'Waktu Maghrib akan masuk dalam 20 minit. Sediakan juadah berbuka anda.');
        }
      }
      
      // MOCK TEST: Un-comment to test notification every minute
      // if (currentSeconds === 0) {
      //   triggerAzan('Zohor (Test)');
      // }
      
    }, 1000);

    return () => clearInterval(interval);
  }, [azanEnabled, fastingNotificationEnabled]);

  const triggerAzan = (prayer: string) => {
    setActiveNotification({
      type: 'azan',
      title: `Waktu ${prayer}`,
      message: `Telah masuk waktu solat fardu ${prayer} bagi kawasan anda.`,
    });
    
    if (audioRef.current) {
      audioRef.current.play().catch(e => console.log('Audio play failed (maybe user interaction required):', e));
    }
  };

  const triggerFastingNotification = (title: string, message: string) => {
    setActiveNotification({
      type: 'fasting',
      title,
      message,
    });
  };

  const dismissNotification = () => {
    setActiveNotification(null);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
  };

  return (
    <>
      {/* Settings Panel Trigger */}
      <div className="fixed bottom-24 right-4 z-40">
        <button 
          onClick={() => setShowSettings(!showSettings)}
          className="p-3 bg-zinc-900 border border-zinc-800 text-zinc-300 rounded-full shadow-lg hover:bg-zinc-800 transition-colors"
          title="Tetapan Notifikasi"
        >
          <Settings2 size={24} />
        </button>
      </div>

      {/* Settings Modal */}
      {showSettings && (
        <div className="fixed bottom-40 right-4 w-72 bg-zinc-950 border border-zinc-800 rounded-2xl shadow-2xl overflow-hidden z-40 p-4">
          <div className="flex items-center justify-between mb-4 pb-4 border-b border-zinc-800/50">
            <h3 className="text-white font-medium flex items-center gap-2">
              <Bell size={18} className="text-emerald-500" />
              Tetapan Notifikasi
            </h3>
            <button onClick={() => setShowSettings(false)} className="text-zinc-500 hover:text-white transition-colors">
              <X size={18} />
            </button>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg ${azanEnabled ? 'bg-emerald-500/10 text-emerald-500' : 'bg-zinc-800 text-zinc-500'}`}>
                  {azanEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
                </div>
                <div>
                  <div className="text-sm font-medium text-white">Audio Azan</div>
                  <div className="text-xs text-zinc-500">Mainkan azan waktu solat</div>
                </div>
              </div>
              <button 
                onClick={() => setAzanEnabled(!azanEnabled)}
                className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors focus:outline-none ${azanEnabled ? 'bg-emerald-500' : 'bg-zinc-700'}`}
              >
                <span className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${azanEnabled ? 'translate-x-5' : 'translate-x-1'}`} />
              </button>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg ${fastingNotificationEnabled ? 'bg-indigo-500/10 text-indigo-500' : 'bg-zinc-800 text-zinc-500'}`}>
                  <Moon size={18} />
                </div>
                <div>
                  <div className="text-sm font-medium text-white">Peringatan Puasa</div>
                  <div className="text-xs text-zinc-500">Iftar & Sahur notifikasi</div>
                </div>
              </div>
              <button 
                onClick={() => setFastingNotificationEnabled(!fastingNotificationEnabled)}
                className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors focus:outline-none ${fastingNotificationEnabled ? 'bg-emerald-500' : 'bg-zinc-700'}`}
              >
                <span className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${fastingNotificationEnabled ? 'translate-x-5' : 'translate-x-1'}`} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Active Notification Toast (In-App) */}
      {activeNotification && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 w-[90%] max-w-md bg-zinc-900 border border-zinc-700 rounded-2xl shadow-2xl overflow-hidden z-50 animate-in slide-in-from-top-10 fade-in duration-300">
          <div className={`h-1 w-full ${activeNotification.type === 'azan' ? 'bg-emerald-500' : 'bg-indigo-500'}`}></div>
          <div className="p-4 flex gap-4 items-start">
            <div className={`mt-1 p-2 rounded-full ${activeNotification.type === 'azan' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-indigo-500/20 text-indigo-400'}`}>
              {activeNotification.type === 'azan' ? <Bell size={24} /> : <Moon size={24} />}
            </div>
            <div className="flex-1">
              <h4 className="text-white font-semibold text-lg">{activeNotification.title}</h4>
              <p className="text-zinc-400 text-sm mt-1">{activeNotification.message}</p>
              
              <div className="mt-4 flex gap-2">
                <button 
                  onClick={dismissNotification}
                  className="px-4 py-2 bg-white text-black font-medium text-sm rounded-lg hover:bg-zinc-200 transition-colors"
                >
                  Tutup
                </button>
                {activeNotification.type === 'azan' && (
                  <button 
                    onClick={dismissNotification}
                    className="px-4 py-2 bg-zinc-800 text-zinc-300 font-medium text-sm rounded-lg hover:bg-zinc-700 transition-colors flex flex-row items-center gap-1"
                  >
                    <CheckCircle2 size={16} /> Log Solat
                  </button>
                )}
              </div>
            </div>
            <button onClick={dismissNotification} className="text-zinc-500 hover:text-white transition-colors">
              <X size={20} />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
