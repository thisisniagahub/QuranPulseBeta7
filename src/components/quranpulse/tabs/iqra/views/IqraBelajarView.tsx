'use client'

import { useState, useCallback } from 'react'
import { motion } from 'framer-motion'
import {
  ChevronLeft, ChevronRight, Volume2, Star, CheckCircle,
  Play, Pause, Award, Shield, Calendar, Lock,
} from 'lucide-react'
import {
  type IqraSubTab,
  type LetterFilter,
  IQRA_BOOKS,
  ENHANCED_LETTERS,
  BADGES,
  DAILY_CHALLENGES,
  HARAKAT_COLORS,
  HARAKAT_DATA,
  TANWIN_MAD_DATA,
  MAD_DETAIL,
  TAFSIR_HURUF_FUNGSI,
  QURAN_VERSES_PER_BOOK,
} from '../types'
import { IqraBookNavigator } from '../IqraBookNavigator'
import { IQRA_PAGE_CONTENT } from '../iqra-pages'

interface IqraBelajarViewProps {
  iqraBook: number
  iqraPage: number
  setIqraBook: (book: number) => void
  setIqraPage: (page: number) => void
  xp: number
  streak: number
  addXp: (amount: number) => void
  completedPages: Set<string>
  markIqraPageComplete: (pageKey: string) => void
  bookProgress: (bookId: number) => number
  overallProgress: number
  totalPagesCompleted: number
  tajwidMasteredSize: number
  totalTajwidRules: number
  hafazanVersesDone: number
  totalHafazanVerses: number
  earnedBadges: string[]
  learningMode: 'kids' | 'adult'
  geniusMode: boolean
  letterFilter: LetterFilter
  setLetterFilter: (filter: LetterFilter) => void
  filteredLetters: typeof ENHANCED_LETTERS[number][]
  playingAudio: string | null
  playAudio: (text: string, id: string, speed?: number) => void
  isAutoPlaying: boolean
  startAutoPlay: () => void
  setShowLetterDetail: (idx: number | null) => void
  setSubTab: (tab: IqraSubTab) => void
  setShowAITutor: (show: boolean) => void
}

function getHarakatColor(type?: string): string {
  if (!type) return '#d4af37'
  const map: Record<string, string> = {
    fathah: HARAKAT_COLORS.fathah,
    kasrah: HARAKAT_COLORS.kasrah,
    dhammah: HARAKAT_COLORS.dhammah,
    sukun: HARAKAT_COLORS.sukun,
    shaddah: HARAKAT_COLORS.shaddah,
    'tanwin-fath': HARAKAT_COLORS.tanwinFath,
    'tanwin-kasr': HARAKAT_COLORS.tanwinKasr,
    'tanwin-dham': HARAKAT_COLORS.tanwinDham,
  }
  return map[type] || '#d4af37'
}

function getIqraAudioText(iqraBook: number, iqraPage: number): string {
  const pageKey = `${iqraBook}-${iqraPage}`
  const pageData = IQRA_PAGE_CONTENT[pageKey]
  if (pageData && pageData.items.length > 0) {
    return pageData.items.map(item => item.audioText || item.transliteration || item.display).join(', ')
  }
  return `Iqra ${iqraBook}, halaman ${iqraPage}`
}

function renderIqraContent(iqraBook: number, iqraPage: number, playAudio: (text: string, id: string, speed?: number) => void) {
  const pageKey = `${iqraBook}-${iqraPage}`
  const pageData = IQRA_PAGE_CONTENT[pageKey]
  const bookInfo = IQRA_BOOKS.find(b => b.id === iqraBook) || IQRA_BOOKS[0]

  if (pageData) {
    const isVerse = pageData.type === 'verses'
    const isRules = pageData.type === 'rules'
    const isLetters = pageData.type === 'letters'
    const isPractice = pageData.type === 'practice' || pageData.type === 'review'

    return (
      <div className="w-full">
        <div className="text-center mb-3">
          <span className="text-[10px] px-2.5 py-1 rounded-full inline-block mb-1" style={{ background: `${bookInfo.color}15`, color: bookInfo.color, border: `1px solid ${bookInfo.color}25` }}>
            {pageData.titleMs}
          </span>
        </div>

        {pageData.ruleFocus && (
          <div className="text-center mb-2">
            <span className="text-[9px] px-2 py-0.5 rounded-full" style={{ background: 'rgba(212,175,55,0.1)', color: '#d4af37', border: '1px solid rgba(212,175,55,0.2)' }}>
              🎯 {pageData.ruleFocus}
            </span>
          </div>
        )}

        <div className="text-center mb-4 px-2">
          <p className="text-[10px] leading-relaxed" style={{ color: 'var(--qp-text-secondary, rgba(204,204,204,0.7))' }}>{pageData.instruction}</p>
        </div>

        {isLetters && (
          <div className="grid grid-cols-3 gap-2.5">
            {pageData.items.map((item, i) => {
              const color = item.color || getHarakatColor(item.harakatType)
              return (
                <motion.button
                  key={i}
                  className="aspect-square rounded-xl flex flex-col items-center justify-center cursor-pointer"
                  style={{ background: `${color}08`, border: `1px solid ${color}20` }}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.03 }}
                  onClick={() => playAudio(item.audioText || item.transliteration || '', `iqra-item-${pageKey}-${i}`, 0.7)}
                >
                  <span className="text-3xl font-arabic" style={{ color }}>{item.display}</span>
                  {item.transliteration && <span className="text-[9px] mt-1" style={{ color: 'var(--qp-text-secondary, rgba(204,204,204,0.5))' }}>{item.transliteration}</span>}
                  {item.rule && <span className="text-[7px] mt-0.5 px-1 rounded" style={{ background: `${color}15`, color }}>{item.rule}</span>}
                </motion.button>
              )
            })}
          </div>
        )}

        {isRules && (
          <div className="space-y-3">
            {pageData.items.map((item, i) => {
              const color = item.color || getHarakatColor(item.harakatType)
              return (
                <motion.div
                  key={i}
                  className="rounded-xl p-3.5"
                  style={{ background: `${color}08`, border: `1px solid ${color}20` }}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04 }}
                >
                  <div className="flex items-center gap-3">
                    <div className="text-3xl font-arabic shrink-0" style={{ color, direction: 'rtl' as const }}>{item.display}</div>
                    <div className="flex-1 min-w-0">
                      {item.transliteration && <div className="text-[11px] font-semibold" style={{ color: 'var(--qp-text, #ffffff)' }}>{item.transliteration}</div>}
                      {item.rule && <div className="text-[9px] mt-0.5" style={{ color }}>{item.rule}</div>}
                    </div>
                    <button
                      className="p-1.5 rounded-lg shrink-0"
                      style={{ background: `${color}12` }}
                      onClick={() => playAudio(item.audioText || item.transliteration || '', `iqra-item-${pageKey}-${i}`, 0.7)}
                    >
                      <Volume2 className="h-3.5 w-3.5" style={{ color }} />
                    </button>
                  </div>
                </motion.div>
              )
            })}
          </div>
        )}

        {(pageData.type === 'harakat' || pageData.type === 'words') && (
          <div className={`grid ${pageData.items.length <= 4 ? 'grid-cols-2' : 'grid-cols-3'} gap-2.5`}>
            {pageData.items.map((item, i) => {
              const color = item.color || getHarakatColor(item.harakatType)
              return (
                <motion.button
                  key={i}
                  className="rounded-xl p-3 text-center cursor-pointer"
                  style={{ background: `${color}08`, border: `1px solid ${color}20` }}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.03 }}
                  onClick={() => playAudio(item.audioText || item.transliteration || '', `iqra-item-${pageKey}-${i}`, 0.7)}
                >
                  <div className="text-2xl font-arabic mb-1" style={{ color, direction: 'rtl' as const }}>{item.display}</div>
                  {item.transliteration && <div className="text-[10px]" style={{ color: 'var(--qp-text-secondary, rgba(204,204,204,0.6))' }}>{item.transliteration}</div>}
                  {item.rule && <div className="text-[8px] mt-1 px-1.5 py-0.5 rounded-full inline-block" style={{ background: `${color}12`, color }}>{item.rule}</div>}
                </motion.button>
              )
            })}
          </div>
        )}

        {(isVerse || isPractice) && (
          <div className="space-y-2.5">
            {pageData.items.map((item, i) => {
              const color = item.color || getHarakatColor(item.harakatType)
              return (
                <motion.div
                  key={i}
                  className="rounded-xl p-3 text-center"
                  style={{ background: isVerse ? `${bookInfo.color}06` : `${color}06`, border: `1px solid ${isVerse ? `${bookInfo.color}12` : `${color}15`}` }}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04 }}
                >
                  <p className={`${isVerse ? 'text-xl' : 'text-2xl'} leading-loose font-arabic`} style={{ color: isVerse ? 'var(--qp-text, #ffffff)' : color, direction: 'rtl' as const }}>{item.display}</p>
                  {item.transliteration && <p className="text-[10px] mt-1.5" style={{ color: 'var(--qp-text-secondary, rgba(204,204,204,0.5))' }}>{item.transliteration}</p>}
                  {item.rule && <p className="text-[9px] mt-1" style={{ color: `${color}90` }}>{item.rule}</p>}
                </motion.div>
              )
            })}
          </div>
        )}
      </div>
    )
  }

  const verses = QURAN_VERSES_PER_BOOK[iqraBook] || [
    { verse: 'بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ', translation: 'Dengan nama Allah Yang Maha Pemurah Lagi Maha Penyayang', surah: 'Al-Fatihah 1:1' },
    { verse: 'قُلْ هُوَ ٱللَّهُ أَحَدٌ', translation: 'Katakanlah: Dialah Allah Yang Maha Esa', surah: 'Al-Ikhlas 112:1' },
  ]
  const labels: Record<number, string> = { 1: 'Huruf Hijaiyah + Fathah', 2: 'Huruf Bersambung + Mad Asli', 3: 'Kasrah, Dhammah & Mad', 4: 'Tanwin, Qalqalah & Izhar', 5: 'Qamariyyah, Syamsiyyah & Idgham', 6: 'Tajwid Lengkap & Bacaan Quran' }
  return (
    <div className="w-full">
      <div className="text-center mb-3"><span className="text-[10px] px-2.5 py-1 rounded-full" style={{ background: `${bookInfo.color}12`, color: bookInfo.color }}>{labels[iqraBook] || 'Latihan'}</span></div>
      <div className="space-y-2">
        {verses.map((v, i) => (
          <div key={i} className="rounded-xl p-3 text-center" style={{ background: `${bookInfo.color}06`, border: `1px solid ${bookInfo.color}12` }}>
            <p className="text-xl leading-loose font-arabic" style={{ color: 'var(--qp-text, #ffffff)', direction: 'rtl' }}>{v.verse}</p>
            <p className="text-[10px] mt-1.5" style={{ color: 'var(--qp-text-secondary, rgba(204,204,204,0.5))' }}>{v.translation}</p>
            <p className="text-[9px]" style={{ color: 'var(--qp-text-muted, rgba(204,204,204,0.3))' }}>{v.surah}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

export function IqraBelajarView({
  iqraBook, iqraPage, setIqraBook, setIqraPage, addXp,
  completedPages, markIqraPageComplete,
  bookProgress, overallProgress, totalPagesCompleted,
  tajwidMasteredSize, totalTajwidRules, hafazanVersesDone, totalHafazanVerses,
  earnedBadges, learningMode, geniusMode,
  letterFilter, setLetterFilter, filteredLetters,
  playingAudio, playAudio, isAutoPlaying, startAutoPlay,
  setShowLetterDetail, setSubTab, setShowAITutor,
}: IqraBelajarViewProps) {
  const [view, setView] = useState<'books' | 'reader' | 'letters' | 'tajwid' | 'combined'>('books')
  const [challengeXp, setChallengeXp] = useState(0)

  const currentBook = IQRA_BOOKS.find(b => b.id === iqraBook) || IQRA_BOOKS[0]
  const pageKey = `${iqraBook}-${iqraPage}`

  const navigatePage = useCallback((delta: number) => {
    const newPage = Math.max(1, Math.min(currentBook.pages, iqraPage + delta))
    setIqraPage(newPage)
  }, [currentBook.pages, iqraPage, setIqraPage])

  const markComplete = useCallback(() => {
    markIqraPageComplete(pageKey)
    addXp(25)
  }, [pageKey, markIqraPageComplete, addXp])

  // Daily challenge
  const dailySeed = Math.floor(Date.now() / 86400000)
  const dailyChallengeIdx = dailySeed % DAILY_CHALLENGES.length
  const dailyChallenge = DAILY_CHALLENGES[dailyChallengeIdx]
  const dailyItem = dailyChallenge.items[dailySeed % dailyChallenge.items.length]

  const handleHarakatChallenge = useCallback((choice: string) => {
    if (choice.includes(dailyItem.charAt(0))) {
      setChallengeXp(prev => prev + 20)
      addXp(20)
    }
  }, [dailyItem, addXp])

  // JAKIM skill level
  const overallMastery = Math.round((overallProgress + (tajwidMasteredSize / totalTajwidRules) * 100 + (hafazanVersesDone / totalHafazanVerses) * 100) / 3)
  const jakimLevel: { level: string; color: string } = overallMastery >= 75 ? { level: 'Lanjutan (Advanced)', color: '#d4af37' } : overallMastery >= 40 ? { level: 'Pertengahan (Intermediate)', color: '#4a4aa6' } : { level: 'Pemula (Beginner)', color: '#6a6ab6' }

  if (view === 'reader') {
    return (
      <div>
        <div className="flex items-center justify-between mb-3">
          <button className="flex items-center gap-1 text-xs" style={{ color: '#4a4aa6' }} onClick={() => setView('books')}><ChevronLeft className="h-4 w-4" /> Kembali</button>
          <div className="text-center">
            <div className="text-xs font-semibold" style={{ color: currentBook.color }}>Iqra {iqraBook}</div>
            <div className="text-[9px]" style={{ color: 'var(--qp-text-muted, rgba(204,204,204,0.4))' }}>Halaman {iqraPage}/{currentBook.pages}</div>
          </div>
          <button className="p-1.5 rounded-lg" style={{ background: 'rgba(74,74,166,0.12)' }} onClick={markComplete}>
            {completedPages.has(pageKey) ? <CheckCircle className="h-4 w-4" style={{ color: '#4a4aa6' }} /> : <Star className="h-4 w-4" style={{ color: '#4a4aa6' }} />}
          </button>
        </div>
        <div className="h-1 rounded-full mb-3 overflow-hidden" style={{ background: 'rgba(74,74,166,0.1)' }}>
          <motion.div className="h-full rounded-full" style={{ background: currentBook.color }} animate={{ width: `${(iqraPage / currentBook.pages) * 100}%` }} />
        </div>
        <motion.div className="rounded-xl p-5 min-h-[350px] flex flex-col items-center justify-center" style={{ background: 'rgba(42,42,106,0.3)', border: `1px solid ${currentBook.color}20` }} key={pageKey} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          {renderIqraContent(iqraBook, iqraPage, playAudio)}
          <button className="mt-5 flex items-center gap-2 px-4 py-2 rounded-xl text-[11px]" style={{ background: `${currentBook.color}15`, color: currentBook.color, border: `1px solid ${currentBook.color}25` }} onClick={() => playAudio(getIqraAudioText(iqraBook, iqraPage), `iqra-${pageKey}`)}>
            {playingAudio === `iqra-${pageKey}` ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            Dengar Bacaan
          </button>
        </motion.div>
        <div className="flex justify-between mt-3">
          <button className="flex items-center gap-1 px-3 py-2 rounded-xl text-[11px]" style={{ background: 'rgba(42,42,106,0.5)', border: '1px solid rgba(74,74,166,0.12)', color: iqraPage > 1 ? '#4a4aa6' : 'var(--qp-text-muted, rgba(204,204,204,0.3))' }} disabled={iqraPage <= 1} onClick={() => navigatePage(-1)}><ChevronLeft className="h-3.5 w-3.5" /> Sebelum</button>
          {completedPages.has(pageKey) && <span className="text-[10px] self-center" style={{ color: '#4a4aa6' }}>✓ Selesai</span>}
          <button className="flex items-center gap-1 px-3 py-2 rounded-xl text-[11px]" style={{ background: `${currentBook.color}15`, border: `1px solid ${currentBook.color}25`, color: currentBook.color }} disabled={iqraPage >= currentBook.pages} onClick={() => navigatePage(1)}>Seterusnya <ChevronRight className="h-3.5 w-3.5" /></button>
        </div>
      </div>
    )
  }

  if (view === 'letters') {
    return (
      <div>
        <div className="flex items-center justify-between mb-3">
          <button className="flex items-center gap-1 text-xs" style={{ color: '#4a4aa6' }} onClick={() => setView('books')}><ChevronLeft className="h-4 w-4" /> Kembali</button>
          <span className="text-xs font-semibold" style={{ color: 'var(--qp-text, #ffffff)' }}>Huruf Hijaiyah</span>
          <div style={{ width: 60 }} />
        </div>
        <div className="flex gap-1.5 mb-3 overflow-x-auto">
          {(['all', 'hijaiyah', 'harakat', 'tanwin', 'mad'] as LetterFilter[]).map(f => (
            <button key={f} className="px-3 py-1 rounded-full text-[10px] capitalize whitespace-nowrap" style={{ background: letterFilter === f ? 'rgba(74,74,166,0.2)' : 'rgba(42,42,106,0.4)', color: letterFilter === f ? 'var(--qp-text, #ffffff)' : 'var(--qp-text-secondary, rgba(204,204,204,0.5))', border: `1px solid ${letterFilter === f ? 'rgba(74,74,166,0.3)' : 'transparent'}` }} onClick={() => setLetterFilter(f)}>{f === 'all' ? 'Semua' : f === 'hijaiyah' ? 'Huruf' : f === 'harakat' ? 'Baris' : f === 'tanwin' ? 'Tanwin' : 'Mad'}</button>
          ))}
          {(letterFilter === 'all' || letterFilter === 'hijaiyah') && filteredLetters.length > 0 && (
            <button className="px-2.5 py-1 rounded-full text-[10px] whitespace-nowrap flex items-center gap-1" style={{ background: isAutoPlaying ? 'rgba(212,175,55,0.15)' : 'rgba(42,42,106,0.4)', border: `1px solid ${isAutoPlaying ? 'rgba(212,175,55,0.3)' : 'transparent'}`, color: isAutoPlaying ? '#d4af37' : 'var(--qp-text-secondary, rgba(204,204,204,0.5))' }} onClick={startAutoPlay}>
              {isAutoPlaying ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
              {isAutoPlaying ? 'Henti' : 'Auto'}
            </button>
          )}
        </div>
        {(letterFilter === 'all' || letterFilter === 'hijaiyah') && (
          <div className={`grid ${learningMode === 'kids' ? 'grid-cols-3' : 'grid-cols-5'} gap-2`}>
            {filteredLetters.map((letter, i) => {
              const tafsir = TAFSIR_HURUF_FUNGSI.find(t => t.letter === letter.letter)
              const isQalqalah = tafsir?.isQalqalah ?? false
              const isThick = tafsir?.isThick ?? false
              const isMadd = tafsir?.isMadd ?? false
              const dotColor = isQalqalah ? '#ef4444' : isThick ? '#d4af37' : isMadd ? '#3b82f6' : null
              return (
                <motion.button key={letter.id} className="aspect-square rounded-xl flex flex-col items-center justify-center relative" style={{ background: 'rgba(42,42,106,0.5)', border: playingAudio === `letter-grid-${letter.id}` ? '2px solid #d4af37' : isThick && geniusMode ? '1px solid rgba(212,175,55,0.3)' : '1px solid rgba(74,74,166,0.1)' }} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.015 }} onClick={() => { setShowLetterDetail(i); playAudio(letter.name, `letter-grid-${letter.id}`) }}>
                  <span className={`${learningMode === 'kids' ? 'text-3xl' : 'text-lg'}`} style={{ color: isThick && geniusMode ? '#d4af37' : 'var(--qp-text, #ffffff)' }}>{letter.letter}</span>
                  <span className={`${learningMode === 'kids' ? 'text-[10px]' : 'text-[9px]'} mt-0.5`} style={{ color: 'var(--qp-text-secondary, rgba(204,204,204,0.5))' }}>{letter.name}</span>
                  {dotColor && geniusMode && <span className="absolute top-1 right-1 h-1.5 w-1.5 rounded-full" style={{ background: dotColor }} />}
                  {geniusMode && tafsir && tafsir.categories.length > 0 && <span className="absolute bottom-0.5 left-0.5 text-[7px] px-0.5 rounded" style={{ background: 'rgba(139,92,246,0.2)', color: '#8b5cf6' }}>{tafsir.categories[0]}</span>}
                  {learningMode === 'kids' && !geniusMode && <span className="absolute bottom-1 right-1 text-[10px]" style={{ color: 'rgba(212,175,55,0.5)' }}>🔊</span>}
                </motion.button>
              )
            })}
          </div>
        )}
        {letterFilter === 'harakat' && (
          <div className="grid grid-cols-2 gap-2.5">
            {[...HARAKAT_DATA, { id: 'sukun', name: 'Sukun', nameAr: 'سُكُون', symbol: 'ْ', desc: 'Tanpa baris — huruf mati', example: 'بْ (b)', color: HARAKAT_COLORS.sukun }, { id: 'shaddah', name: 'Syaddah', nameAr: 'شَدَّة', symbol: 'ّ', desc: 'Gandaan — bunyi berulang', example: 'بّ (bb)', color: HARAKAT_COLORS.shaddah }].map(h => {
              const hColor = h.id === 'fathah' ? HARAKAT_COLORS.fathah : h.id === 'kasrah' ? HARAKAT_COLORS.kasrah : h.id === 'dhammah' ? HARAKAT_COLORS.dhammah : (h as { color?: string }).color || '#d4af37'
              return (
                <motion.button key={h.id} className="rounded-xl p-4 text-center" style={{ background: `${hColor}10`, border: `1px solid ${hColor}25` }} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} onClick={() => playAudio(h.example.replace(/[()]/g, '').trim(), `harakat-${h.id}`, 0.7)}>
                  <div className="text-4xl font-arabic mb-1" style={{ color: hColor }}>{h.symbol}</div>
                  <div className="text-[11px] font-semibold" style={{ color: 'var(--qp-text, #ffffff)' }}>{h.name}</div>
                  <div className="text-2xl font-arabic my-1" style={{ color: 'rgba(255,255,255,0.7)' }}>{h.nameAr}</div>
                  <div className="text-[9px] mb-1.5" style={{ color: 'var(--qp-text-secondary, rgba(204,204,204,0.5))' }}>{h.desc}</div>
                  <div className="text-lg font-arabic" style={{ color: hColor }}>{h.example}</div>
                  <Volume2 className="h-3 w-3 mx-auto mt-1.5" style={{ color: `${hColor}80` }} />
                </motion.button>
              )
            })}
          </div>
        )}
        {letterFilter === 'tanwin' && (
          <div className="space-y-2.5">
            {TANWIN_MAD_DATA.filter(t => t.id.startsWith('tanwin')).map((t, i) => {
              const tColor = t.id === 'tanwin-fath' ? HARAKAT_COLORS.tanwinFath : t.id === 'tanwin-kasr' ? HARAKAT_COLORS.tanwinKasr : HARAKAT_COLORS.tanwinDham
              return (
                <motion.div key={t.id} className="rounded-xl p-4" style={{ background: `${tColor}10`, border: `1px solid ${tColor}25` }} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}>
                  <div className="flex items-center gap-3">
                    <div className="text-4xl font-arabic" style={{ color: tColor }}>{t.symbol}</div>
                    <div className="flex-1">
                      <div className="text-[11px] font-semibold" style={{ color: 'var(--qp-text, #ffffff)' }}>{t.name}</div>
                      <div className="text-xl font-arabic" style={{ color: 'rgba(255,255,255,0.6)' }}>{t.nameAr}</div>
                      <div className="text-[9px]" style={{ color: 'var(--qp-text-secondary, rgba(204,204,204,0.5))' }}>{t.desc}</div>
                    </div>
                    <div className="text-2xl font-arabic" style={{ color: tColor }}>{t.example}</div>
                  </div>
                  <button className="mt-2 flex items-center gap-1 px-2.5 py-1 rounded-lg text-[9px]" style={{ background: `${tColor}15`, border: `1px solid ${tColor}25`, color: tColor }} onClick={() => playAudio(t.example.replace(/[()]/g, '').trim(), `tanwin-${t.id}`, 0.7)}>
                    <Volume2 className="h-3 w-3" /> Dengar
                  </button>
                </motion.div>
              )
            })}
          </div>
        )}
        {letterFilter === 'mad' && (
          <div className="space-y-2.5">
            {MAD_DETAIL.map((m, i) => (
              <motion.div key={m.id} className="rounded-xl p-3" style={{ background: `${m.color}08`, border: `1px solid ${m.color}20` }} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}>
                <div className="flex items-center gap-2 mb-1.5">
                  <div className="h-2.5 w-2.5 rounded-full shrink-0" style={{ background: m.color }} />
                  <div className="text-[11px] font-semibold" style={{ color: 'var(--qp-text, #ffffff)' }}>{m.name}</div>
                  <div className="text-[10px]" style={{ color: 'var(--qp-text-muted, rgba(204,204,204,0.4))', direction: 'rtl' as const }}>{m.nameAr}</div>
                </div>
                <div className="grid grid-cols-2 gap-2 mb-2">
                  <div className="rounded-lg p-2" style={{ background: 'rgba(42,42,106,0.4)' }}>
                    <div className="text-[8px] uppercase tracking-wide" style={{ color: 'var(--qp-text-muted, rgba(204,204,204,0.4))' }}>Panjang</div>
                    <div className="text-[11px] font-semibold" style={{ color: m.color }}>{m.length}</div>
                  </div>
                  <div className="rounded-lg p-2" style={{ background: 'rgba(42,42,106,0.4)' }}>
                    <div className="text-[8px] uppercase tracking-wide" style={{ color: 'var(--qp-text-muted, rgba(204,204,204,0.4))' }}>Iqra&apos; Buku</div>
                    <div className="text-[11px] font-semibold" style={{ color: 'var(--qp-text, #ffffff)' }}>{m.book}</div>
                  </div>
                </div>
                <div className="rounded-lg p-2 text-center" style={{ background: 'rgba(26,26,74,0.5)' }}>
                  <div className="text-lg font-arabic" style={{ color: '#d4af37', direction: 'rtl' as const }}>{m.example}</div>
                </div>
                <button className="mt-2 flex items-center gap-1 px-2.5 py-1 rounded-lg text-[9px]" style={{ background: `${m.color}15`, border: `1px solid ${m.color}25`, color: m.color }} onClick={() => playAudio(m.example, `mad-${m.id}`)}>
                  <Volume2 className="h-3 w-3" /> Dengar
                </button>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    )
  }

  return (
    <div>
      <IqraBookNavigator bookProgress={bookProgress} setIqraBook={setIqraBook} setIqraPage={setIqraPage} setView={setView} />

      <div className="grid grid-cols-3 gap-2 mt-3">
        <button className="rounded-xl p-2.5 text-center" style={{ background: 'rgba(42,42,106,0.5)', border: '1px solid rgba(74,74,166,0.1)' }} onClick={() => setView('letters')}>
          <div className="text-lg">🔤</div>
          <div className="text-[9px] font-medium" style={{ color: 'var(--qp-text, #ffffff)' }}>Huruf</div>
        </button>
        <button className="rounded-xl p-2.5 text-center" style={{ background: 'rgba(42,42,106,0.5)', border: '1px solid rgba(74,74,166,0.1)' }} onClick={() => setSubTab('latihan')}>
          <div className="text-lg">🧠</div>
          <div className="text-[9px] font-medium" style={{ color: 'var(--qp-text, #ffffff)' }}>Latihan</div>
        </button>
        <button className="rounded-xl p-2.5 text-center" style={{ background: 'rgba(42,42,106,0.5)', border: '1px solid rgba(74,74,166,0.1)' }} onClick={() => setShowAITutor(true)}>
          <div className="text-lg">🙋</div>
          <div className="text-[9px] font-medium" style={{ color: 'var(--qp-text, #ffffff)' }}>Tanya Cikgu</div>
        </button>
      </div>

      <div className="mt-3 space-y-2.5">
        <div className="rounded-xl p-3" style={{ background: 'linear-gradient(135deg, rgba(74,74,166,0.1), rgba(212,175,55,0.05))', border: '1px solid rgba(74,74,166,0.12)' }}>
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[10px] font-medium" style={{ color: 'var(--qp-text, #ffffff)' }}>Progres Keseluruhan</span>
            <span className="text-[10px]" style={{ color: '#4a4aa6' }}>{overallProgress}%</span>
          </div>
          <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(74,74,166,0.1)' }}>
            <motion.div className="h-full rounded-full" style={{ background: 'linear-gradient(90deg, #4a4aa6, #d4af37)' }} animate={{ width: `${overallProgress}%` }} />
          </div>
          <div className="flex justify-between mt-2">
            <div className="text-center"><div className="text-xs font-bold" style={{ color: '#4a4aa6' }}>{totalPagesCompleted}</div><div className="text-[10px]" style={{ color: 'var(--qp-text-muted, rgba(204,204,204,0.4))' }}>Halaman</div></div>
            <div className="text-center"><div className="text-xs font-bold" style={{ color: '#d4af37' }}>{tajwidMasteredSize}/{totalTajwidRules}</div><div className="text-[10px]" style={{ color: 'var(--qp-text-muted, rgba(204,204,204,0.4))' }}>Tajwid</div></div>
            <div className="text-center"><div className="text-xs font-bold" style={{ color: '#6a6ab6' }}>{hafazanVersesDone}/{totalHafazanVerses}</div><div className="text-[10px]" style={{ color: 'var(--qp-text-muted, rgba(204,204,204,0.4))' }}>Hafazan</div></div>
          </div>
        </div>

        <div className="rounded-xl p-3" style={{ background: 'rgba(42,42,106,0.3)', border: '1px solid rgba(74,74,166,0.1)' }}>
          <div className="flex items-center gap-1.5 mb-2">
            <Award className="h-3.5 w-3.5" style={{ color: '#d4af37' }} />
            <span className="text-[10px] font-semibold" style={{ color: '#d4af37' }}>Pencapaian</span>
            <span className="text-[9px] ml-auto" style={{ color: 'var(--qp-text-muted, rgba(204,204,204,0.4))' }}>{earnedBadges.length}/{BADGES.length}</span>
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {BADGES.map(badge => {
              const earned = earnedBadges.includes(badge.id)
              return (
                <div key={badge.id} className="flex flex-col items-center gap-1 flex-shrink-0">
                  <div className="h-10 w-10 rounded-full flex items-center justify-center text-sm" style={{ background: earned ? 'rgba(212,175,55,0.15)' : 'rgba(42,42,106,0.5)', border: `2px solid ${earned ? '#d4af37' : 'rgba(74,74,166,0.15)'}`, boxShadow: earned ? '0 0 8px rgba(212,175,55,0.3)' : 'none' }}>
                    {earned ? badge.icon : <Lock className="h-3.5 w-3.5" style={{ color: 'var(--qp-text-muted, rgba(204,204,204,0.25))' }} />}
                  </div>
                  <span className="text-[9px] text-center max-w-[64px]" style={{ color: earned ? '#d4af37' : 'var(--qp-text-muted, rgba(204,204,204,0.3))' }}>{badge.name}</span>
                </div>
              )
            })}
          </div>
        </div>

        <div className="rounded-xl p-3" style={{ background: 'rgba(42,42,106,0.25)', border: '1px solid rgba(74,74,166,0.08)' }}>
          <div className="flex items-center gap-1.5 mb-1.5">
            <Shield className="h-3.5 w-3.5" style={{ color: jakimLevel.color }} />
            <span className="text-[10px] font-semibold" style={{ color: 'var(--qp-text, #ffffff)' }}>Tahap Kemahiran JAKIM</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-1.5 flex-1 rounded-full overflow-hidden" style={{ background: 'rgba(74,74,166,0.1)' }}>
              <div className="h-full rounded-full" style={{ width: `${overallMastery}%`, background: jakimLevel.color }} />
            </div>
            <span className="text-[9px] font-semibold" style={{ color: jakimLevel.color }}>{jakimLevel.level}</span>
          </div>
        </div>

        <div className="rounded-xl p-3" style={{ background: 'rgba(212,175,55,0.05)', border: '1px solid rgba(212,175,55,0.12)' }}>
          <div className="flex items-center gap-1.5 mb-2">
            <Calendar className="h-3.5 w-3.5" style={{ color: '#d4af37' }} />
            <span className="text-[10px] font-semibold" style={{ color: '#d4af37' }}>Cabaran Harian</span>
            <span className="text-[10px] ml-auto px-1.5 py-0.5 rounded-full" style={{ background: 'rgba(212,175,55,0.1)', color: '#d4af37' }}>+20 XP</span>
          </div>
          <div className="rounded-lg p-3 text-center" style={{ background: 'rgba(42,42,106,0.3)', border: '1px solid rgba(74,74,166,0.08)' }}>
            <div className="text-[10px] mb-2" style={{ color: 'var(--qp-text-secondary, rgba(204,204,204,0.6))' }}>{dailyChallenge.instruction}</div>
            {dailyChallenge.type === 'sebut' ? (
              <>
                <div className="text-5xl font-arabic mb-2" style={{ color: '#d4af37' }}>{dailyItem}</div>
                <button className="flex items-center gap-1.5 mx-auto px-3 py-1.5 rounded-lg text-[10px]" style={{ background: 'rgba(74,74,166,0.12)', color: '#4a4aa6', border: '1px solid rgba(74,74,166,0.2)' }} onClick={() => { playAudio(dailyItem, 'daily-challenge'); addXp(20) }}><Volume2 className="h-3 w-3" /> Sebut & Dengar</button>
              </>
            ) : (
              <div className="grid grid-cols-3 gap-1.5">
                {['فَتْحَة (a)', 'كَسْرَة (i)', 'ضَمَّة (u)'].map((opt, i) => (
                  <button key={i} className="py-2 rounded-lg text-[9px] font-medium" style={{ background: 'rgba(74,74,166,0.1)', border: '1px solid rgba(74,74,166,0.15)', color: 'var(--qp-text, #ffffff)' }} onClick={() => handleHarakatChallenge(opt)}>{opt}</button>
                ))}
              </div>
            )}
          </div>
          {challengeXp > 0 && <div className="text-[9px] mt-1.5 text-right" style={{ color: '#d4af37' }}>+{challengeXp} XP hari ini</div>}
        </div>

        <div className="text-center py-2" style={{ borderTop: '1px solid rgba(74,74,166,0.06)' }}>
          <span className="text-[10px]" style={{ color: 'var(--qp-text-muted, rgba(204,204,204,0.3))' }}>Sumber: Kementerian Pendidikan Malaysia & JAKIM</span>
        </div>
      </div>
    </div>
  )
}
