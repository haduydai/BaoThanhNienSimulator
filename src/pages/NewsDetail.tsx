import { useState, useEffect, useMemo } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAppSelector, useAppDispatch } from '../redux/store';
import { addBookmark, removeBookmark, selectIsBookmarked } from '../redux/slices/bookmarkSlice';
import { fetchArticleById } from '../redux/slices/newsSlice';
import { CATEGORY_LABELS, isMatchingArticle, type NewsArticle } from '../services/rssService';
import { getFullArticleContent, type FullArticleContent } from '../services/articleDetailService';
import { decodeHTML } from '../utils/decodeHTML';
import NewsCard from '../components/NewsCard';

export default function NewsDetail() {
    const { id = '' } = useParams<{ id: string }>();
    // Dùng key={id} để tự động reset toàn bộ state cục bộ khi chuyển sang bài viết khác
    return <NewsDetailContent key={id} id={id} />;
}

function NewsDetailContent({ id }: { id: string }) {
    const navigate = useNavigate();
    const dispatch = useAppDispatch();

    const categories = useAppSelector((s) => s.categories.categories);
    const articles = useAppSelector((s) => s.news.articles);
    const menuArticles = useAppSelector((s) => s.news.menuArticles);
    const selectedArticle = useAppSelector((s) => s.news.selectedArticle);
    const isFetchingArticle = useAppSelector((s) => s.news.isFetchingArticle);
    const bookmarks = useAppSelector((s) => s.bookmark.bookmarks);

    // Gộp tất cả nguồn bài viết đang có trong store (articles, menuArticles, selectedArticle, bookmarks)
    const allStoredArticles = useMemo(() => {
        const merged = [
            ...articles,
            ...Object.values(menuArticles).flat(),
            ...(selectedArticle ? [selectedArticle] : []),
            ...bookmarks,
        ];
        return Array.from(new Map(merged.map((a) => [a.id, a])).values());
    }, [articles, menuArticles, selectedArticle, bookmarks]);

    const articleFromStore = useMemo(() => {
        if (!id) return null;
        return allStoredArticles.find((a) => isMatchingArticle(a, id)) ?? null;
    }, [allStoredArticles, id]);

    const [fetchedArticle, setFetchedArticle] = useState<NewsArticle | null>(null);
    const [fetchAttempted, setFetchAttempted] = useState<boolean>(false);

    const article = articleFromStore ?? fetchedArticle;

    // Tự động fetch lại bài viết khi người dùng F5 hoặc vào thẳng URL /news/:id
    useEffect(() => {
        if (articleFromStore || !id) return;

        let cancelled = false;
        dispatch(fetchArticleById(id))
            .unwrap()
            .then((res) => {
                if (!cancelled && res) {
                    setFetchedArticle(res);
                }
            })
            .catch(() => {})
            .finally(() => {
                if (!cancelled) {
                    setFetchAttempted(true);
                }
            });

        return () => {
            cancelled = true;
        };
    }, [id, articleFromStore, dispatch]);

    const [detailState, setDetailState] = useState<{
        articleId: string;
        content: FullArticleContent | null;
    } | null>(null);

    const loadingContent = Boolean(article && detailState?.articleId !== article.id);
    const detailContent = article && detailState?.articleId === article.id ? detailState.content : null;

    // Tải toàn văn bài viết khi có article
    useEffect(() => {
        if (!article) return;

        let isCancelled = false;
        window.scrollTo({ top: 0, behavior: 'smooth' });

        getFullArticleContent(article)
            .then((res) => {
                if (!isCancelled) {
                    setDetailState({ articleId: article.id, content: res });
                }
            })
            .catch((err) => {
                console.error('Lỗi tải chi tiết bài viết:', err);
                if (!isCancelled) {
                    setDetailState({ articleId: article.id, content: null });
                }
            });

        return () => {
            isCancelled = true;
        };
    }, [article]);

    // Giải quyết tên chuyên mục và đường dẫn chuyên mục tương thích với cả chuyên mục con (vd: thoi-su/phap-luat)
    const rawCategory = article?.category || 'trang-chu';
    const parentSlug = rawCategory.split('/')[0] || 'trang-chu';
    let categoryLabel = CATEGORY_LABELS[rawCategory];
    if (!categoryLabel) {
        for (const cat of categories) {
            if (cat.link === `/${rawCategory}`) {
                categoryLabel = cat.name;
                break;
            }
            const sub = cat.items?.find((item) => item.link === `/${rawCategory}`);
            if (sub) {
                categoryLabel = sub.name;
                break;
            }
        }
    }
    if (!categoryLabel) {
        categoryLabel = CATEGORY_LABELS[parentSlug] ?? rawCategory;
    }

    // Bài viết liên quan (ưu tiên cùng chuyên mục hoặc chuyên mục cha, fallback bài mới nhất)
    const related = useMemo(() => {
        if (!article) return [];
        const candidates = allStoredArticles.filter((a) => !isMatchingArticle(a, article.id));
        const sameCategory = candidates.filter(
            (a) => a.category === article.category || a.category.split('/')[0] === parentSlug
        );
        return (sameCategory.length > 0 ? sameCategory : candidates).slice(0, 3);
    }, [allStoredArticles, article, parentSlug]);

    const isSaved = useAppSelector(selectIsBookmarked(article?.id || id));

    // Đang nạp metadata bài viết (khi F5 hoặc vào thẳng URL)
    if (!article && (isFetchingArticle || !fetchAttempted)) {
        return (
            <div style={{ maxWidth: 840, margin: '0 auto' }} className="news-detail-page py-4">
                <div className="placeholder-glow mb-4">
                    <span className="placeholder col-3 py-2 rounded mb-3 d-block bg-danger opacity-50" />
                    <span className="placeholder col-12 py-3 rounded mb-2 d-block bg-secondary opacity-25" />
                    <span className="placeholder col-10 py-3 rounded mb-4 d-block bg-secondary opacity-25" />
                </div>
                <div className="placeholder-glow mb-4 text-center">
                    <span className="placeholder col-12 rounded d-block bg-secondary opacity-25" style={{ height: 380 }} />
                </div>
                <div className="placeholder-glow">
                    <span className="placeholder col-12 py-2 rounded mb-2 d-block bg-secondary opacity-25" />
                    <span className="placeholder col-12 py-2 rounded mb-2 d-block bg-secondary opacity-25" />
                    <span className="placeholder col-8 py-2 rounded mb-4 d-block bg-secondary opacity-25" />
                </div>
            </div>
        );
    }

    //không tìm thấy bài viết sau khi đã thử fetch
    if (!article) {
        return (
            <div className="news-detail-page text-center py-5">
                <i className="fa-regular fa-newspaper text-muted fa-4x mb-4 d-block" />
                <h5 className="text-muted mb-3">Không tìm thấy bài viết</h5>
                <p className="text-muted small mb-4">
                    Bài viết có thể đã bị xoá hoặc liên kết không tồn tại. Hãy quay lại trang chủ và thử lại.
                </p>
                <div className="d-flex gap-2 justify-content-center">
                    <button className="btn btn-outline-secondary" onClick={() => navigate(-1)}>
                        <i className="fa-solid fa-arrow-left me-1" />
                        Quay lại
                    </button>
                    <Link to="/" className="btn btn-danger">
                        <i className="fa-solid fa-house me-1" />
                        Trang chủ
                    </Link>
                </div>
            </div>
        );
    }

    const cleanTitle = decodeHTML(article.title);
    const cleanDescription = decodeHTML(article.description);

    const handleToggleBookmark = () => {
        if (isSaved) {
            dispatch(removeBookmark(article.id));
        } else {
            dispatch(addBookmark(article));
        }
    };

    const formattedDate = (() => {
        try {
            return new Date(article.pubDate).toLocaleDateString('vi-VN', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
            });
        } catch {
            return article.pubDate;
        }
    })();

    const categoryRoute = parentSlug === 'trang-chu' ? '/' : `/category/${parentSlug}`;

    return (
        <div style={{ maxWidth: 840, margin: '0 auto' }} className="news-detail-page">
            {/* Breadcrumb */}
            <nav aria-label="breadcrumb" className="mb-3">
                <ol className="breadcrumb flex-wrap">
                    <li className="breadcrumb-item">
                        <Link to="/" className="text-danger text-decoration-none">
                            <i className="fa-solid fa-house me-1" />
                            Trang chủ
                        </Link>
                    </li>
                    <li className="breadcrumb-item">
                        <Link to={categoryRoute} className="text-danger text-decoration-none">
                            {categoryLabel}
                        </Link>
                    </li>
                    <li className="breadcrumb-item active text-truncate" style={{ maxWidth: 280 }}>
                        {cleanTitle}
                    </li>
                </ol>
            </nav>

            {/* Badge chuyên mục */}
            <Link to={categoryRoute} className="badge bg-danger mb-3 py-2 px-3 fw-medium text-decoration-none">
                {categoryLabel}
            </Link>

            {/* Tiêu đề bài viết */}
            <h1 className="fs-2 fw-bold lh-sm mb-3 article-title">{cleanTitle}</h1>

            {/* Meta: thời gian + công cụ */}
            <div className="d-flex flex-wrap align-items-center gap-3 mb-4 pb-3 border-bottom">
                <small className="text-muted">
                    <i className="fa-regular fa-clock me-1" />
                    {formattedDate}
                </small>
                <div className="ms-auto d-flex gap-2">
                    <a
                        href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(article.link)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-sm btn-outline-primary"
                        title="Chia sẻ Facebook"
                    >
                        <i className="fa-brands fa-facebook me-1" />
                        Chia sẻ
                    </a>
                    <button
                        className={`btn btn-sm ${isSaved ? 'btn-danger' : 'btn-outline-danger'} bookmark-btn-active`}
                        onClick={handleToggleBookmark}
                        title={isSaved ? 'Bỏ lưu bài này' : 'Lưu để đọc sau'}
                    >
                        <i className={`fa-${isSaved ? 'solid' : 'regular'} fa-bookmark me-1`} />
                        {isSaved ? 'Đã lưu' : 'Lưu bài'}
                    </button>
                </div>
            </div>

            {/* Nội dung chi tiết bài báo */}
            {loadingContent ? (
                <div className="article-skeleton py-3">
                    <div className="placeholder-glow mb-4">
                        <span className="placeholder col-12 py-3 rounded mb-2 d-block bg-secondary opacity-25" />
                        <span className="placeholder col-11 py-2 rounded mb-2 d-block bg-secondary opacity-25" />
                        <span className="placeholder col-9 py-2 rounded mb-4 d-block bg-secondary opacity-25" />
                    </div>
                    <div className="placeholder-glow mb-4 text-center">
                        <span className="placeholder col-12 rounded d-block bg-secondary opacity-25" style={{ height: 350 }} />
                        <small className="placeholder col-6 mt-2 d-inline-block bg-secondary opacity-25" />
                    </div>
                    <div className="placeholder-glow">
                        <span className="placeholder col-12 py-2 rounded mb-2 d-block bg-secondary opacity-25" />
                        <span className="placeholder col-12 py-2 rounded mb-2 d-block bg-secondary opacity-25" />
                        <span className="placeholder col-10 py-2 rounded mb-4 d-block bg-secondary opacity-25" />
                        <span className="placeholder col-12 py-2 rounded mb-2 d-block bg-secondary opacity-25" />
                        <span className="placeholder col-8 py-2 rounded mb-4 d-block bg-secondary opacity-25" />
                    </div>
                </div>
            ) : detailContent ? (
                <article className="article-body-wrapper mb-5">
                    <div
                        className="article-full-content"
                        dangerouslySetInnerHTML={{ __html: detailContent.contentHtml }}
                    />

                    {/* Tác giả */}
                    <div className="d-flex justify-content-end align-items-center mt-4 pt-3 border-top">
                        <div className="text-end">
                            <div className="fw-bold fs-6 text-body text-capitalize">
                                <i className="fa-solid fa-pen-nib me-1 text-danger" />
                                {decodeHTML(detailContent.author)}
                            </div>
                            <small className="text-muted">Theo Báo Thanh Niên</small>
                        </div>
                    </div>
                </article>
            ) : (
                <div className="mb-5">
                    {cleanDescription && <p className="lead fw-semibold mb-4">{cleanDescription}</p>}
                    {article.thumbnail && (
                        <img src={article.thumbnail} alt={cleanTitle} className="img-fluid rounded mb-4" />
                    )}
                </div>
            )}

            {/* Nguồn tham khảo & nút điều hướng */}
            <div className="news-detail-source d-flex flex-wrap align-items-center justify-content-between p-3 bg-body-tertiary rounded mb-5 border gap-2">
                <span className="text-muted small">
                    <i className="fa-solid fa-newspaper me-1 text-danger" />
                    Nguồn tin: <strong>Báo Thanh Niên</strong>
                </span>
                <div className="d-flex gap-2">
                    <button className="btn btn-sm btn-outline-secondary" onClick={() => navigate(-1)}>
                        <i className="fa-solid fa-arrow-left me-1" />
                        Quay lại
                    </button>
                    <a
                        href={article.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-sm btn-outline-danger"
                    >
                        <i className="fa-solid fa-arrow-up-right-from-square me-1" />
                        Xem link gốc
                    </a>
                </div>
            </div>

            {/* Bài viết liên quan */}
            {related.length > 0 && (
                <section className="mt-5 pt-3 border-top">
                    <div className="section-header mb-4">
                        <i className="fa-solid fa-link me-2 text-danger" />
                        Bài viết liên quan
                    </div>
                    <div className="row g-3">
                        {related.map((rel) => (
                            <div key={rel.id} className="col-12 col-sm-4">
                                <NewsCard article={rel} />
                            </div>
                        ))}
                    </div>
                </section>
            )}
        </div>
    );
}