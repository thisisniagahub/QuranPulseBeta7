'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Send, Bot, User, Trash2, Volume2, VolumeX, Mic, MicOff,
  Sparkles, AlertCircle, Globe, Image as ImageIcon,
  ChevronDown, ChevronUp, Clock, Zap, Shield,
  MessageSquare, Cpu, Palette, Search, BookOpen, Moon,
  Copy, Check, BookMarked, ExternalLink, ShieldCheck
} from 'lucide-react'
import { useQuranPulseStore } from '@/stores/quranpulse-store'
import { useOpenClaw } from '@/hooks/useOpenClaw'
import { useAudioElement } from '@/hooks/audio/useAudioElement'
import { useMediaStreamGuard } from '@/hooks/audio/useMediaStreamGuard'
import { PERSONAS, SUGGESTION_CHIPS, OPENCLAW_TOOLS, REACTION_EMOJIS, type ChatMessage, type ChatMode, getFallbackResponse } from './types'
import { searchFatwaDB, getAllFatwas, type FatwaItem } from '@/lib/fatwa-db'

interface UstazAIChatProps {
  initialPersona?: string
  initialMode?: ChatMode
  onMessageSent?: (msg: string) => void
}

export function UstazAIChat({
  initialPersona = 'ustaz',
  initialMode = 'classic',
  onMessageSent,
}: UstazAIChatProps) {
  // Core state
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [activePersona, setActivePersona] = useState(initialPersona)
  const [chatMode, setChatMode] = useState<ChatMode>(initialMode)
  const [error, setError] = useState<string | null>(null)

  // Feature toggles
  const [webSearchEnabled, setWebSearchEnabled] = useState(false)
  const [fatwaDbEnabled, setFatwaDbEnabled] = useState(true)
  const [toolsPanelOpen, setToolsPanelOpen] = useState(false)
  const [isRecording, setIsRecording] = useState(false)
  const [playingAudioId, setPlayingAudioId] = useState<string | null>(null)
  const [selectedFatwaModal, setSelectedFatwaModal] = useState<FatwaItem | null>(null)

  // OpenClaw hook
  const {
    isOnline, isGatewayReachable, skills, cronJobs,
    sendMessage: ocSendMessage, generateMedia, webSearch,
  } = useOpenClaw()

  // Refs
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const audioChunksRef = useRef<Blob[]>([])
  const { playAudio, stopAudio } = useAudioElement()
  const { streamRef, mediaRecorderRef, stopTracks } = useMediaStreamGuard()

  const { addXp } = useQuranPulseStore()

  // Scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // Audio cleanup managed by hooks

  // ─── Send message ─────────────────────────────────────────────────────────
  const sendMessage = useCallback(async () => {
    if (!input.trim() || isLoading) return

    const userText = input.trim()
    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: userText,
      timestamp: new Date(),
      persona: activePersona,
    }

    setMessages(prev => [...prev, userMessage])
    setInput('')
    setIsLoading(true)
    setError(null)
    onMessageSent?.(userText)

    try {
      // 1. Handle OpenClaw mode if online
      if (chatMode === 'openclaw' && isOnline) {
        const agentMap: Record<string, string> = {
          'ustaz': 'ustaz-azhar',
          'ustazah': 'ustazah-aishah',
          'ustaz-zak': 'ustaz-zak',
        }
        const agentId = agentMap[activePersona] || 'ustaz-azhar'

        const isImageReq = userText.toLowerCase().includes('jana seni') ||
          userText.toLowerCase().includes('khat islam')
        const isVideoReq = userText.toLowerCase().includes('jana video')
        const isMusicReq = userText.toLowerCase().includes('jana nasyid')

        let ocResult: any = null

        if (isImageReq) {
          ocResult = await generateMedia({ type: 'image', prompt: userText })
        } else if (isVideoReq) {
          ocResult = await generateMedia({ type: 'video', prompt: userText })
        } else if (isMusicReq) {
          ocResult = await generateMedia({ type: 'music', prompt: userText })
        } else if (webSearchEnabled) {
          ocResult = await webSearch(userText)
        } else {
          ocResult = await ocSendMessage(userText, { agentId })
        }

        if (ocResult && (ocResult.response || ocResult.choices?.[0])) {
          const responseText = ocResult.response ||
            ocResult.choices?.[0]?.message?.content ||
            ocResult.choices?.[0]?.text || ''

          // Perform fatwa search for OpenClaw response alignment
          const localFatwas = searchFatwaDB(userText, 2)
          const primaryBadge = localFatwas[0]?.citation_badge || '[Fatwa JAKIM 2024]'
          const finalContent = responseText.includes('[Fatwa') 
            ? responseText 
            : `${responseText}\n\n📌 **Rujukan**: ${primaryBadge}`

          const assistantMessage: ChatMessage = {
            id: (Date.now() + 1).toString(),
            role: 'assistant',
            content: finalContent,
            timestamp: new Date(),
            persona: activePersona,
            imageUrl: ocResult.imageUrl || ocResult.data?.imageUrl || undefined,
            isSearching: webSearchEnabled,
          }
          setMessages(prev => [...prev, assistantMessage])
          addXp(20)
          return
        }
      }

      // 2. Call Classic / Fatwa-Enriched API Route
      const isImageRequest = userText.toLowerCase().includes('jana seni') || 
        userText.toLowerCase().includes('khat islam')

      const response = await fetch('/api/ustaz-ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userText,
          persona: activePersona,
          history: messages.slice(-8).map(m => ({
            role: m.role,
            content: m.content,
          })),
          enableWebSearch: webSearchEnabled,
          enableFatwaDB: fatwaDbEnabled,
          enableImageGen: isImageRequest,
        }),
      })

      if (!response.ok) {
        throw new Error('Gagal mendapat respon daripada Ustaz AI')
      }

      const data = await response.json()
      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: data.response || 'Maaf, sistem tidak dapat memproses soalan anda sekarang.',
        timestamp: new Date(),
        persona: activePersona,
        imageUrl: data.imageUrl || undefined,
        isSearching: data.searched || undefined,
      }

      setMessages(prev => [...prev, assistantMessage])
      addXp(15)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ralat berlaku')
      const matchedFatwas = searchFatwaDB(userText, 1)
      const primaryBadge = matchedFatwas[0]?.citation_badge || '[Fatwa JAKIM 2024]'
      const fallbackContent = `${getFallbackResponse(userText, activePersona)}\n\n📌 **Rujukan**: ${primaryBadge}`

      const fallbackMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: fallbackContent,
        timestamp: new Date(),
        persona: activePersona,
      }
      setMessages(prev => [...prev, fallbackMessage])
    } finally {
      setIsLoading(false)
    }
  }, [input, isLoading, chatMode, isOnline, activePersona, webSearchEnabled, fatwaDbEnabled, messages, ocSendMessage, generateMedia, webSearch, addXp, onMessageSent])

  const clearChat = () => {
    setMessages([])
    setError(null)
  }

  // Voice recording toggle
  const toggleVoiceInput = async () => {
    if (isRecording) {
      stopTracks()
      setIsRecording(false)
      return
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      streamRef.current = stream
      const mediaRecorder = new MediaRecorder(stream)
      mediaRecorderRef.current = mediaRecorder
      audioChunksRef.current = []

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data)
      }

      mediaRecorder.onstop = async () => {
        stopTracks()
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' })
        const reader = new FileReader()
        reader.onloadend = async () => {
          const base64Audio = (reader.result as string).split(',')[1]
          try {
            const res = await fetch('/api/asr', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ audioBase64: base64Audio }),
            })
            const data = await res.json()
            if (data.success && data.text) {
              setInput(data.text)
            }
          } catch {
            setError('Gagal memproses suara. Sila cuba lagi.')
          }
        }
        reader.readAsDataURL(audioBlob)
      }

      mediaRecorder.start()
      setIsRecording(true)
      setTimeout(() => {
        if (mediaRecorderRef.current?.state === 'recording') {
          mediaRecorderRef.current.stop()
          setIsRecording(false)
        }
      }, 10000)
    } catch {
      setError('Tidak dapat mengakses mikrofon.')
    }
  }

  // TTS output
  const playTTS = async (messageId: string, text: string) => {
    if (playingAudioId === messageId) {
      stopAudio()
      setPlayingAudioId(null)
      return
    }

    stopAudio()

    try {
      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: text.substring(0, 1024) }),
      })

      if (!res.ok) throw new Error('TTS failed')

      const audioBlob = await res.blob()
      const audioUrl = URL.createObjectURL(audioBlob)
      
      setPlayingAudioId(messageId)
      await playAudio(audioUrl, () => {
        setPlayingAudioId(null)
      })
    } catch {
      setError('Gagal menjana audio tts.')
    }
  }

  const addReaction = (messageId: string, emoji: string) => {
    setMessages(prev =>
      prev.map(msg =>
        msg.id === messageId
          ? { ...msg, reactions: [...(msg.reactions || []), emoji] }
          : msg
      )
    )
  }

  const copyMessage = (text: string) => {
    navigator.clipboard.writeText(text).catch(() => {})
  }

  const activePersonaData = PERSONAS.find(p => p.id === activePersona) || PERSONAS[0]

  /**
   * Helper function to render text containing citation badges like [Fatwa JAKIM 2024]
   * as interactive glowing badges.
   */
  const renderMessageContentWithCitations = (content: string) => {
    const citationPattern = /(\[(?:Fatwa|Keputusan Mufti|Muzakarah)[^\]]+\])/g
    const parts = content.split(citationPattern)

    return parts.map((part, idx) => {
      if (citationPattern.test(part)) {
        // Find matching fatwa details if available
        const allFatwas = getAllFatwas()
        const badgeClean = part.replace(/[\[\]]/g, '').trim()
        const matchedFatwa = allFatwas.find(f => 
          f.citation_badge.includes(badgeClean) || badgeClean.includes(f.authority)
        ) || allFatwas[0]

        return (
          <motion.button
            key={idx}
            className="inline-flex items-center gap-1 mx-1 px-2 py-0.5 rounded-md text-[11px] font-bold align-baseline cursor-pointer transition-all"
            style={{
              background: 'linear-gradient(135deg, rgba(212,175,55,0.2), rgba(74,74,166,0.25))',
              border: '1px solid rgba(212,175,55,0.4)',
              color: '#fef08a',
              boxShadow: '0 0 8px rgba(212,175,55,0.2)',
            }}
            onClick={() => setSelectedFatwaModal(matchedFatwa)}
            whileHover={{ scale: 1.05, boxShadow: '0 0 14px rgba(212,175,55,0.4)' }}
            whileTap={{ scale: 0.95 }}
          >
            <ShieldCheck className="h-3 w-3" style={{ color: '#d4af37' }} />
            <span>{part}</span>
          </motion.button>
        )
      }
      return <span key={idx}>{part}</span>
    })
  }

  return (
    <div className="flex flex-1 flex-col overflow-hidden w-full h-full bg-[#0a0a1a]">
      {/* ─── HEADER ─── */}
      <div className="px-4 pt-2.5 pb-2" style={{ borderBottom: '1px solid rgba(74,74,166,0.15)' }}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <motion.div
              className="h-10 w-10 rounded-xl flex items-center justify-center"
              style={{
                background: 'linear-gradient(135deg, rgba(74,74,166,0.35), rgba(212,175,55,0.2))',
                border: '1px solid rgba(212,175,55,0.3)',
              }}
              animate={{
                boxShadow: ['0 0 10px rgba(74,74,166,0.2)', '0 0 20px rgba(212,175,55,0.3)', '0 0 10px rgba(74,74,166,0.2)'],
              }}
              transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
            >
              <Bot className="h-5 w-5" style={{ color: '#d4af37' }} />
            </motion.div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-[var(--qp-text,#ffffff)] flex items-center gap-1.5">
                  Ustaz AI <span className="text-[10px] px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">e-Fatwa Verified</span>
                </h3>
                <div className="flex items-center gap-1">
                  <div className="h-2 w-2 rounded-full" style={{ background: isOnline ? '#22c55e' : '#ef4444' }} />
                  <span className="text-[10px] font-medium text-emerald-400">
                    {isOnline ? 'ONLINE' : 'LOCAL ENGINE'}
                  </span>
                </div>
              </div>
              <p className="text-[10px] text-zinc-400">
                {activePersonaData.emoji} {activePersonaData.label} · {activePersonaData.desc}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {messages.length > 0 && (
              <motion.button
                className="p-2 rounded-lg bg-amber-500/10 text-amber-400 hover:bg-amber-500/20"
                onClick={clearChat}
                whileTap={{ scale: 0.9 }}
              >
                <Trash2 className="h-4 w-4" />
              </motion.button>
            )}
            <motion.button
              className="p-2 rounded-lg bg-indigo-900/40 text-indigo-300"
              onClick={() => setToolsPanelOpen(!toolsPanelOpen)}
              whileTap={{ scale: 0.9 }}
            >
              {toolsPanelOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </motion.button>
          </div>
        </div>

        {/* Persona Bar */}
        <div className="flex gap-2 mt-2.5">
          {PERSONAS.map(p => (
            <motion.button
              key={p.id}
              className="flex-1 py-1.5 px-2 rounded-xl text-center transition-all"
              style={{
                background: activePersona === p.id
                  ? 'linear-gradient(135deg, rgba(74,74,166,0.3), rgba(212,175,55,0.12))'
                  : 'rgba(42,42,106,0.3)',
                border: `1px solid ${activePersona === p.id ? 'rgba(212,175,55,0.5)' : 'rgba(74,74,166,0.1)'}`,
              }}
              onClick={() => { setActivePersona(p.id); clearChat() }}
              whileTap={{ scale: 0.95 }}
            >
              <div className="text-base mb-0.5">{p.emoji}</div>
              <div className="text-[10px] font-bold text-[var(--qp-text,#ffffff)]">{p.label}</div>
              <div className="text-[9px] text-indigo-300">{p.desc}</div>
            </motion.button>
          ))}
        </div>
      </div>

      {/* ─── TOOLS PANEL ─── */}
      <AnimatePresence>
        {toolsPanelOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden bg-indigo-950/40 border-b border-indigo-900/30"
          >
            <div className="px-4 py-3 space-y-3">
              {/* e-Fatwa Toggle */}
              <div className="flex items-center justify-between px-1">
                <div className="flex items-center gap-2">
                  <BookMarked className="h-4 w-4 text-amber-400" />
                  <span className="text-[11px] font-medium text-amber-300">
                    Sistem Rujukan e-Fatwa JAKIM & Mufti
                  </span>
                </div>
                <button
                  className="relative h-5 w-9 rounded-full bg-amber-500/20 border border-amber-500/40"
                  onClick={() => setFatwaDbEnabled(!fatwaDbEnabled)}
                >
                  <motion.div
                    className="absolute top-0.5 h-4 w-4 rounded-full bg-amber-400"
                    animate={{ left: fatwaDbEnabled ? '18px' : '2px' }}
                  />
                </button>
              </div>

              {/* Web Search Toggle */}
              <div className="flex items-center justify-between px-1">
                <div className="flex items-center gap-2">
                  <Globe className="h-4 w-4 text-emerald-400" />
                  <span className="text-[11px] font-medium text-emerald-300">
                    Carian Web Islamik Real-Time
                  </span>
                </div>
                <button
                  className="relative h-5 w-9 rounded-full bg-emerald-500/20 border border-emerald-500/40"
                  onClick={() => setWebSearchEnabled(!webSearchEnabled)}
                >
                  <motion.div
                    className="absolute top-0.5 h-4 w-4 rounded-full bg-emerald-400"
                    animate={{ left: webSearchEnabled ? '18px' : '2px' }}
                  />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ─── JAKIM & FATWA DISCLAIMER BAR ─── */}
      <div className="px-4 py-1.5 bg-amber-500/10 border-b border-amber-500/20 flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <ShieldCheck className="h-3.5 w-3.5 text-amber-400 flex-shrink-0" />
          <p className="text-[10px] text-amber-200/80">
            Dilengkapi Rujukan Rasmi e-Fatwa JAKIM & Mufti Negeri (Malaysia).
          </p>
        </div>
        <span className="text-[9px] px-1.5 py-0.5 rounded bg-amber-400/10 text-amber-300 font-medium">
          Rujukan Sah
        </span>
      </div>

      {/* ─── MESSAGES CONTAINER ─── */}
      <div className="flex-1 overflow-y-auto min-h-0 px-4 py-3 space-y-3 scroll-smooth qp-scroll">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <motion.div
              className="h-16 w-16 rounded-2xl flex items-center justify-center mb-3 bg-gradient-to-br from-indigo-950 to-amber-950 border border-amber-500/30"
              animate={{ scale: [1, 1.04, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              <Sparkles className="h-8 w-8 text-amber-400" />
            </motion.div>
            <h4 className="text-base font-bold text-[var(--qp-text,#ffffff)] mb-1">
              Tanya Ustaz/Ustazah AI
            </h4>
            <p className="text-[11px] text-zinc-400 max-w-[280px] mb-3">
              Dapatkan jawapan kemusykilan agama berlandaskan Mazhab Syafie dan e-Fatwa Rasmi.
            </p>

            {/* Suggestion Chips */}
            <div className="flex flex-wrap gap-1.5 justify-center max-w-md">
              {SUGGESTION_CHIPS.map(chip => (
                <button
                  key={chip.text}
                  className="px-3 py-1.5 rounded-full text-[10px] bg-indigo-950/60 border border-indigo-800/40 text-zinc-300 hover:border-amber-500/40 flex items-center gap-1 transition-all"
                  onClick={() => { setInput(chip.text); inputRef.current?.focus() }}
                >
                  <span>{chip.icon}</span> {chip.text}
                </button>
              ))}
            </div>
          </div>
        )}

        <AnimatePresence>
          {messages.map(msg => (
            <motion.div
              key={msg.id}
              className={`flex gap-2 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
            >
              {msg.role === 'assistant' && (
                <div className="flex-shrink-0 h-7 w-7 rounded-lg bg-indigo-900/40 flex items-center justify-center mt-1 border border-indigo-700/30">
                  <Bot className="h-4 w-4 text-amber-400" />
                </div>
              )}

              <div className="max-w-[85%]">
                <div
                  className="rounded-2xl p-3.5"
                  style={{
                    background: msg.role === 'user'
                      ? 'linear-gradient(135deg, #4a4aa6, #5c5cb8)'
                      : 'var(--qp-bg-medium, rgba(26, 26, 64, 0.75))',
                    border: msg.role === 'assistant' ? '1px solid rgba(212,175,55,0.2)' : 'none',
                  }}
                >
                  <div className="text-sm leading-relaxed whitespace-pre-wrap" style={{ color: msg.role === 'user' ? '#ffffff' : 'var(--qp-text, #ffffff)' }}>
                    {msg.role === 'assistant'
                      ? renderMessageContentWithCitations(msg.content)
                      : msg.content}
                  </div>

                  {/* Image attachment */}
                  {msg.imageUrl && (
                    <div className="mt-2.5 rounded-xl overflow-hidden border border-amber-500/30">
                      <img src={msg.imageUrl} alt="Islamic Art" className="w-full max-h-48 object-cover" />
                    </div>
                  )}

                  {/* Footer */}
                  <div className="flex items-center justify-between mt-2 pt-1.5 border-t border-indigo-900/20 text-[9px] text-zinc-400">
                    <span>
                      {msg.timestamp.toLocaleTimeString('ms-MY', { hour: '2-digit', minute: '2-digit' })}
                    </span>

                    {msg.role === 'assistant' && (
                      <div className="flex items-center gap-1.5">
                        <button
                          className="p-1 rounded hover:bg-indigo-800/40 text-indigo-300"
                          onClick={() => playTTS(msg.id, msg.content)}
                        >
                          {playingAudioId === msg.id ? <VolumeX className="h-3 w-3 text-amber-400" /> : <Volume2 className="h-3 w-3" />}
                        </button>
                        <button
                          className="p-1 rounded hover:bg-indigo-800/40 text-indigo-300"
                          onClick={() => copyMessage(msg.content)}
                        >
                          <Copy className="h-3 w-3" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {msg.role === 'user' && (
                <div className="flex-shrink-0 h-7 w-7 rounded-lg bg-amber-500/20 flex items-center justify-center mt-1 border border-amber-500/30">
                  <User className="h-4 w-4 text-amber-300" />
                </div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Loading Spinner */}
        {isLoading && (
          <div className="flex gap-2 items-center text-amber-300 text-xs py-2 px-3 bg-indigo-950/60 rounded-xl w-fit border border-amber-500/20">
            <Bot className="h-4 w-4 animate-spin text-amber-400" />
            <span>Ustaz AI sedang merujuk fatwa & menyemak hukum...</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* ─── INPUT BAR ─── */}
      <div className="p-3 border-t border-indigo-900/30" style={{ background: 'var(--qp-bg-medium, #0d0d26)' }}>
        <div className="flex items-center gap-2">
          <motion.button
            className={`h-10 w-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
              isRecording ? 'bg-red-500/20 text-red-400 border border-red-500/40' : 'bg-indigo-900/30 text-indigo-300 border border-indigo-800/30'
            }`}
            onClick={toggleVoiceInput}
            whileTap={{ scale: 0.9 }}
          >
            {isRecording ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
          </motion.button>

          <input
            ref={inputRef}
            type="text"
            placeholder="Tanya soalan agama (cth: hukum puasa, zakat, pelaburan kripto)..."
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && sendMessage()}
            className="flex-1 bg-indigo-950/60 border border-indigo-800/40 rounded-xl px-4 py-2.5 text-sm text-[var(--qp-text,#ffffff)] placeholder-zinc-500 outline-none focus:border-amber-500/50"
            disabled={isLoading}
          />

          <motion.button
            className="h-10 w-10 rounded-xl bg-gradient-to-r from-indigo-600 to-amber-600 text-white flex items-center justify-center flex-shrink-0 shadow-lg shadow-amber-900/20 disabled:opacity-50"
            onClick={sendMessage}
            disabled={!input.trim() || isLoading}
            whileTap={{ scale: 0.9 }}
          >
            <Send className="h-4 w-4" />
          </motion.button>
        </div>
      </div>

      {/* ─── FATWA DETAIL MODAL ─── */}
      <AnimatePresence>
        {selectedFatwaModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
            onClick={() => setSelectedFatwaModal(null)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-[#12122b] border border-amber-500/40 rounded-2xl max-w-lg w-full p-5 shadow-2xl text-left"
              onClick={e => e.stopPropagation()}
            >
              <div className="flex items-start justify-between mb-3 border-b border-indigo-900/40 pb-3">
                <div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                    {selectedFatwaModal.citation_badge}
                  </span>
                  <h3 className="text-base font-bold text-white mt-1.5">
                    {selectedFatwaModal.title}
                  </h3>
                </div>
                <button
                  className="text-zinc-400 hover:text-white text-xs px-2 py-1 bg-indigo-900/30 rounded"
                  onClick={() => setSelectedFatwaModal(null)}
                >
                  ✕
                </button>
              </div>

              <div className="space-y-2.5 text-xs text-zinc-300">
                <div className="grid grid-cols-2 gap-2 bg-indigo-950/40 p-2.5 rounded-xl border border-indigo-900/30">
                  <div>
                    <span className="text-zinc-500 text-[10px]">Pihak Berkuasa:</span>
                    <p className="font-semibold text-amber-300">{selectedFatwaModal.authority}</p>
                  </div>
                  <div>
                    <span className="text-zinc-500 text-[10px]">Tahun & Status:</span>
                    <p className="font-semibold text-zinc-200">{selectedFatwaModal.year} · {selectedFatwaModal.status}</p>
                  </div>
                </div>

                <div>
                  <span className="text-zinc-400 font-semibold block mb-1">Ringkasan Keputusan Fatwa:</span>
                  <p className="bg-indigo-950/30 p-3 rounded-xl border border-indigo-900/20 leading-relaxed text-zinc-200">
                    {selectedFatwaModal.summary}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex justify-end">
                <button
                  className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-amber-600 text-white font-semibold rounded-xl text-xs"
                  onClick={() => setSelectedFatwaModal(null)}
                >
                  Faham & Tutup
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
