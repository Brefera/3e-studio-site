import { Navigate, Route, Routes } from 'react-router-dom'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { isHolidayPromoActive } from './data/products'
import { AdminDashboardPage } from './pages/AdminDashboardPage'
import { AdminLoginPage } from './pages/AdminLoginPage'
import { CatalogPage } from './pages/CatalogPage'
import { HomePage } from './pages/HomePage'
import { OrderPage } from './pages/OrderPage'
import { ProductPage } from './pages/ProductPage'
import { isAdminAuthenticated } from './services/adminData'

function AdminProtectedRoute({ children }: { children: React.ReactNode }) {
  if (!isAdminAuthenticated()) {
    return <Navigate to="/admin/login" replace />
  }

  return <>{children}</>
}

function App() {
  const isAdminRoute = window.location.pathname.startsWith('/admin')

  return (
    <div className="site-shell">
      {!isAdminRoute && isHolidayPromoActive ? (
        <div className="snowfall" aria-hidden="true">
          {Array.from({ length: 18 }, (_, index) => (
            <span key={index}>❄</span>
          ))}
        </div>
      ) : null}
      {!isAdminRoute ? <Header /> : null}

      <main>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/boutique" element={<CatalogPage />} />
          <Route path="/produit/:productId" element={<ProductPage />} />
          <Route path="/commande" element={<OrderPage />} />
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route
            path="/admin"
            element={
              <AdminProtectedRoute>
                <AdminDashboardPage />
              </AdminProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      {!isAdminRoute ? (
        <a
          className="whatsapp-float"
          href="https://wa.me/2250506143547?text=Bonjour%203E%20STUDIO%2C%20je%20souhaite%20avoir%20plus%20d%27informations%20sur%20le%20tee-shirt%20Onction."
          target="_blank"
          rel="noreferrer"
          aria-label="Contacter sur WhatsApp"
          title="Contacter sur WhatsApp"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" width="24" height="24">
            <path
              fill="currentColor"
              d="M19.05 4.95A9.82 9.82 0 0 0 12.02 2C6.46 2 2 6.5 2 12.08c0 1.7.45 3.36 1.3 4.82L2 22l5.25-1.38a9.95 9.95 0 0 0 4.77 1.45h.01c5.57 0 10.1-4.51 10.1-10.08 0-2.69-1.05-5.22-2.95-7.04ZM12.02 19.4h-.01a8.18 8.18 0 0 1-4.17-1.14l-.3-.18-3.12.82.83-3.04-.2-.31a8.19 8.19 0 0 1-1.26-4.37c0-4.54 3.7-8.24 8.25-8.24 2.2 0 4.27.86 5.84 2.42a8.18 8.18 0 0 1 2.42 5.82c0 4.54-3.7 8.24-8.25 8.24Zm4.51-6.16c-.25-.13-1.46-.72-1.69-.8-.23-.08-.39-.13-.56.13-.17.25-.64.8-.79.96-.14.17-.3.19-.55.06-.25-.13-1.04-.38-1.98-1.22-.73-.65-1.22-1.45-1.37-1.7-.14-.25-.02-.39.11-.51.11-.11.25-.3.37-.45.12-.15.17-.25.25-.42.08-.17.04-.32-.02-.45-.06-.13-.56-1.34-.77-1.84-.2-.48-.41-.41-.56-.42h-.48c-.17 0-.45.06-.68.32-.23.25-.87.85-.87 2.07 0 1.22.89 2.4.1 2.57l.01.03c.1.13 1.61 2.47 3.9 3.46.54.23.96.37 1.29.48.54.17 1.03.15 1.42.09.43-.06 1.46-.6 1.67-1.18.2-.58.2-1.08.14-1.18-.06-.1-.23-.16-.48-.29Z"
            />
          </svg>
        </a>
      ) : null}

      {!isAdminRoute ? <Footer /> : null}
    </div>
  )
}

export default App
