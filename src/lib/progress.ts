import type { ActivityId, JapalearnProfile, PracticeStat, UnlockStatus } from '../types'

export const HISTORY_LIMIT = 25
export const MASTERY_ATTEMPTS = 5
export const MASTERY_ACCURACY = 0.8

export function accuracy(stat?: PracticeStat): number {
  if (!stat || stat.attempts === 0) return 0
  const sample = stat.history.length ? stat.history : []
  return sample.length
    ? sample.filter(Boolean).length / sample.length
    : stat.correct / stat.attempts
}

export function isMastered(stat?: PracticeStat): boolean {
  return Boolean(stat && stat.attempts >= MASTERY_ATTEMPTS && accuracy(stat) >= MASTERY_ACCURACY)
}

export function masteredCount(
  stats: Record<string, PracticeStat>,
  characters: string[],
): number {
  return characters.filter((char) => isMastered(stats[char])).length
}

export function recordAttempt(stat: PracticeStat | undefined, correct: boolean): PracticeStat {
  const previous = stat ?? { attempts: 0, correct: 0, history: [] }
  return {
    attempts: previous.attempts + 1,
    correct: previous.correct + (correct ? 1 : 0),
    history: [...previous.history, correct].slice(-HISTORY_LIMIT),
    lastSeen: new Date().toISOString(),
  }
}

const REQUIREMENTS: Record<ActivityId, number> = {
  learn: 10,
  builder: 20,
  quiz: 30,
  creator: 46,
}

export function unlockStatus(activity: ActivityId, hiraganaMastered: number): UnlockStatus {
  const required = REQUIREMENTS[activity]
  return {
    unlocked: hiraganaMastered >= required,
    required,
    current: hiraganaMastered,
  }
}

export function addPracticeReward(profile: JapalearnProfile, xp: number): JapalearnProfile {
  const today = new Date().toISOString().slice(0, 10)
  const yesterday = new Date(Date.now() - 86_400_000).toISOString().slice(0, 10)
  let streak = profile.streak

  if (profile.lastPracticeDate !== today) {
    streak = profile.lastPracticeDate === yesterday ? profile.streak + 1 : 1
  }

  return { ...profile, xp: profile.xp + xp, streak, lastPracticeDate: today }
}

export function availableLessonCount(hiraganaMastered: number, total: number): number {
  if (hiraganaMastered < 10) return 0
  if (hiraganaMastered >= 46) return total
  return Math.min(total, 6 + Math.floor((hiraganaMastered - 10) / 5) * 3)
}
