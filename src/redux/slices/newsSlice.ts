import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { fetchMultipleFeeds, fetchRssFeed,isMatchingArticle, getFallbackArticles, type NewsArticle } from '../../services/rssService';

interface NewsState {
    selectedArticle: NewsArticle | null;
    isFetchingArticle: boolean;
    articles: NewsArticle[];
    isLoading: boolean;
    isError: boolean;
    errorMessage: string | null;
    currentCategory: string;
    activeRequestId: string | null;

    menuArticles: Record<string, NewsArticle[]>;
    menuLoading: string[];
    menuErrors: Record<string, string>;
}

const initialState: NewsState = {
    selectedArticle: null,
    isFetchingArticle: false,
    articles: [],
    isLoading: false,
    isError: false,
    errorMessage: null,
    currentCategory: 'trang-chu',
    activeRequestId: null,

    menuArticles: {},
    menuLoading: [],
    menuErrors: {},
};

export const fetchNewsByCategory = createAsyncThunk<NewsArticle[], string, { rejectValue: string }>(
    'news/fetchByCategory',
    async (categorySlug, { rejectWithValue }) => {
        try {
            return await fetchRssFeed(categorySlug);
        } catch (error) {
            const message = error instanceof Error ? error.message : 'Lỗi tải bài viết';
            return rejectWithValue(message);
        }
    }
);

export const fetchHomeNews = createAsyncThunk<NewsArticle[], string[] | undefined, { rejectValue: string }>(
    'news/fetchHome',
    async (categorySlugs, { rejectWithValue }) => {
        try {
            return await fetchMultipleFeeds(categorySlugs);
        } catch (error) {
            const message = error instanceof Error ? error.message : 'Lỗi tải trang chủ';
            return rejectWithValue(message);
        }
    }
);
export const fetchArticleById = createAsyncThunk<
    NewsArticle | null,
    string,
    { rejectValue: string

    }
>(
    'news/fetchArticleById',
    async (targetId, { getState, dispatch, rejectWithValue }) => {
        try {
            const state = getState() as { news: NewsState };

            //Tìm trong danh sách đã tải
            const existing = state.news.articles.find((a) => isMatchingArticle(a, targetId));
            if (existing) return existing;

            // ỗng tải lại  trang chủ
            const homeAction = await dispatch(fetchHomeNews());
            const homeArticles = (homeAction.payload as NewsArticle[]) || [];
            const foundInHome = homeArticles.find((a) => isMatchingArticle(a, targetId));
            if (foundInHome) return foundInHome;

            // thử tải theo chuyên mục hoặc tạo bài tạm  nếu targetId là URL thanhnien.vn
            const decoded = decodeURIComponent(targetId);
            if (decoded.startsWith('http')) {
                try {
                    const parsedUrl = new URL(decoded);
                    const categorySlug = parsedUrl.pathname.split('/')[1] || 'thoi-su';
                    const catAction = await dispatch(fetchNewsByCategory(categorySlug));
                    const catArticles = (catAction.payload as NewsArticle[]) || [];
                    const foundInCat = catArticles.find((a) => isMatchingArticle(a, targetId));
                    if (foundInCat) return foundInCat;
                } catch {
                    // không parse được URL
                }

                return {
                    id: decoded,
                    title: 'Tin tức Báo Thanh Niên',
                    link: decoded,
                    pubDate: new Date().toISOString(),
                    description: '',
                    thumbnail: '',
                    category: 'thoi-su',
                };
            }

            //fallback
            const fallbackArticles = getFallbackArticles('thoi-su');
            return fallbackArticles.find((a) => isMatchingArticle(a, targetId)) ?? null;
        } catch (error) {
            const msg = error instanceof Error ? error.message : 'Lỗi tải bài viết';
            return rejectWithValue(msg);
        }
    }
);
const newsSlice = createSlice({
    name: 'news',
    initialState,
    reducers: {
        setCurrentCategory(state, action: PayloadAction<string>) {
            state.currentCategory = action.payload;
        },
        clearArticles(state) {
            state.articles = [];
            state.isError = false;
            state.errorMessage = null;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchNewsByCategory.pending, (state, action) => {
                state.isLoading = true;
                state.isError = false;
                state.errorMessage = null;
                state.currentCategory = action.meta.arg;
                state.activeRequestId = action.meta.requestId;
                state.articles = [];
            })
            .addCase(fetchNewsByCategory.fulfilled, (state, action) => {
                if (state.activeRequestId !== action.meta.requestId) return;
                state.isLoading = false;
                state.articles = action.payload;
                state.activeRequestId = null;
            })
            .addCase(fetchNewsByCategory.rejected, (state, action) => {
                if (state.activeRequestId !== action.meta.requestId) return;
                state.isLoading = false;
                state.isError = true;
                state.errorMessage = action.payload ?? 'Không thể tải tin';
                state.activeRequestId = null;
            })
            .addCase(fetchHomeNews.pending, (state, action) => {
                state.isLoading = true;
                state.isError = false;
                state.errorMessage = null;
                state.currentCategory = 'trang-chu';
                state.activeRequestId = action.meta.requestId;
            })
            .addCase(fetchHomeNews.fulfilled, (state, action) => {
                if (state.activeRequestId !== action.meta.requestId) return;
                state.isLoading = false;
                state.articles = action.payload;
                state.activeRequestId = null;
            })
            .addCase(fetchHomeNews.rejected, (state, action) => {
                if (state.activeRequestId !== action.meta.requestId) return;
                state.isLoading = false;
                state.isError = true;
                state.errorMessage = action.payload ?? 'Không thể tải tin trang chủ';
                state.activeRequestId = null;
            })
            .addCase(fetchNavbarMenuNews.pending, (state, action) => {
                const slug = action.meta.arg;

                state.menuLoading.push(slug);
                delete state.menuErrors[slug];
            })
            .addCase(fetchNavbarMenuNews.fulfilled, (state, action) => {
                const { categorySlug, articles } = action.payload;

                state.menuArticles[categorySlug] = articles;
                state.menuLoading = state.menuLoading.filter(
                    (slug) => slug !== categorySlug
                );
            })
            .addCase(fetchNavbarMenuNews.rejected, (state, action) => {
                const slug = action.meta.arg;

                state.menuLoading = state.menuLoading.filter(
                    (item) => item !== slug
                );

                if (action.payload) {
                    state.menuErrors[slug] = action.payload;
                }
            })
            .addCase(fetchArticleById.pending, (state) => {
                state.isFetchingArticle = true;
                state.isError = false;
                state.errorMessage = null;
            })
            .addCase(fetchArticleById.fulfilled, (state, action) => {
                state.isFetchingArticle = false;
                state.selectedArticle = action.payload;
                if (action.payload) {
                    const exists = state.articles.some((a) => isMatchingArticle(a, action.payload!.id));
                    if (!exists) {
                        state.articles.push(action.payload);
                    }
                }
            })
            .addCase(fetchArticleById.rejected, (state, action) => {
                state.isFetchingArticle = false;
                state.errorMessage = action.payload ?? 'Không tìm thấy bài viết';
            });

    },
});

export const fetchNavbarMenuNews = createAsyncThunk<
    { categorySlug: string; articles: NewsArticle[] },
    string,
    { rejectValue: string }
>(
    'news/fetchNavbarMenuNews',
    async (categorySlug, { rejectWithValue }) => {
        try {
            const articles = await fetchRssFeed(categorySlug);

            return {
                categorySlug,
                articles,
            };
        } catch (error) {
            const message = error instanceof Error
                ? error.message
                : 'Lỗi tải bài viết';

            return rejectWithValue(message);
        }
    },
    {
        condition: (categorySlug, { getState }) => {
            const state = getState() as { news: NewsState };

            return (
                !state.news.menuArticles[categorySlug] &&
                !state.news.menuLoading.includes(categorySlug)
            );
        },
    }
);
export const { setCurrentCategory, clearArticles } = newsSlice.actions;
export default newsSlice.reducer;