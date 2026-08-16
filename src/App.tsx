import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Analytics } from '@vercel/analytics/react'
import { Shell } from './components/layout/Shell'
import { Dashboard } from './features/journey/Dashboard'
import { KanaPractice } from './features/kana/KanaPractice'
import { AppProvider, useApp } from './features/profile/AppContext'
import { LoginPage } from './features/profile/LoginPage'
import { SettingsPage } from './features/profile/SettingsPage'
import {
  BuilderPage,
  CreatorPage,
  LearnPage,
  ProgressPage,
  QuizPage,
} from './features/vocabulary/Vocabulary'

function AppRoutes() {
  const { profile } = useApp()
  if (!profile) return <LoginPage />

  return (
    <Routes>
      <Route element={<Shell />}>
        <Route index element={<Dashboard />} />
        <Route path="kana" element={<KanaPractice />} />
        <Route path="learn" element={<LearnPage />} />
        <Route path="builder" element={<BuilderPage />} />
        <Route path="quiz" element={<QuizPage />} />
        <Route path="progress" element={<ProgressPage />} />
        <Route path="creator" element={<CreatorPage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <AppRoutes />
        <Analytics />
      </AppProvider>
    </BrowserRouter>
  )
}
