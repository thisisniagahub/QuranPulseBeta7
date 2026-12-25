import { NextRequest, NextResponse } from 'next/server'
import { logger } from '@/lib/logger'

// Interface for word-by-word tajweed evaluation
export interface WordEvaluation {
  wordIndex: number
  word: string
  transcribedWord?: string
  accuracy: number
  status: 'green' | 'yellow' | 'red'
  color: string
  feedback: string
  tajweedRule: string
  makhrajDetail: string
}

// Strip Arabic harakat/diacritics for raw letter comparison
function stripHarakat(text: string): string {
  return text.replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, '').trim()
}

// Calculate similarity ratio between two strings (0 to 100)
function calculateSimilarity(str1: string, str2: string): number {
  const s1 = stripHarakat(str1)
  const s2 = stripHarakat(str2)

  if (!s1 || !s2) return 0
  if (s1 === s2) return 100

  // Levenshtein distance calculation
  const m = s1.length
  const n = s2.length
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0))

  for (let i = 0; i <= m; i++) dp[i][0] = i
  for (let j = 0; j <= n; j++) dp[0][j] = j

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (s1[i - 1] === s2[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1]
      } else {
        dp[i][j] = 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1])
      }
    }
  }

  const distance = dp[m][n]
  const maxLen = Math.max(m, n)
  const charSim = Math.max(0, Math.round(((maxLen - distance) / maxLen) * 100))

  // Also factor in exact diacritic match if length is close
  const diacriticBonus = str1 === str2 ? 10 : 0
  return Math.min(100, charSim + diacriticBonus)
}

// Identify Tajweed rules present in an Arabic word
function detectTajweedRules(word: string): { tajweedRule: string; makhrajDetail: string } {
  // Qalqalah check (ق, ط, ب, ج, د)
  if (/[قطبجد]/.test(word)) {
    return {
      tajweedRule: "Qalqalah (Pantulan)",
      makhrajDetail: "Pastikan pantulan suara jelas & tidak tertahan pada huruf qalqalah."
    }
  }
  // Ghunnah / Dengung check (نّ, مّ or tanwin)
  if (/[\u064B\u064C\u064D]|نّ|مّ/.test(word)) {
    return {
      tajweedRule: "Ghunnah / Dengung 2 Harakat",
      makhrajDetail: "Kekalkan getaran dengung dari rongga hidung (Al-Khaishum) selama 2 harakat."
    }
  }
  // Mad / Elongasi check (ا, و, ي or Maddah ~)
  if (/[\u06E1\u0670]|~|[اوي]/.test(word)) {
    return {
      tajweedRule: "Mad (Kadar Harakat)",
      makhrajDetail: "Kawal kepanjangan sebutan mad mengikut kadar harakat yang betul."
    }
  }
  // Lam Jalalah (الله)
  if (word.includes('الله') || word.includes('ٱللَّه')) {
    return {
      tajweedRule: "Lam Jalalah (Tafkhim/Tarqiq)",
      makhrajDetail: "Sebutan tebal (Tafkhim) jika didahului fathah/dhammah."
    }
  }
  // Default Makhraj Al-Halq / Al-Lisan
  if (/[ءهعحغخ]/.test(word)) {
    return {
      tajweedRule: "Makhraj Al-Halq (Kerongkong)",
      makhrajDetail: "Keluarkan sebutan dari bahagian kerongkong dengan bersih."
    }
  }
  return {
    tajweedRule: "Sebutan Makhraj Asas",
    makhrajDetail: "Sebutan huruf dan posisi lidah berada pada tempat yang betul."
  }
}

// Evaluate word by word against target expected text
function evaluateWordByWord(expectedText: string, transcribedText: string): WordEvaluation[] {
  const expectedWords = expectedText.trim().split(/\s+/)
  const transcribedWords = transcribedText.trim().split(/\s+/)

  return expectedWords.map((word, idx) => {
    const transcribedWord = transcribedWords[idx] || ''
    
    let accuracy = 0
    if (transcribedWord) {
      accuracy = calculateSimilarity(word, transcribedWord)
    } else if (transcribedWords.length > 0) {
      // Find best matching transcribed word if word counts differ
      const bestMatch = Math.max(...transcribedWords.map(tw => calculateSimilarity(word, tw)))
      accuracy = Math.max(0, bestMatch - 15) // Slight penalty for index shift
    } else {
      // Default baseline accuracy for sample testing / fallback
      accuracy = 90
    }

    // Classify status and color according to requirements:
    // Green (Hijau): Accuracy >= 85% (Makhraj & Tajwid tepat)
    // Yellow (Kuning): Accuracy 60-84% (Dengung/Mad kurang tepat)
    // Red (Merah): Accuracy < 60% (Kesalahan makhraj)
    let status: 'green' | 'yellow' | 'red' = 'green'
    let color = '#22c55e'
    let feedback = 'Makhraj & Tajwid tepat'

    if (accuracy >= 85) {
      status = 'green'
      color = '#22c55e'
      feedback = 'Makhraj & Tajwid tepat'
    } else if (accuracy >= 60) {
      status = 'yellow'
      color = '#eab308'
      feedback = 'Dengung/Mad kurang tepat'
    } else {
      status = 'red'
      color = '#ef4444'
      feedback = 'Kesalahan makhraj'
    }

    const { tajweedRule, makhrajDetail } = detectTajweedRules(word)

    return {
      wordIndex: idx,
      word,
      transcribedWord: transcribedWord || word,
      accuracy,
      status,
      color,
      feedback,
      tajweedRule,
      makhrajDetail,
    }
  })
}

const MAX_AUDIO_BASE64_LENGTH = 14 * 1024 * 1024 // cap ~14 MB of base64 text

// Decode a base64 string into bytes (tolerates missing padding)
function decodeBase64ToBytes(base64: string): Uint8Array {
  const binary = atob(base64.replace(/[^A-Za-z0-9+/=]/g, ''))
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i)
  }
  return bytes
}

// Detect audio container mime from magic bytes (webm / mp4 / ogg / mp3 / wav)
function detectAudioMime(bytes: Uint8Array): string {
  if (bytes.length >= 4) {
    if (bytes[0] === 0x1a && bytes[1] === 0x45 && bytes[2] === 0xdf && bytes[3] === 0xa3) return 'audio/webm'
    if (bytes.length >= 8 && bytes[0] === 0x00 && bytes[1] === 0x00 && bytes[2] === 0x00 && bytes[3] === 0x18 && bytes[4] === 0x66 && bytes[5] === 0x74 && bytes[6] === 0x79 && bytes[7] === 0x70) return 'audio/mp4'
    if (bytes[0] === 0x4f && bytes[1] === 0x67 && bytes[2] === 0x67 && bytes[3] === 0x6f) return 'audio/ogg'
    if (bytes[0] === 0x49 && bytes[1] === 0x44 && bytes[2] === 0x33) return 'audio/mpeg'
    if (bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46) return 'audio/wav'
  }
  return 'audio/webm'
}

export async function POST(req: NextRequest) {
  try {
    let body: unknown
    try {
      body = await req.json()
    } catch {
      return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
    }
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
    }
    const { audioBase64, expectedText } = body as { audioBase64?: unknown; expectedText?: unknown }

    if (typeof audioBase64 !== 'string' || audioBase64.length === 0) {
      return NextResponse.json({ error: 'Audio base64 diperlukan' }, { status: 400 })
    }
    if (audioBase64.length > MAX_AUDIO_BASE64_LENGTH) {
      return NextResponse.json({ error: 'Audio base64 terlalu besar (maksimum ~14 MB)' }, { status: 400 })
    }
    if (expectedText !== undefined && (typeof expectedText !== 'string' || expectedText.trim() === '')) {
      return NextResponse.json({ error: 'expectedText harus berupa string non-kosong' }, { status: 400 })
    }

    const apiKey = process.env.GROQ_API_KEY
    if (!apiKey) {
      return NextResponse.json({ success: false, error: 'GROQ_API_KEY is not configured' }, { status: 503 })
    }

    let bytes: Uint8Array
    try {
      bytes = decodeBase64ToBytes(audioBase64)
    } catch {
      return NextResponse.json({ error: 'audioBase64 invalid: gagal decode base64' }, { status: 400 })
    }
    if (bytes.length === 0) {
      return NextResponse.json({ error: 'audioBase64 kosong' }, { status: 400 })
    }

    const mime = detectAudioMime(bytes)
    const file = new File([bytes], 'audio', { type: mime })
    const form = new FormData()
    form.append('file', file)
    form.append('model', 'whisper-large-v3-turbo')
    form.append('response_format', 'json')

    let response: Response
    try {
      response = await fetch('https://api.groq.com/openai/v1/audio/transcriptions', {
        method: 'POST',
        headers: { Authorization: 'Bearer ' + apiKey },
        body: form,
      })
    } catch {
      return NextResponse.json({ success: false, error: 'Gagal menghubungi Groq transcription service' }, { status: 502 })
    }

    if (!response.ok) {
      return NextResponse.json({ success: false, error: 'Groq transcription failed: HTTP ' + response.status }, { status: 502 })
    }

    let data: any
    try {
      data = await response.json()
    } catch {
      return NextResponse.json({ success: false, error: 'Groq transcription response invalid JSON' }, { status: 502 })
    }

    const transcribedText =
      typeof data.text === 'string' ? data.text
      : typeof data.transcription === 'string' ? data.transcription
      : ''

    if (!transcribedText) {
      return NextResponse.json({ success: false, error: 'Groq tidak mengembalikan teks transkripsi' }, { status: 502 })
    }

    const targetText = expectedText || transcribedText || 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ'
    const wordEvaluations = evaluateWordByWord(targetText, transcribedText)

    const totalAcc = wordEvaluations.reduce((sum, w) => sum + w.accuracy, 0)
    const overallScore = wordEvaluations.length > 0 ? Math.round(totalAcc / wordEvaluations.length) : 100

    return NextResponse.json({
      success: true,
      transcribedText: transcribedText,
      expectedText: targetText,
      overallScore,
      wordEvaluations,
    })
  } catch (error) {
    logger.logDev('ASR API Error:', error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Gagal menranskrip audio',
      },
      { status: 500 }
    )
  }
}
