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
import MainHeaderMenu from "./components/MainHeaderMenu.tsx";
import {useState} from "react";

// Layout 2 cột: Nội dung chính+ Sidebar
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

// Layout: (không có Sidebar)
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
    const [isOpenMenu, setIsOpenMenu] = useState(false);
    return (
        <div className={`app-wrapper theme-${themeMode}`} data-bs-theme={themeMode}>
            <header className="sticky-top bg-white shadow-sm">
                {isOpenMenu ? (
                    <MainHeaderMenu
                        isOpen={isOpenMenu}
                        onClose={() => setIsOpenMenu(false)}
                    />
                ) : (
                    <>
                        <TopHeader />
                        <Header onToggleMenu={() => setIsOpenMenu((prev) => !prev)} />
                    </>
                )}
                <main className="app-main">
                    {children}
                </main>
                <Footer />
            </header>
        </div>
    );
}

// App Root
export default function App() {
    return (
        <BrowserRouter>
            <AppShell>
                <Routes>

                    {/* Trang chủ – layout 2 cột */}
                    <Route
                        path="/"
                        element={
                            <MainLayout>
                                <Home />
                            </MainLayout>
                        }
                    />

                    {/* Trang chuyên mục – layout 2 cột */}
                    <Route
                        path="/category/:categorySlug"
                        element={
                            <MainLayout>
                                <Category />
                            </MainLayout>
                        }
                    />

                    <Route
                        path="/category/:categorySlug/:subCategorySlug"
                        element={
                            <MainLayout>
                                <Category />
                            </MainLayout>
                        }
                    />

                    {/* Trang chi tiết bài báo – full width, không sidebar */}
                    <Route
                        path="/news/:id"
                        element={
                            <FullLayout>
                                <NewsDetail />
                            </FullLayout>
                        }
                    />

                    {/* Trang tin đã lưu – full width */}
                    <Route
                        path="/bookmarks"
                        element={
                            <FullLayout>
                                <Bookmark />
                            </FullLayout>
                        }
                    />

                    {/* 404 → về trang chủ */}
                    <Route path="*" element={<Navigate to="/" replace />} />

                </Routes>
            </AppShell>
        </BrowserRouter>
    );
}
