import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const words = JSON.parse(readFileSync(join(root, 'data/words.json'), 'utf8'))

// From Jonathan Waller's lists, through OpenJLPT.
const N5 = ['煩い', '丸い', '青い', '赤い', '暖かい', '厚い', '薄い', '黄色い', '黒い', '白い', '涼しい', '温い', '太い', '欲しい', '細い']
const N4 = ['硬い', '柔らかい', '浅い', '美しい', '上手い', '可笑しい', '厳しい', '細かい', '下がる', '寂しい', '凄い', '素晴らしい', '正しい', '苦い', '恥ずかしい', '酷い', '深い', '降り出す', '珍しい', '宜しい']

// The entries that pass the rule of jlpt-words.mjs.
const NA_N5 = ['嫌だ', '色々だ', '結構だ', '大丈夫だ', '大好きだ', '大変だ', '真っ直ぐだ']
const NA_N4 = ['急だ', '盛んだ', '確かだ', '駄目だ', '丁寧だ', '無理だ']
const SURU_N4 = ['怪我', '喧嘩', 'びっくり', 'はっきり']

describe('the JLPT Level of verbs, い-adjectives (issue #182), な-adjectives (issue #184) and する verbs (issue #185)', () => {
  it.each([['n5', N5], ['n4', N4], ['n5', NA_N5], ['n4', NA_N4], ['n4', SURU_N4]])('gives the %s Words of the list their level', (level, keys) => {
    // The level filter reads the tag, the Dictionary reads `level`.
    expect(keys.filter((key) => words[key]?.level?.toLowerCase() !== level || !words[key].tags.includes(level))).toEqual([])
  })
})
