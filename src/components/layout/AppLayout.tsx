import { Outlet } from 'react-router-dom'
import { AppHeader } from './AppHeader'

export function AppLayout() {
  return (
    <div className="min-h-screen bg-background">
      <AppHeader />
      <main className="mx-auto max-w-screen-2xl px-3 py-6 animate-fade-in">
        <Outlet />
      </main>
    </div>
  )
}
