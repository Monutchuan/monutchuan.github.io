// 主题切换：auto（跟随系统）/ light / dark，存 localStorage.mtc_theme
// 实际主题写 documentElement.data-theme，供 CSS 变量使用

const THEME_OPTIONS = [
    { mode: 'auto', labelKey: 'Follow system' },
    { mode: 'light', labelKey: 'Light' },
    { mode: 'dark', labelKey: 'Dark' }
];
const Theme = {
    themeMode: 'auto',
    prefersDark: false,
    control: null,
    btn: null,

    init()
    {
        const mq = window.matchMedia('(prefers-color-scheme: dark)');
        this.prefersDark = mq.matches;
        const saved = localStorage.getItem('mtc_theme');
        this.themeMode = (saved && THEME_OPTIONS.some(o => o.mode === saved)) ? saved : 'auto';
        this.applyTheme();
        this.buildControl();
        const onSchemeChange = (e) =>
        {
            this.prefersDark = e.matches;
            if (this.themeMode === 'auto') this.applyTheme();
        };
        if (mq.addEventListener) mq.addEventListener('change', onSchemeChange);
        else if (mq.addListener) mq.addListener(onSchemeChange);
    },

    resolveTheme()
    {
        return this.themeMode === 'auto' ? (this.prefersDark ? 'dark' : 'light') : this.themeMode;
    },

    applyTheme()
    {
        const theme = this.resolveTheme();
        document.documentElement.setAttribute('data-theme', theme);
        // 同步根底色，避免样式加载前白闪
        document.documentElement.style.backgroundColor = theme === 'dark' ? '#16181d' : '#ffe4e1';
        this.updateSelection();
        this.syncGiscus(theme);
        document.dispatchEvent(new CustomEvent('themechange', {
            detail: { theme, mode: this.themeMode }
        }));
    },

    setThemeMode(mode)
    {
        if (!THEME_OPTIONS.some(o => o.mode === mode)) return;
        this.themeMode = mode;
        localStorage.setItem('mtc_theme', mode);
        this.applyTheme();
        if (this.control) this.control.classList.remove('open');
        if (this.btn) this.btn.setAttribute('aria-expanded', 'false');
    },

    // 同步留言页 giscus iframe 的主题
    syncGiscus(theme)
    {
        const iframe = document.querySelector('iframe.giscus-frame');
        if (!iframe) return;
        try
        {
            iframe.contentWindow.postMessage({
                giscus: { setConfig: { theme: theme === 'dark' ? 'dark' : 'light' } }
            }, 'https://giscus.app');
        }
        catch (e)
        {
            // 跨域或尚未加载
        }
    },

    t(key)
    {
        return (typeof I18N !== 'undefined' && I18N.t) ? I18N.t(key) : key;
    },

    buildControl()
    {
        const controls = document.querySelector('.site-controls');
        if (!controls) return;
        const control = document.createElement('div');
        control.className = 'ui-control';
        control.innerHTML = `
            <button class="ui-control-btn" type="button" data-role="theme-btn"
                    title="${this.t('Theme')}" aria-haspopup="true" aria-expanded="false">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"></path>
                </svg>
            </button>
            <div class="ui-control-menu" data-role="theme-menu"></div>
        `;
        const menu = control.querySelector('[data-role="theme-menu"]');
        THEME_OPTIONS.forEach(opt =>
        {
            const item = document.createElement('button');
            item.type = 'button';
            item.className = 'ui-control-item';
            item.setAttribute('data-mode', opt.mode);
            item.textContent = this.t(opt.labelKey);
            item.addEventListener('click', (e) =>
            {
                e.stopPropagation();
                this.setThemeMode(opt.mode);
            });
            menu.appendChild(item);
        });
        controls.appendChild(control);
        const btn = control.querySelector('[data-role="theme-btn"]');
        btn.addEventListener('click', (e) =>
        {
            e.stopPropagation();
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
        });
        this.control = control;
        this.btn = btn;
        this.updateSelection();
    },

    updateSelection()
    {
        if (!this.control) return;
        this.control.querySelectorAll('.ui-control-item').forEach(item =>
        {
            const active = item.getAttribute('data-mode') === this.themeMode;
            item.classList.toggle('selected', active);
            item.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        if (this.btn) this.btn.title = this.t('Theme');
    },

    // 语言切换后刷新菜单文字
    refreshLabels()
    {
        if (!this.control) return;
        if (this.btn) this.btn.title = this.t('Theme');
        this.control.querySelectorAll('.ui-control-item').forEach(item =>
        {
            const opt = THEME_OPTIONS.find(o => o.mode === item.getAttribute('data-mode'));
            if (opt) item.textContent = this.t(opt.labelKey);
        });
    }
};

// 语言切换时刷新主题菜单
document.addEventListener('mtc-languagechange', () =>
{
    if (typeof Theme !== 'undefined') Theme.refreshLabels();
});

// 提前设置主题，避免页面加载时白闪
(function ()
{
    const saved = localStorage.getItem('mtc_theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const mode = (saved && THEME_OPTIONS.some(o => o.mode === saved)) ? saved : 'auto';
    const theme = mode === 'auto' ? (prefersDark ? 'dark' : 'light') : mode;
    document.documentElement.setAttribute('data-theme', theme);
})();
if (document.readyState === 'loading')
    document.addEventListener('DOMContentLoaded', () => Theme.init());
else

    Theme.init();

