import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, AlertCircle, CheckCircle2 } from 'lucide-react';

// Mock data (Surah Al-Ikhlas)
const MOCK_AYAH = "قُلْ هُوَ اللَّهُ أَحَدٌ اللَّهُ الصَّمَدُ لَمْ يَلِدْ وَلَمْ يُولَدْ وَلَمْ يَكُنْ لَهُ كُفُوًا أَحَدٌ";
const EXPECTED_WORDS = MOCK_AYAH.split(' ');

// Utility function to remove Arabic diacritics (tashkeel) for better matching
const normalizeArabic = (str: string) => str.replace(/[\u064B-\u065F\u0670]/g, '');

export default function RealTimeMistakeDetector() {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [recognizedWords, setRecognizedWords] = useState<string[]>([]);
  const [mistakes, setMistakes] = useState<number[]>([]);
  const [matchedIndex, setMatchedIndex] = useState(-1);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    // Initialize Web Speech API
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = 'ar-SA';

      recognitionRef.current.onresult = (event: any) => {
        let currentTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          currentTranscript += event.results[i][0].transcript + ' ';
        }
        
        const cleanTranscript = currentTranscript.trim();
        setTranscript(cleanTranscript);
        
        const words = cleanTranscript.split(/\s+/).filter(w => w.length > 0);
        setRecognizedWords(words);
        checkMistakes(words);
      };

      recognitionRef.current.onerror = (event: any) => {
        console.error("ASR Error:", event.error);
        if (event.error !== 'no-speech') setIsListening(false);
      };
      
      recognitionRef.current.onend = () => {
         if (isListening) recognitionRef.current.start();
      };
    }

    return () => {
      if (recognitionRef.current) recognitionRef.current.stop();
    };
  }, [isListening]);
  
  const checkMistakes = (spokenWords: string[]) => {
      let newMistakes: number[] = [];
      let latestMatched = -1;
      
      const normalizedExpected = EXPECTED_WORDS.map(normalizeArabic);
      const normalizedSpoken = spokenWords.map(normalizeArabic);

      let eIdx = 0;
      let sIdx = 0;
      
      while (eIdx < normalizedExpected.length && sIdx < normalizedSpoken.length) {
          if (normalizedExpected[eIdx] === normalizedSpoken[sIdx]) {
              latestMatched = eIdx;
              eIdx++;
              sIdx++;
          } else {
              // Check if user skipped ahead
              let foundAhead = false;
              for (let lookahead = 1; lookahead <= 3; lookahead++) {
                  if (eIdx + lookahead < normalizedExpected.length && normalizedExpected[eIdx + lookahead] === normalizedSpoken[sIdx]) {
                      // Words between eIdx and eIdx + lookahead are skipped
                      for (let m = 0; m < lookahead; m++) {
                          newMistakes.push(eIdx + m);
                      }
                      eIdx += lookahead;
                      foundAhead = true;
                      break;
                  }
              }
              
              if (!foundAhead) {
                  // Mumble or unknown word, just advance spoken index
                  sIdx++;
              }
          }
      }
      
      setMistakes(newMistakes);
      setMatchedIndex(latestMatched);
  };

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
    } else {
      setRecognizedWords([]);
      setMistakes([]);
      setTranscript('');
      setMatchedIndex(-1);
      recognitionRef.current?.start();
    }
    setIsListening(!isListening);
  };

  return (
    <div className="flex flex-col h-full w-full bg-[#000000] text-zinc-300 p-6 rounded-xl border border-zinc-900 font-sans">
      <div className="flex justify-between items-center mb-6 border-b border-zinc-800 pb-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Mic className="w-5 h-5 text-zinc-400" />
            Real-time Mistake Detection
          </h2>
          <p className="text-xs text-zinc-500 mt-1 uppercase tracking-widest font-mono">ASR Engine • QuranPulse Beta 7</p>
        </div>
        <button
          onClick={toggleListening}
          className={`flex items-center gap-2 px-4 py-2 rounded text-sm font-medium transition-all duration-300 ${
            isListening 
              ? 'bg-red-500/10 text-red-500 border border-red-500/30 hover:bg-red-500/20' 
              : 'bg-zinc-800 text-white border border-zinc-700 hover:bg-zinc-700'
          }`}
        >
          {isListening ? (
            <>
              <MicOff className="w-4 h-4 animate-pulse" /> Hentikan ASR
            </>
          ) : (
            <>
              <Mic className="w-4 h-4" /> Mulakan Hafazan
            </>
          )}
        </button>
      </div>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-6 h-full">
        {/* Expected Context (Bento Grid Style) */}
        <div className="bg-[#111] border border-zinc-800/60 rounded-xl p-6 flex flex-col relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none">
             <AlertCircle className="w-32 h-32" />
          </div>
          <h3 className="text-xs font-semibold text-zinc-500 mb-6 uppercase tracking-[0.2em]">Teks Rujukan (Surah Al-Ikhlas)</h3>
          
          <div className="flex-1 overflow-y-auto" dir="rtl">
            <p className="text-3xl leading-[2.5] font-arabic text-zinc-400">
              {EXPECTED_WORDS.map((word, index) => {
                const isMistake = mistakes.includes(index);
                const isMatched = index <= matchedIndex && !isMistake;
                
                return (
                  <span 
                    key={index} 
                    className={`mx-1 px-1 rounded transition-all duration-300 ${
                      isMistake 
                        ? 'bg-red-950 text-red-500 border-b-2 border-red-500 font-bold' 
                        : isMatched
                          ? 'text-white'
                          : ''
                    }`}
                  >
                    {word}
                  </span>
                )
              })}
            </p>
          </div>
          
          {/* Status Bar */}
          <div className="mt-4 flex items-center justify-between border-t border-zinc-800/50 pt-4 text-xs font-mono">
            <span className="text-zinc-500">Status Semakan:</span>
            {mistakes.length > 0 ? (
                <span className="text-red-500 bg-red-950/50 px-2 py-1 rounded border border-red-900/50 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" /> {mistakes.length} Perkataan Tertinggal
                </span>
            ) : (
                <span className="text-green-500 bg-green-950/50 px-2 py-1 rounded border border-green-900/50 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" /> Tiada Ralat
                </span>
            )}
          </div>
        </div>

        {/* ASR Real-time Output */}
        <div className="bg-[#111] border border-zinc-800/60 rounded-xl p-6 flex flex-col">
          <h3 className="text-xs font-semibold text-zinc-500 mb-6 uppercase tracking-[0.2em]">Live Transcript (Web Speech API)</h3>
          <div className="flex-1 overflow-y-auto bg-black/40 rounded-lg p-4 border border-zinc-900/50" dir="rtl">
            {transcript ? (
              <p className="text-2xl leading-relaxed text-zinc-300 font-arabic">
                {transcript}
              </p>
            ) : (
              <div className="h-full flex items-center justify-center text-zinc-600 font-mono text-sm">
                {isListening ? (
                  <span className="flex items-center gap-2">
                    <span className="w-2 h-2 bg-red-500 rounded-full animate-ping"></span>
                    Menunggu suara...
                  </span>
                ) : 'Sistem ASR bersedia.'}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
