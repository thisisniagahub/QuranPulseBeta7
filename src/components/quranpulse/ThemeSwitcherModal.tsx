'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Palette, Check, Sparkles, X } from 'lucide-react'

export type AppThemeId = 'navy' | 'raudhah' | 'oled' | 'parchment' | 'sapphire'

export interface ThemeOption {
  id: AppThemeId
  name: string
  desc: string
  bgDeep: string
  bgMedium: string
  accent: string
  gold: string
  badge: string
}

export const THEMES: ThemeOption[] = [
  {
    id: 'navy',
    name: 'Midnight Navy',
    desc: 'Tema Cyber Ummah lalai berestetik gelap & mewah',
    bgDeep: '#0b0e1b',
    bgMedium: '#14192d',
    accent: '#3b82f6',
    gold: '#d4af37',
    badge: '🌙 Default'
  },
  {
    id: 'raudhah',
    name: 'Raudhah Emerald',
    desc: 'Nuansa hijau tenang inspirasi Masjid Nabawi',
    bgDeep: '#031e17',
    bgMedium: '#06382b',
    accent: '#059669',
    gold: '#fbbf24',
    badge: '🌿 Sanctum'
  },
  {
    id: 'oled',
    name: 'Pure OLED Obsidian',
    desc: 'Hitam pekat penjimatan bateri skrin OLED',
    bgDeep: '#000000',
    bgMedium: '#111111',
    accent: '#10b981',
    gold: '#f59e0b',
    badge: '🖤 OLED Black'
  },
  {
    id: 'parchment',
    name: 'Makkah Parchment',
    desc: 'Kertas sepia lembut mesra mata untuk bacaan siang',
    bgDeep: '#fbf7ee',
    bgMedium: '#f3ece0',
    accent: '#b45309',
    gold: '#92400e',
    badge: '📜 Light Mode'
  },
  {
    id: 'sapphire',
    name: 'Royal Sapphire',
    desc: 'Warna biru nilam moden berestetik futuristik',
    bgDeep: '#081229',
    bgMedium: '#0f1c3f',
    accent: '#6366f1',
    gold: '#fbbf24',
    badge: '🌌 Tech Vibe'
  }
]

export function applyTheme(themeId: AppThemeId) {
  if (typeof document === 'undefined') return
  document.body.setAttribute('data-theme', themeId)
  document.body.className = document.body.className
    .replace(/theme-\w+/g, '')
    .trim() + ` theme-${themeId}`
  localStorage.setItem('quranpulse_theme', themeId)
}

interface ThemeSwitcherModalProps {
  isOpen: boolean
  onClose: () => void
}

export function ThemeSwitcherModal({ isOpen, onClose }: ThemeSwitcherModalProps) {
  const [currentTheme, setCurrentTheme] = useState<AppThemeId>('navy')

  useEffect(() => {
    const saved = localStorage.getItem('quranpulse_theme') as AppThemeId
    if (saved && THEMES.some(t => t.id === saved)) {
      setCurrentTheme(saved)
      applyTheme(saved)
    }
  }, [])

  const handleSelectTheme = (id: AppThemeId) => {
    setCurrentTheme(id)
    applyTheme(id)
  }

  if (!isOpen) return null

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
        <motion.div
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 20 }}
          className="relative w-full max-w-md overflow-hidden rounded-3xl border border-white/10 p-6 shadow-2xl backdrop-blur-xl"
          style={{ background: 'var(--qp-bg-medium, #14192d)', color: 'var(--qp-text, #ffffff)' }}
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-white/10">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-500/20 text-amber-400">
                <Palette className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-bold text-lg flex items-center gap-2">
                  Pilih Tema QuranPulse
                  <Sparkles className="h-4 w-4 text-amber-400 animate-pulse" />
                </h3>
                <p className="text-xs text-[var(--qp-text-secondary,#cccccc)]">5 Pilihan Estetik Mengikut Keselesaan Anda</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="rounded-full p-2 text-[var(--qp-text-secondary,#cccccc)] hover:bg-white/10 hover:text-white transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Theme List */}
          <div className="mt-4 space-y-3 max-h-[60vh] overflow-y-auto pr-1">
            {THEMES.map(theme => {
              const isSelected = currentTheme === theme.id
              return (
                <motion.div
                  key={theme.id}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleSelectTheme(theme.id)}
                  className={`relative flex items-center justify-between rounded-2xl p-4 cursor-pointer border transition-all ${
                    isSelected
                      ? 'border-amber-400 shadow-lg shadow-amber-500/10'
                      : 'border-white/10 hover:border-white/20'
                  }`}
                  style={{ background: theme.bgDeep }}
                >
                  <div className="flex items-center gap-3.5">
                    {/* Swatch */}
                    <div className="relative flex h-10 w-10 items-center justify-center rounded-xl overflow-hidden shadow-inner border border-white/20">
                      <div className="absolute inset-0" style={{ background: theme.bgDeep }} />
                      <div className="absolute bottom-0 right-0 h-5 w-5 rounded-tl-lg" style={{ background: theme.accent }} />
                      <div className="absolute top-1 left-1 h-3 w-3 rounded-full" style={{ background: theme.gold }} />
                    </div>

                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-sm" style={{ color: theme.id === 'parchment' ? '#1c1917' : 'var(--qp-text, #ffffff)' }}>
                          {theme.name}
                        </span>
                        <span className="text-[10px] px-2 py-0.5 rounded-full font-medium bg-white/10 text-amber-300">
                          {theme.badge}
                        </span>
                      </div>
                      <p className="text-xs mt-0.5" style={{ color: theme.id === 'parchment' ? '#78716c' : 'rgba(255,255,255,0.6)' }}>
                        {theme.desc}
                      </p>
                    </div>
                  </div>

                  {/* Active Indicator */}
                  {isSelected && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="flex h-7 w-7 items-center justify-center rounded-full bg-amber-400 text-black shadow-md"
                    >
                      <Check className="h-4 w-4 stroke-[3]" />
                    </motion.div>
                  )}
                </motion.div>
              )
            })}
          </div>

          {/* Footer */}
          <div className="mt-6 pt-4 border-t border-white/10 flex justify-end">
            <button
              onClick={onClose}
              className="w-full py-3 rounded-2xl bg-amber-400 font-bold text-black text-sm hover:bg-amber-300 transition-colors shadow-lg shadow-amber-400/20"
            >
              Simpan & Gunakan Tema
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
