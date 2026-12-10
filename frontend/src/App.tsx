import { LocaleRoot } from './i18n/LocaleRoot'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { isRetryableError } from './api/errors'
import { AdminPage } from './pages/AdminPage'
import { AppLayout } from './components/layout/AppLayout'
import { ErrorBoundary } from './components/layout/ErrorBoundary'
import { BookDetailsPage } from './pages/BookDetailsPage'
import { BooksPage } from './pages/BooksPage'
import { ForgotPasswordPage } from './pages/ForgotPasswordPage'
import { LoginPage } from './pages/LoginPage'
import { MyBooksPage } from './pages/MyBooksPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { ProfilePage } from './pages/ProfilePage'
import { ResetPasswordPage } from './pages/ResetPasswordPage'
import { RegisterPage } from './pages/RegisterPage'
import { VerifyEmailPage } from './pages/VerifyEmailPage'
import { GuestRoute } from './routes/GuestRoute'
import { Toaster } from './components/ui/Toaster'
import { ProtectedRoute } from './routes/ProtectedRoute'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (failureCount, error) => failureCount < 2 && isRetryableError(error),
      refetchOnWindowFocus: false,
      staleTime: 30_000,
    },
  },
})

const App = () => (
  <ErrorBoundary>
    <QueryClientProvider client={queryClient}>
      <LocaleRoot>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Navigate to="/books" replace />} />
            <Route element={<GuestRoute />}>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/verify-email" element={<VerifyEmailPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/reset-password" element={<ResetPasswordPage />} />
            </Route>
            <Route element={<AppLayout />}>
              <Route path="/books" element={<BooksPage />} />
              <Route path="/books/:id" element={<BookDetailsPage />} />
              <Route element={<ProtectedRoute />}>
                <Route path="/me/books" element={<MyBooksPage />} />
                <Route path="/profile" element={<ProfilePage />} />
              </Route>
              <Route element={<ProtectedRoute role="ADMIN" />}>
                <Route path="/admin" element={<AdminPage />} />
              </Route>
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
          <Toaster />
        </BrowserRouter>
      </LocaleRoot>
    </QueryClientProvider>
  </ErrorBoundary>
)

export default App
