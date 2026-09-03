// ========== 动态页数据加载 ==========
const REPO_OWNER = 'monutchuan';
const REPO_NAME = 'monutchuan.github.io';
const GITHUB_API = `https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/issues`;

async function fetchIssues(label, perPage = 30) {
    try {
        const url = `${GITHUB_API}?labels=${encodeURIComponent(label)}&per_page=${perPage}&state=open&sort=created&direction=desc`;
        const response = await fetch(url, {
            headers: { 'Accept': 'application/vnd.github.v3+json' }
        });
        if (!response.ok) throw new Error(`GitHub API error: ${response.status}`);
        return await response.json();
    } catch (error) {
        console.error('Failed to fetch issues:', error);
        return [];
    }
}

// ========== 动态页：网格布局 ==========
async function loadMoments() {
    const grid = document.getElementById('momentGrid');
    if (!grid) return;

    grid.innerHTML = '<div class="loading" style="grid-column:1/-1;">加载中...</div>';

    const issues = await fetchIssues('moment');

    if (issues.length === 0) {
        grid.innerHTML = '<div class="empty" style="grid-column:1/-1;">暂无动态</div>';
        return;
    }

    grid.innerHTML = issues.map(issue => {
        const body = issue.body || '';
        const firstLine = body.split('\n')[0].substring(0, 100);
        // 提取第一张图片作为封面
        const imgMatch = body.match(/!\[.*?\]\((.*?)\)/);
        const coverImg = imgMatch ? imgMatch[1] : '';
        const date = new Date(issue.created_at).toLocaleDateString('zh-CN');

        return `
            <div class="moment-card" onclick="window.open('${issue.html_url}', '_blank')">
                ${coverImg ? `<div class="moment-cover"><img src="${coverImg}" alt=""></div>` : ''}
                <div class="moment-body">
                    <h3 class="moment-title">${escapeHtml(issue.title)}</h3>
                    <p class="moment-desc">${escapeHtml(firstLine)}</p>
                    <div class="moment-meta">
                        <span>${date}</span>
                        <span>#${issue.number}</span>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

// ========== 文章页：列表布局 ==========
async function loadArticles() {
    const list = document.getElementById('articleList');
    if (!list) return;

    list.innerHTML = '<div class="loading">加载中...</div>';

    const issues = await fetchIssues('article');

    if (issues.length === 0) {
        list.innerHTML = '<div class="empty">暂无文章</div>';
        return;
    }

    list.innerHTML = issues.map(issue => {
        const body = issue.body || '';
        const firstLine = body.split('\n').filter(l => l.trim())[0] || '';
        const preview = firstLine.substring(0, 200);
        const date = new Date(issue.created_at).toLocaleDateString('zh-CN');
        const labels = issue.labels.map(l => l.name).join(', ');

        return `
            <div class="article-item" onclick="window.open('${issue.html_url}', '_blank')">
                <div class="article-content">
                    <h3 class="article-title">${escapeHtml(issue.title)}</h3>
                    <p class="article-preview">${escapeHtml(preview)}</p>
                    <div class="article-meta">
                        <span class="article-date">${date}</span>
                        ${labels ? `<span class="article-labels">${escapeHtml(labels)}</span>` : ''}
                        <span class="article-num">#${issue.number}</span>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}
