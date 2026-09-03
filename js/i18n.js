// ========== 国际化加载器 ==========
// 翻译数据内联（兼容本地 file:// 协议）
// 同时保留 js/lang/zh.json 和 js/lang/en.json 供 GitHub Pages 部署后使用
const I18N_DATA = {
    zh: {
        "nav.home": "首页",
        "nav.video": "视频",
        "nav.server": "服务器",
        "nav.animation": "动画",
        "nav.game": "游戏",
        "nav.moment": "动态",
        "nav.text": "文章",
        "nav.wiki": "维基",
        "nav.tool": "工具",
        "nav.tell": "留言",
        "nav.money": "氪金",
        "nav.supply": "供应",
        "nav.about": "关于",
        "nav.main": "主站",
        "slogan.zh": "新一代的最新选择!",
        "slogan.en": "The latest choice of the new generation!",
        "weather.loading": "加载中...",
        "weather.failed": "天气获取失败",
        "page.home": "主页",
        "page.video": "视频",
        "page.server": "服务器",
        "page.animation": "动画",
        "page.game": "游戏",
        "page.moment": "动态",
        "page.text": "文章",
        "page.wiki": "维基",
        "page.tool": "工具",
        "page.tell": "留言",
        "page.money": "氪金",
        "page.supply": "供应",
        "page.about": "关于",
        "page.404": "页面未找到",
        "lang.switch": "EN",
        "lang.current": "中文",
        "moment.subtitle": "记录生活的每一个瞬间",
        "article.subtitle": "深度阅读，了解更多",
        "tool.checkin": "自助打卡",
        "tool.now": "现在时间",
        "tool.timer": "计时器",
        "tool.random": "随机抽选",
        "tool.back": "返回工具页面",
        "tool.fullscreen": "全屏",
        "tool.exitFullscreen": "退出全屏",
        "checkin.title": "自助打卡",
        "checkin.sub": "技术由山川实现，且仅限山川本人使用。",
        "checkin.loading": "加载时段...",
        "checkin.timestamp": "当前时间戳: 加载中...",
        "checkin.refresh": "刷新二维码 (10s)",
        "checkin.note1": "21:30开始打卡，22:00后迟到，22:15通道关闭。",
        "checkin.note2": "QR码有效期十秒，会自动刷新，如过期也可以手动刷新。",
        "checkin.note3": "非必要不要选择C打卡，这只是节假日时的特殊通道。",
        "checkin.note4": "请勿给已请假的人员打卡，以及非指定地点打卡。",
        "checkin.footer": "请注意，非专业人员请勿随意操作。",
        "checkin.notStart": "⏳尚未开始",
        "checkin.notStartDesc": "将于21:30开始",
        "checkin.normal": "✅打卡时间",
        "checkin.normalDesc": "21:30-22:00",
        "checkin.late": "⚠️迟到时间",
        "checkin.lateDesc": "22:00-22:15",
        "checkin.closed": "⛔关闭时间",
        "checkin.closedDesc": "已于22:15结束",
        "checkin.timestampDisplay": "⏱️ 时间戳: {ts}<br>📅 {date} {time}",
        "checkin.refreshBtn": "刷新二维码 ({s}s)",
        "now.dateFormat": "----年--月--日",
        "timer.title": "计时器",
        "timer.sub": "倒计时工具",
        "timer.wip": "此功能正在建设中，敬请期待！",
        "random.title": "随机抽选",
        "random.sub": "随机选择工具",
        "random.wip": "此功能正在建设中，敬请期待！",
        "wiki.subtitle": "探索 MTC 的世界，了解更多故事",
        "wiki.loading": "加载中...",
        "wiki.empty": "暂无页面",
        "wiki.searchPlaceholder": "搜索页面...",
        "wiki.pageCount": "共 {count} 个页面",
        "wiki.back": "返回列表",
        "wiki.error": "加载失败，请稍后重试",
        "wiki.categories": "分类",
        "wiki.source": "查看原始页面",
        "common.wip": "页面正在建设中，敬请期待！"
    },
    en: {
        "nav.home": "Home",
        "nav.video": "Video",
        "nav.server": "Server",
        "nav.animation": "Animation",
        "nav.game": "Game",
        "nav.moment": "Moment",
        "nav.text": "Article",
        "nav.wiki": "Wiki",
        "nav.tool": "Tools",
        "nav.tell": "Contact",
        "nav.money": "Donate",
        "nav.supply": "Supply",
        "nav.about": "About",
        "nav.main": "Main",
        "slogan.zh": "The Latest Choice!",
        "slogan.en": "The latest choice of the new generation!",
        "weather.loading": "Loading...",
        "weather.failed": "Weather failed",
        "page.home": "Home",
        "page.video": "Video",
        "page.server": "Server",
        "page.animation": "Animation",
        "page.game": "Game",
        "page.moment": "Moment",
        "page.text": "Article",
        "page.wiki": "Wiki",
        "page.tool": "Tools",
        "page.tell": "Contact",
        "page.money": "Donate",
        "page.supply": "Supply",
        "page.about": "About",
        "page.404": "Page Not Found",
        "lang.switch": "中文",
        "lang.current": "EN",
        "moment.subtitle": "Capture every moment of life",
        "article.subtitle": "Read in depth, learn more",
        "tool.checkin": "Check-in",
        "tool.now": "Current Time",
        "tool.timer": "Timer",
        "tool.random": "Random Picker",
        "tool.back": "Back to Tools",
        "tool.fullscreen": "Fullscreen",
        "tool.exitFullscreen": "Exit Fullscreen",
        "checkin.title": "Check-in",
        "checkin.sub": "Powered by MTC, for authorized use only.",
        "checkin.loading": "Loading period...",
        "checkin.timestamp": "Timestamp: Loading...",
        "checkin.refresh": "Refresh QR (10s)",
        "checkin.note1": "Check-in starts at 21:30, late after 22:00, closes at 22:15.",
        "checkin.note2": "QR code is valid for 10 seconds and auto-refreshes.",
        "checkin.note3": "Do not use option C unless it's a holiday special channel.",
        "checkin.note4": "Do not check in for people on leave or at unauthorized locations.",
        "checkin.footer": "Please do not operate without proper authorization.",
        "checkin.notStart": "⏳ Not Started",
        "checkin.notStartDesc": "Starts at 21:30",
        "checkin.normal": "✅ Check-in Time",
        "checkin.normalDesc": "21:30-22:00",
        "checkin.late": "⚠️ Late",
        "checkin.lateDesc": "22:00-22:15",
        "checkin.closed": "⛔ Closed",
        "checkin.closedDesc": "Closed at 22:15",
        "checkin.timestampDisplay": "⏱️ Timestamp: {ts}<br>📅 {date} {time}",
        "checkin.refreshBtn": "Refresh QR ({s}s)",
        "now.dateFormat": "----/--/--",
        "timer.title": "Timer",
        "timer.sub": "Countdown tool",
        "timer.wip": "This feature is under construction. Stay tuned!",
        "random.title": "Random Picker",
        "random.sub": "Random selection tool",
        "random.wip": "This feature is under construction. Stay tuned!",
        "wiki.subtitle": "Explore the world of MTC, discover more stories",
        "wiki.loading": "Loading...",
        "wiki.empty": "No pages yet",
        "wiki.searchPlaceholder": "Search pages...",
        "wiki.pageCount": "{count} pages total",
        "wiki.back": "Back to list",
        "wiki.error": "Failed to load, please try again later",
        "wiki.categories": "Categories",
        "wiki.source": "View original page",
        "common.wip": "This page is under construction. Stay tuned!"
    }
};

const I18N = {
    currentLang: 'zh',
    translations: {},

    init() {
        // 读取保存的语言偏好
        const savedLang = localStorage.getItem('mtc_lang');
        if (savedLang && I18N_DATA[savedLang]) {
            this.currentLang = savedLang;
        } else {
            // 检测浏览器语言
            const browserLang = navigator.language.toLowerCase();
            this.currentLang = browserLang.startsWith('zh') ? 'zh' : 'en';
        }

        // 加载语言数据（使用内联数据，兼容本地 file:// 协议）
        this.loadLang(this.currentLang);
        this.applyTranslations();

        // 绑定语言切换按钮
        this.bindSwitchButtons();
    },

    loadLang(lang) {
        if (I18N_DATA[lang]) {
            this.translations = I18N_DATA[lang];
        } else {
            this.translations = I18N_DATA.zh;
        }
    },

    applyTranslations() {
        // 应用所有 data-i18n 属性的元素
        document.querySelectorAll('[data-i18n]').forEach(el => {
            const key = el.getAttribute('data-i18n');
            if (this.translations[key]) {
                el.textContent = this.translations[key];
            }
        });

        // 应用所有 data-i18n-tooltip 属性的元素（更新 title 属性）
        document.querySelectorAll('[data-i18n-tooltip]').forEach(el => {
            const key = el.getAttribute('data-i18n-tooltip');
            if (this.translations[key]) {
                el.title = this.translations[key];
            }
        });

        // 更新页面标题
        const titleEl = document.querySelector('[data-i18n-title]');
        if (titleEl) {
            const key = titleEl.getAttribute('data-i18n-title');
            if (this.translations[key]) {
                document.title = `MTC - ${this.translations[key]}`;
            }
        }

        // 更新 html lang 属性
        document.documentElement.lang = this.currentLang === 'zh' ? 'zh-CN' : 'en';

        // 更新语言切换按钮文本
        document.querySelectorAll('[data-lang-switch]').forEach(btn => {
            const switchText = this.currentLang === 'zh' ? 'EN' : '中文';
            btn.textContent = switchText;
        });

        // 更新天气加载文本
        const weatherText = document.getElementById('weatherText');
        if (weatherText && (weatherText.textContent.includes('加载中') || weatherText.textContent.includes('Loading'))) {
            weatherText.textContent = this.t('weather.loading');
        }
    },

    t(key) {
        return this.translations[key] || key;
    },

    switchLang(lang) {
        if (lang === this.currentLang) return;

        this.currentLang = lang;
        localStorage.setItem('mtc_lang', lang);

        this.loadLang(lang);
        this.applyTranslations();

        // 通知其他脚本语言已切换
        document.dispatchEvent(new CustomEvent('languagechange', { detail: { lang: lang } }));

        // 重新加载天气（使用新语言的"加载中"文本）
        if (typeof updateWeather === 'function') {
            updateWeather();
        }
    },

    bindSwitchButtons() {
        document.querySelectorAll('[data-lang-switch]').forEach(btn => {
            btn.addEventListener('click', () => {
                const newLang = this.currentLang === 'zh' ? 'en' : 'zh';
                this.switchLang(newLang);
            });
        });
    }
};

// 页面加载完成后初始化
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => I18N.init());
} else {
    I18N.init();
}
