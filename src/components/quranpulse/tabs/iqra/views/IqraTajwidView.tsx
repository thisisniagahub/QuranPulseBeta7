'use client'

import { useState } from 'react'
import { IqraTajwidExplorer } from '../IqraTajwidExplorer'
import { IqraTajwidReadingView } from '../IqraTajwidReadingView'
import { IqraWeakAreaDashboard } from '../IqraWeakAreaDashboard'

interface IqraTajwidViewProps {
  iqraBook: number
  tajwidMastered: Set<string>
  toggleTajwidRuleMastered: (ruleId: string) => void
  playingAudio: string | null
  playAudio: (text: string, id: string, speed?: number) => void
  addXp: (amount: number) => void
  audioSpeed: number
  completedPages: Set<string>
  bookProgress: (bookId: number) => number
  xp: number
  streak: number
}

export function IqraTajwidView({
  iqraBook,
  tajwidMastered,
  toggleTajwidRuleMastered,
  playingAudio,
  playAudio,
  addXp,
  audioSpeed,
  completedPages,
  bookProgress,
  xp,
  streak,
}: IqraTajwidViewProps) {
  const [tajwidSubView, setTajwidSubView] = useState<'explorer' | 'tajwid-reading' | 'weak-area'>('explorer')

  return (
    <div>
      <div className="flex gap-1 mb-3 overflow-x-auto pb-1">
        {([
          { key: 'explorer', label: '🧭 Hukum' },
          { key: 'tajwid-reading', label: '🎨 Bacaan' },
          { key: 'weak-area', label: '📊 Analisis' },
        ] as const).map(tab => (
          <button
            key={tab.key}
            className="px-3 py-1.5 rounded-full text-[10px] whitespace-nowrap font-medium transition-all"
            style={{
              background: tajwidSubView === tab.key ? 'rgba(74,74,166,0.2)' : 'rgba(42,42,106,0.4)',
              color: tajwidSubView === tab.key ? 'var(--qp-text, #ffffff)' : 'var(--qp-text-secondary, rgba(204,204,204,0.5))',
              border: `1px solid ${tajwidSubView === tab.key ? 'rgba(74,74,166,0.3)' : 'transparent'}`,
            }}
            onClick={() => setTajwidSubView(tab.key)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {tajwidSubView === 'explorer' && (
        <IqraTajwidExplorer
          tajwidMastered={tajwidMastered}
          toggleTajwidMastery={toggleTajwidRuleMastered}
          playingAudio={playingAudio}
          playAudio={playAudio}
          addXp={addXp}
        />
      )}
      {tajwidSubView === 'tajwid-reading' && (
        <IqraTajwidReadingView
          iqraBook={iqraBook}
          playingAudio={playingAudio}
          playAudio={playAudio}
          audioSpeed={audioSpeed}
          addXp={addXp}
        />
      )}
      {tajwidSubView === 'weak-area' && (
        <IqraWeakAreaDashboard
          completedPages={completedPages}
          tajwidMastered={tajwidMastered}
          bookProgress={bookProgress}
          xp={xp}
          streak={streak}
        />
      )}
    </div>
  )
}
