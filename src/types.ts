export type KanaType = 'hiragana' | 'katakana'

export interface KanaCharacter {
  char: string
  romaji: string
  type: KanaType
}

export interface PracticeStat {
  attempts: number
  correct: number
  history: boolean[]
  lastSeen?: string
}

export interface LessonItem {
  id: number
  display: string
  japanese: string
  meaning: string
  example: string
  exampleMeaning: string
  group: string
}

export interface JapalearnProfile {
  id: string
  name: string
  xp: number
  streak: number
  lastPracticeDate: string
  joinedDate: string
  kanaStats: Record<string, PracticeStat>
  wordStats: Record<number, PracticeStat>
  activeLessonIds: number[]
}

export interface JapalearnState {
  version: 1
  profiles: Record<string, JapalearnProfile>
  lessons: LessonItem[]
  activeProfileId: string | null
}

export type ActivityId = 'learn' | 'builder' | 'quiz' | 'creator'

export interface UnlockStatus {
  unlocked: boolean
  required: number
  current: number
}
