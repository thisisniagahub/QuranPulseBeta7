'use client'

import { useState, useCallback, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MessageCircle } from 'lucide-react'
import { useQuranPulseStore } from '@/stores/quranpulse-store'
import { type IqraSubTab, type PracticeMode, type LetterFilter, ENHANCED_LETTERS, TAJWID_CATEGORIES, HAFAZAN_SURAHS } from './iqra/types'
import { IqraHeader } from './iqra/IqraHeader'
import { LetterDetailModal } from './iqra/modals/LetterDetailModal'
import { IqraAITutorModal } from './iqra/modals/IqraAITutorModal'
import { IqraBelajarView } from './iqra/views/IqraBelajarView'
import { IqraLatihanView } from './iqra/views/IqraLatihanView'
import { IqraTajwidView } from './iqra/views/IqraTajwidView'
import { IqraHafazanView } from './iqra/views/IqraHafazanView'

export function IqraTab() {
  const {
    iqraBook, iqraPage, setIqraBook, setIqraPage, xp, streak, addXp,
    iqraCompletedPages, markIqraPageComplete, iqraTajwidMastered,
    toggleTajwidRuleMastered, iqraHafazanProgress, updateIqraHafazanProgress,
  } = useQuranPulseStore()

  const [subTab, setSubTab] = useState<IqraSubTab>('belajar')
  const [letterFilter, setLetterFilter] = useState<LetterFilter>('all')
  const [showAITutor, setShowAITutor] = useState(false)
  const [showLetterDetail, setShowLetterDetail] = useState<number | null>(null)
  const [practiceMode, setPracticeMode] = useState<PracticeMode>('flashcard')
  const [playingAudio, setPlayingAudio] = useState<string | null>(null)
  const [audioSpeed, setAudioSpeed] = useState<number>(1.0)
  const [isAutoPlaying, setIsAutoPlaying] = useState(false)
  const [learningMode, setLearningMode] = useState<'kids' | 'adult'>('kids')

  const completedPages = useMemo(() => new Set(iqraCompletedPages), [iqraCompletedPages])
  const tajwidMastered = useMemo(() => new Set(iqraTajwidMastered), [iqraTajwidMastered])

  const bookProgress = useCallback((bId: number) => Math.round((([...completedPages].filter(p => p.startsWith(`${bId}-`)).length) / 28) * 100), [completedPages])
  const totalTajwidRules = TAJWID_CATEGORIES.reduce((s, c) => s + c.rules.length, 0)
  const totalHafazanVerses = HAFAZAN_SURAHS.reduce((s, v) => s + v.verses, 0)
  const hafazanVersesDone = Object.values(iqraHafazanProgress).reduce((s, v) => s + v, 0)
  const overallProgress = Math.round((completedPages.size / 168) * 100)
  const filteredLetters = useMemo(() => (letterFilter === 'harakat' || letterFilter === 'tanwin' || letterFilter === 'mad') ? [] : ENHANCED_LETTERS.filter(() => letterFilter === 'all' || letterFilter === 'hijaiyah'), [letterFilter])

  const playAudio = useCallback(async (text: string, id: string, speed?: number) => {
    if (playingAudio === id) return
    setPlayingAudio(id)
    try {
      const res = await fetch('/api/tts', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text, voice: 'tongtong', speed: speed || audioSpeed }) })
      if (res.ok) {
        const blob = await res.blob()
        const url = URL.createObjectURL(blob)
        const audio = new Audio(url)
        audio.onended = () => { URL.revokeObjectURL(url); setPlayingAudio(null) }
        audio.onerror = () => { URL.revokeObjectURL(url); setPlayingAudio(null) }
        await audio.play()
      } else { setPlayingAudio(null) }
    } catch { setPlayingAudio(null) }
  }, [playingAudio, audioSpeed])

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <IqraHeader subTab={subTab} setSubTab={setSubTab} learningMode={learningMode} setLearningMode={setLearningMode} streak={streak} xp={xp} playingAudio={playingAudio} audioSpeed={audioSpeed} setAudioSpeed={setAudioSpeed} />

      <AnimatePresence mode="wait">
        <motion.div key={subTab} className="qp-scroll flex-1 overflow-y-auto px-4 pb-6" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.15 }}>
          {subTab === 'belajar' && (
            <IqraBelajarView
              iqraBook={iqraBook} iqraPage={iqraPage} setIqraBook={setIqraBook} setIqraPage={setIqraPage} xp={xp} streak={streak} addXp={addXp} completedPages={completedPages} markIqraPageComplete={markIqraPageComplete}
              bookProgress={bookProgress} overallProgress={overallProgress} totalPagesCompleted={completedPages.size} tajwidMasteredSize={tajwidMastered.size} totalTajwidRules={totalTajwidRules} hafazanVersesDone={hafazanVersesDone}
              totalHafazanVerses={totalHafazanVerses} earnedBadges={[]} learningMode={learningMode} geniusMode={false} letterFilter={letterFilter} setLetterFilter={setLetterFilter} filteredLetters={filteredLetters}
              playingAudio={playingAudio} playAudio={playAudio} isAutoPlaying={isAutoPlaying} startAutoPlay={() => setIsAutoPlaying(p => !p)} setShowLetterDetail={setShowLetterDetail} setSubTab={setSubTab} setShowAITutor={setShowAITutor}
            />
          )}
          {subTab === 'latihan' && (
            <IqraLatihanView iqraBook={iqraBook} addXp={addXp} learningMode={learningMode} filteredLetters={filteredLetters} playingAudio={playingAudio} playAudio={playAudio} practiceMode={practiceMode} setPracticeMode={setPracticeMode} />
          )}
          {subTab === 'tajwid' && (
            <IqraTajwidView iqraBook={iqraBook} tajwidMastered={tajwidMastered} toggleTajwidRuleMastered={toggleTajwidRuleMastered} playingAudio={playingAudio} playAudio={playAudio} addXp={addXp} audioSpeed={audioSpeed} completedPages={completedPages} bookProgress={bookProgress} xp={xp} streak={streak} />
          )}
          {subTab === 'hafazan' && (
            <IqraHafazanView hafazanProgress={iqraHafazanProgress} updateIqraHafazanProgress={updateIqraHafazanProgress} hafazanVersesDone={hafazanVersesDone} totalHafazanVerses={totalHafazanVerses} playAudio={playAudio} addXp={addXp} />
          )}
        </motion.div>
      </AnimatePresence>

      <button className="fixed bottom-24 right-4 z-30 h-14 w-14 rounded-full flex items-center justify-center backdrop-blur-md border border-white/20 shadow-2xl" style={{ background: 'linear-gradient(135deg, rgba(74,74,166,0.9), rgba(106,106,182,0.6))', boxShadow: '0 8px 24px -4px rgba(74,74,166,0.6)' }} onClick={() => setShowAITutor(true)}>
        <MessageCircle className="h-6 w-6 text-white" style={{ filter: 'drop-shadow(0 0 6px rgba(255,255,255,0.8))' }} />
      </button>

      <IqraAITutorModal show={showAITutor} onClose={() => setShowAITutor(false)} playAudio={playAudio} />

      <AnimatePresence>
        {showLetterDetail !== null && ENHANCED_LETTERS[showLetterDetail] && (
          <LetterDetailModal letter={ENHANCED_LETTERS[showLetterDetail]} learningMode={learningMode} playingAudio={playingAudio} playAudio={playAudio} onClose={() => setShowLetterDetail(null)} onPrev={showLetterDetail > 0 ? () => setShowLetterDetail(showLetterDetail - 1) : undefined} onNext={showLetterDetail < ENHANCED_LETTERS.length - 1 ? () => setShowLetterDetail(showLetterDetail + 1) : undefined} />
        )}
      </AnimatePresence>
    </div>
  )
}
