import { motion } from 'framer-motion'
import { CheckCircle2, Circle, Sun, Moon, Sunrise, Sunset, Flame } from 'lucide-react'
import { useState } from 'react'

type Prayer = { id: string; name: string; icon: React.ReactNode; time: string }
const PRAYERS: Prayer[] = [
  { id: 'subuh', name: 'Subuh', icon: <Sunrise className="w-5 h-5" />, time: '05:58 AM' },
  { id: 'zuhur', name: 'Zuhur', icon: <Sun className="w-5 h-5" />, time: '01:15 PM' },
  { id: 'asar', name: 'Asar', icon: <Sun className="w-5 h-5 opacity-70" />, time: '04:30 PM' },
  { id: 'maghrib', name: 'Maghrib', icon: <Sunset className="w-5 h-5" />, time: '07:25 PM' },
  { id: 'isyak', name: 'Isyak', icon: <Moon className="w-5 h-5" />, time: '08:40 PM' },
]

export function TrackerView() {
  const [completedPrayers, setCompletedPrayers] = useState<Record<string, boolean>>({})
  const [isFasting, setIsFasting] = useState(false)

  const togglePrayer = (id: string) => {
    setCompletedPrayers(prev => ({ ...prev, [id]: !prev[id] }))
  }

  const progress = (Object.values(completedPrayers).filter(Boolean).length / PRAYERS.length) * 100

  return (
    <div className="qp-scroll flex-1 overflow-y-auto px-4 pb-6 pt-4">
      {/* ─── Open Design Protocol: Bento Box Aesthetics ─── */}
      <div className="flex flex-col gap-4">
        
        {/* Header Hero Bento */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative overflow-hidden rounded-2xl border border-white/10 p-6"
          style={{ background: 'linear-gradient(145deg, rgba(17,17,17,0.8) 0%, rgba(24,24,27,0.9) 100%)', backdropFilter: 'blur(12px)' }}
        >
          {/* Subtle Glow Background */}
          <div className="absolute -top-10 -right-10 w-32 h-32 rounded-full opacity-20 blur-3xl pointer-events-none" style={{ background: '#d4af37' }} />
          
          <div className="relative z-10">
            <h2 className="text-xl font-bold text-white mb-1">Ibadah Harian</h2>
            <p className="text-sm text-zinc-400 mb-6">Jejak ibadah wajib dan sunat anda hari ini.</p>
            
            {/* Progress Bar */}
            <div className="flex items-center gap-4">
              <div className="flex-1 h-2 rounded-full bg-black/50 overflow-hidden border border-white/5">
                <motion.div 
                  className="h-full rounded-full"
                  style={{ background: 'linear-gradient(90deg, #d4af37, #f3e5ab)' }}
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.8, type: 'spring' }}
                />
              </div>
              <span className="text-xs font-semibold" style={{ color: '#d4af37' }}>
                {Math.round(progress)}%
              </span>
            </div>
          </div>
        </motion.div>

        {/* Puasa Tracker Bento */}
        <motion.button
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setIsFasting(!isFasting)}
          className={`flex items-center justify-between p-5 rounded-2xl border transition-all duration-300 ${
            isFasting ? 'border-[#d4af37]/30 bg-[#d4af37]/10' : 'border-white/10 bg-[#111111]/80'
          }`}
          style={{ backdropFilter: 'blur(12px)' }}
        >
          <div className="flex items-center gap-4">
            <div className={`p-3 rounded-xl ${isFasting ? 'bg-[#d4af37]/20 text-[#d4af37]' : 'bg-white/5 text-zinc-400'}`}>
              <Flame className="w-6 h-6" />
            </div>
            <div className="text-left">
              <h3 className="font-semibold text-white">Puasa Hari Ini</h3>
              <p className="text-xs text-zinc-400">Sunat Isnin / Khamis</p>
            </div>
          </div>
          <div>
            {isFasting ? (
              <CheckCircle2 className="w-6 h-6 text-[#d4af37]" />
            ) : (
              <Circle className="w-6 h-6 text-zinc-600" />
            )}
          </div>
        </motion.button>

        {/* Solat 5 Waktu Bento List */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="rounded-2xl border border-white/10 bg-[#111111]/80 overflow-hidden"
          style={{ backdropFilter: 'blur(12px)' }}
        >
          <div className="px-5 py-4 border-b border-white/5">
            <h3 className="font-semibold text-white text-sm">Solat Fardu</h3>
          </div>
          
          <div className="flex flex-col">
            {PRAYERS.map((prayer, index) => {
              const isCompleted = completedPrayers[prayer.id]
              return (
                <motion.button
                  key={prayer.id}
                  onClick={() => togglePrayer(prayer.id)}
                  whileHover={{ backgroundColor: 'rgba(255,255,255,0.02)' }}
                  whileTap={{ scale: 0.99 }}
                  className={`flex items-center justify-between p-4 px-5 transition-colors ${index !== PRAYERS.length - 1 ? 'border-b border-white/5' : ''}`}
                >
                  <div className="flex items-center gap-4">
                    <div className={`transition-colors ${isCompleted ? 'text-[#d4af37]' : 'text-zinc-500'}`}>
                      {prayer.icon}
                    </div>
                    <div className="text-left">
                      <div className={`font-medium transition-colors ${isCompleted ? 'text-white' : 'text-zinc-300'}`}>
                        {prayer.name}
                      </div>
                      <div className="text-xs text-zinc-500 mt-0.5">{prayer.time}</div>
                    </div>
                  </div>
                  <div>
                    {isCompleted ? (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: "spring" }}
                      >
                        <CheckCircle2 className="w-6 h-6 text-[#d4af37]" />
                      </motion.div>
                    ) : (
                      <Circle className="w-6 h-6 text-zinc-600" />
                    )}
                  </div>
                </motion.button>
              )
            })}
          </div>
        </motion.div>
        
      </div>
    </div>
  )
}
