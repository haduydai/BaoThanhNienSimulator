import type { NewsArticle } from './rssService';
import { decodeHTML } from '../utils/decodeHTML';

export interface FullArticleContent {
    contentHtml: string;
    author: string;
    source: 'scraped' | 'mock';
}

function cleanArticleElement(el: Element, baseArticle: NewsArticle): string {
    const unwantedSelectors = [
        'script', 'style', 'iframe', 'object', 'embed',
        '.ads', '.ad-banner', '.zone-banner', '.adv', '.banner',
        '.detail-relate', '.box-embed', '.banner-in-read',
        '.fb-comments', '.box-comment', '.box-social',
        '.detail-tab', '.sticky-share', '.box-share',
        '.morenews', '.box-tinlienquan',
    ];
    unwantedSelectors.forEach((selector) => {
        el.querySelectorAll(selector).forEach((node) => node.remove());
    });

    el.querySelectorAll('img').forEach((img) => {
        const dataSrc = img.getAttribute('data-src') || img.getAttribute('data-original');
        if (dataSrc && (!img.getAttribute('src') || img.getAttribute('src')?.startsWith('data:'))) {
            img.setAttribute('src', dataSrc);
        }

        const currentSrc = img.getAttribute('src') || '';
        if (currentSrc.startsWith('//')) {
            img.setAttribute('src', `https:${currentSrc}`);
        } else if (currentSrc.startsWith('/')) {
            img.setAttribute('src', `https://thanhnien.vn${currentSrc}`);
        }

        img.classList.add('img-fluid', 'rounded', 'my-2', 'd-block', 'mx-auto');
        img.removeAttribute('width');
        img.removeAttribute('height');
        img.setAttribute('loading', 'lazy');
    });

    el.querySelectorAll('figcaption, .caption, .photo-caption').forEach((cap) => {
        cap.classList.add('text-muted', 'small', 'text-center', 'fst-italic', 'mt-1', 'mb-3', 'd-block');
    });

    el.querySelectorAll('p').forEach((p) => {
        p.classList.add('mb-3', 'article-paragraph');
        p.querySelectorAll('a').forEach((a) => {
            a.setAttribute('target', '_blank');
            a.setAttribute('rel', 'noopener noreferrer');
        });
    });

    let html = el.innerHTML.trim();

    if (!html.includes('<img') && baseArticle.thumbnail) {
        const safeTitle = decodeHTML(baseArticle.title);
        html = `
            <figure class="text-center my-3">
                <img src="${baseArticle.thumbnail}" alt="${safeTitle}" class="img-fluid rounded mx-auto d-block" />
                <figcaption class="text-muted small fst-italic mt-2">${safeTitle}</figcaption>
            </figure>
        ` + html;
    }

    return html;
}


function extractAuthor(doc: Document): string {
    const authorSelectors = [
        '.author-info',
        '.detail-author',
        '.author-name',
        '.text-author',
        '[itemprop="author"]',
        '.detail-content .author',
        '.author',
    ];

    for (const selector of authorSelectors) {
        const el = doc.querySelector(selector);
        if (el) {
            const text = el.textContent?.trim() || '';
            if (text && text.length < 100) {
                return decodeHTML(text.replace(/^(Tác giả|Phóng viên|Theo|Ảnh|Bài và ảnh):\s*/i, '').trim());
            }
        }
    }

    const paragraphs = doc.querySelectorAll('.detail-cmain p, [itemprop="articleBody"] p, .detail-content p');
    if (paragraphs.length > 0) {
        const lastP = paragraphs[paragraphs.length - 1].textContent?.trim() || '';
        if (lastP && lastP.length < 50 && !lastP.includes('.')) {
            return decodeHTML(lastP);
        }
    }

    return 'Ban Biên Tập';
}


async function fetchArticleHtml(articleUrl: string): Promise<string> {
    // 1. Vite Local Proxy (/api-tn-rss)
    try {
        const parsed = new URL(articleUrl);
        const localPath = `/api-tn-rss${parsed.pathname}${parsed.search}`;
        const res = await fetch(localPath, { signal: AbortSignal.timeout(4000) });
        if (res.ok) {
            const text = await res.text();
            if (text.includes('itemprop="articleBody"') || text.includes('detail-cmain') || text.includes('detail-content')) {
                return text;
            }
        }
    } catch {

    }

    // 2. allorigins raw proxy
    try {
        const proxyUrl = `https://api.allorigins.win/raw?url=${encodeURIComponent(articleUrl)}`;
        const res = await fetch(proxyUrl, { signal: AbortSignal.timeout(5000) });
        if (res.ok) {
            const text = await res.text();
            if (text.includes('itemprop="articleBody"') || text.includes('detail-cmain') || text.includes('detail-content')) {
                return text;
            }
        }
    } catch {

    }

    // 3 codetabs proxy
    try {
        const proxyUrl = `https://api.codetabs.com/v1/proxy?quest=${encodeURIComponent(articleUrl)}`;
        const res = await fetch(proxyUrl, { signal: AbortSignal.timeout(5000) });
        if (res.ok) {
            const text = await res.text();
            if (text.includes('itemprop="articleBody"') || text.includes('detail-cmain') || text.includes('detail-content')) {
                return text;
            }
        }
    } catch {
        // Bỏ qua
    }

    throw new Error('Không thể fetch HTML bài báo');
}


function generateSmartMockContent(article: NewsArticle): FullArticleContent {
    const title = decodeHTML(article.title);
    const desc = decodeHTML(article.description || 'Thông tin chi tiết đang được cập nhật.');

    const authorMap: Record<string, string[]> = {
        'chinh-tri': ['Hoài Nam', 'Thu Hằng', 'Minh Chiến'],
        'thoi-su': ['Lê Thanh Sơn', 'Nguyễn Hoài Nam', 'Phạm Minh Tuấn'],
        'the-gioi': ['Văn Khoa', 'Quỳnh Trung', 'Bảo Hưng'],
        'kinh-te': ['Trần Phú Minh', 'Hoàng Yến', 'Đình Dũng'],
        'doi-song': ['Lam Ngọc', 'Thanh Vy', 'Nhật Hạ'],
        'the-thao': ['Đăng Khoa', 'Quốc Việt', 'Minh Hải'],
        'giai-tri': ['Thúy Hằng', 'Phan Cao Tùng', 'Ngọc Duyên'],
        'cong-nghe': ['Thành Luân', 'Thế Duyệt', 'Huy Đạt'],
        'xe': ['Thanh Tùng', 'Minh Quân', 'Gia Linh'],
        'suc-khoe': ['BS. Nguyễn Hoàng Sơn', 'Thu Ngân', 'Liên Châu'],
        'giao-duc': ['Đăng Nguyên', 'Bích Thanh', 'Hà Ánh'],
        'du-lich': ['Linh Trang', 'Hữu Thắng', 'Mai Phương'],
    };

    const parentCategory = article.category.split('/')[0];
    const authors = authorMap[article.category] || authorMap[parentCategory] || ['Minh Nhật', 'Trần Thu Hà', 'Anh Vũ'];
    const chosenAuthor = authors[Math.abs(title.length) % authors.length];

    const paragraph1 = `${desc} Theo các thông tin ghi nhận thực tế, sự việc đang nhận được sự quan tâm lớn từ bạn đọc và giới chuyên môn.`;
    const paragraph2 = `Trao đổi về vấn đề này, đại diện các đơn vị liên quan cho biết đang theo dõi sát sao diễn biến và triển khai các phương án cụ thể để bảo đảm tính kịp thời, minh bạch và hiệu quả trong thực tế.`;
    const paragraph3 = `Trong thời gian tới, các cơ quan chức năng sẽ tiếp tục rà soát, tổng hợp và cập nhật thông tin chính thức đến người dân và bạn đọc quan tâm.`;

    const contentHtml = `
        <p class="article-lead fw-semibold mb-4 fs-5" style="line-height: 1.7;">
            ${paragraph1}
        </p>

        ${article.thumbnail ? `
            <figure class="text-center my-4">
                <img src="${article.thumbnail}" alt="${title}" class="img-fluid rounded mx-auto d-block shadow-sm" style="max-height: 480px; object-fit: cover;" />
                <figcaption class="text-muted small fst-italic mt-2">${title}</figcaption>
            </figure>
        ` : ''}

        <h3 class="fw-bold my-4 fs-5 text-danger border-start border-danger border-3 ps-3">
            Diễn biến và thông tin liên quan
        </h3>

        <p class="article-paragraph mb-3">
            ${paragraph2}
        </p>

        <blockquote>
            "Thông tin tóm tắt đang hiển thị ở chế độ dự phòng do không thể kết nối trực tiếp tới nguồn bài viết gốc."
        </blockquote>

        <p class="article-paragraph mb-4">
            ${paragraph3}
        </p>
    `;

    return {
        contentHtml,
        author: chosenAuthor,
        source: 'mock',
    };
}


export async function getFullArticleContent(article: NewsArticle): Promise<FullArticleContent> {
    if (!article.link || !article.link.startsWith('http')) {
        return generateSmartMockContent(article);
    }

    try {
        const html = await fetchArticleHtml(article.link);
        const parser = new DOMParser();
        const doc = parser.parseFromString(html, 'text/html');

        const contentContainer =
            doc.querySelector('[itemprop="articleBody"]') ||
            doc.querySelector('.detail-cmain') ||
            doc.querySelector('.detail-content') ||
            doc.querySelector('#content-detail');

        if (contentContainer) {
            const author = extractAuthor(doc);
            const cleanedHtml = cleanArticleElement(contentContainer, article);

            if (cleanedHtml.length > 150) {
                return {
                    contentHtml: cleanedHtml,
                    author: author || 'Ban Biên Tập',
                    source: 'scraped',
                };
            }
        }
    } catch (err) {
        console.warn(`[articleDetailService] Không thể cào dữ liệu thật từ ${article.link}, chuyển sang chế độ dự phòng:`, err);
    }

    return generateSmartMockContent(article);
}