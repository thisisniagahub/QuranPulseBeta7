import React, { useState, useEffect, useRef } from 'react';
import { Mic, Square, Search, X } from 'lucide-react';

export default function QuranVoiceSearch() {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState('');
  const [visualizerHeights, setVisualizerHeights] = useState<number[]>(Array(20).fill(10));
  
  const recognitionRef = useRef<any>(null);
  const animationRef = useRef<any>(null);

  useEffect(() => {
    // Check if SpeechRecognition is supported
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = 'ar-SA'; // Arabic for Quran

      recognitionRef.current.onresult = (event: any) => {
        let currentTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            currentTranscript += event.results[i][0].transcript;
          } else {
            currentTranscript += event.results[i][0].transcript;
          }
        }
        setTranscript(currentTranscript);
      };

      recognitionRef.current.onerror = (event: any) => {
        setError('Error listening: ' + event.error);
        stopListening();
      };

      recognitionRef.current.onend = () => {
        // If it stops automatically or we stop it
        setIsListening(false);
        if (transcript.length > 0 && !result) {
          simulateSearch();
        }
      };
    } else {
      setError('Web Speech API is not supported in this browser.');
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      cancelAnimationFrame(animationRef.current);
    };
  }, []);

  // Simulate audio visualizer
  useEffect(() => {
    if (isListening) {
      const animateVisualizer = () => {
        setVisualizerHeights(prev => 
          prev.map(() => Math.floor(Math.random() * 40) + 10)
        );
        animationRef.current = setTimeout(() => {
          requestAnimationFrame(animateVisualizer);
        }, 100);
      };
      animateVisualizer();
    } else {
      setVisualizerHeights(Array(20).fill(10));
      clearTimeout(animationRef.current);
    }
    
    return () => clearTimeout(animationRef.current);
  }, [isListening]);

  const toggleListening = () => {
    if (!recognitionRef.current) return;
    
    if (isListening) {
      stopListening();
      simulateSearch();
    } else {
      setResult(null);
      setTranscript('');
      setError('');
      setIsListening(true);
      try {
        recognitionRef.current.start();
      } catch (e) {
        console.error(e);
      }
    }
  };

  const stopListening = () => {
    setIsListening(false);
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
  };

  const simulateSearch = () => {
    // Simulate finding a verse after a short delay
    setTimeout(() => {
      setResult({
        surah: 'Al-Fatihah',
        ayah: 2,
        arabic: 'ٱلْحَمْدُ لِلَّهِ رَبِّ ٱلْعَـٰلَمِينَ',
        translation: 'Pujian tertentu bagi Allah, Tuhan yang memelihara dan mentadbirkan sekalian alam.'
      });
    }, 1500);
  };

  const clearAll = () => {
    setTranscript('');
    setResult(null);
    setError('');
  };

  return (
    <div className="w-full max-w-md mx-auto bg-black border border-zinc-800 rounded-2xl overflow-hidden shadow-2xl flex flex-col items-center p-6 text-zinc-100 font-sans relative">
      
      {/* Header */}
      <div className="w-full flex justify-between items-center mb-8">
        <h2 className="text-lg font-medium tracking-wide text-zinc-300 flex items-center gap-2">
          <Search className="w-5 h-5 text-emerald-400" />
          Voice Search
        </h2>
        {(transcript || result) && (
          <button onClick={clearAll} className="p-2 rounded-full hover:bg-zinc-900 text-zinc-500 hover:text-zinc-300 transition-colors">
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Visualizer & Mic Button */}
      <div className="flex flex-col items-center justify-center min-h-[200px] w-full relative">
        
        {/* Dynamic Waveform Visualizer */}
        <div className="flex items-center gap-1 h-16 mb-8">
          {visualizerHeights.map((height, i) => (
            <div 
              key={i} 
              className={`w-1.5 rounded-full transition-all duration-100 ${isListening ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]' : 'bg-zinc-800'}`}
              style={{ height: `${height}px` }}
            />
          ))}
        </div>

        {/* Action Button */}
        <button 
          onClick={toggleListening}
          disabled={!!error}
          className={`relative group flex items-center justify-center w-20 h-20 rounded-full transition-all duration-300 
            ${isListening 
              ? 'bg-red-500/10 text-red-500 hover:bg-red-500/20 ring-4 ring-red-500/30' 
              : 'bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20 hover:scale-105'
            }
            ${error ? 'opacity-50 cursor-not-allowed' : ''}
          `}
        >
          {isListening ? (
            <Square className="w-8 h-8 fill-current" />
          ) : (
            <Mic className="w-8 h-8" />
          )}
          
          {/* Ripple Effect when listening */}
          {isListening && (
            <div className="absolute inset-0 rounded-full border-2 border-red-500/50 animate-ping" />
          )}
        </button>

        <p className="mt-6 text-sm font-medium text-zinc-400 tracking-wider uppercase">
          {isListening ? 'Listening...' : (result ? 'Search Complete' : 'Tap to Recite')}
        </p>
      </div>

      {/* Transcript & Error */}
      <div className="w-full mt-4 text-center">
        {error && <p className="text-red-400 text-sm">{error}</p>}
        {transcript && !result && (
          <p className="text-zinc-300 text-xl font-arabic leading-relaxed bg-zinc-900/50 p-4 rounded-xl border border-zinc-800/50" dir="rtl">
            {transcript}
          </p>
        )}
      </div>

      {/* Search Result (Mock) */}
      {result && (
        <div className="w-full mt-6 bg-gradient-to-b from-zinc-900 to-black border border-zinc-800 rounded-xl p-5 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="flex justify-between items-start mb-4">
            <span className="text-xs font-semibold text-emerald-500 uppercase tracking-widest bg-emerald-500/10 px-2 py-1 rounded">
              Match Found
            </span>
            <span className="text-sm text-zinc-500">
              {result.surah} : {result.ayah}
            </span>
          </div>
          
          <p className="text-2xl text-white font-arabic text-right leading-loose mb-4">
            {result.arabic}
          </p>
          
          <p className="text-sm text-zinc-400 leading-relaxed text-left border-l-2 border-zinc-800 pl-3">
            "{result.translation}"
          </p>
        </div>
      )}

    </div>
  );
}
