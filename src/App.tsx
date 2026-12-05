import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { AchievedPage } from './features/achieved/AchievedPage'
import { DashboardPage } from './features/dashboard/DashboardPage'
import { GoalsPage } from './features/goals/GoalsPage'
import { SettingsPage } from './features/settings/SettingsPage'
import { SetupPage } from './features/setup/SetupPage'
import { WishesPage } from './features/wishes/WishesPage'

// HashRouter: GitHub Pages no soporta rutas del lado del servidor,
// con el hash (#/deseos) las recargas nunca dan 404.
export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<DashboardPage />} />
          <Route path="deseos" element={<WishesPage />} />
          <Route path="setup" element={<SetupPage />} />
          <Route path="metas" element={<GoalsPage />} />
          <Route path="logrados" element={<AchievedPage />} />
          <Route path="ajustes" element={<SettingsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </HashRouter>
  )
}
