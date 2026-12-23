import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import rulesData from '@/data/rules.json'
import { FORM_FAMILIES, GROUP_LABELS } from '@/engine'
import { formFromSlug, guideFromSlug } from './guideData'
import { howItWorks } from './howItWorks'

describe('"How it works" (issue #205)', () => {
  it.each([
    ['godan', '', '/forms/verb-groups#godan'],
    ['iru', '', '/forms/verb-groups#ichidan'],
    ['kuru', '', '/forms/verb-groups#irregular'],
    ['zuru', '', '/forms/verb-groups#special'],
    ['na-adjective', '', '/forms/adjectives#na-adjectives'],
    ['ii', '', '/forms/adjectives#look-alikes'],
    ['i-adjective', 'other', '/forms/adjectives#endings'],
    ['godan', 'other', '/forms/form-map'],
    ['godan', 'causative passive', '/forms/causative-passive'],
    ['godan', 'keigo', '/forms/sonkeigo'],
  ])('%s, family "%s" → %s', (group, family, href) => expect(howItWorks(group, family)).toBe(href))

  it.each([...new Set([...Object.keys(rulesData), ...Object.keys(GROUP_LABELS)])])('opens a page, and a part that is in it, for every Form Family of the Verb Group %s', (group) => {
    for (const { key } of FORM_FAMILIES) {
      const [slug, id] = howItWorks(group, key).replace('/forms/', '').split('#')
      expect(guideFromSlug(slug) ?? formFromSlug(slug), `${group} ${key}: ${slug}`).toBeTruthy()
      if (id) expect(readFileSync(join('content/guide', `${slug}.mdx`), 'utf8'), `${group} ${key}`).toContain(`id="${id}"`)
    }
  })
})
