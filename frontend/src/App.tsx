import { useState, useCallback } from 'react'
import { BrowserRouter, Routes, Route, useNavigate, Navigate } from 'react-router-dom'
import { AppShell } from './components/shell'
import { SubmitPage, AdminPage, StatusPage, PortalPage } from './pages'

// Navigation items configuration
const navigationItems = [
  { label: 'Submit Bug', href: '/submit' },
  { label: 'Admin', href: '/admin' },
  { label: 'Status', href: '/status' },
  { label: 'Portal', href: '/portal' },
]

// Mock user for now - will be replaced with real auth later
const mockUser = {
  name: 'Demo User',
  avatarUrl: undefined,
}

function AppContent() {
  const navigate = useNavigate()
  
  const handleNavigate = useCallback((href: string) => {
    navigate(href)
  }, [navigate])

  const handleLogout = useCallback(() => {
    console.log('Logout clicked')
    // Will implement actual logout when auth is added
  }, [])

  // Get current path to determine active navigation item
  const [currentPath, setCurrentPath] = useState('/submit')

  const navItemsWithActive = navigationItems.map(item => ({
    ...item,
    isActive: currentPath === item.href,
  }))

  return (
    <AppShell
      navigationItems={navItemsWithActive}
      user={mockUser}
      onNavigate={(href) => {
        handleNavigate(href)
        setCurrentPath(href)
      }}
      onLogout={handleLogout}
    >
      <Routes>
        <Route path="/submit" element={<SubmitPage />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route path="/status" element={<StatusPage />} />
        <Route path="/portal" element={<PortalPage />} />
        <Route path="*" element={<Navigate to="/submit" replace />} />
      </Routes>
    </AppShell>
  )
}

function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  )
}

export default App
