import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AppLayout } from '@/components/layout/AppLayout'
import {
  CheckCredentialsRedirect,
  CredentialGate,
  ProtectedRoute
} from '@/components/layout/ProtectedRoute'
import { Toaster } from '@/components/ui/sonner'
import { TooltipProvider } from '@/components/ui/tooltip'
import DashboardPage from '@/pages/DashboardPage'
import InvoiceDetailPage from '@/pages/InvoiceDetailPage'
import LoginPage from '@/pages/LoginPage'
import NotFound from '@/pages/NotFound'
import RegisterPage from '@/pages/RegisterPage'
import AuthLayout from './components/layout/AuthLayout'
import DocsPage from './pages/DocsPage'
import SettingsPage from './pages/SettingsPage'
import StarsoftExportPage from './pages/StarsoftExportPage'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false
    }
  }
})

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster richColors theme="light" />
      <BrowserRouter>
        <Routes>
          {/* Public */}
          <Route
            path="/login"
            element={
              <AuthLayout>
                <LoginPage />
              </AuthLayout>
            }
          />
          <Route
            path="/register"
            element={
              <AuthLayout>
                <RegisterPage />
              </AuthLayout>
            }
          />

          {/* Protegidas SIN gate de credenciales (requiere auth, pero no credenciales) */}
          <Route
            element={
              <ProtectedRoute>
                <AppLayout />
              </ProtectedRoute>
            }
          >
            <Route path="/docs" element={<DocsPage />} />
            <Route path="/docs/:section" element={<DocsPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/settings/:tab" element={<SettingsPage />} />
            <Route
              path="/check-credentials"
              element={<CheckCredentialsRedirect />}
            />
          </Route>

          {/* Protegidas CON gate de credenciales */}
          <Route
            element={
              <ProtectedRoute>
                <CredentialGate>
                  <AppLayout />
                </CredentialGate>
              </ProtectedRoute>
            }
          >
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/invoice/:id" element={<InvoiceDetailPage />} />
            <Route path="/exports/starsoft" element={<StarsoftExportPage />} />
          </Route>

          {/* Redirects */}
          <Route
            path="/"
            element={<Navigate to="/check-credentials" replace />}
          />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
)

export default App
