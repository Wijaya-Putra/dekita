import { buildReadingData } from '@/features/how-do-i-say/readingData'

// Built once at build time; "How do I say…?" fetches it when the learner asks for a sentence.
export const dynamic = 'force-static'

export function GET() {
  return Response.json(buildReadingData())
}
