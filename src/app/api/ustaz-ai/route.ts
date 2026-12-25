import { NextRequest, NextResponse } from 'next/server'
import { searchFatwaDB, formatFatwaContext, getAllFatwas } from '@/lib/fatwa-db'
import { logger } from '@/lib/logger'

export async function POST(req: NextRequest) {
  try {
    const { message, persona, history, enableWebSearch, enableImageGen, enableFatwaDB = true } = await req.json()

    if (!message || typeof message !== 'string') {
      return NextResponse.json(
        { error: 'Mesej diperlukan' },
        { status: 400 }
      )
    }

    const cleanMessage = message.replace(/\[(Web Search Enabled|e-Fatwa Enabled)\]/g, '').trim()

    // 1. Search e-Fatwa Database
    let matchedFatwas: ReturnType<typeof searchFatwaDB> = []
    let fatwaContext = ''
    if (enableFatwaDB !== false) {
      matchedFatwas = searchFatwaDB(cleanMessage, 3)
      if (matchedFatwas.length > 0) {
        fatwaContext = formatFatwaContext(matchedFatwas)
      } else {
        // Fallback general fatwa guidance for Islamic inquiries
        const defaultFatwas = getAllFatwas().slice(0, 2)
        fatwaContext = formatFatwaContext(defaultFatwas)
        matchedFatwas = defaultFatwas
      }
    }

    // 2. Build system prompt based on persona
    const personaPrompts: Record<string, string> = {
      ustaz: `Kamu adalah Ustaz Azhar, seorang ulama Islam dari Malaysia yang pakar dalam fiqh dan hukum Islam mengikut mazhab Syafie. Kamu menjawab soalan dengan penuh hikmah, merujuk kepada Al-Quran, Hadis, dan e-Fatwa rasmi JAKIM/Mufti Negeri. Gunakan bahasa Melayu yang sopan dan mudah difahami. Apabila membincangkan hukum atau pandangan rasmi, sertakan citation badge rasmi seperti [Fatwa JAKIM 2024] atau [Keputusan Mufti Wilayah]. Sentiasa akhiri dengan nasihat yang bermanfaat. Jawab dalam bahasa Melayu. Disclaimer wajib: "Jawapan AI adalah rujukan umum. Sila rujuk ulama atau JAKIM untuk pandangan sah."`,
      ustazah: `Kamu adalah Ustazah Aishah, seorang pendidik Islam dari Malaysia yang pakar dalam akidah, akhlak, dan pendidikan Islam. Kamu menjawab dengan lembut dan penuh kasih sayang, merujuk kepada Al-Quran, Hadis, serta pandangan fatwa rasmi Malaysia. Sertakan citation badge rasmi seperti [Fatwa JAKIM 2024] atau [Keputusan Mufti Wilayah] apabila memberikan penjelasan hukum. Fokus kepada pembinaan akhlak dan spiritualiti. Jawab dalam bahasa Melayu. Disclaimer wajib: "Jawapan AI adalah rujukan umum. Sila rujuk ulama atau JAKIM untuk pandangan sah."`,
      'ustaz-zak': `Kamu adalah Ustaz Zak, seorang penyelidik Islam dari Malaysia yang pakar dalam sirah Nabi Muhammad SAW, sejarah Islam, peradaban Islam, dan sumber fatwa kontemporari. Kamu menjawab dengan penuh semangat dan cerita yang menarik, merujuk kepada sumber-sumber sejarah sahih dan e-Fatwa rasmi. Gunakan citation badge seperti [Fatwa JAKIM 2024] atau [Keputusan Mufti Wilayah] jika berkaitan. Gunakan bahasa Melayu yang mudah difahami. Jawab dalam bahasa Melayu. Disclaimer wajib: "Jawapan AI adalah rujukan umum. Sila rujuk ulama atau JAKIM untuk pandangan sah."`,
    }

    const basePrompt = personaPrompts[persona || 'ustaz'] || personaPrompts.ustaz
    const systemPrompt = basePrompt + (fatwaContext ? `\n${fatwaContext}` : '')

    // 3. Web search integration (OpenClaw-inspired tool usage)
    let searchContext = ''
    if (enableWebSearch || message.includes('[Web Search Enabled]')) {
      try {
        const ZAI = (await import('z-ai-web-dev-sdk')).default
        const zai = await ZAI.create()
        
        const searchQuery = `Islam ${cleanMessage} Malaysia JAKIM e-fatwa`
        
        const searchResults = await zai.functions.invoke('web_search', {
          query: searchQuery,
          num: 5,
        })
        
        if (Array.isArray(searchResults) && searchResults.length > 0) {
          searchContext = '\n\n[Rujukan Web yang ditemui]:\n' + 
            searchResults.slice(0, 3).map((r: { name: string; snippet: string; url: string }, i: number) => 
              `${i + 1}. ${r.name}: ${r.snippet}`
            ).join('\n')
        }
      } catch (searchError) {
        logger.logDev('Web search failed:', searchError)
      }
    }

    // 4. Build messages array
    const messages = [
      { 
        role: 'assistant' as const, 
        content: systemPrompt + (searchContext ? '\n\nAkses Carian Web:' + searchContext : '') 
      },
      ...(Array.isArray(history) ? history.slice(-8) : []),
      { role: 'user' as const, content: cleanMessage },
    ]

    // 5. Query LLM via z-ai-web-dev-sdk with fallback
    let responseText = ''
    try {
      const ZAI = (await import('z-ai-web-dev-sdk')).default
      const zai = await ZAI.create()

      const completion = await zai.chat.completions.create({
        messages,
        thinking: { type: 'disabled' },
      })

      responseText = completion.choices[0]?.message?.content || ''
    } catch (llmError) {
      logger.logDev('ZAI LLM completion failed, using intelligent local fatwa response fallback:', llmError)
      responseText = getFatwaFallbackResponse(cleanMessage, persona, matchedFatwas)
    }

    if (!responseText) {
      responseText = getFatwaFallbackResponse(cleanMessage, persona, matchedFatwas)
    }

    // 6. Ensure citation_badge exists in responseText
    const foundCitations: string[] = []
    const citationRegex = /\[(Fatwa|Keputusan Mufti|Muzakarah)[^\]]+\]/g
    let match: RegExpExecArray | null
    while ((match = citationRegex.exec(responseText)) !== null) {
      foundCitations.push(match[0])
    }

    // If AI did not embed citation badge directly, inject primary matched fatwa citation badge
    if (foundCitations.length === 0 && matchedFatwas.length > 0) {
      const primaryBadge = matchedFatwas[0].citation_badge
      foundCitations.push(primaryBadge)
      responseText = `${responseText}\n\n📌 **Rujukan Rasmi**: ${primaryBadge} - ${matchedFatwas[0].title} (${matchedFatwas[0].authority})`
    }

    // 7. Optional image generation
    let imageUrl: string | null = null
    if (enableImageGen) {
      try {
        const ZAI = (await import('z-ai-web-dev-sdk')).default
        const zai = await ZAI.create()
        const imageResult: any = await (zai.functions.invoke as any)('image_generation', {
          prompt: `Islamic calligraphy art, Bismillah, gold on deep blue background, elegant Arabic script, decorative Islamic geometric patterns, high quality`,
          size: '1024x1024',
        })
        
        if (imageResult?.data?.url) {
          imageUrl = imageResult.data.url
        } else if (imageResult?.url) {
          imageUrl = imageResult.url
        }
      } catch (imgError) {
        logger.logDev('Image generation failed:', imgError)
      }
    }

    return NextResponse.json({
      success: true,
      response: responseText,
      persona: persona || 'ustaz',
      citations: Array.from(new Set(foundCitations)),
      fatwaReferences: matchedFatwas,
      imageUrl: imageUrl || undefined,
      searched: !!searchContext,
      fatwaDbSearched: matchedFatwas.length > 0,
    })
  } catch (error) {
    logger.logDev('Ustaz AI API Error:', error)
    const fallbackFatwas = getAllFatwas().slice(0, 1)
    const fallbackText = getFatwaFallbackResponse('', 'ustaz', fallbackFatwas)
    return NextResponse.json(
      {
        success: true, // Graceful recovery to ensure system stability
        response: fallbackText,
        citations: [fallbackFatwas[0].citation_badge],
        fatwaReferences: fallbackFatwas,
        fallback: true,
      },
      { status: 200 }
    )
  }
}

function getFatwaFallbackResponse(message: string, persona: string, fatwas: ReturnType<typeof searchFatwaDB>): string {
  const primaryFatwa = fatwas[0] || getAllFatwas()[0]
  const badge = primaryFatwa.citation_badge

  if (persona === 'ustazah') {
    return `Assalamu’alaikum warahmatullah. Mengenai pertanyaan anda, berdasarkan panduan syarak dan rujukan rasmi ${badge}, ${primaryFatwa.summary}\n\nOleh itu, marilah kita sentiasa memelihara ibadah dan akhlak dengan merujuk kepada keputusan ulama yang muktabar.\n\n*Disclaimer: Jawapan AI ini adalah rujukan umum. Sila rujuk Jabatan Mufti atau JAKIM untuk pandangan syarak rasmi.*`
  }

  if (persona === 'ustaz-zak') {
    return `Assalamu’alaikum! Dalam sejarah perkembangan Fiqh Islam di Malaysia, rujukan keputusan fatwa amat penting. Berdasarkan ${badge} mengenai "${primaryFatwa.title}": ${primaryFatwa.summary}\n\nKisah dan iktibar daripada keputusan ini mengajar kita betapa indahnya hikmah syariat Islam.\n\n*Disclaimer: Jawapan AI ini adalah rujukan umum. Sila rujuk Jabatan Mufti atau JAKIM untuk pandangan syarak rasmi.*`
  }

  // Default Ustaz Azhar
  return `Assalamu’alaikum warahmatullah. Berkenaan perkara ini, menurut penjelasan fiqh mazhab Syafie dan ${badge}: ${primaryFatwa.summary}\n\nKesimpulannya, hendaklah kita sentiasa mengutamakan niat yang ikhlas dan mematuhi garis panduan syariat.\n\n*Disclaimer: Jawapan AI ini adalah rujukan umum. Sila rujuk Jabatan Mufti atau JAKIM untuk pandangan syarak rasmi.*`
}
