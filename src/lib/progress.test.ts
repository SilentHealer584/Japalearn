import { describe, expect, it } from 'vitest'
import {
  accuracy,
  availableLessonCount,
  isMastered,
  recordAttempt,
  unlockStatus,
} from './progress'

describe('mastery and gates', () => {
  it('requires five attempts and eighty percent accuracy', () => {
    const strong = { attempts: 5, correct: 4, history: [true, true, true, true, false] }
    expect(accuracy(strong)).toBe(0.8)
    expect(isMastered(strong)).toBe(true)
    expect(isMastered({ ...strong, attempts: 4 })).toBe(false)
    expect(isMastered({ attempts: 5, correct: 3, history: [true, true, true, false, false] })).toBe(false)
  })

  it('records a bounded recent history', () => {
    let stat = undefined
    for (let index = 0; index < 30; index += 1) stat = recordAttempt(stat, index % 2 === 0)
    expect(stat?.attempts).toBe(30)
    expect(stat?.history).toHaveLength(25)
  })

  it('unlocks each activity at its milestone', () => {
    expect(unlockStatus('learn', 9).unlocked).toBe(false)
    expect(unlockStatus('learn', 10).unlocked).toBe(true)
    expect(unlockStatus('builder', 20).unlocked).toBe(true)
    expect(unlockStatus('quiz', 29).unlocked).toBe(false)
    expect(unlockStatus('creator', 46).unlocked).toBe(true)
  })

  it('expands the lesson deck as kana mastery grows', () => {
    expect(availableLessonCount(9, 24)).toBe(0)
    expect(availableLessonCount(10, 24)).toBe(6)
    expect(availableLessonCount(20, 24)).toBe(12)
    expect(availableLessonCount(46, 24)).toBe(24)
  })
})
