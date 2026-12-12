import * as React from 'react'
import { Outlet, useNavigate } from 'react-router-dom'

import { AppSidebar } from '@/components/app-sidebar'
import { SidebarInset, SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar'
import { useCurrentUser } from '@/auth/ProtectedRoute'
import { api } from '@/lib/api'

export function AppLayout() {
  const user = useCurrentUser()
  const navigate = useNavigate()

  async function handleLogout() {
    try {
      await api.post('/auth/logout')
    } catch {
      
    } finally {
      navigate('/login', { replace: true })
    }
  }

  return (
    <SidebarProvider style={{ '--sidebar-width': '350px' } as React.CSSProperties}>
      <AppSidebar user={user} onLogout={handleLogout} />

      <SidebarInset>
        <header className="sticky top-0 z-10 flex shrink-0 items-center gap-2 border-b bg-background p-4">
          <SidebarTrigger className="-ml-1" />
        </header>

        <div className="flex flex-1 flex-col gap-4 p-4">
          <Outlet context={user} />
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}