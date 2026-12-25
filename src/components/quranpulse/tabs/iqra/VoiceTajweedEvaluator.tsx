'use client'

import React, { useState, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Mic, MicOff, Play, RefreshCw, CheckCircle2, AlertTriangle,
  XCircle, Info, Sparkles, Volume2, Award, ChevronRight, BarChart2
} from 'lucide-react'
import { WordEvaluation } from '@/app/api/asr/route'

export interface VoiceTajweedEvaluatorProps {
  expectedText?: string
  title?: string
  subtitle?: string
  onEvaluationComplete?: (score: number, evaluations: WordEvaluation[]) => void
  onAddXp?: (amount: number) => void
}

export function VoiceTajweedEvaluator({
  expectedText = 'بِسْمِ ٱللَّهِ ٱLRَّحْمَٰنِ ٱLRَّحِيمِ',
  title = 'Penilai Tajwid Kata-demi-Kata (ASR)',
  subtitle = 'Sebut ayat di bawah dan dapatkan maklum balas makhraj & tajwid secara langsung.',
  onEvaluationComplete,
  onAddXp,
}: VoiceTajweedEvaluatorProps) {
  const [isRecording, setIsRecording] = useState(false)
  const [isEvaluating, setIsEvaluating] = useState(false)
  const [evaluations, setEvaluations] = useState<WordEvaluation[] | null>(null)
  const [overallScore, setOverallScore] = useState<number | null>(null)
  const [selectedWord, setSelectedWord] = useState<WordEvaluation | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [recordingTime, setRecordingTime] = useState(0)

  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const audioChunksRef = useRef<Blob[]>([])
  const timerRef = useRef<NodeJS.Timeout | null>(null)

  // Start Voice Recording
  const startRecording = async () => {
    setErrorMessage(null)
    setEvaluations(null)
    setOverallScore(null)
    setSelectedWord(null)
    audioChunksRef.current = []

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const mediaRecorder = new MediaRecorder(stream)
      mediaRecorderRef.current = mediaRecorder

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data)
        }
      }

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' })
        stream.getTracks().forEach(track => track.stop())
        await processAudio(audioBlob)
      }

      mediaRecorder.start()
      setIsRecording(true)
      setRecordingTime(0)

      timerRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1)
      }, 1000)
    } catch (err) {
      console.warn('Microphone access unavailable, enabling simulated evaluation mode:', err)
      setErrorMessage('Akses mikrofon tidak didapati. Menggunakan mod simulasi audio.')
      // Fallback: run evaluation with mock pattern for demonstration
      await runSimulatedEvaluation([92, 78, 95, 52])
    }
  }

  // Stop Recording
  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop()
      setIsRecording(false)
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }

  // Process Recorded Audio via /api/asr API
  const processAudio = async (audioBlob: Blob) => {
    setIsEvaluating(true)
    try {
      const reader = new FileReader()
      reader.readAsDataURL(audioBlob)
      reader.onloadend = async () => {
        const base64Audio = reader.result?.toString().split(',')[1] || ''

        const res = await fetch('/api/asr', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            audioBase64: base64Audio,
            expectedText,
          }),
        })

        const data = await res.json()
        if (data.success) {
          setEvaluations(data.wordEvaluations)
          setOverallScore(data.overallScore)
          if (onEvaluationComplete) {
            onEvaluationComplete(data.overallScore, data.wordEvaluations)
          }
          if (onAddXp && data.overallScore >= 80) {
            onAddXp(20)
          }
        } else {
          setErrorMessage(data.error || 'Gagal menilai audio.')
        }
        setIsEvaluating(false)
      }
    } catch (err) {
      console.error('Audio processing error:', err)
      setErrorMessage('Ralat semasa memproses sebutan audio.')
      setIsEvaluating(false)
    }
  }

  // Run Simulated Evaluation with direct score pattern (Green, Yellow, Red)
  const runSimulatedEvaluation = async (pattern: number[] = [92, 75, 48, 88]) => {
    setIsEvaluating(true)
    setErrorMessage(null)
    try {
      const res = await fetch('/api/asr', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          expectedText,
          mockScorePattern: pattern,
        }),
      })

      const data = await res.json()
      if (data.success) {
        setEvaluations(data.wordEvaluations)
        setOverallScore(data.overallScore)
        if (onEvaluationComplete) {
          onEvaluationComplete(data.overallScore, data.wordEvaluations)
        }
        if (onAddXp) onAddXp(15)
      }
    } catch (err) {
      console.error('Simulated eval error:', err)
    } finally {
      setIsEvaluating(false)
    }
  }

  const resetEvaluator = () => {
    setEvaluations(null)
    setOverallScore(null)
    setSelectedWord(null)
    setErrorMessage(null)
    setRecordingTime(0)
  }

  // Count color tiers
  const greenCount = evaluations?.filter(e => e.status === 'green').length || 0
  const yellowCount = evaluations?.filter(e => e.status === 'yellow').length || 0
  const redCount = evaluations?.filter(e => e.status === 'red').length || 0

  return (
    <div className="w-full rounded-2xl p-5 border border-purple-500/20 bg-slate-950/80 backdrop-blur-md shadow-2xl text-slate-100 space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-purple-500/10 border border-purple-500/30 text-purple-400">
            <Sparkles className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
              {title}
              <span className="px-2 py-0.5 text-[10px] font-semibold rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                Word-by-Word Engine
              </span>
            </h3>
            <p className="text-xs text-slate-400">{subtitle}</p>
          </div>
        </div>

        {/* Color Legend Quick Reference */}
        <div className="flex items-center gap-2 text-[11px] font-medium bg-slate-900/60 p-2 rounded-xl border border-slate-800 self-start sm:self-auto">
          <div className="flex items-center gap-1 text-emerald-400">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span> Tepat (≥85%)
          </div>
          <div className="flex items-center gap-1 text-amber-400">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span> Kurang (60-84%)
          </div>
          <div className="flex items-center gap-1 text-rose-400">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span> Salah (&lt;60%)
          </div>
        </div>
      </div>

      {/* Main Recitation & Word Highlighting Box */}
      <div className="relative rounded-2xl p-6 bg-gradient-to-b from-slate-900/90 to-slate-950/90 border border-slate-800/80 min-h-[140px] flex flex-col items-center justify-center gap-6 text-center shadow-inner">
        {/* Expected Text Display with Word Highlighting */}
        <div className="flex flex-wrap justify-center items-center gap-3 dir-rtl text-right leading-loose py-2">
          {evaluations && evaluations.length > 0 ? (
            evaluations.map((item, idx) => {
              const isSelected = selectedWord?.wordIndex === item.wordIndex
              return (
                <motion.button
                  key={idx}
                  onClick={() => setSelectedWord(item)}
                  whileHover={{ scale: 1.06 }}
                  whileTap={{ scale: 0.96 }}
                  className={`relative px-4 py-2.5 rounded-xl font-serif text-2xl sm:text-3xl transition-all cursor-pointer border ${
                    item.status === 'green'
                      ? 'bg-emerald-950/40 text-emerald-300 border-emerald-500/60 shadow-lg shadow-emerald-950/50'
                      : item.status === 'yellow'
                      ? 'bg-amber-950/40 text-amber-300 border-amber-500/60 shadow-lg shadow-amber-950/50'
                      : 'bg-rose-950/40 text-rose-300 border-rose-500/60 shadow-lg shadow-rose-950/50'
                  } ${isSelected ? 'ring-2 ring-purple-400 ring-offset-2 ring-offset-slate-950' : ''}`}
                >
                  <span>{item.word}</span>
                  
                  {/* Accuracy Badge beneath word */}
                  <span
                    className={`block mt-1 text-[10px] font-sans font-bold px-1.5 py-0.5 rounded-md text-center ${
                      item.status === 'green'
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                        : item.status === 'yellow'
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                        : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                    }`}
                  >
                    {item.accuracy}%
                  </span>
                </motion.button>
              )
            })
          ) : (
            // Default pre-evaluation view
            expectedText.split(/\s+/).map((word, idx) => (
              <span
                key={idx}
                className="px-3 py-1.5 rounded-xl font-serif text-2xl sm:text-3xl text-slate-200 bg-slate-800/40 border border-slate-700/50"
              >
                {word}
              </span>
            ))
          )}
        </div>

        {/* Live Audio Visualizer / Evaluation Loader */}
        {isRecording && (
          <div className="flex items-center gap-3 text-purple-400 text-xs font-semibold bg-purple-950/50 px-4 py-2 rounded-full border border-purple-500/40 animate-pulse">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-ping"></span>
            Merakam Sebutan... {recordingTime}s
          </div>
        )}

        {isEvaluating && (
          <div className="flex items-center gap-2 text-purple-300 text-xs font-semibold">
            <RefreshCw className="w-4 h-4 animate-spin text-purple-400" />
            Penilai Tajwid ASR sedang menganalisis sebutan...
          </div>
        )}
      </div>

      {/* Control Buttons */}
      <div className="flex flex-wrap items-center justify-center gap-3">
        {!isRecording ? (
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={startRecording}
            disabled={isEvaluating}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-semibold text-xs shadow-lg shadow-purple-900/30 transition-all disabled:opacity-50"
          >
            <Mic className="w-4 h-4 text-purple-200" />
            Rakam Suara
          </motion.button>
        ) : (
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={stopRecording}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-red-600 text-white font-semibold text-xs shadow-lg shadow-rose-900/40 transition-all"
          >
            <MicOff className="w-4 h-4" />
            Henti & Penilai
          </motion.button>
        )}

        {/* Quick Demo Test Buttons */}
        <button
          onClick={() => runSimulatedEvaluation([92, 75, 45, 96])}
          disabled={isRecording || isEvaluating}
          className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700 font-medium text-xs transition-all disabled:opacity-50"
        >
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          Uji Sampel 3-Warna
        </button>

        {evaluations && (
          <button
            onClick={resetEvaluator}
            className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-400 border border-slate-800 transition-all"
            title="Sifar Semula"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Error / Warning Alert */}
      {errorMessage && (
        <div className="p-3 rounded-xl bg-amber-950/40 border border-amber-500/40 text-amber-300 text-xs flex items-center gap-2">
          <Info className="w-4 h-4 shrink-0 text-amber-400" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Results & Detailed Analytics Section */}
      {evaluations && overallScore !== null && (
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4 pt-2 border-t border-slate-800"
        >
          {/* Summary Score Card */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            {/* Overall Score Badge */}
            <div className="p-4 rounded-xl bg-slate-900/80 border border-purple-500/30 flex items-center justify-between">
              <div>
                <p className="text-[11px] font-semibold text-slate-400">Skor Keseluruhan</p>
                <p className="text-2xl font-black text-purple-300">{overallScore}%</p>
                <span className="text-[10px] text-emerald-400 font-medium">
                  {overallScore >= 85 ? 'Mumtaz! Tepat' : overallScore >= 60 ? 'Jayyid (Boleh Ditingkatkan)' : 'Perlu Latihan Makhraj'}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-purple-500/20 text-purple-300">
                <Award className="w-6 h-6" />
              </div>
            </div>

            {/* Green Tier Count */}
            <div className="p-4 rounded-xl bg-emerald-950/30 border border-emerald-500/30 flex items-center justify-between">
              <div>
                <p className="text-[11px] font-semibold text-emerald-400">Makhraj & Tajwid Tepat</p>
                <p className="text-xl font-bold text-emerald-300">{greenCount} Perkataan</p>
                <span className="text-[10px] text-emerald-500 font-medium">Accuracy ≥85%</span>
              </div>
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            </div>

            {/* Yellow Tier Count */}
            <div className="p-4 rounded-xl bg-amber-950/30 border border-amber-500/30 flex items-center justify-between">
              <div>
                <p className="text-[11px] font-semibold text-amber-400">Dengung / Mad Kurang</p>
                <p className="text-xl font-bold text-amber-300">{yellowCount} Perkataan</p>
                <span className="text-[10px] text-amber-500 font-medium">Accuracy 60-84%</span>
              </div>
              <AlertTriangle className="w-5 h-5 text-amber-400" />
            </div>

            {/* Red Tier Count */}
            <div className="p-4 rounded-xl bg-rose-950/30 border border-rose-500/30 flex items-center justify-between">
              <div>
                <p className="text-[11px] font-semibold text-rose-400">Kesalahan Makhraj</p>
                <p className="text-xl font-bold text-rose-300">{redCount} Perkataan</p>
                <span className="text-[10px] text-rose-500 font-medium">Accuracy &lt;60%</span>
              </div>
              <XCircle className="w-5 h-5 text-rose-400" />
            </div>
          </div>

          {/* Selected Word Detail Drawer / Inspector */}
          {selectedWord && (
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="font-serif text-3xl text-purple-200 px-3 py-1 rounded-lg bg-slate-950 border border-slate-800">
                    {selectedWord.word}
                  </span>
                  <div>
                    <span
                      className={`inline-block text-xs font-bold px-2 py-0.5 rounded-full border ${
                        selectedWord.status === 'green'
                          ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                          : selectedWord.status === 'yellow'
                          ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                          : 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                      }`}
                    >
                      {selectedWord.feedback} ({selectedWord.accuracy}%)
                    </span>
                    <p className="text-xs text-slate-400 mt-1">
                      Hukum: <strong className="text-slate-200">{selectedWord.tajweedRule}</strong>
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedWord(null)}
                  className="text-xs text-slate-400 hover:text-slate-200"
                >
                  Tutup
                </button>
              </div>

              <div className="p-3 rounded-lg bg-slate-950 text-xs text-slate-300 border border-slate-800/80 space-y-1">
                <p className="font-semibold text-purple-300 flex items-center gap-1">
                  <Info className="w-3.5 h-3.5" /> Panduan Ustaz Tajwid:
                </p>
                <p className="leading-relaxed text-slate-300">{selectedWord.makhrajDetail}</p>
              </div>
            </motion.div>
          )}
        </motion.div>
      )}
    </div>
  )
}
