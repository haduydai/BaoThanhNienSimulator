import { useEffect, useState } from 'react';
import { useParams, Link, NavLink } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../redux/store';
import { fetchNewsByCategory } from '../redux/slices/newsSlice';
import { CATEGORY_LABELS, RSS_FEEDS } from '../services/rssService';
import NewsCard from '../components/NewsCard';

const PAGE_SIZE = 12;

export default function Category() {
    const { categorySlug = '', subCategorySlug = '' } = useParams<{
        categorySlug: string;
        subCategorySlug?: string;
    }>();
    const slug = subCategorySlug ? `${categorySlug}/${subCategorySlug}` : categorySlug;
    const dispatch        = useAppDispatch();
    const {
        articles: loadedArticles,
        isLoading,
        isError,
        errorMessage,
        currentCategory,
    } =
        useAppSelector((s) => s.news);

    const [pagination, setPagination] = useState({ slug, visibleCount: PAGE_SIZE });
    const visibleCount = pagination.slug === slug ? pagination.visibleCount : PAGE_SIZE;

    const categories = useAppSelector((s) => s.categories.categories);
    const currentCategoryInfo = categories.find((cat) => cat.link === `/${categorySlug}`);
    const articles = currentCategory === slug ? loadedArticles : [];

    // Khi slug thay đổi: fetch mới → reset phân trang
    useEffect(() => {
        if (!RSS_FEEDS[slug]) return;
        dispatch(fetchNewsByCategory(slug));
    }, [dispatch, slug]);

    const categoryLabel =
        CATEGORY_LABELS[slug] ?? currentCategoryInfo?.name ?? 'Chuyên mục';
    const displayed     = articles.slice(0, visibleCount);
    const hasMore       = visibleCount < articles.length;
    // Slug không tồn tại
    if (slug && !RSS_FEEDS[slug]) {
        return (
            <div className="text-center py-5">
                <i className="fa-solid fa-circle-xmark text-danger fa-3x mb-3 d-block" />
                <h5>Chuyên mục &ldquo;{slug}&rdquo; không tồn tại</h5>
                <Link to="/" className="btn btn-danger mt-2">Về trang chủ</Link>
            </div>
        );
    }

    // Loading
    if ((!currentCategory || currentCategory !== slug) || (isLoading && articles.length === 0)) {
        return (
            <div className="loading-overlay">
                <div className="spinner-border text-danger" style={{ width: 48, height: 48 }} role="status" />
                <p className="text-muted fw-semibold">Đang tải {categoryLabel}...</p>
            </div>
        );
    }

    // Error
    if (isError && articles.length === 0) {
        return (
            <div className="alert alert-danger d-flex align-items-center gap-3">
                <i className="fa-solid fa-triangle-exclamation fs-4" />
                <div>
                    <strong>Không thể tải dữ liệu.</strong>
                    <p className="mb-1 mt-1 small">{errorMessage}</p>
                    <button
                        className="btn btn-sm btn-danger"
                        onClick={() => dispatch(fetchNewsByCategory(slug))}
                    >
                        <i className="fa-solid fa-rotate-right me-1" />
                        Thử lại
                    </button>
                </div>
            </div>
        );
    }
    return (
        <div className="bg-white">
            {currentCategoryInfo && (
                <div className="mb-4 text-start">
                    <div className="border-bottom border-2 border-primary pb-2 mb-2">
                        <Link to={`/category${currentCategoryInfo.link}`} className="text-decoration-none">
                            <h1 className="fw-bold m-0 fs-2 text-dark px-4">{currentCategoryInfo.name}</h1>
                        </Link>
                    </div>

                    {currentCategoryInfo.items?.length > 0 && (
                        <div className="hide-scroll d-flex gap-3 border-bottom pb-2 overflow-auto text-nowrap px-4">
                            {currentCategoryInfo.items.map((subItem, idx) => (
                                <NavLink
                                    key={idx}
                                    to={`/category${subItem.link}`}
                                    className={({ isActive }) =>
                                        `hover text-decoration-none ${isActive ? 'text-primary fw-semibold' : 'text-secondary'}`
                                    }
                                >
                                    {subItem.name}
                                </NavLink>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* Đang tải lại */}
            {isLoading && articles.length > 0 && (
                <div className="text-center mb-3">
                    <div className="spinner-border spinner-border-sm text-danger me-2" role="status" />
                    <small className="text-muted">Đang cập nhật...</small>
                </div>
            )}

            {/* Grid */}
            {displayed.length > 0 ? (
                <>
                    <div className="row g-3 px-4">
                        {displayed.map((article) => (
                            <div key={article.id} className="col-12 col-sm-6 col-xl-4">
                                <NewsCard article={article} />
                            </div>
                        ))}
                    </div>

                    {/* Load more */}
                    {hasMore && (
                        <div className="text-center mt-4">
                            <button
                                className="btn btn-outline-danger px-5"
                                onClick={() => setPagination((current) => ({
                                    slug,
                                    visibleCount: (current.slug === slug ? current.visibleCount : PAGE_SIZE) + PAGE_SIZE,
                                }))}
                            >
                                <i className="fa-solid fa-plus me-2" />
                                Xem thêm ({articles.length - visibleCount} bài còn lại)
                            </button>
                        </div>
                    )}
                </>
            ) : (
                !isLoading && (
                    <div className="text-center py-5 text-muted">
                        <i className="fa-regular fa-folder-open fa-3x mb-3 d-block" />
                        Chưa có bài viết nào trong chuyên mục này.
                    </div>
                )
            )}
        </div>
    );
}
