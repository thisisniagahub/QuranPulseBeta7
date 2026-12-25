import fatwaData from './fatwa-db.json'

export interface FatwaItem {
  id: string
  title: string
  category: string
  authority: string
  year: number
  summary: string
  citation_badge: string
  status: string
  keywords: string[]
}

const FATWA_DATABASE: FatwaItem[] = fatwaData as FatwaItem[]

/**
 * Searches fatwa database using keyword scoring and relevancy matching
 */
export function searchFatwaDB(query: string, limit = 3): FatwaItem[] {
  if (!query || typeof query !== 'string') return []

  const cleanQuery = query.toLowerCase().trim()
  const queryTokens = cleanQuery.split(/\s+/).filter(t => t.length > 2)

  if (queryTokens.length === 0) return []

  const scored = FATWA_DATABASE.map(fatwa => {
    let score = 0

    // Title match
    const titleLower = fatwa.title.toLowerCase()
    queryTokens.forEach(token => {
      if (titleLower.includes(token)) score += 5
    })

    // Keywords match
    fatwa.keywords.forEach(kw => {
      queryTokens.forEach(token => {
        if (kw.toLowerCase().includes(token) || token.includes(kw.toLowerCase())) {
          score += 4
        }
      })
    })

    // Summary match
    const summaryLower = fatwa.summary.toLowerCase()
    queryTokens.forEach(token => {
      if (summaryLower.includes(token)) score += 2
    })

    // Category match
    if (queryTokens.some(token => fatwa.category.toLowerCase().includes(token))) {
      score += 3
    }

    return { fatwa, score }
  })

  return scored
    .filter(item => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(item => item.fatwa)
}

/**
 * Returns all fatwas in database
 */
export function getAllFatwas(): FatwaItem[] {
  return FATWA_DATABASE
}

/**
 * Formats fatwa search results for injection into LLM context prompt
 */
export function formatFatwaContext(fatwas: FatwaItem[]): string {
  if (!fatwas || fatwas.length === 0) return ''

  return '\n\n[Rujukan e-Fatwa Rasmi JAKIM & Mufti Negeri]:\n' +
    fatwas.map((f, i) =>
      `${i + 1}. Tajuk: "${f.title}" (${f.authority}, ${f.year})\n` +
      `   Citation Badge: ${f.citation_badge}\n` +
      `   Ringkasan: ${f.summary}\n` +
      `   Status: ${f.status}`
    ).join('\n\n') +
    `\n\n[Arahan Wajib Citation]: Apabila anda memberi penjelasan yang berkaitan dengan fatwa di atas, anda WAJIB memasukkan citation badge rasmi tepat seperti ${fatwas[0]?.citation_badge || '[Fatwa JAKIM 2024]'} di dalam teks jawapan anda.`
}
