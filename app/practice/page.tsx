import { PracticePage } from '@/features/practice/PracticePage'
import { pageMetadata } from '@/lib/site'

export const metadata = pageMetadata({
  title: 'Practise Japanese conjugation, Particles and JLPT questions',
  description: 'Choose Conjugation, Meaning Quiz, Particles, JLPT Drill or Say It, then the Forms and the JLPT Level. Type your answer or pick one of 4 choices.',
  path: '/practice',
})

export default function Page() {
  return <PracticePage />
}
