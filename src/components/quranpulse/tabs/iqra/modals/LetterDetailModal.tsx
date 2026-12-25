'use client'

import { motion } from 'framer-motion'
import { X, ChevronLeft, ChevronRight, Volume2 } from 'lucide-react'
import {
  type EnhancedLetter,
  MAKHRAJ_DATA,
  SIFAT_HURUF,
  TAFSIR_HURUF_FUNGSI,
  HARAKAT_COLORS,
} from '../types'

interface LetterDetailModalProps {
  letter: EnhancedLetter
  learningMode: 'kids' | 'adult'
  playingAudio: string | null
  playAudio: (text: string, id: string, speed?: number) => void
  onClose: () => void
  onPrev?: () => void
  onNext?: () => void
}

export function LetterDetailModal({
  letter,
  learningMode,
  playingAudio,
  playAudio,
  onClose,
  onPrev,
  onNext,
}: LetterDetailModalProps) {
  const makhraj = MAKHRAJ_DATA.find((m) => m.letter === letter.letter)
  const sifat = SIFAT_HURUF.find((s) => s.letter === letter.letter)
  const tafsir = TAFSIR_HURUF_FUNGSI.find((t) => t.letter === letter.letter)

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />
      <motion.div
        className="relative w-[90%] max-w-[420px] rounded-2xl p-5 max-h-[85vh] overflow-y-auto qp-scroll"
        style={{ background: '#1a1a4a', border: '1px solid rgba(74,74,166,0.25)' }}
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
      >
        <button className="absolute top-3 right-3" onClick={onClose}>
          <X className="h-4 w-4" style={{ color: 'var(--qp-text-secondary, rgba(204,204,204,0.5))' }} />
        </button>
        {onPrev && (
          <button
            className="absolute top-3 left-3 p-1 rounded-lg"
            style={{ background: 'rgba(74,74,166,0.12)' }}
            onClick={onPrev}
          >
            <ChevronLeft className="h-4 w-4" style={{ color: '#4a4aa6' }} />
          </button>
        )}
        {onNext && (
          <button
            className="absolute top-3 left-10 p-1 rounded-lg"
            style={{ background: 'rgba(74,74,166,0.12)' }}
            onClick={onNext}
          >
            <ChevronRight className="h-4 w-4" style={{ color: '#4a4aa6' }} />
          </button>
        )}

        {/* Letter display */}
        <div className="text-center mb-3">
          <div
            className={`${learningMode === 'kids' ? 'text-7xl' : 'text-5xl'} font-arabic`}
            style={{ color: sifat?.thick ? '#d4af37' : 'var(--qp-text, #ffffff)' }}
          >
            {letter.letter}
          </div>
          <div className="text-sm font-semibold mt-1" style={{ color: '#d4af37' }}>
            {letter.name}
          </div>
          {tafsir && (
            <div className="flex flex-wrap gap-1 mt-1.5 justify-center">
              {tafsir.categories.map((cat, i) => (
                <span
                  key={i}
                  className="px-1.5 py-0.5 rounded-full text-[7px] font-bold"
                  style={{
                    background:
                      cat === 'Qalqalah'
                        ? 'rgba(239,68,68,0.12)'
                        : cat === 'Huruf Madd' || cat === 'Madd'
                        ? 'rgba(59,130,246,0.12)'
                        : cat === 'Syamsiyyah'
                        ? 'rgba(212,175,55,0.12)'
                        : cat === 'Qamariyyah'
                        ? 'rgba(106,106,182,0.12)'
                        : 'rgba(139,92,246,0.12)',
                    color:
                      cat === 'Qalqalah'
                        ? '#ef4444'
                        : cat === 'Huruf Madd' || cat === 'Madd'
                        ? '#3b82f6'
                        : cat === 'Syamsiyyah'
                        ? '#d4af37'
                        : cat === 'Qamariyyah'
                        ? '#6a6ab6'
                        : '#8b5cf6',
                    border: `1px solid ${
                      cat === 'Qalqalah'
                        ? 'rgba(239,68,68,0.2)'
                        : cat === 'Huruf Madd' || cat === 'Madd'
                        ? 'rgba(59,130,246,0.2)'
                        : 'rgba(139,92,246,0.2)'
                    }`,
                  }}
                >
                  {cat}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* All 4 Letter Forms */}
        <div
          className="rounded-xl p-3 mb-3"
          style={{ background: 'rgba(42,42,106,0.3)', border: '1px solid rgba(74,74,166,0.12)' }}
        >
          <div className="text-[10px] font-semibold mb-2" style={{ color: '#8b5cf6' }}>
            📝 Bentuk Huruf
          </div>
          <div className="grid grid-cols-4 gap-1.5">
            {(['isolated', 'initial', 'medial', 'final'] as const).map((form) => (
              <div
                key={form}
                className="rounded-lg p-2 text-center"
                style={{ background: 'rgba(26,26,74,0.5)', border: '1px solid rgba(74,74,166,0.08)' }}
              >
                <div className="text-2xl font-arabic" style={{ color: 'var(--qp-text, #ffffff)', direction: 'rtl' }}>
                  {letter.forms[form]}
                </div>
                <div className="text-[7px] mt-0.5" style={{ color: 'var(--qp-text-muted, rgba(204,204,204,0.4))' }}>
                  {form === 'isolated'
                    ? 'Tunggal'
                    : form === 'initial'
                    ? 'Depan'
                    : form === 'medial'
                    ? 'Tengah'
                    : 'Belakang'}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Color-Coded Harakat grid */}
        <div className="grid grid-cols-5 gap-1.5 mb-3">
          {Object.entries(letter.harakat).map(([key, val]) => {
            const hColor =
              key === 'fathah'
                ? HARAKAT_COLORS.fathah
                : key === 'kasrah'
                ? HARAKAT_COLORS.kasrah
                : key === 'dhammah'
                ? HARAKAT_COLORS.dhammah
                : key === 'shaddah'
                ? HARAKAT_COLORS.shaddah
                : HARAKAT_COLORS.sukun
            return (
              <button
                key={key}
                className="rounded-xl p-2 text-center"
                style={{ background: `${hColor}10`, border: `1px solid ${hColor}25` }}
                onClick={() => playAudio(val, `${letter.id}-${key}`)}
              >
                <div className="text-2xl font-arabic" style={{ color: hColor }}>
                  {val}
                </div>
                <div className="text-[7px] capitalize" style={{ color: hColor }}>
                  {key === 'fathah'
                    ? 'Atas'
                    : key === 'kasrah'
                    ? 'Bawah'
                    : key === 'dhammah'
                    ? 'Depan'
                    : key === 'shaddah'
                    ? 'Ganda'
                    : 'Mati'}
                </div>
              </button>
            )
          })}
        </div>

        {/* Makhraj info */}
        {makhraj && (
          <div
            className="rounded-xl p-3 mb-3"
            style={{ background: 'rgba(74,74,166,0.08)', border: '1px solid rgba(74,74,166,0.15)' }}
          >
            <div className="text-[10px] font-semibold mb-1" style={{ color: '#4a4aa6' }}>
              🗣️ Makhraj
            </div>
            <div className="text-[10px]" style={{ color: 'var(--qp-text-secondary, rgba(204,204,204,0.6))' }}>
              {makhraj.makhraj}
            </div>
            <div className="flex items-center gap-1 mt-1">
              <span
                className="px-1.5 py-0.5 rounded-full text-[8px] font-bold"
                style={{
                  background:
                    makhraj.group === 'Halqi'
                      ? 'rgba(74,74,166,0.12)'
                      : makhraj.group === 'Syafawi'
                      ? 'rgba(34,197,94,0.12)'
                      : 'rgba(128,90,182,0.12)',
                  color:
                    makhraj.group === 'Halqi'
                      ? '#4a4aa6'
                      : makhraj.group === 'Syafawi'
                      ? '#22c55e'
                      : '#6a6ab6',
                }}
              >
                {makhraj.group}
              </span>
              <span className="text-[9px] font-arabic" style={{ color: 'var(--qp-text-muted, rgba(204,204,204,0.4))' }}>
                {makhraj.makhrajAr}
              </span>
            </div>
          </div>
        )}

        {/* Sifat info */}
        {sifat && (
          <div
            className="rounded-xl p-3 mb-3"
            style={{ background: 'rgba(212,175,55,0.06)', border: '1px solid rgba(212,175,55,0.12)' }}
          >
            <div className="text-[10px] font-semibold mb-1" style={{ color: '#d4af37' }}>
              ✨ Sifat
            </div>
            <div className="flex flex-wrap gap-1">
              {sifat.sifat.map((s, i) => (
                <span
                  key={i}
                  className="px-1.5 py-0.5 rounded-full text-[8px]"
                  style={{
                    background: 'rgba(212,175,55,0.08)',
                    color: '#d4af37',
                    border: '1px solid rgba(212,175,55,0.15)',
                  }}
                >
                  {s}
                </span>
              ))}
              <span
                className="px-1.5 py-0.5 rounded-full text-[8px] font-bold"
                style={{
                  background: sifat.thick ? 'rgba(239,68,68,0.1)' : 'rgba(74,74,166,0.1)',
                  color: sifat.thick ? '#ef4444' : '#4a4aa6',
                  border: `1px solid ${sifat.thick ? 'rgba(239,68,68,0.2)' : 'rgba(74,74,166,0.2)'}`,
                }}
              >
                {sifat.thick ? 'Tebal (Tafkhim)' : 'Nipis (Tarqiq)'}
              </span>
            </div>
          </div>
        )}

        {/* Writing tip */}
        <div
          className="rounded-xl p-3 mb-3"
          style={{ background: 'rgba(42,42,106,0.2)', border: '1px solid rgba(74,74,166,0.08)' }}
        >
          <div className="text-[10px] font-semibold mb-1" style={{ color: 'var(--qp-text, #ffffff)' }}>
            ✏️ Cara Menulis
          </div>
          <div className="text-[10px]" style={{ color: 'var(--qp-text-secondary, rgba(204,204,204,0.6))' }}>
            {letter.writingTip}
          </div>
        </div>

        {/* Play all button */}
        <button
          className="w-full py-2.5 rounded-xl text-[11px] font-medium flex items-center justify-center gap-2"
          style={{
            background: 'rgba(74,74,166,0.15)',
            color: '#4a4aa6',
            border: '1px solid rgba(74,74,166,0.25)',
          }}
          onClick={() => {
            const entries = Object.entries(letter.harakat)
            entries.forEach(([key, val], i) => {
              setTimeout(() => playAudio(val, `${letter.id}-all-${key}`), i * 1500)
            })
          }}
        >
          <Volume2 className="h-3.5 w-3.5" /> Mainkan Semua Baris
        </button>
      </motion.div>
    </motion.div>
  )
}
