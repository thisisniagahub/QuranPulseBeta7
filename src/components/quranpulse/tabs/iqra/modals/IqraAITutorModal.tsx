'use client'

import { useState, useCallback, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { GraduationCap, X, Send, Mic } from 'lucide-react'
import type { ChatMsg } from '../types'

interface IqraAITutorModalProps {
  show: boolean
  onClose: () => void
  playAudio: (text: string, id: string, speed?: number) => void
}

export function IqraAITutorModal({ show, onClose, playAudio }: IqraAITutorModalProps) {
  const [aiMessages, setAiMessages] = useState<ChatMsg[]>([])
  const [aiInput, setAiInput] = useState('')
  const [aiLoading, setAiLoading] = useState(false)
  const chatEndRef = useRef<HTMLDivElement>(null)

  const sendAI = useCallback(async () => {
    if (!aiInput.trim() || aiLoading) return
    const msg = aiInput.trim()
    setAiInput('')
    setAiMessages(prev => [...prev, { role: 'user', text: msg }])
    setAiLoading(true)
    try {
      const res = await fetch('/api/ustaz-ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: `[Guru Iqra] ${msg}`, persona: 'ustazah', history: aiMessages.slice(-6) }),
      })
      const data = await res.json()
      setAiMessages(prev => [...prev, { role: 'ai', text: data.response || 'Maaf, saya tidak dapat menjawab soalan itu sekarang.' }])
    } catch {
      setAiMessages(prev => [...prev, { role: 'ai', text: 'Maaf, guru AI tidak tersedia sekarang. Sila cuba lagi.' }])
    }
    setAiLoading(false)
  }, [aiInput, aiLoading, aiMessages])

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [aiMessages])

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="fixed inset-0 z-50 flex items-end justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div className="absolute inset-0 bg-black/60" onClick={onClose} />
          <motion.div
            className="relative w-full max-w-lg sm:max-w-xl md:max-w-2xl rounded-t-2xl flex flex-col"
            style={{ background: '#1a1a4a', border: '1px solid rgba(74,74,166,0.2)', maxHeight: '70vh' }}
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 25 }}
          >
            <div className="px-4 py-3 flex items-center justify-between" style={{ borderBottom: '1px solid rgba(74,74,166,0.1)' }}>
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-full flex items-center justify-center" style={{ background: 'rgba(74,74,166,0.2)' }}>
                  <GraduationCap className="h-4 w-4 text-[#4a4aa6]" />
                </div>
                <div>
                  <div className="text-xs font-semibold text-white">Tanya Cikgu</div>
                  <div className="text-[10px] text-white/50">Guru Iqra AI</div>
                </div>
              </div>
              <button onClick={onClose}>
                <X className="h-5 w-5 text-white/50" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-3 qp-scroll" style={{ maxHeight: '40vh' }}>
              {aiMessages.length === 0 && (
                <div className="text-center py-4">
                  <div className="text-2xl mb-2">🤲</div>
                  <div className="text-xs text-[var(--qp-text-secondary,#cccccc)]">Tanya apa-apa tentang tajwid, harakat, atau Iqra</div>
                  <div className="flex flex-wrap gap-1.5 mt-3 justify-center">
                    {['Apa itu Idgham?', 'Bila guna Mad Wajib?', 'Cara baca Tanwin', 'Apa itu Qalqalah?'].map(q => (
                      <button
                        key={q}
                        className="px-2.5 py-1 rounded-full text-[10px]"
                        style={{ background: 'rgba(74,74,166,0.12)', color: '#4a4aa6', border: '1px solid rgba(74,74,166,0.2)' }}
                        onClick={() => setAiInput(q)}
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {aiMessages.map((msg, i) => (
                <motion.div
                  key={i}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <div
                    className="max-w-[80%] rounded-xl px-3 py-2 text-xs text-white"
                    style={{
                      background: msg.role === 'user' ? 'rgba(74,74,166,0.2)' : 'rgba(42,42,106,0.6)',
                      border: `1px solid ${msg.role === 'user' ? 'rgba(74,74,166,0.3)' : 'rgba(74,74,166,0.1)'}`,
                    }}
                  >
                    {msg.text}
                  </div>
                </motion.div>
              ))}
              {aiLoading && (
                <div className="flex gap-1 px-3 py-2">
                  {[0, 1, 2].map(i => (
                    <motion.div
                      key={i}
                      className="h-2 w-2 rounded-full bg-[#4a4aa6]"
                      animate={{ opacity: [0.3, 1, 0.3] }}
                      transition={{ type: 'tween', duration: 1, repeat: Infinity, delay: i * 0.2 }}
                    />
                  ))}
                </div>
              )}
              <div ref={chatEndRef} />
            </div>
            <div className="px-3 py-2 flex items-center gap-2" style={{ borderTop: '1px solid rgba(74,74,166,0.1)' }}>
              <button
                className="p-2 rounded-lg"
                style={{ background: 'rgba(74,74,166,0.12)' }}
                onClick={() => playAudio('Sila baca selepas ini', 'voice-input')}
              >
                <Mic className="h-4 w-4 text-[#4a4aa6]" />
              </button>
              <input
                className="flex-1 rounded-lg px-3 py-2 text-xs outline-none text-white"
                style={{ background: 'rgba(42,42,106,0.5)', border: '1px solid rgba(74,74,166,0.15)' }}
                placeholder="Tanya soalan..."
                value={aiInput}
                onChange={e => setAiInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && sendAI()}
              />
              <button
                className="p-2 rounded-lg"
                style={{ background: 'rgba(74,74,166,0.3)' }}
                onClick={sendAI}
                disabled={aiLoading}
              >
                <Send className="h-4 w-4 text-[#4a4aa6]" />
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
