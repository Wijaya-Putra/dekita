import { PracticeApp } from '@/features/practice/PracticeApp'
import { pageMetadata } from '@/lib/site'

export const metadata = pageMetadata({
  title: 'Practise Japanese conjugation, Particles and JLPT questions | Dekita',
  description: 'Choose Conjugation, Meaning Quiz, Particles or JLPT Drill, then the Forms and the JLPT Level. Type your answer or pick one of 4 choices.',
  path: '/practice',
})

export default function PracticePage() {
  return <PracticeApp />
}
