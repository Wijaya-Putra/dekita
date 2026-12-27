import { JLPT_LEVELS } from '@/engine'
import { loadSayItLevel } from '@/features/practice/sayItContent'
import { countSayItPatterns } from '@/features/practice/sayItPatterns'

// Built once at build time, from the questions that a session can ask.
export const dynamic = 'force-static'

export async function GET() {
  return Response.json(countSayItPatterns((await Promise.all(JLPT_LEVELS.map(loadSayItLevel))).flat()))
}
