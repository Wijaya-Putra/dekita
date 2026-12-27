import { buildRealSentences } from '@/features/how-do-i-say/englishData'

// Built once at build time; "How do I say…?" fetches it when the learner asks for a sentence.
export const dynamic = 'force-static'

export function GET() {
  return Response.json(buildRealSentences())
}
