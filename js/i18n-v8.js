// 翻译表仅存中文（zh-Hans / zh-Hant），en 是 HTML 源码，不需要字典
// key 直接用英文原文，查不到返回原文（自然 fallback 英文）
let TRANSLATIONS = {};

const I18N_LANG_BASE = (function()
{
    var s = document.currentScript;
    if (s && s.src)
    {
        try
        {
            return new URL('../translation/', s.src).href;
        }
        catch (e)
        { /* fall through */ }
    }
    return new URL('translation/', document.baseURI).href;
})();

const I18N_CACHE_VERSION = '8.0';
const I18N_STORE_KEY = 'mtc_lang_mode';
const I18N_LEGACY_STORE_KEY = 'mtc_lang';
const STANDARD_LANGS = ['en', 'zh-Hans', 'zh-Hant'];

// LANG_OPTIONS 的 label 就是英文原文，t() 查翻译
const LANG_OPTIONS = [
    { mode: 'auto', label: 'Follow system' },
    { mode: 'zh-Hans', label: '简体中文' },
    { mode: 'zh-Hant', label: '繁體中文' },
    { mode: 'en', label: 'English' }
];

function normalizeMode(mode)
{
    if (!mode) return 'auto';
    const m = mode.toLowerCase();
    if (m === 'zh' || m === 'zh-cn' || m === 'zh-hans') return 'zh-Hans';
    if (m === 'zh-tw' || m === 'zh-hk' || m === 'zh-mo' || m === 'zh-hant') return 'zh-Hant';
    if (m === 'en' || m === 'auto') return m;
    return 'auto';
}

function detectBrowserLang()
{
    const list = (navigator.languages && navigator.languages.length)
        ? navigator.languages
        : [navigator.language];
    for (let i = 0; i < list.length; i++)
    {
        const bl = String(list[i] || '').toLowerCase();
        if (!bl) continue;
        if (bl.startsWith('zh-tw') || bl.startsWith('zh-hk') || bl.startsWith('zh-mo') || bl.includes('hant'))
            return 'zh-Hant';
        if (bl.startsWith('zh')) return 'zh-Hans';
        if (bl.startsWith('en')) return 'en';
    }
    const primary = String(navigator.language || '').toLowerCase();
    return primary.startsWith('zh') ? 'zh-Hans' : 'en';
}

const I18N = {
    langMode: 'auto',
    currentLang: 'en',
    dropdownOpen: false,

    init()
    {
        if (localStorage.getItem(I18N_LEGACY_STORE_KEY) !== null)
            localStorage.removeItem(I18N_LEGACY_STORE_KEY);
        const savedRaw = localStorage.getItem(I18N_STORE_KEY);
        const saved = savedRaw ? normalizeMode(savedRaw) : null;
        this.langMode = (saved && LANG_OPTIONS.some(o => o.mode === saved)) ? saved : 'auto';
        localStorage.setItem(I18N_STORE_KEY, this.langMode);
        this.currentLang = this.langMode === 'auto' ? detectBrowserLang() : this.langMode;

        TRANSLATIONS = {};
        this.applyTranslations();
        this.buildControls();
        document.documentElement.classList.remove('i18n-pending');

        if (this.currentLang !== 'en')
        {
            this.loadLang(this.currentLang).then(() =>
            {
                this.applyTranslations();
                this.refreshControlLabels();
                document.dispatchEvent(new CustomEvent('mtc-languagechange', {
                    detail: { lang: this.currentLang, mode: this.langMode, changed: false, loaded: true }
                }));
            });
        }

        const syncWithSystem = () =>
        {
            if (this.langMode !== 'auto') return;
            const detected = detectBrowserLang();
            if (detected !== this.currentLang)
                this.setLangMode('auto');
        };
        window.addEventListener('languagechange', syncWithSystem);
        document.addEventListener('visibilitychange', () =>
        {
            if (document.visibilityState === 'visible') syncWithSystem();
        });
    },

    async loadLang(lang)
    {
        if (lang === 'en') { TRANSLATIONS = {}; return; }
        const file = lang === 'zh-Hant' ? 'zh-Hant.json' : 'zh-Hans.json';
        try
        {
            const resp = await fetch(I18N_LANG_BASE + file + '?v=' + I18N_CACHE_VERSION);
            if (!resp.ok) throw new Error('HTTP ' + resp.status);
            TRANSLATIONS = await resp.json();
        }
        catch (e)
        {
            TRANSLATIONS = {};
        }
    },

    // key 是英文原文（或参数化模板），查到翻译返回，查不到返回 key
    t(key, params)
    {
        let str = TRANSLATIONS[key] || key;
        if (params && typeof params === 'object')
        {
            str = str.replace(/\{(\w+)\}/g, (m, k) =>
            {
                return params[k] !== undefined ? String(params[k]) : m;
            });
        }
        return str;
    },

    // data-i18n: key 取元素当前 textContent（英文原文）
    applyTranslations()
    {
        document.querySelectorAll('[data-i18n]').forEach(el =>
        {
            if (el.dataset.i18nSrc === undefined) el.dataset.i18nSrc = el.textContent.trim();
            const key = el.dataset.i18nSrc;
            const text = TRANSLATIONS[key] || key;
            if (key && el.textContent !== text) el.textContent = text;
        });
        document.querySelectorAll('[data-i18n-tooltip]').forEach(el =>
        {
            if (el.dataset.i18nTipSrc === undefined) el.dataset.i18nTipSrc = (el.title || '').trim();
            const key = el.dataset.i18nTipSrc;
            const text = TRANSLATIONS[key] || key;
            if (key && el.title !== text) el.title = text;
        });
        document.querySelectorAll('[data-i18n-placeholder]').forEach(el =>
        {
            if (el.dataset.i18nPhSrc === undefined) el.dataset.i18nPhSrc = (el.placeholder || '').trim();
            const key = el.dataset.i18nPhSrc;
            const text = TRANSLATIONS[key] || key;
            if (key && el.placeholder !== text) el.placeholder = text;
        });
        const titleEl = document.querySelector('[data-i18n-title]');
        if (titleEl)
        {
            if (titleEl.dataset.i18nTitleSrc === undefined) titleEl.dataset.i18nTitleSrc = titleEl.textContent.trim();
            const raw = titleEl.dataset.i18nTitleSrc;
            const key = raw.replace(/^MTC\s*-\s*/, '');
            const text = TRANSLATIONS[key];
            document.title = text ? `MTC - ${text}` : raw;
        }

        document.documentElement.lang =
            this.currentLang === 'zh-Hans' ? 'zh-CN' :
                this.currentLang === 'zh-Hant' ? 'zh-Hant-TW' : 'en';
        const footerWikiLink = document.getElementById('footerWikiLink');
        if (footerWikiLink)
        {
            footerWikiLink.href = (this.currentLang === 'zh-Hans' || this.currentLang === 'zh-Hant')
                ? 'https://wiki.mtcteam.cn/zh'
                : 'https://wiki.mtcteam.cn';
        }

        const weatherText = document.getElementById('weatherText');
        if (weatherText)
        {
            if (weatherText.dataset.i18nSrc === undefined) weatherText.dataset.i18nSrc = weatherText.textContent.trim();
            const wt = weatherText.dataset.i18nSrc;
            const text = TRANSLATIONS[wt] || wt;
            if (wt && weatherText.textContent !== text) weatherText.textContent = text;
        }
        this.refreshControlLabels();
    },

    buildControls()
    {
        const topRight = document.querySelector('.top-right');
        if (!topRight) return;
        const oldBtn = topRight.querySelector('[data-lang-switch]') || topRight.querySelector('.lang-switch');
        const wrap = document.createElement('div');
        wrap.className = 'site-controls';
        const control = document.createElement('div');
        control.className = 'ui-control';
        control.innerHTML = `
            <button class="ui-control-btn" type="button" data-role="lang-btn"
                    title="${this.t('Language')}" aria-haspopup="true" aria-expanded="false">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="12" cy="12" r="9"></circle>
                    <path d="M3 12h18M12 3c2.5 2.5 3.5 5.6 3.5 9S14.5 18.5 12 21c-2.5-2.5-3.5-5.6-3.5-9S9.5 5.5 12 3z"></path>
                </svg>
            </button>
            <div class="ui-control-menu" data-role="lang-menu"></div>
        `;
        const menu = control.querySelector('[data-role="lang-menu"]');
        LANG_OPTIONS.forEach(opt =>
        {
            const item = document.createElement('button');
            item.type = 'button';
            item.className = 'ui-control-item';
            item.setAttribute('data-mode', opt.mode);
            item.textContent = this.t(opt.label);
            item.addEventListener('click', (e) =>
            {
                e.stopPropagation();
                this.setLangMode(opt.mode);
            });
            menu.appendChild(item);
        });
        wrap.appendChild(control);
        if (oldBtn)
            oldBtn.replaceWith(wrap);
        else
            topRight.appendChild(wrap);
        const btn = control.querySelector('[data-role="lang-btn"]');
        btn.addEventListener('click', (e) =>
        {
            e.stopPropagation();
            this.toggleDropdown(control, btn);
        });
        this.langControl = control;
        this.langBtn = btn;
        this.updateControlSelection();
    },

    toggleDropdown(control, btn)
    {
        const willOpen = !control.classList.contains('open');
        document.querySelectorAll('.ui-control.open').forEach(c =>
        {
            c.classList.remove('open');
            const b = c.querySelector('.ui-control-btn');
            if (b) b.setAttribute('aria-expanded', 'false');
        });
        if (willOpen)
        {
            control.classList.add('open');
            btn.setAttribute('aria-expanded', 'true');
        }
    },

    refreshControlLabels()
    {
        if (!this.langControl) return;
        const btn = this.langControl.querySelector('[data-role="lang-btn"]');
        if (btn) btn.title = this.t('Language');
        this.langControl.querySelectorAll('.ui-control-item').forEach(item =>
        {
            const opt = LANG_OPTIONS.find(o => o.mode === item.getAttribute('data-mode'));
            if (opt) item.textContent = this.t(opt.label);
        });
    },

    updateControlSelection()
    {
        if (!this.langControl) return;
        this.langControl.querySelectorAll('.ui-control-item').forEach(item =>
        {
            const active = item.getAttribute('data-mode') === this.langMode;
            item.classList.toggle('selected', active);
            item.setAttribute('aria-selected', active ? 'true' : 'false');
        });
    },

    async setLangMode(mode)
    {
        if (!LANG_OPTIONS.some(o => o.mode === mode)) return;
        this.langMode = mode;
        localStorage.setItem(I18N_STORE_KEY, mode);
        const newLang = mode === 'auto' ? detectBrowserLang() : mode;
        const langChanged = newLang !== this.currentLang;
        this.currentLang = newLang;
        this.updateControlSelection();
        await this.loadLang(newLang);
        this.applyTranslations();
        if (this.langControl) this.langControl.classList.remove('open');
        if (this.langBtn) this.langBtn.setAttribute('aria-expanded', 'false');
        document.dispatchEvent(new CustomEvent('mtc-languagechange', {
            detail: { lang: newLang, mode: mode, changed: langChanged }
        }));
        document.dispatchEvent(new CustomEvent('languagechange', { detail: { lang: newLang, mode: mode } }));
        if (typeof updateWeather === 'function') updateWeather();
    },

    switchLang(lang)
    {
        this.setLangMode(lang);
    }
};

// head 里提前确定语言，MutationObserver 捕获后续 DOM 插入
(function primeLanguage()
{
    try
    {
        if (localStorage.getItem(I18N_LEGACY_STORE_KEY) !== null)
            localStorage.removeItem(I18N_LEGACY_STORE_KEY);
        const saved = localStorage.getItem(I18N_STORE_KEY);
        I18N.langMode = (saved && LANG_OPTIONS.some(o => o.mode === saved)) ? saved : 'auto';
    }
    catch (e)
    {
        I18N.langMode = 'auto';
    }
    I18N.currentLang = I18N.langMode === 'auto' ? detectBrowserLang() : I18N.langMode;
    TRANSLATIONS = {};
})();

function translateParsedNode(node)
{
    const apply = (el) =>
    {
        if (el.hasAttribute('data-i18n'))
        {
            if (el.dataset.i18nSrc === undefined) el.dataset.i18nSrc = el.textContent.trim();
            const key = el.dataset.i18nSrc;
            const text = TRANSLATIONS[key] || key;
            if (key && el.textContent !== text) el.textContent = text;
        }
        if (el.hasAttribute('data-i18n-tooltip'))
        {
            if (el.dataset.i18nTipSrc === undefined) el.dataset.i18nTipSrc = (el.title || '').trim();
            const key = el.dataset.i18nTipSrc;
            const text = TRANSLATIONS[key] || key;
            if (key && el.title !== text) el.title = text;
        }
        if (el.hasAttribute('data-i18n-placeholder'))
        {
            if (el.dataset.i18nPhSrc === undefined) el.dataset.i18nPhSrc = (el.placeholder || '').trim();
            const key = el.dataset.i18nPhSrc;
            const text = TRANSLATIONS[key] || key;
            if (key && el.placeholder !== text) el.placeholder = text;
        }
        if (el.hasAttribute('data-i18n-title'))
        {
            if (el.dataset.i18nTitleSrc === undefined) el.dataset.i18nTitleSrc = el.textContent.trim();
            const raw = el.dataset.i18nTitleSrc;
            const key = raw.replace(/^MTC\s*-\s*/, '');
            const text = TRANSLATIONS[key];
            document.title = text ? `MTC - ${text}` : raw;
        }
    };
    apply(node);
    node.querySelectorAll('[data-i18n], [data-i18n-tooltip], [data-i18n-placeholder], [data-i18n-title]')
        .forEach(apply);
}

const i18nParseObserver = new MutationObserver(mutations =>
{
    mutations.forEach(mutation =>
    {
        mutation.addedNodes.forEach(node =>
        {
            if (node.nodeType === 1) translateParsedNode(node);
        });
    });
});
i18nParseObserver.observe(document.documentElement, { childList: true, subtree: true });

// 点击空白处关闭下拉
document.addEventListener('click', () =>
{
    document.querySelectorAll('.ui-control.open').forEach(c => c.classList.remove('open'));
});

// DOM 就绪后启动；放在 head 里也不会漏
if (document.readyState === 'loading')
    document.addEventListener('DOMContentLoaded', () => I18N.init());
else
    I18N.init();
