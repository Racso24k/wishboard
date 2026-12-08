import { useEffect } from 'react'
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { AccountPage } from './features/account/AccountPage'
import { AchievedPage } from './features/achieved/AchievedPage'
import { CommunityPage } from './features/community/CommunityPage'
import { FriendProfilePage } from './features/community/FriendProfilePage'
import { DashboardPage } from './features/dashboard/DashboardPage'
import { GoalsPage } from './features/goals/GoalsPage'
import { OwnedPage } from './features/owned/OwnedPage'
import { SettingsPage } from './features/settings/SettingsPage'
import { SetupPage } from './features/setup/SetupPage'
import { WishesPage } from './features/wishes/WishesPage'
import { useAuthStore } from './store/useAuthStore'

// HashRouter: GitHub Pages no soporta rutas del lado del servidor,
// con el hash (#/deseos) las recargas nunca dan 404.
export default function App() {
  const init = useAuthStore((s) => s.init)
  useEffect(init, [init])

  return (
    <HashRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<DashboardPage />} />
          <Route path="deseos" element={<WishesPage />} />
          <Route path="cosas" element={<OwnedPage />} />
          <Route path="setup" element={<SetupPage />} />
          <Route path="metas" element={<GoalsPage />} />
          <Route path="logrados" element={<AchievedPage />} />
          <Route path="comunidad" element={<CommunityPage />} />
          <Route path="comunidad/:id" element={<FriendProfilePage />} />
          <Route path="cuenta" element={<AccountPage />} />
          <Route path="ajustes" element={<SettingsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </HashRouter>
  )
}
