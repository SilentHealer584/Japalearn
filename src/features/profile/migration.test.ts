import { describe, expect, it } from 'vitest'
import { INITIAL_LESSONS } from '../../data/lessons'
import type { JapalearnState } from '../../types'
import { migrateImport } from './AppContext'

const state: JapalearnState = {
  version: 1,
  profiles: {},
  lessons: INITIAL_LESSONS,
  activeProfileId: null,
}

describe('backup migration', () => {
  it('imports Kana Master progress into a profile', () => {
    const migrated = migrateImport({
      あ: { attempts: 5, correct: 4, history: [true, true, true, true, false] },
    }, state)
    const profile = migrated.profiles[migrated.activeProfileId!]
    expect(profile.name).toBe('Imported learner')
    expect(profile.kanaStats['あ'].attempts).toBe(5)
  })

  it('imports Lingo Match users and word statistics', () => {
    const migrated = migrateImport({
      users: {
        Mina: {
          xp: 120,
          streak: 3,
          activeLessonIds: [1, 2],
          wordStats: { 1: { attempts: 5, correct: 4, history: [true, true, true, true, false] } },
        },
      },
      lessons: [],
    }, state)
    const profile = Object.values(migrated.profiles)[0]
    expect(profile.name).toBe('Mina')
    expect(profile.xp).toBe(120)
    expect(profile.wordStats[1].correct).toBe(4)
  })

  it('rejects unknown backup data', () => {
    expect(() => migrateImport({ hello: 'world' }, state)).toThrow(/not recognized/)
  })
})
