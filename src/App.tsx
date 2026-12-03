import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAppSelector } from './redux/store';
// Layout components
import TopHeader from './components/TopHeader';
import Header    from './components/Header';
import Footer    from './components/Footer';
import Sidebar   from './components/Sidebar';
// Pages
import Home       from './pages/Home';
import Category   from './pages/Category';
import NewsDetail from './pages/NewsDetail';
import Bookmark   from './pages/Bookmark';

import './App.css';

// Layout 2 cột: Nội dung chính + Sidebar
function MainLayout({ children }: { children: React.ReactNode }) {
  return (
      <div className="container py-4">
        <div className="row g-4">
          {/* Nội dung trang */}
          <div className="col-12 col-lg-8">
            {children}
          </div>
          {/* Sidebar cột phụ */}
          <div className="col-12 col-lg-4">
            <Sidebar />
          </div>
        </div>
      </div>
  );
}
// Layout full-width (không có Sidebar)
function FullLayout({ children }: { children: React.ReactNode }) {
  return (
      <div className="container py-4">
        {children}
      </div>
  );
}

// App Shell
function AppShell({ children }: { children: React.ReactNode }) {
  const themeMode = useAppSelector((s) => s.theme.mode);

  return (
      <div className={`app-wrapper theme-${themeMode}`} data-bs-theme={themeMode}>
        <TopHeader />
        <Header />
        <main className="app-main">
          {children}
        </main>
        <Footer />
      </div>
  );
}



