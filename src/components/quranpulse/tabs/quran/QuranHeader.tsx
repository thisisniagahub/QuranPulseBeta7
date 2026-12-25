'use client'

import React from 'react'
import { motion } from 'framer-motion'
import {
  Search, BookOpen, Bookmark, Mic, X,
  Clock, Star, Trophy, Target, Grid3X3, Brain,
} from 'lucide-react'
import type { ReadingMode, FilterType } from './types'

interface QuranHeaderProps {
  readingMode: ReadingMode
  setReadingMode: (mode: ReadingMode) => void
  setView: (view: 'list' | 'reader') => void
  searchQuery: string
  setSearchQuery: (q: string) => void
  showSearch: boolean
  setShowSearch: (v: boolean) => void
  filter: FilterType
  setFilter: (f: FilterType) => void
  dailyGoal: 5 | 10 | 20 | 30
  setDailyGoal: (g: 5 | 10 | 20 | 30) => void
  dailyGoalProgress: number
  pagesReadToday: number
  versesRead: number
  totalQuranVerses: number
  khatamJuzCount: number
  streak: number
  showStatsBar: boolean
}

const MODE_TABS: { key: ReadingMode; label: string; icon: React.ReactNode }[] = [
  { key: 'surah', label: 'Surah', icon: <div className="p-1 rounded-md bg-gradient-to-br from-amber-500/20 to-purple-500/10 border border-white/10 shadow-[0_0_8px_rgba(212,175,55,0.2)]"><BookOpen className="h-3.5 w-3.5 text-amber-400 drop-shadow-[0_0_4px_rgba(212,175,55,0.5)]" /></div> },
  { key: 'juz', label: 'Juz', icon: <div className="p-1 rounded-md bg-gradient-to-br from-amber-500/20 to-purple-500/10 border border-white/10 shadow-[0_0_8px_rgba(212,175,55,0.2)]"><Grid3X3 className="h-3.5 w-3.5 text-amber-400 drop-shadow-[0_0_4px_rgba(212,175,55,0.5)]" /></div> },
  { key: 'bookmarks', label: 'Tanda', icon: <div className="p-1 rounded-md bg-gradient-to-br from-amber-500/20 to-purple-500/10 border border-white/10 shadow-[0_0_8px_rgba(212,175,55,0.2)]"><Bookmark className="h-3.5 w-3.5 text-amber-400 drop-shadow-[0_0_4px_rgba(212,175,55,0.5)]" /></div> },
  { key: 'hafazan', label: 'Hafazan', icon: <div className="p-1 rounded-md bg-gradient-to-br from-amber-500/20 to-purple-500/10 border border-white/10 shadow-[0_0_8px_rgba(212,175,55,0.2)]"><Brain className="h-3.5 w-3.5 text-amber-400 drop-shadow-[0_0_4px_rgba(212,175,55,0.5)]" /></div> },
  { key: 'recite', label: 'Baca', icon: <div className="p-1 rounded-md bg-gradient-to-br from-amber-500/20 to-purple-500/10 border border-white/10 shadow-[0_0_8px_rgba(212,175,55,0.2)]"><Mic className="h-3.5 w-3.5 text-amber-400 drop-shadow-[0_0_4px_rgba(212,175,55,0.5)]" /></div> },
]

export function QuranHeader({
  readingMode,
  setReadingMode,
  setView,
  searchQuery,
  setSearchQuery,
  setShowSearch,
  filter,
  setFilter,
  dailyGoal,
  setDailyGoal,
  dailyGoalProgress,
  pagesReadToday,
  versesRead,
  totalQuranVerses,
  khatamJuzCount,
  streak,
  showStatsBar,
}: QuranHeaderProps) {
  return (
    <>
      {/* Mode Tabs */}
      <div className="flex gap-1 mb-3 overflow-x-auto pb-1" style={{ scrollbarWidth: 'none' }}>
        {MODE_TABS.map(tab => (
          <button
            key={tab.key}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all"
            style={{
              background: readingMode === tab.key ? 'rgba(74,74,166,0.2)' : 'rgba(42,42,106,0.3)',
              color: readingMode === tab.key ? '#4a4aa6' : 'rgba(204,204,204,0.5)',
              border: `1px solid ${readingMode === tab.key ? 'rgba(74,74,166,0.4)' : 'rgba(74,74,166,0.1)'}`,
            }}
            onClick={() => { setReadingMode(tab.key); setView('list') }}
          >
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      {/* Search Bar */}
      <div className="relative mb-3">
        <div className="absolute left-3 top-1/2 -translate-y-1/2 flex items-center justify-center p-1.5 rounded-lg bg-gradient-to-br from-indigo-500/20 to-purple-500/10 border border-white/5 shadow-[0_0_10px_rgba(74,74,166,0.2)] backdrop-blur-md pointer-events-none">
          <Search className="h-4 w-4 text-indigo-300 drop-shadow-[0_0_5px_rgba(74,74,166,0.6)]" />
        </div>
        <input
          type="text"
          placeholder="Cari ayat, surah, terjemahan..."
          value={searchQuery}
          onChange={e => { setSearchQuery(e.target.value); if (e.target.value.length >= 2) setShowSearch(true) }}
          onFocus={() => { if (searchQuery.length >= 2) setShowSearch(true) }}
          className="w-full rounded-xl pl-9 pr-16 py-2.5 text-sm outline-none"
          style={{
            background: 'rgba(42, 42, 106, 0.5)',
            border: '1px solid rgba(74,74,166,0.15)',
            color: '#ffffff',
          }}
        />
        <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
          <button
            className="p-2 rounded-xl bg-gradient-to-br from-amber-500/20 to-purple-500/10 border border-white/10 shadow-[0_0_12px_rgba(212,175,55,0.2)] hover:shadow-[0_0_20px_rgba(212,175,55,0.4)] hover:border-amber-400/30 transition-all group overflow-hidden relative"
            onClick={async () => {
              try {
                const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
                const mediaRecorder = new MediaRecorder(stream)
                const chunks: BlobPart[] = []
                mediaRecorder.ondataavailable = e => chunks.push(e.data)
                mediaRecorder.onstop = async () => {
                  const blob = new Blob(chunks, { type: 'audio/webm' })
                  const reader = new FileReader()
                  reader.onloadend = async () => {
                    const base64 = (reader.result as string).split(',')[1]
                    try {
                      const res = await fetch('/api/asr', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ audioBase64: base64 }),
                      })
                      const data = await res.json()
                      if (data.success && data.text) setSearchQuery(data.text)
                    } catch { /* ignore */ }
                  }
                  reader.readAsDataURL(blob)
                  stream.getTracks().forEach(t => t.stop())
                }
                mediaRecorder.start()
                setTimeout(() => mediaRecorder.stop(), 5000)
              } catch { /* mic not available */ }
            }}
          >
            <div className="absolute inset-0 bg-gradient-to-tr from-amber-500/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            <Mic className="h-4 w-4 text-amber-400 drop-shadow-[0_0_6px_rgba(212,175,55,0.6)] relative z-10 group-hover:scale-110 transition-transform" />
          </button>
          {searchQuery && (
            <button onClick={() => { setSearchQuery(''); setShowSearch(false) }} className="p-1.5 rounded-lg bg-zinc-800/50 hover:bg-red-500/20 border border-transparent hover:border-red-500/30 transition-all group">
              <X className="h-4 w-4 text-zinc-400 group-hover:text-red-400 drop-shadow-sm transition-colors" />
            </button>
          )}
        </div>
      </div>

      {/* Stats Bar */}
      {showStatsBar && (
        <div className="space-y-2 mb-3">
          {/* Daily Reading Goal */}
          <div className="rounded-xl p-3" style={{ background: 'linear-gradient(135deg, rgba(74,74,166,0.15), rgba(212,175,55,0.08))', border: '1px solid rgba(74,74,166,0.2)' }}>
            <div className="flex items-center justify-between mb-1.5">
              <div className="flex items-center gap-2">
                <div className="p-1 rounded-md bg-gradient-to-br from-amber-500/20 to-amber-700/10 border border-amber-500/20 shadow-[0_0_8px_rgba(212,175,55,0.2)]">
                  <Target className="h-3.5 w-3.5 text-amber-400 drop-shadow-[0_0_5px_rgba(212,175,55,0.6)]" />
                </div>
                <span className="text-[11px] font-bold" style={{ color: '#d4af37' }}>Sasaran Harian</span>
              </div>
              <div className="flex items-center gap-1">
                {([5, 10, 20, 30] as const).map(g => (
                  <button key={g} className="px-1.5 py-1.5 rounded text-[9px] font-medium transition-all"
                    style={{
                      background: dailyGoal === g ? 'rgba(212,175,55,0.2)' : 'rgba(74,74,166,0.1)',
                      color: dailyGoal === g ? '#d4af37' : 'rgba(204,204,204,0.4)',
                      border: `1px solid ${dailyGoal === g ? 'rgba(212,175,55,0.3)' : 'transparent'}`
                    }}
                    onClick={() => setDailyGoal(g)}
                  >{g}</button>
                ))}
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex-1">
                <div className="h-2 rounded-full overflow-hidden" style={{ background: 'rgba(74,74,166,0.15)' }}>
                  <motion.div className="h-full rounded-full" style={{ background: 'linear-gradient(90deg, #4a4aa6, #d4af37)' }}
                    animate={{ width: `${Math.min((dailyGoalProgress / dailyGoal) * 100, 100)}%` }}
                    transition={{ duration: 0.5, ease: 'easeOut' }}
                  />
                </div>
                <div className="flex justify-between mt-1">
                  <span className="text-[10px]" style={{ color: 'rgba(204,204,204,0.5)' }}>{dailyGoalProgress}/{dailyGoal} muka</span>
                  <span className="text-[10px] font-medium" style={{ color: dailyGoalProgress >= dailyGoal ? '#4aff7a' : '#d4af37' }}>
                    {dailyGoalProgress >= dailyGoal ? '✓ Tercapai!' : `${Math.round((dailyGoalProgress / dailyGoal) * 100)}%`}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Stats Row */}
          <div className="flex gap-2">
            <div className="flex-1 rounded-xl p-2.5" style={{ background: 'rgba(42,42,106,0.4)', border: '1px solid rgba(74,74,166,0.1)' }}>
              <div className="flex items-center gap-1.5 mb-2">
                <div className="p-1 rounded-md bg-gradient-to-br from-amber-500/20 to-amber-700/10 border border-amber-500/20 shadow-[0_0_8px_rgba(212,175,55,0.2)]">
                  <Trophy className="h-3 w-3 text-amber-400 drop-shadow-[0_0_5px_rgba(212,175,55,0.6)]" />
                </div>
                <span className="text-[10px] font-bold tracking-wide" style={{ color: '#d4af37' }}>Khatam</span>
              </div>
              <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(74,74,166,0.15)' }}>
                <div className="h-full rounded-full transition-all" style={{ width: `${Math.round((versesRead / totalQuranVerses) * 100)}%`, background: 'linear-gradient(90deg, #4a4aa6, #d4af37)' }} />
              </div>
              <div className="text-[10px] mt-0.5" style={{ color: 'rgba(204,204,204,0.4)' }}>{khatamJuzCount}/30 Juz · {Math.round((versesRead / totalQuranVerses) * 100)}%</div>
            </div>
            <div className="flex-1 rounded-xl p-2.5" style={{ background: 'rgba(42,42,106,0.4)', border: '1px solid rgba(74,74,166,0.1)' }}>
              <div className="flex items-center gap-1.5 mb-2">
                <div className="p-1 rounded-md bg-gradient-to-br from-indigo-500/20 to-purple-500/10 border border-indigo-400/20 shadow-[0_0_8px_rgba(74,74,166,0.3)]">
                  <Star className="h-3 w-3 text-indigo-300 drop-shadow-[0_0_5px_rgba(74,74,166,0.8)]" />
                </div>
                <span className="text-[10px] font-bold tracking-wide" style={{ color: '#6a6ab6' }}>Hari Ini</span>
              </div>
              <div className="text-sm font-bold" style={{ color: '#ffffff' }}>{pagesReadToday}</div>
              <div className="text-[10px]" style={{ color: 'rgba(204,204,204,0.4)' }}>muka dibaca</div>
            </div>
            <div className="flex-1 rounded-xl p-2.5" style={{ background: 'rgba(42,42,106,0.4)', border: '1px solid rgba(74,74,166,0.1)' }}>
              <div className="flex items-center gap-1.5 mb-2">
                <div className="p-1 rounded-md bg-gradient-to-br from-purple-500/20 to-indigo-500/10 border border-purple-400/20 shadow-[0_0_8px_rgba(106,106,182,0.3)]">
                  <Clock className="h-3 w-3 text-purple-300 drop-shadow-[0_0_5px_rgba(106,106,182,0.8)]" />
                </div>
                <span className="text-[10px] font-bold tracking-wide" style={{ color: '#4a4aa6' }}>Streak</span>
              </div>
              <div className="text-sm font-bold" style={{ color: '#ffffff' }}>{streak}🔥</div>
              <div className="text-[10px]" style={{ color: 'rgba(204,204,204,0.4)' }}>hari berturut</div>
            </div>
          </div>
        </div>
      )}

      {/* Filter buttons */}
      {showStatsBar && (
        <div className="flex gap-2 mb-3">
          {(['all', 'meccan', 'medinan'] as FilterType[]).map(f => (
            <button
              key={f}
              className="px-3 py-1 rounded-lg text-xs"
              style={{
                background: filter === f ? 'rgba(74,74,166,0.2)' : 'rgba(42,42,106,0.3)',
                color: filter === f ? '#4a4aa6' : 'rgba(204,204,204,0.4)',
                border: `1px solid ${filter === f ? 'rgba(74,74,166,0.3)' : 'rgba(74,74,166,0.08)'}`,
              }}
              onClick={() => setFilter(f)}
            >
              {f === 'all' ? 'Semua' : f === 'meccan' ? 'Makkiyah' : 'Madaniyyah'}
            </button>
          ))}
        </div>
      )}
    </>
  )
}
