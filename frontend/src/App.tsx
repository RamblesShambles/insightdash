import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import Layout from './components/Layout'
import LandingPage from './pages/LandingPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import DashboardListPage from './pages/DashboardListPage'
import TemplateGalleryPage from './pages/TemplateGalleryPage'
import DashboardEditorPage from './pages/DashboardEditorPage'
import DashboardViewPage from './pages/DashboardViewPage'
import SharePage from './pages/SharePage'
import DataSourcesPage from './pages/DataSourcesPage'

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/dashboards" element={<DashboardListPage />} />
            <Route path="/dashboards/:id" element={<DashboardViewPage />} />
            <Route path="/editor" element={<DashboardEditorPage />} />
            <Route path="/editor/:id" element={<DashboardEditorPage />} />
            <Route path="/templates" element={<TemplateGalleryPage />} />
            <Route path="/data-sources" element={<DataSourcesPage />} />
            <Route path="/shared/:token" element={<SharePage />} />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
