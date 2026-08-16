/* oxlint-disable react/only-export-components */
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { INITIAL_LESSONS } from '../../data/lessons'
import { addPracticeReward, recordAttempt } from '../../lib/progress'
import type { JapalearnProfile, JapalearnState, LessonItem, PracticeStat } from '../../types'

const STORAGE_KEY = 'japalearn:state:v1'

const emptyState: JapalearnState = {
  version: 1,
  profiles: {},
  lessons: INITIAL_LESSONS,
  activeProfileId: null,
}

interface AppContextValue {
  state: JapalearnState
  profile: JapalearnProfile | null
  createProfile: (name: string) => void
  selectProfile: (id: string | null) => void
  deleteProfile: () => void
  recordKana: (char: string, correct: boolean) => void
  recordWord: (id: number, correct: boolean) => void
  toggleLesson: (id: number) => void
  addLesson: (lesson: Omit<LessonItem, 'id'>) => void
  exportData: () => void
  importData: (raw: unknown) => string
  resetProfile: () => void
}

const AppContext = createContext<AppContextValue | null>(null)

function loadState(): JapalearnState {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (!saved) return emptyState
    const parsed = JSON.parse(saved) as JapalearnState
    return parsed.version === 1 ? parsed : emptyState
  } catch {
    return emptyState
  }
}

function newProfile(name: string): JapalearnProfile {
  const id = crypto.randomUUID()
  return {
    id,
    name: name.trim(),
    xp: 0,
    streak: 0,
    lastPracticeDate: '',
    joinedDate: new Date().toISOString(),
    kanaStats: {},
    wordStats: {},
    activeLessonIds: INITIAL_LESSONS.map((lesson) => lesson.id),
  }
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === 'object' ? value as Record<string, unknown> : null
}

function migrateStat(value: unknown): PracticeStat {
  const item = asRecord(value)
  const history = Array.isArray(item?.history) ? item.history.map(Boolean) : []
  const attempts = Number(item?.attempts ?? history.length)
  const correct = Number(item?.correct ?? history.filter(Boolean).length)
  return { attempts, correct, history: history.slice(-25) }
}

export function migrateImport(raw: unknown, current: JapalearnState): JapalearnState {
  const root = asRecord(raw)
  if (!root) throw new Error('The selected file does not contain valid app data.')

  if (root.version === 1 && root.profiles && root.lessons) {
    return root as unknown as JapalearnState
  }

  if (root.users && root.lessons) {
    const users = asRecord(root.users) ?? {}
    const profiles = { ...current.profiles }
    Object.entries(users).forEach(([name, value]) => {
      const old = asRecord(value) ?? {}
      const profile = newProfile(name)
      const oldWordStats = asRecord(old.wordStats) ?? {}
      profile.xp = Number(old.xp ?? 0)
      profile.streak = Number(old.streak ?? 0)
      profile.lastPracticeDate = String(old.lastLessonDate ?? '')
      profile.wordStats = Object.fromEntries(
        Object.entries(oldWordStats).map(([id, stat]) => [Number(id), migrateStat(stat)]),
      )
      profile.activeLessonIds = Array.isArray(old.activeLessonIds)
        ? old.activeLessonIds.map(Number)
        : INITIAL_LESSONS.map((lesson) => lesson.id)
      profiles[profile.id] = profile
    })
    return { ...current, profiles }
  }

  const possibleStats = root.progress ? asRecord(root.progress) : root
  const kanaEntries = Object.entries(possibleStats ?? {}).filter(([key]) =>
    /[\u3040-\u30ff]/.test(key),
  )
  if (kanaEntries.length) {
    const profile = current.activeProfileId
      ? current.profiles[current.activeProfileId]
      : newProfile('Imported learner')
    const migrated = {
      ...profile,
      kanaStats: {
        ...profile.kanaStats,
        ...Object.fromEntries(kanaEntries.map(([char, stat]) => [char, migrateStat(stat)])),
      },
    }
    return {
      ...current,
      activeProfileId: migrated.id,
      profiles: { ...current.profiles, [migrated.id]: migrated },
    }
  }

  throw new Error('This backup is not recognized as Japalearn, Kana Master, or Lingo Match data.')
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<JapalearnState>(loadState)
  const profile = state.activeProfileId ? state.profiles[state.activeProfileId] ?? null : null

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  }, [state])

  const updateProfile = (updater: (profile: JapalearnProfile) => JapalearnProfile) => {
    setState((previous) => {
      const id = previous.activeProfileId
      if (!id || !previous.profiles[id]) return previous
      return {
        ...previous,
        profiles: { ...previous.profiles, [id]: updater(previous.profiles[id]) },
      }
    })
  }

  const value = useMemo<AppContextValue>(() => ({
    state,
    profile,
    createProfile: (name) => {
      const created = newProfile(name)
      setState((previous) => ({
        ...previous,
        activeProfileId: created.id,
        profiles: { ...previous.profiles, [created.id]: created },
      }))
    },
    selectProfile: (id) => setState((previous) => ({ ...previous, activeProfileId: id })),
    deleteProfile: () => setState((previous) => {
      if (!previous.activeProfileId) return previous
      const profiles = { ...previous.profiles }
      delete profiles[previous.activeProfileId]
      return { ...previous, profiles, activeProfileId: null }
    }),
    recordKana: (char, correct) => updateProfile((current) => {
      const rewarded = addPracticeReward(current, correct ? 10 : 2)
      return {
        ...rewarded,
        kanaStats: {
          ...current.kanaStats,
          [char]: recordAttempt(current.kanaStats[char], correct),
        },
      }
    }),
    recordWord: (id, correct) => updateProfile((current) => {
      const rewarded = addPracticeReward(current, correct ? 15 : 3)
      return {
        ...rewarded,
        wordStats: {
          ...current.wordStats,
          [id]: recordAttempt(current.wordStats[id], correct),
        },
      }
    }),
    toggleLesson: (id) => updateProfile((current) => ({
      ...current,
      activeLessonIds: current.activeLessonIds.includes(id)
        ? current.activeLessonIds.filter((lessonId) => lessonId !== id)
        : [...current.activeLessonIds, id],
    })),
    addLesson: (lesson) => setState((previous) => {
      const nextId = Math.max(0, ...previous.lessons.map((item) => item.id)) + 1
      const created = { ...lesson, id: nextId }
      const activeId = previous.activeProfileId
      return {
        ...previous,
        lessons: [...previous.lessons, created],
        profiles: activeId ? {
          ...previous.profiles,
          [activeId]: {
            ...previous.profiles[activeId],
            activeLessonIds: [...previous.profiles[activeId].activeLessonIds, nextId],
          },
        } : previous.profiles,
      }
    }),
    exportData: () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const anchor = document.createElement('a')
      anchor.href = url
      anchor.download = `japalearn-backup-${new Date().toISOString().slice(0, 10)}.json`
      anchor.click()
      URL.revokeObjectURL(url)
    },
    importData: (raw) => {
      const migrated = migrateImport(raw, state)
      setState(migrated)
      return 'Your learning data was imported successfully.'
    },
    resetProfile: () => updateProfile((current) => ({
      ...newProfile(current.name),
      id: current.id,
      joinedDate: current.joinedDate,
    })),
  }), [profile, state])

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const context = useContext(AppContext)
  if (!context) throw new Error('useApp must be used inside AppProvider')
  return context
}
