'use client'

import { motion } from 'framer-motion'
import { Share2, Bookmark, Headphones, ArrowRight } from 'lucide-react'

export function TazkirahTab() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center relative overflow-hidden bg-zinc-950 p-4">
      {/* Background ambient glow */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-amber-500/10 blur-[100px] rounded-full pointer-events-none" />

      {/* Main Visual Bento Box */}
      <motion.div
        className="w-full max-w-sm rounded-[32px] overflow-hidden relative mb-6 border border-zinc-800 bg-zinc-900/50 backdrop-blur-xl shadow-2xl shadow-amber-900/20"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 300, damping: 25 }}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-amber-500/10 to-transparent z-0" />
        
        {/* Header Visual Area */}
        <div className="relative z-10 p-8 text-center border-b border-zinc-800/50">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="w-24 h-24 mx-auto mb-4 rounded-full bg-gradient-to-b from-amber-400 to-amber-700 p-[2px] shadow-lg shadow-amber-500/20"
          >
            <div className="w-full h-full bg-zinc-950 rounded-full flex items-center justify-center overflow-hidden">
              <img src="/icons/icon_tazkirah_3d_1785022929328.jpg" className="w-full h-full object-cover opacity-80 mix-blend-screen" alt="Tazkirah" />
            </div>
          </motion.div>
          <h2 className="text-3xl font-black tracking-tight text-white mb-1">Abu Bakar</h2>
          <p className="text-amber-500 font-medium tracking-widest text-sm uppercase">Ash-Shiddiq</p>
        </div>

        {/* Content Area */}
        <div className="relative z-10 p-8 bg-zinc-950/80">
          <p className="font-arabic text-3xl text-center leading-relaxed text-zinc-100 mb-6 drop-shadow-md" dir="rtl">
            أعظم الصدق هو الصدق، وأكبر الكذب هو الكذب.
          </p>
          <div className="h-px w-12 bg-amber-500/50 mx-auto mb-6 rounded-full" />
          <p className="text-zinc-400 text-center text-sm leading-relaxed">
            "Kebenaran terbesar adalah <strong className="text-amber-400 font-semibold">kejujuran</strong>, dan kebohongan terbesar adalah <strong className="text-amber-400 font-semibold">ketidakjujuran</strong>."
          </p>
        </div>
      </motion.div>

      {/* Floating Action Bar */}
      <motion.div
        className="flex items-center gap-2 bg-zinc-900/80 backdrop-blur-2xl border border-zinc-800/80 p-2 rounded-full shadow-2xl shadow-black"
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, type: 'spring', stiffness: 400, damping: 25 }}
      >
        <button className="relative group h-12 w-12 rounded-full flex items-center justify-center transition-all bg-gradient-to-br from-zinc-800/80 to-zinc-900/80 backdrop-blur-md shadow-[0_0_15px_rgba(212,175,55,0.1)] border border-white/5 hover:border-amber-500/30 hover:shadow-[0_0_20px_rgba(212,175,55,0.25)] hover:scale-105 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-tr from-amber-500/20 to-purple-500/10 opacity-0 group-hover:opacity-100 transition-opacity" />
          <Bookmark className="h-5 w-5 text-amber-500/70 group-hover:text-amber-400 drop-shadow-[0_0_8px_rgba(212,175,55,0.5)] transition-all z-10" />
        </button>
        <button className="relative group h-12 w-12 rounded-full flex items-center justify-center transition-all bg-gradient-to-br from-zinc-800/80 to-zinc-900/80 backdrop-blur-md shadow-[0_0_15px_rgba(212,175,55,0.1)] border border-white/5 hover:border-amber-500/30 hover:shadow-[0_0_20px_rgba(212,175,55,0.25)] hover:scale-105 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-tr from-amber-500/20 to-purple-500/10 opacity-0 group-hover:opacity-100 transition-opacity" />
          <Share2 className="h-5 w-5 text-amber-500/70 group-hover:text-amber-400 drop-shadow-[0_0_8px_rgba(212,175,55,0.5)] transition-all z-10" />
        </button>
        <button className="relative group h-12 w-12 rounded-full flex items-center justify-center transition-all bg-gradient-to-br from-zinc-800/80 to-zinc-900/80 backdrop-blur-md shadow-[0_0_15px_rgba(212,175,55,0.1)] border border-white/5 hover:border-amber-500/30 hover:shadow-[0_0_20px_rgba(212,175,55,0.25)] hover:scale-105 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-tr from-amber-500/20 to-purple-500/10 opacity-0 group-hover:opacity-100 transition-opacity" />
          <Headphones className="h-5 w-5 text-amber-500/70 group-hover:text-amber-400 drop-shadow-[0_0_8px_rgba(212,175,55,0.5)] transition-all z-10" />
        </button>
        <button className="relative group h-12 px-6 ml-2 rounded-full flex items-center gap-2 bg-gradient-to-br from-amber-500 to-amber-700 text-zinc-950 font-black shadow-[0_0_20px_rgba(212,175,55,0.3)] border border-amber-400/50 hover:scale-105 active:scale-95 transition-all overflow-hidden">
          <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity" />
          <span className="relative z-10 drop-shadow-sm">TERAPKAN</span>
          <ArrowRight className="h-4 w-4 relative z-10 drop-shadow-md" />
        </button>
      </motion.div>
    </div>
  )
}
