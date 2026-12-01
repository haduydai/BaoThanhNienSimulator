
import { XMLParser } from 'fast-xml-parser';
import { decodeHTML, decodeHTMLEntities } from '../utils/decodeHTML';

export { decodeHTML, decodeHTMLEntities };

export interface NewsArticle {
    id: string;           // GUID hoặc link bài viết
    title: string;        // Tiêu đề bài viết
    link: string;         // Link gốc bài viết trên thanhnien.vn
    pubDate: string;      // Ngày xuất bản ISO
    description: string;  // Tóm tắt nội dung thuần text
    thumbnail: string;    // URL ảnh đại diện
    category: string;     // Chuyên mục slug
}
//12 chuyên mục chính thức Báo Thanh Niên
export const RSS_FEEDS: Record<string, string> = {
    'trang-chu': 'https://thanhnien.vn/rss/home.rss',

    'chinh-tri': 'https://thanhnien.vn/rss/chinh-tri.rss',
    'chinh-tri/su-kien': 'https://thanhnien.vn/rss/chinh-tri/su-kien.rss',
    'chinh-tri/vuon-minh-trong-ky-nguyen-moi': 'https://thanhnien.vn/rss/chinh-tri/vuon-minh-trong-ky-nguyen-moi.rss',
    'chinh-tri/bao-ve-nen-tang-tu-tuong-cua-dang': 'https://thanhnien.vn/rss/chinh-tri/bao-ve-nen-tang-tu-tuong-cua-dang.rss',

    'thoi-su': 'https://thanhnien.vn/rss/thoi-su.rss',
    'thoi-su/phap-luat': 'https://thanhnien.vn/rss/thoi-su/phap-luat.rss',
    'thoi-su/dan-sinh': 'https://thanhnien.vn/rss/thoi-su/dan-sinh.rss',
    'thoi-su/lao-dong-viec-lam': 'https://thanhnien.vn/rss/thoi-su/lao-dong-viec-lam.rss',
    'thoi-su/quyen-duoc-biet': 'https://thanhnien.vn/rss/thoi-su/quyen-duoc-biet.rss',
    'thoi-su/phong-su-dieu-tra': 'https://thanhnien.vn/rss/thoi-su/phong-su-dieu-tra.rss',
    'thoi-su/quoc-phong': 'https://thanhnien.vn/rss/thoi-su/quoc-phong.rss',
    'thoi-su/chong-tin-gia': 'https://thanhnien.vn/rss/thoi-su/chong-tin-gia.rss',
    'thoi-su/thanh-tuu-y-khoa': 'https://thanhnien.vn/rss/thoi-su/thanh-tuu-y-khoa.rss',

    'the-gioi': 'https://thanhnien.vn/rss/the-gioi.rss',
    'the-gioi/kinh-te-the-gioi': 'https://thanhnien.vn/rss/the-gioi/kinh-te-the-gioi.rss',
    'the-gioi/quan-su': 'https://thanhnien.vn/rss/the-gioi/quan-su.rss',
    'the-gioi/goc-nhin': 'https://thanhnien.vn/rss/the-gioi/goc-nhin.rss',
    'the-gioi/ho-so': 'https://thanhnien.vn/rss/the-gioi/ho-so.rss',
    'the-gioi/nguoi-viet-nam-chau': 'https://thanhnien.vn/rss/the-gioi/nguoi-viet-nam-chau.rss',
    'the-gioi/chuyen-la': 'https://thanhnien.vn/rss/the-gioi/chuyen-la.rss',

    'kinh-te': 'https://thanhnien.vn/rss/kinh-te.rss',
    'kinh-te/kinh-te-xanh': 'https://thanhnien.vn/rss/kinh-te/kinh-te-xanh.rss',
    'kinh-te/chinh-sach-phat-trien': 'https://thanhnien.vn/rss/kinh-te/chinh-sach-phat-trien.rss',
    'kinh-te/ngan-hang': 'https://thanhnien.vn/rss/kinh-te/ngan-hang.rss',
    'kinh-te/chung-khoan': 'https://thanhnien.vn/rss/kinh-te/chung-khoan.rss',
    'kinh-te/doanh-nghiep': 'https://thanhnien.vn/rss/kinh-te/doanh-nghiep.rss',
    'kinh-te/khat-vong-viet-nam': 'https://thanhnien.vn/rss/kinh-te/khat-vong-viet-nam.rss',
    'kinh-te/lam-giau': 'https://thanhnien.vn/rss/kinh-te/lam-giau.rss',
    'kinh-te/dia-oc': 'https://thanhnien.vn/rss/kinh-te/dia-oc.rss',

    'doi-song': 'https://thanhnien.vn/rss/doi-song.rss',
    'doi-song/thanh-nien-va-toi': 'https://thanhnien.vn/rss/doi-song/thanh-nien-va-toi.rss',
    'doi-song/tet-yeu-thuong': 'https://thanhnien.vn/rss/doi-song/tet-yeu-thuong.rss',
    'doi-song/nguoi-song-quanh-ta': 'https://thanhnien.vn/rss/doi-song/nguoi-song-quanh-ta.rss',
    'doi-song/gia-dinh': 'https://thanhnien.vn/rss/doi-song/gia-dinh.rss',
    'doi-song/am-thuc': 'https://thanhnien.vn/rss/doi-song/am-thuc.rss',
    'doi-song/cong-dong': 'https://thanhnien.vn/rss/doi-song/cong-dong.rss',
    'doi-song/mot-nua-the-gioi': 'https://thanhnien.vn/rss/doi-song/mot-nua-the-gioi.rss',
    'doi-song/khat-vong-nam-rong': 'https://thanhnien.vn/rss/doi-song/khat-vong-nam-rong.rss',

    'suc-khoe': 'https://thanhnien.vn/rss/suc-khoe.rss',
    'suc-khoe/khoe-dep-moi-ngay': 'https://thanhnien.vn/rss/suc-khoe/khoe-dep-moi-ngay.rss',
    'suc-khoe/lam-dep': 'https://thanhnien.vn/rss/suc-khoe/lam-dep.rss',
    'suc-khoe/gioi-tinh': 'https://thanhnien.vn/rss/suc-khoe/gioi-tinh.rss',
    'suc-khoe/y-te-thong-minh': 'https://thanhnien.vn/rss/suc-khoe/y-te-thong-minh.rss',
    'suc-khoe/tham-my-an-toan': 'https://thanhnien.vn/rss/suc-khoe/tham-my-an-toan.rss',
    'suc-khoe/tin-hay-y-te': 'https://thanhnien.vn/rss/suc-khoe/tin-hay-y-te.rss',

    'gioi-tre': 'https://thanhnien.vn/rss/gioi-tre.rss',
    'gioi-tre/song-yeu-an-choi': 'https://thanhnien.vn/rss/gioi-tre/song-yeu-an-choi.rss',
    'gioi-tre/tiep-suc-gen-z-mua-thi': 'https://thanhnien.vn/rss/gioi-tre/tiep-suc-gen-z-mua-thi.rss',
    'gioi-tre/co-hoi-nghe-nghiep': 'https://thanhnien.vn/rss/gioi-tre/co-hoi-nghe-nghiep.rss',
    'gioi-tre/doan-hoi': 'https://thanhnien.vn/rss/gioi-tre/doan-hoi.rss',
    'gioi-tre/ket-noi': 'https://thanhnien.vn/rss/gioi-tre/ket-noi.rss',
    'gioi-tre/khoi-nghiep': 'https://thanhnien.vn/rss/gioi-tre/khoi-nghiep.rss',
    'gioi-tre/the-gioi-mang': 'https://thanhnien.vn/rss/gioi-tre/the-gioi-mang.rss',
    'gioi-tre/guong-mat-tre': 'https://thanhnien.vn/rss/gioi-tre/guong-mat-tre.rss',

    'giao-duc': 'https://thanhnien.vn/rss/giao-duc.rss',
    'giao-duc/tuyen-sinh': 'https://thanhnien.vn/rss/giao-duc/tuyen-sinh.rss',
    'giao-duc/chon-nghe-chon-truong': 'https://thanhnien.vn/rss/giao-duc/chon-nghe-chon-truong.rss',
    'giao-duc/du-hoc': 'https://thanhnien.vn/rss/giao-duc/du-hoc.rss',
    'giao-duc/nha-truong': 'https://thanhnien.vn/rss/giao-duc/nha-truong.rss',
    'giao-duc/phu-huynh': 'https://thanhnien.vn/rss/giao-duc/phu-huynh.rss',
    'giao-duc/tra-cuu-diem-thi': 'https://thanhnien.vn/rss/giao-duc/tra-cuu-diem-thi.rss',
    'giao-duc/cam-nang-tuyen-sinh-2026': 'https://thanhnien.vn/rss/giao-duc/cam-nang-tuyen-sinh-2026.rss',
    'giao-duc/on-thi-tot-nghiep': 'https://thanhnien.vn/rss/giao-duc/on-thi-tot-nghiep.rss',

    'du-lich': 'https://thanhnien.vn/rss/du-lich.rss',
    'du-lich/cau-chuyen-du-lich': 'https://thanhnien.vn/rss/du-lich/cau-chuyen-du-lich.rss',
    'du-lich/kham-pha': 'https://thanhnien.vn/rss/du-lich/kham-pha.rss',
    'du-lich/tin-tuc-su-kien': 'https://thanhnien.vn/rss/du-lich/tin-tuc-su-kien.rss',
    'du-lich/choi-gi-an-dau-di-the-nao': 'https://thanhnien.vn/rss/du-lich/choi-gi-an-dau-di-the-nao.rss',
    'du-lich/bat-dong-san-du-lich': 'https://thanhnien.vn/rss/du-lich/bat-dong-san-du-lich.rss',

    'van-hoa': 'https://thanhnien.vn/rss/van-hoa.rss',
    'van-hoa/song-dep': 'https://thanhnien.vn/rss/van-hoa/song-dep.rss',
    'van-hoa/cau-chuyen-van-hoa': 'https://thanhnien.vn/rss/van-hoa/cau-chuyen-van-hoa.rss',
    'van-hoa/khao-cuu': 'https://thanhnien.vn/rss/van-hoa/khao-cuu.rss',
    'van-hoa/xem-nghe': 'https://thanhnien.vn/rss/van-hoa/xem-nghe.rss',
    'van-hoa/sach-hay': 'https://thanhnien.vn/rss/van-hoa/sach-hay.rss',
    'van-hoa/mon-ngon-ha-noi': 'https://thanhnien.vn/rss/van-hoa/mon-ngon-ha-noi.rss',
    'van-hoa/nghia-tinh-mien-tay': 'https://thanhnien.vn/rss/van-hoa/nghia-tinh-mien-tay.rss',
    'van-hoa/hao-khi-mien-dong': 'https://thanhnien.vn/rss/van-hoa/hao-khi-mien-dong.rss',

    'giai-tri': 'https://thanhnien.vn/rss/giai-tri.rss',
    'giai-tri/ket-noi': 'https://thanhnien.vn/rss/giai-tri/ket-noi.rss',
    'giai-tri/phim': 'https://thanhnien.vn/rss/giai-tri/phim.rss',
    'giai-tri/truyen-hinh': 'https://thanhnien.vn/rss/giai-tri/truyen-hinh.rss',
    'giai-tri/doi-nghe-si': 'https://thanhnien.vn/rss/giai-tri/doi-nghe-si.rss',

    'the-thao': 'https://thanhnien.vn/rss/the-thao.rss',
    'the-thao/bong-da-thanh-nien-sinh-vien': 'https://thanhnien.vn/rss/the-thao/bong-da-thanh-nien-sinh-vien.rss',
    'the-thao/bong-da-viet-nam': 'https://thanhnien.vn/rss/the-thao/bong-da-viet-nam.rss',
    'the-thao/bong-da-quoc-te': 'https://thanhnien.vn/rss/the-thao/bong-da-quoc-te.rss',
    'the-thao/the-thao-va-cong-dong': 'https://thanhnien.vn/rss/the-thao/the-thao-va-cong-dong.rss',
    'the-thao/cac-mon-khac': 'https://thanhnien.vn/rss/the-thao/cac-mon-khac.rss',

    'cong-nghe': 'https://thanhnien.vn/rss/cong-nghe.rss',
    'cong-nghe/tin-tuc-cong-nghe': 'https://thanhnien.vn/rss/cong-nghe/tin-tuc-cong-nghe.rss',
    'cong-nghe/blockchain': 'https://thanhnien.vn/rss/cong-nghe/blockchain.rss',
    'cong-nghe/san-pham': 'https://thanhnien.vn/rss/cong-nghe/san-pham.rss',
    'cong-nghe/xu-huong-chuyen-doi-so': 'https://thanhnien.vn/rss/cong-nghe/xu-huong-chuyen-doi-so.rss',
    'cong-nghe/thu-thuat': 'https://thanhnien.vn/rss/cong-nghe/thu-thuat.rss',
    'cong-nghe/game': 'https://thanhnien.vn/rss/cong-nghe/game.rss',

    'xe': 'https://thanhnien.vn/rss/xe.rss',
    'xe/thi-truong': 'https://thanhnien.vn/rss/xe/thi-truong.rss',
    'xe/xe-xanh': 'https://thanhnien.vn/rss/xe/xe-xanh.rss',
    'xe/danh-gia-xe': 'https://thanhnien.vn/rss/xe/danh-gia-xe.rss',
    'xe/tu-van': 'https://thanhnien.vn/rss/xe/tu-van.rss',
    'xe/video': 'https://thanhnien.vn/rss/xe/video.rss',
    'xe/dien-dan': 'https://thanhnien.vn/rss/xe/dien-dan.rss',
    'xe/xe-giao-thong': 'https://thanhnien.vn/rss/xe/xe-giao-thong.rss',

    'thoi-trang-tre': 'https://thanhnien.vn/rss/thoi-trang-tre.rss',
    'thoi-trang-tre/thoi-trang-247': 'https://thanhnien.vn/rss/thoi-trang-tre/thoi-trang-247.rss',
    'thoi-trang-tre/giu-dang': 'https://thanhnien.vn/rss/thoi-trang-tre/giu-dang.rss',
    'thoi-trang-tre/thoi-trang-nghe-nghiep': 'https://thanhnien.vn/rss/thoi-trang-tre/thoi-trang-nghe-nghiep.rss',
    'thoi-trang-tre/tan-huong': 'https://thanhnien.vn/rss/thoi-trang-tre/tan-huong.rss',
    'thoi-trang-tre/video': 'https://thanhnien.vn/rss/thoi-trang-tre/video.rss',
    'thoi-trang-tre/thu-vien-thoi-trang': 'https://thanhnien.vn/rss/thoi-trang-tre/thu-vien-thoi-trang.rss',

    'ban-doc': 'https://thanhnien.vn/rss/ban-doc.rss',
    'ban-doc/la-thu-tam-su': 'https://thanhnien.vn/rss/ban-doc/la-thu-tam-su.rss',
    'ban-doc/hoi-va-dap': 'https://thanhnien.vn/rss/ban-doc/hoi-va-dap.rss',
    'ban-doc/tu-don-thu-ban-doc': 'https://thanhnien.vn/rss/ban-doc/tu-don-thu-ban-doc.rss',
    'ban-doc/tam-long-vang': 'https://thanhnien.vn/rss/ban-doc/tam-long-vang.rss',
    'ban-doc/la-lanh-dum-la-rach': 'https://thanhnien.vn/rss/ban-doc/la-lanh-dum-la-rach.rss',
    'ban-doc/tra-loi-ban-doc': 'https://thanhnien.vn/rss/ban-doc/tra-loi-ban-doc.rss',
    'ban-doc/co-quan-chua-tra-loi-ban-doc': 'https://thanhnien.vn/rss/ban-doc/co-quan-chua-tra-loi-ban-doc.rss',
    'ban-doc/ban-doc-viet': 'https://thanhnien.vn/rss/ban-doc/ban-doc-viet.rss',

    'tieu-dung-thong-minh': 'https://thanhnien.vn/rss/tieu-dung-thong-minh.rss',
    'tieu-dung-thong-minh/moi-moi-moi': 'https://thanhnien.vn/rss/tieu-dung-thong-minh/moi-moi-moi.rss',
    'tieu-dung-thong-minh/mua-mot-cham': 'https://thanhnien.vn/rss/tieu-dung-thong-minh/mua-mot-cham.rss',
    'tieu-dung-thong-minh/o-dau-re': 'https://thanhnien.vn/rss/tieu-dung-thong-minh/o-dau-re.rss',
    'tieu-dung-thong-minh/goc-nguoi-tieu-dung': 'https://thanhnien.vn/rss/tieu-dung-thong-minh/goc-nguoi-tieu-dung.rss',
};

export const CATEGORY_LABELS: Record<string, string> = {
    'trang-chu': 'Trang chủ',
    'chinh-tri': 'Chính trị',
    'thoi-su': 'Thời sự',
    'the-gioi': 'Thế giới',
    'kinh-te': 'Kinh tế',
    'doi-song': 'Đời sống',
    'suc-khoe': 'Sức khỏe',
    'gioi-tre': 'Giới trẻ',
    'giao-duc': 'Giáo dục',
    'du-lich': 'Du lịch',
    'van-hoa': 'Văn hóa',
    'giai-tri': 'Giải trí',
    'the-thao': 'Thể thao',
    'cong-nghe': 'Công nghệ',
    'xe': 'Xe',
    'thoi-trang-tre': 'Thời trang trẻ',
    'ban-doc': 'Bạn đọc',
    'tieu-dung-thong-minh': 'Tiêu dùng thông minh',
};

// Ảnh đại diện mặc định
const DEFAULT_THUMBNAIL = 'https://thanhnien-static.mediacdn.vn/thanhnien.vn/image/logo_tn.png';

//Chuẩn hóa và so sánh ID ,Link của bài viết với param từ URL
export function isMatchingArticle(article: NewsArticle, targetId: string): boolean {
    if (!article || !targetId) return false;

    const normalize = (str: string): string => {
        try {
            return decodeURIComponent(str).trim().toLowerCase().replace(/\/+$/, '');
        } catch {
            return str.trim().toLowerCase().replace(/\/+$/, '');
        }
    };

    const targetNorm = normalize(targetId);
    const targetRaw = targetId.trim().toLowerCase().replace(/\/+$/, '');

    const candidates = [
        article.id,
        article.link,
        normalize(article.id),
        normalize(article.link),
        article.id.trim().toLowerCase().replace(/\/+$/, ''),
        article.link.trim().toLowerCase().replace(/\/+$/, ''),
    ];

    if (candidates.some((c) => c === targetNorm || c === targetRaw)) {
        return true;
    }

    // So sánh đuôi slug
    try {
        const getSlug = (u: string) => {
            const parts = u.split('/');
            return parts[parts.length - 1]?.split('?')[0] || '';
        };
        const targetSlug = getSlug(targetNorm);
        const articleSlug = getSlug(normalize(article.link || article.id));
        if (targetSlug && articleSlug && targetSlug === articleSlug) {
            return true;
        }
    } catch {
        // bỏ qua
    }

    return false;
}

 //Trích xuất chuỗi giá trị XML là string hoặc object chứa CDATA
function toText(val: unknown): string {
    if (typeof val === 'string') return val;
    if (typeof val === 'number') return String(val);
    if (val && typeof val === 'object') {
        const obj = val as Record<string, unknown>;
        if (typeof obj['__cdata'] === 'string') return obj['__cdata'];
        if (typeof obj['#text'] === 'string') return obj['#text'];
    }
    return '';
}
// Lấy URL ảnh đại diện từ item XML hoặc nội dung description
function extractThumbnail(item: Record<string, unknown>, rawDesc: string): string {

    const imgMatch = rawDesc.match(/<img[^>]+src=["']([^"']+)["']/i);
    if (imgMatch?.[1]) {
        return imgMatch[1];
    }

    const mediaContent = item['media:content'] as Record<string, unknown> | undefined;
    if (mediaContent) {
        const url = (mediaContent['@_url'] ?? mediaContent['url']) as string | undefined;
        if (url) return url;
    }

    const enclosure = item['enclosure'] as Record<string, unknown> | undefined;
    if (enclosure) {
        const url = (enclosure['@_url'] ?? enclosure['url']) as string | undefined;
        if (url) return url;
    }

    return DEFAULT_THUMBNAIL;
}

    // Parser XML cấu hình , auto xử lý CDATA và namespaces
const parser = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: '@_',
    isArray: (name) => name === 'item' || name === 'entry',
    trimValues: true,
});


 //Chuyển đổi dữ liệu thô sang mảng NewsArticle chuẩn

function parseXmlToArticles(xmlString: string, categorySlug: string): NewsArticle[] {
    const result = parser.parse(xmlString) as {
        rss?: { channel?: { item?: Record<string, unknown>[] } };
        feed?: { entry?: Record<string, unknown>[] };
    };

    const rawItems: Record<string, unknown>[] =
        result?.rss?.channel?.item ??
        result?.feed?.entry ??
        [];

    if (rawItems.length === 0) return [];

    return rawItems.map((item, idx) => {
        const link = toText(item['link']) || toText(item['guid']) || '';
        const guid = toText(item['guid']) || link || `tn-${categorySlug}-${idx}-${Date.now()}`;
        const rawTitle = toText(item['title']);
        const rawDesc = toText(item['description'] ?? item['content:encoded'] ?? '');

        const thumbnail = extractThumbnail(item, rawDesc);

        const cleanDesc = rawDesc
            .replace(/<[^>]*>/g, ' ')
            .replace(/\s+/g, ' ')
            .trim();

        const pubDateRaw = toText(item['pubDate']);
        let pubDate = pubDateRaw;
        try {
            const parsedDate = new Date(pubDateRaw);
            if (!isNaN(parsedDate.getTime())) {
                pubDate = parsedDate.toISOString();
            }
        } catch {
            pubDate = new Date().toISOString();
        }

        return {
            id: guid,
            title: decodeHTMLEntities(rawTitle),
            link: decodeHTMLEntities(link),
            pubDate,
            description: decodeHTMLEntities(cleanDesc),
            thumbnail,
            category: categorySlug,
        };
    }).filter(article => article.title.length > 0);
}
 // 1. Vite Proxy  (/api-tn-rss)
 // 2. allorigins raw proxy
 // 3. codetabs proxy
 /// 4. direct fetch

async function fetchXmlString(slug: string): Promise<string> {
    const originalUrl = RSS_FEEDS[slug];
    if (!originalUrl) throw new Error(`Chuyên mục "${slug}" không tồn tại.`);

    // Tầng 1: Vite Proxy (/api-tn-rss/rss/...)
    try {
        const localProxyUrl = `/api-tn-rss/rss/${slug === 'trang-chu' ? 'home' : slug}.rss`;
        const res = await fetch(localProxyUrl, { signal: AbortSignal.timeout(4000) });
        if (res.ok) {
            const text = await res.text();
            if (text.includes('<rss') || text.includes('<feed')) {
                return text;
            }
        }
    } catch {
    }

    // Tầng 2: allorigins.win (chế độ /raw trả về XML trực tiếp)
    try {
        const proxyUrl = `https://api.allorigins.win/raw?url=${encodeURIComponent(originalUrl)}`;
        const res = await fetch(proxyUrl, { signal: AbortSignal.timeout(6000) });
        if (res.ok) {
            const text = await res.text();
            if (text.includes('<rss') || text.includes('<feed')) {
                return text;
            }
        }
    } catch {
    }

    //Tầng 3: codetabs proxy
    try {
        const proxyUrl = `https://api.codetabs.com/v1/proxy?quest=${encodeURIComponent(originalUrl)}`;
        const res = await fetch(proxyUrl, { signal: AbortSignal.timeout(6000) });
        if (res.ok) {
            const text = await res.text();
            if (text.includes('<rss') || text.includes('<feed')) {
                return text;
            }
        }
    } catch {
    }

    //Tầng 4:Fetch trực tiếp
    try {
        const res = await fetch(originalUrl, { signal: AbortSignal.timeout(5000) });
        if (res.ok) {
            const text = await res.text();
            if (text.includes('<rss') || text.includes('<feed')) {
                return text;
            }
        }
    } catch {
        //nỏ qua
    }

    throw new Error(`Không thể kết nối đến máy chủ tin tức cho chuyên mục: ${slug}`);
}

 // Fetch RSS cho 1 Feedc cụ thể
export async function fetchRssFeed(categorySlug: string): Promise<NewsArticle[]> {
    try {
        const xml = await fetchXmlString(categorySlug);
        const articles = parseXmlToArticles(xml, categorySlug);
        if (articles.length > 0) return articles;
    } catch (err) {
        console.warn(`[rssService] Lỗi tải tin ${categorySlug}:`, err);
    }

    // tải thất bại hoặc rỗng->trả về dữ liệu mẫu thực tế dự phòng
    return getFallbackArticles(categorySlug);
}
 //fetch tổng hợp nhiều chuyên mục (cho Trang chủ)
export async function fetchMultipleFeeds(
    categorySlugs: string[] = ['trang-chu']
): Promise<NewsArticle[]> {
    //có trang-chu ưu tiên tải feed trang-chu
    if (categorySlugs.includes('trang-chu')) {
        const homeArticles = await fetchRssFeed('trang-chu');
        if (homeArticles.length >= 10) {
            return homeArticles;
        }
    }
    const results = await Promise.allSettled(
        categorySlugs.map((slug) => fetchRssFeed(slug))
    );

    const articles: NewsArticle[] = [];
    results.forEach((res) => {
        if (res.status === 'fulfilled') {
            articles.push(...res.value);
        }
    });

    //=lọc trùng ID
    const unique = Array.from(new Map(articles.map(a => [a.id, a])).values());

    //Sắp xếp bài mới nhất trước
    unique.sort((a, b) => new Date(b.pubDate).getTime() - new Date(a.pubDate).getTime());

    return unique.length > 0 ? unique : getFallbackArticles('trang-chu');
}

export function getFallbackArticles(category: string): NewsArticle[] {
    const now = new Date();
    return [
        {
            id: 'tn-fb-1',
            title: 'Syria sắp điều hàng ngàn binh sĩ chống Houthi?',
            link: 'https://thanhnien.vn/thoi-su.htm',
            pubDate: new Date(now.getTime() - 15 * 60000).toISOString(),
            description: 'Một số quan chức Yemen tiết lộ rằng hàng ngàn binh sĩ Syria chuẩn bị được triển khai tới Ả Rập Xê Út và Yemen để hỗ trợ quốc tế.',
            thumbnail: 'https://images2.thanhnien.vn/zoom/600_315/528068263637045248/2026/11/7/binh-si-o-yemen-1794062699575793627091-11-0-761-1200-crop-17940627731581360967239.jpg',
            category: category || 'thoi-su'
        },
        {
            id: 'tn-fb-2',
            title: 'Kinh tế Việt Nam tiếp tục đà tăng trưởng tích cực trong quý 4',
            link: 'https://thanhnien.vn/kinh-te.htm',
            pubDate: new Date(now.getTime() - 45 * 60000).toISOString(),
            description: 'Các chỉ số xuất nhập khẩu và thu hút đầu tư nước ngoài FDI đều ghi nhận mức tăng trưởng ấn tượng so với cùng kỳ năm trước.',
            thumbnail: 'https://images2.thanhnien.vn/zoom/600_315/528068263637045248/2024/3/29/kinh-te-viet-nam-1711681283626154562096.jpg',
            category: 'kinh-te'
        },
        {
            id: 'tn-fb-3',
            title: 'Tuyển Việt Nam tích cực chuẩn bị cho các giải đấu quốc tế quan trọng',
            link: 'https://thanhnien.vn/the-thao.htm',
            pubDate: new Date(now.getTime() - 90 * 60000).toISOString(),
            description: 'Ban huấn luyện đưa ra nhiều giáo án rèn thể lực và chiến thuật mới nhằm tăng cường khả năng tranh chấp và tính gắn kết của đội hình.',
            thumbnail: 'https://images2.thanhnien.vn/zoom/600_315/528068263637045248/2024/1/15/doi-tuyen-viet-nam-1705307524953163353521.jpg',
            category: 'the-thao'
        },
        {
            id: 'tn-fb-4',
            title: 'Xu hướng ứng dụng Trí tuệ nhân tạo (AI) trong giáo dục và đời sống số',
            link: 'https://thanhnien.vn/cong-nghe.htm',
            pubDate: new Date(now.getTime() - 150 * 60000).toISOString(),
            description: 'Các giải pháp công nghệ mới giúp cá nhân hoá trải nghiệm học tập và hỗ trợ đắc lực cho công việc của giới trẻ trong kỷ nguyên chuyển đổi số.',
            thumbnail: 'https://images2.thanhnien.vn/zoom/600_315/528068263637045248/2024/4/12/ai-cong-nghe-1712918815124110398048.jpg',
            category: 'cong-nghe'
        },
        {
            id: 'tn-fb-5',
            title: 'Khám phá những điểm du lịch sinh thái hấp dẫn dịp cuối năm',
            link: 'https://thanhnien.vn/du-lich.htm',
            pubDate: new Date(now.getTime() - 210 * 60000).toISOString(),
            description: 'Nhiều tour trải nghiệm văn hoá bản địa và hòa mình vào thiên nhiên đang thu hút đông đảo du khách trẻ đăng ký khám phá.',
            thumbnail: 'https://images2.thanhnien.vn/zoom/600_315/528068263637045248/2024/2/20/du-lich-1708415714782163984365.jpg',
            category: 'du-lich'
        },
        {
            id: 'tn-fb-6',
            title: 'Nhịp sống đô thị: Những không gian sáng tạo thu hút giới trẻ cuối tuần',
            link: 'https://thanhnien.vn/doi-song.htm',
            pubDate: new Date(now.getTime() - 300 * 60000).toISOString(),
            description: 'Các triển lãm nghệ thuật, workshop làm đồ thủ công và không gian cà phê mở mang lại năng lượng tích cực cho ngày nghỉ.',
            thumbnail: 'https://images2.thanhnien.vn/zoom/600_315/528068263637045248/2024/3/10/gioi-tre-sang-tao-1710041285324128945621.jpg',
            category: 'doi-song'
        }
    ];
}