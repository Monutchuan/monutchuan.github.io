// ========== 维基页面数据加载 ==========
const WIKI_APIS = {
    zh: 'https://mtc.fandom.com/zh/api.php',
    en: 'https://mtc.fandom.com/api.php'
};

const WIKI_TITLES = {
    zh: 'MTC 中文维基',
    en: 'MTC English Wiki'
};

let currentLang = 'zh';
let allPages = [];
let isLoading = false;

// HTML 转义函数
function escapeHtml(str) {
    if (!str) return '';
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

// 获取页面列表
async function fetchWikiPages(lang) {
    const apiUrl = WIKI_APIS[lang];
    const pages = [];
    let apContinue = null;

    try {
        do {
            let url = `${apiUrl}?action=query&list=allpages&aplimit=500&format=json&origin=*`;
            if (apContinue) {
                url += `&apcontinue=${encodeURIComponent(apContinue)}`;
            }

            const response = await fetch(url, {
                headers: { 'Accept': 'application/json' }
            });
            if (!response.ok) throw new Error(`Wiki API error: ${response.status}`);

            const data = await response.json();
            const batch = data.query?.allpages || [];
            pages.push(...batch);

            apContinue = data.continue?.apcontinue || null;
        } while (apContinue);

        return pages.filter(p => p.ns === 0); // 只保留主命名空间
    } catch (error) {
        console.error('Failed to fetch wiki pages:', error);
        return [];
    }
}

// 获取页面内容
async function fetchWikiPageContent(lang, pageTitle) {
    const apiUrl = WIKI_APIS[lang];
    try {
        const url = `${apiUrl}?action=parse&page=${encodeURIComponent(pageTitle)}&prop=text|categories|links&format=json&origin=*`;
        const response = await fetch(url, {
            headers: { 'Accept': 'application/json' }
        });
        if (!response.ok) throw new Error(`Wiki API error: ${response.status}`);

        const data = await response.json();
        return data.parse || null;
    } catch (error) {
        console.error('Failed to fetch wiki page:', error);
        return null;
    }
}

// 清理 HTML 内容，只保留主要内容
function sanitizeWikiContent(html) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, 'text/html');

    // 移除不需要的元素
    const unwanted = [
        '.printfooter',
        '.catlinks',
        '.mw-parser-output > .navbox',
        '.mw-parser-output > .side-box',
        '.mw-editsection',
        'table.wikitable',
        '.reference',
        '.references',
        '.toc',
        '#toc'
    ];
    unwanted.forEach(selector => {
        doc.querySelectorAll(selector).forEach(el => el.remove());
    });

    // 获取主要内容
    const content = doc.querySelector('.mw-parser-output');
    if (!content) return html;

    return content.innerHTML;
}

// ========== 视图渲染 ==========

// 渲染页面列表
function renderPageList(pages) {
    const list = document.getElementById('wikiList');
    const loading = document.getElementById('wikiLoading');
    const content = document.getElementById('wikiContent');

    loading.style.display = 'none';
    content.style.display = 'none';
    list.style.display = 'block';

    if (pages.length === 0) {
        list.innerHTML = `<div class="wiki-empty" data-i18n="wiki.empty">${getI18nText('wiki.empty')}</div>`;
        return;
    }

    // 按标题排序
    pages.sort((a, b) => a.title.localeCompare(b.title));

    list.innerHTML = `
        <div class="wiki-search">
            <input type="text" id="wikiSearchInput" placeholder="${getI18nText('wiki.searchPlaceholder')}" data-i18n-placeholder="wiki.searchPlaceholder">
        </div>
        <div class="wiki-stats">${getI18nText('wiki.pageCount', { count: pages.length })}</div>
        <div class="wiki-pages">
            ${pages.map((page, index) => `
                <div class="wiki-page-item" data-title="${escapeHtml(page.title)}" tabindex="${index}">
                    ${escapeHtml(page.title)}
                </div>
            `).join('')}
        </div>
    `;

    // 绑定搜索事件
    const searchInput = document.getElementById('wikiSearchInput');
    searchInput.addEventListener('input', handleSearch);

    // 绑定点击事件
    list.querySelectorAll('.wiki-page-item').forEach(item => {
        item.addEventListener('click', () => {
            const title = item.getAttribute('data-title');
            loadPageContent(title);
        });
    });
}

// 处理搜索
function handleSearch(e) {
    const query = e.target.value.toLowerCase();
    const items = document.querySelectorAll('.wiki-page-item');
    items.forEach(item => {
        const title = item.getAttribute('data-title').toLowerCase();
        item.style.display = title.includes(query) ? 'block' : 'none';
    });
}

// 渲染页面内容
async function loadPageContent(pageTitle) {
    const list = document.getElementById('wikiList');
    const content = document.getElementById('wikiContent');
    const loading = document.getElementById('wikiLoading');

    list.style.display = 'none';
    content.style.display = 'block';
    loading.style.display = 'block';
    loading.textContent = getI18nText('wiki.loading');

    content.innerHTML = '';

    const data = await fetchWikiPageContent(currentLang, pageTitle);

    loading.style.display = 'none';

    if (!data) {
        content.innerHTML = `<div class="wiki-error">${getI18nText('wiki.error')}</div>`;
        return;
    }

    const sanitizedHtml = sanitizeWikiContent(data.text['*']);
    const categories = (data.categories || []).map(c => c['*']);

    content.innerHTML = `
        <div class="wiki-page-view">
            <div class="wiki-page-header">
                <button class="wiki-back-btn" id="wikiBackBtn">← ${getI18nText('wiki.back')}</button>
                <h1 class="wiki-page-title">${escapeHtml(pageTitle)}</h1>
            </div>
            <div class="wiki-page-body">
                ${sanitizedHtml}
            </div>
            ${categories.length > 0 ? `
                <div class="wiki-page-categories">
                    <span class="wiki-categories-label">${getI18nText('wiki.categories')}:</span>
                    ${categories.map(cat => `<span class="wiki-category-tag">${escapeHtml(cat)}</span>`).join('')}
                </div>
            ` : ''}
            <div class="wiki-page-footer">
                <a href="https://${currentLang === 'zh' ? 'mtc.fandom.com/zh' : 'mtc.fandom.com'}/wiki/${encodeURIComponent(pageTitle)}" 
                   target="_blank" rel="noopener" class="wiki-source-link">
                    ${getI18nText('wiki.source')} ↗
                </a>
            </div>
        </div>
    `;

    // 绑定返回按钮
    document.getElementById('wikiBackBtn').addEventListener('click', showPageList);

    // 处理内容中的内部链接
    bindInternalLinks(content);

    // 滚动到顶部
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// 绑定内部链接点击事件
function bindInternalLinks(container) {
    container.querySelectorAll('a[href]').forEach(link => {
        const href = link.getAttribute('href');
        // 检查是否是维基内部链接
        if (href.startsWith('/wiki/')) {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const title = decodeURIComponent(href.replace('/wiki/', ''));
                loadPageContent(title);
            });
        } else if (href.startsWith('#')) {
            // 锚点链接正常工作
        } else {
            // 外部链接在新标签打开
            link.setAttribute('target', '_blank');
            link.setAttribute('rel', 'noopener');
        }
    });
}

// 显示页面列表
function showPageList() {
    const list = document.getElementById('wikiList');
    const content = document.getElementById('wikiContent');

    list.style.display = 'block';
    content.style.display = 'none';
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ========== 国际化辅助 ==========
function getI18nText(key, params = {}) {
    if (window.I18N && window.I18N.translations[key]) {
        let text = window.I18N.translations[key];
        // 替换参数
        Object.keys(params).forEach(k => {
            text = text.replace(`{${k}}`, params[k]);
        });
        return text;
    }
    return key;
}

// ========== 初始化 ==========
async function initWiki() {
    const savedLang = localStorage.getItem('mtc_lang') || 'zh';
    currentLang = savedLang;

    const loading = document.getElementById('wikiLoading');
    loading.style.display = 'block';
    loading.textContent = getI18nText('wiki.loading');

    allPages = await fetchWikiPages(currentLang);
    renderPageList(allPages);
}

// 语言切换时重新加载
document.addEventListener('languagechange', (e) => {
    currentLang = e.detail.lang;
    // 清空内容，重新加载列表
    allPages = [];
    const loading = document.getElementById('wikiLoading');
    loading.style.display = 'block';
    loading.textContent = getI18nText('wiki.loading');
    
    const list = document.getElementById('wikiList');
    const content = document.getElementById('wikiContent');
    list.style.display = 'none';
    content.style.display = 'none';

    fetchWikiPages(currentLang).then(pages => {
        allPages = pages;
        renderPageList(allPages);
    });
});

// 页面加载完成后初始化
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initWiki);
} else {
    initWiki();
}
