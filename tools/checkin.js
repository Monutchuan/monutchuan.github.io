// ================= 三人信息 =================
const PERSON_A = { studentId: "2023021815", uniqueCode: "2023021815", signWay: 2 };
const PERSON_B = { studentId: "2025021534", uniqueCode: "2025021534", signWay: 2 };
const PERSON_C = { studentId: "2025021513", uniqueCode: "2025021513", signWay: 2 };

// 当前激活打卡人
let currentPerson = PERSON_A;

// DOM 元素
const refreshBtn = document.getElementById('refreshBtn');
const switchToABtn = document.getElementById('switchToABtn');
const switchToBBtn = document.getElementById('switchToBBtn');
const switchToCBtn = document.getElementById('switchToCBtn');
const timeInfoDiv = document.getElementById('timeInfo');
const statusTextSpan = document.getElementById('statusText');
const statusDescSpan = document.getElementById('statusDesc');
const realDateTimeSpan = document.getElementById('realDateTimeDisplay');

// ---- 倒计时相关 ----
let countdown = 10; // 当前剩余秒数
let timerInterval = null; // 倒计时定时器
let autoRefreshTimer = null; // 自动刷新定时器 (10秒后触发)

// ---- 其他 ----
let realTimeInterval = null;

// ---------- 打卡时段核心 ----------
function getCurrentPeriodInfo(nowDate) {
    const year = nowDate.getFullYear();
    const month = nowDate.getMonth();
    const day = nowDate.getDate();
    const startTime = new Date(year, month, day, 21, 30, 0);
    const lateTime = new Date(year, month, day, 22, 0, 0);
    const closeTime = new Date(year, month, day, 22, 15, 0);
    const nowMs = nowDate.getTime();

    if (nowMs < startTime.getTime()) {
        return { status: 'not_start', color: 'red', displayText: I18N.t('checkin.notStart'), desc: I18N.t('checkin.notStartDesc') };
    } else if (nowMs >= startTime.getTime() && nowMs < lateTime.getTime()) {
        return { status: 'normal', color: 'green', displayText: I18N.t('checkin.normal'), desc: I18N.t('checkin.normalDesc') };
    } else if (nowMs >= lateTime.getTime() && nowMs < closeTime.getTime()) {
        return { status: 'late', color: 'yellow', displayText: I18N.t('checkin.late'), desc: I18N.t('checkin.lateDesc') };
    } else {
        return { status: 'closed', color: 'red', displayText: I18N.t('checkin.closed'), desc: I18N.t('checkin.closedDesc') };
    }
}

function updateRealTimeUI() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    realDateTimeSpan.innerText = `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;

    const period = getCurrentPeriodInfo(now);
    statusTextSpan.innerText = period.displayText;
    statusDescSpan.innerText = period.desc;
}

function getCurrentTimestamp() { return Date.now(); }

function getTodayDate() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

function generateQRContent() {
    return JSON.stringify({
        taskDate: getTodayDate(),
        studentId: currentPerson.studentId,
        signWay: currentPerson.signWay,
        uniqueCode: currentPerson.uniqueCode,
        timestamp: getCurrentTimestamp()
    });
}

function updateTimeDisplay() {
    const ts = getCurrentTimestamp();
    const now = new Date();
    const timeStr = now.toLocaleTimeString('zh-CN', { hour12: false });
    const dateStr = getTodayDate();
    const template = I18N.t('checkin.timestampDisplay');
    timeInfoDiv.innerHTML = template.replace('{ts}', ts).replace('{date}', dateStr).replace('{time}', timeStr);
}

function generateQR()
{
    const content = generateQRContent();
    const qrDiv = document.getElementById('qrcode');
    qrDiv.innerHTML = '';
    
    new QRCode(qrDiv, 
    {
        text: content,
        width: 200,
        height: 200,
        colorDark: "#000000",
        colorLight: "#ffffff",
        correctLevel: QRCode.CorrectLevel.M
    });
}

// ---------- 核心刷新动作 (刷新二维码 + 重置倒计时) ----------
function performRefresh() {
    // 更新时间戳 & 二维码
    updateTimeDisplay();
    generateQR();
    // 重置倒计时
    resetCountdown();
}

// ---------- 倒计时管理 ----------
function resetCountdown() {
    // 清除之前的定时器
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
    if (autoRefreshTimer) {
        clearTimeout(autoRefreshTimer);
        autoRefreshTimer = null;
    }
    // 重置为10秒
    countdown = 10;
    updateButtonText();

    // 启动倒计时更新 (每秒更新)
    timerInterval = setInterval(() => {
        countdown -= 1;
        updateButtonText();

        // 当倒计时归零时，触发自动刷新
        if (countdown <= 0) {
            // 清除当前倒计时定时器
            if (timerInterval) {
                clearInterval(timerInterval);
                timerInterval = null;
            }
            // 执行刷新（内部会重置倒计时）
            performRefresh();
        }
    }, 1000);
}

// 更新按钮文本 (显示剩余秒数)
function updateButtonText() {
    const template = I18N.t('checkin.refreshBtn');
    refreshBtn.textContent = template.replace('{s}', countdown);
}

// ---------- 切换打卡人 ----------
function setActivePerson(person)
{
    if (person === currentPerson) return;
    currentPerson = person;

    switchToABtn.classList.remove('active');
    switchToBBtn.classList.remove('active');
    switchToCBtn.classList.remove('active');
    if (currentPerson === PERSON_A) switchToABtn.classList.add('active');
    else if (currentPerson === PERSON_B) switchToBBtn.classList.add('active');
    else if (currentPerson === PERSON_C) switchToCBtn.classList.add('active');

    //切换后立即刷新二维码，同时重置倒计时
    performRefresh();
}

// ---------- 启动实时时钟 (状态栏) ----------
function startRealTimeClock() {
    if (realTimeInterval) clearInterval(realTimeInterval);
    updateRealTimeUI();
    realTimeInterval = setInterval(updateRealTimeUI, 1000);
}

function stopRealTimeClock() {
    if (realTimeInterval) {
        clearInterval(realTimeInterval);
        realTimeInterval = null;
    }
}

// ---------- 清理资源 ----------
function cleanupTimers() {
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
    if (autoRefreshTimer) {
        clearTimeout(autoRefreshTimer);
        autoRefreshTimer = null;
    }
    stopRealTimeClock();
}

// ---------- 绑定事件 ----------
switchToABtn.addEventListener('click', () => setActivePerson(PERSON_A));
switchToBBtn.addEventListener('click', () => setActivePerson(PERSON_B));
switchToCBtn.addEventListener('click', () => setActivePerson(PERSON_C));

// 手动点击刷新按钮: 执行刷新 (内部重置倒计时)
refreshBtn.addEventListener('click', () => {
    performRefresh();
});

// ---------- 初始化 ----------
function initialize() {
    // 默认激活A
    switchToABtn.classList.add('active');
    switchToBBtn.classList.remove('active');
    switchToCBtn.classList.remove('active');
    currentPerson = PERSON_A;

    // 初次生成
    updateTimeDisplay();
    generateQR();
    // 启动实时状态
    startRealTimeClock();
    // 启动倒计时 (10秒)
    resetCountdown();
}

// 页面卸载时清理定时器
window.addEventListener('beforeunload', () => {
    cleanupTimers();
});

// 语言切换时更新动态文本
document.addEventListener('languagechange', () => {
    updateRealTimeUI();
    updateTimeDisplay();
    updateButtonText();
});

initialize();