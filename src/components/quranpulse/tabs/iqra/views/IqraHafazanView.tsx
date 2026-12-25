'use client'

import { motion } from 'framer-motion'
import { GraduationCap, Volume2, CheckCircle } from 'lucide-react'
import { HAFAZAN_SURAHS } from '../types'

interface IqraHafazanViewProps {
  hafazanProgress: Record<number, number>
  updateIqraHafazanProgress: (surahId: number, progress: number) => void
  hafazanVersesDone: number
  totalHafazanVerses: number
  playAudio: (text: string, id: string, speed?: number) => void
  addXp: (amount: number) => void
}

export function IqraHafazanView({
  hafazanProgress,
  updateIqraHafazanProgress,
  hafazanVersesDone,
  totalHafazanVerses,
  playAudio,
  addXp,
}: IqraHafazanViewProps) {
  return (
    <div>
      <div className="flex items-center gap-1.5 mb-3">
        <GraduationCap className="h-3.5 w-3.5" style={{ color: '#d4af37' }} />
        <span className="text-[11px] font-semibold" style={{ color: 'var(--qp-text, #ffffff)' }}>Hafazan Surah</span>
        <span className="text-[9px] ml-auto" style={{ color: 'var(--qp-text-muted, rgba(204,204,204,0.4))' }}>
          {hafazanVersesDone}/{totalHafazanVerses} ayat
        </span>
      </div>
      <div className="space-y-2">
        {HAFAZAN_SURAHS.map(surah => {
          const progress = hafazanProgress[surah.id] || 0
          const isComplete = progress >= surah.verses
          return (
            <motion.div
              key={surah.id}
              className="rounded-xl p-3"
              style={{
                background: isComplete ? 'rgba(34,197,94,0.06)' : 'rgba(42,42,106,0.3)',
                border: `1px solid ${isComplete ? 'rgba(34,197,94,0.15)' : 'rgba(74,74,166,0.1)'}`,
              }}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center gap-2">
                  <span className="text-lg font-arabic" style={{ color: isComplete ? '#22c55e' : 'var(--qp-text, #ffffff)' }}>
                    {surah.name}
                  </span>
                  <span className="text-[10px]" style={{ color: 'var(--qp-text-secondary, rgba(204,204,204,0.5))' }}>
                    {surah.nameMs}
                  </span>
                </div>
                {isComplete && <CheckCircle className="h-3.5 w-3.5" style={{ color: '#22c55e' }} />}
              </div>
              <div className="flex items-center gap-2">
                <div className="flex-1 h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(74,74,166,0.1)' }}>
                  <motion.div
                    className="h-full rounded-full"
                    style={{ background: isComplete ? '#22c55e' : '#4a4aa6' }}
                    animate={{ width: `${(progress / surah.verses) * 100}%` }}
                  />
                </div>
                <span className="text-[9px]" style={{ color: isComplete ? '#22c55e' : 'var(--qp-text-muted, rgba(204,204,204,0.4))' }}>
                  {progress}/{surah.verses}
                </span>
              </div>
              <div className="flex gap-1.5 mt-2">
                <button
                  className="px-2 py-1 rounded-lg text-[9px]"
                  style={{ background: 'rgba(74,74,166,0.1)', color: '#4a4aa6', border: '1px solid rgba(74,74,166,0.15)' }}
                  onClick={() => playAudio(surah.nameMs, `hafazan-${surah.id}`)}
                >
                  <Volume2 className="h-3 w-3 inline mr-1" />Dengar
                </button>
                <button
                  className="px-2 py-1 rounded-lg text-[9px]"
                  style={{ background: 'rgba(212,175,55,0.08)', color: '#d4af37', border: '1px solid rgba(212,175,55,0.15)' }}
                  onClick={() => {
                    updateIqraHafazanProgress(surah.id, Math.min(surah.verses, (hafazanProgress[surah.id] || 0) + 1))
                    addXp(15)
                  }}
                >
                  +1 Ayat
                </button>
              </div>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}
