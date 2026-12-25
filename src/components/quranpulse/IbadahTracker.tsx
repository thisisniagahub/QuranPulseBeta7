'use client'

import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Check, X, Moon, Sun, Sunset, Sunrise, CloudSun } from 'lucide-react'
import { useQuranPulseStore } from '@/stores/quranpulse-store'

const SOLAT_WAKTU = [
  { id: 'subuh', label: 'Subuh', icon: <Sunrise className="w-5 h-5 text-indigo-400" /> },
  { id: 'zohor', label: 'Zohor', icon: <Sun className="w-5 h-5 text-yellow-400" /> },
  { id: 'asar', label: 'Asar', icon: <CloudSun className="w-5 h-5 text-orange-400" /> },
  { id: 'maghrib', label: 'Maghrib', icon: <Sunset className="w-5 h-5 text-red-400" /> },
  { id: 'isyak', label: 'Isyak', icon: <Moon className="w-5 h-5 text-blue-400" /> },
] as const

export default function IbadahTracker() {
  const [currentDate, setCurrentDate] = useState<string>('')
  
  const { getIbadahRecord, updateIbadahSolat, updateIbadahPuasa } = useQuranPulseStore()

  useEffect(() => {
    // Format: YYYY-MM-DD
    const today = new Date().toISOString().split('T')[0]
    setCurrentDate(today)
  }, [])

  if (!currentDate) return null

  const record = getIbadahRecord(currentDate)

  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-white/90">Jejak Ibadah Harian</h2>
        <div className="text-sm text-emerald-400/80 font-medium">
          {new Date().toLocaleDateString('ms-MY', { weekday: 'long', day: 'numeric', month: 'long' })}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Bento Box: Solat Tracker */}
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-zinc-900/50 backdrop-blur-md border border-white/10 rounded-2xl p-5 shadow-2xl"
        >
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-lg font-semibold text-emerald-400">Solat Fardu</h3>
            <span className="text-xs font-medium px-2 py-1 bg-emerald-400/10 text-emerald-400 rounded-full">
              5 Waktu
            </span>
          </div>
          
          <div className="space-y-3">
            {SOLAT_WAKTU.map((waktu, index) => {
              const isCompleted = record.solat[waktu.id]
              return (
                <motion.button
                  key={waktu.id}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => updateIbadahSolat(currentDate, waktu.id, !isCompleted)}
                  className={`w-full flex items-center justify-between p-3 rounded-xl transition-all duration-300 ${
                    isCompleted 
                      ? 'bg-emerald-500/20 border border-emerald-500/30' 
                      : 'bg-zinc-800/50 border border-white/5 hover:bg-zinc-800'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-zinc-950/50">
                      {waktu.icon}
                    </div>
                    <span className={`font-medium ${isCompleted ? 'text-emerald-300' : 'text-zinc-300'}`}>
                      {waktu.label}
                    </span>
                  </div>
                  
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center transition-colors ${
                    isCompleted ? 'bg-emerald-500 text-zinc-950' : 'bg-zinc-700/50 text-transparent'
                  }`}>
                    <Check className="w-4 h-4" />
                  </div>
                </motion.button>
              )
            })}
          </div>
        </motion.div>

        {/* Bento Box: Puasa Tracker */}
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-zinc-900/50 backdrop-blur-md border border-white/10 rounded-2xl p-5 shadow-2xl h-fit"
        >
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-lg font-semibold text-sky-400">Puasa</h3>
            <span className="text-xs font-medium px-2 py-1 bg-sky-400/10 text-sky-400 rounded-full">
              Sunat / Fardu
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'none', label: 'Tidak Puasa' },
              { id: 'sunat', label: 'Sunat' },
              { id: 'fardu', label: 'Fardu' },
            ].map((type) => {
              const isSelected = record.puasa === type.id
              return (
                <motion.button
                  key={type.id}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => updateIbadahPuasa(currentDate, type.id as any)}
                  className={`flex flex-col items-center justify-center p-3 rounded-xl text-sm font-medium transition-all duration-300 ${
                    isSelected
                      ? 'bg-sky-500 text-white shadow-lg shadow-sky-500/25'
                      : 'bg-zinc-800/50 text-zinc-400 border border-white/5 hover:bg-zinc-800'
                  }`}
                >
                  {type.label}
                </motion.button>
              )
            })}
          </div>
          
          <div className="mt-6 p-4 rounded-xl bg-gradient-to-br from-indigo-500/10 to-purple-500/10 border border-indigo-500/20">
             <p className="text-xs text-indigo-300/80 leading-relaxed text-center italic">
              "Amalan yang paling dicintai Allah ialah amalan yang berterusan walaupun sedikit."
              <br />
              <span className="font-semibold text-indigo-400 mt-2 block">- HR. Bukhari & Muslim</span>
             </p>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
