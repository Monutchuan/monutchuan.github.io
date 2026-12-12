const STORAGE_KEY = 'mtc_portal_token_id';
const TOKEN_LIFETIME_MS = 10000; //令牌显示十秒后自动清除

let currentId = '';
const idInput = document.getElementById('idInput');
const generateBtn = document.getElementById('generateBtn');
const rememberCheck = document.getElementById('rememberCheck');
const clearBtn = document.getElementById('clearBtn');
const qrcodeDiv = document.getElementById('qrcode');
const qrcodeHint = document.getElementById('qrcodeHint');
const qrProgress = document.getElementById('qrProgress');
const qrProgressBar = document.getElementById('qrProgressBar');

//应对localStorage可能在隐私模式下可能抛错
function readSavedId()
{
    try
    {
        return localStorage.getItem(STORAGE_KEY) || '';
    }
    catch(e)
    {
        return '';
    }
}

function saveId(id)
{
    try
    {
        localStorage.setItem(STORAGE_KEY, id);
    }
    catch(e)
    {}
}

function removeSavedId()
{
    try
    {
        localStorage.removeItem(STORAGE_KEY);
    }
    catch(e)
    {}
}

//十秒倒计时相关
let expiryTimer = null;
let progressRaf = null;

function getTodayDate()
{
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

const FIELD_KEYS =
[
    'task' + 'Date',
    'student' + 'Id',
    'signWay',
    'unique' + 'Code',
    'timestamp'
];

function generateTokenContent()
{
    const payload = {};
    payload[FIELD_KEYS[0]] = getTodayDate();
    payload[FIELD_KEYS[1]] = currentId;
    payload[FIELD_KEYS[2]] = 2;
    payload[FIELD_KEYS[3]] = currentId;
    payload[FIELD_KEYS[4]] = Date.now();
    return JSON.stringify(payload);
}

function drawQRCode()
{
    qrcodeDiv.innerHTML = '';
    new QRCode(qrcodeDiv,
    {
        text: generateTokenContent(),
        width: 200,
        height: 200,
        colorDark: '#000000',
        colorLight: '#ffffff',
        correctLevel: QRCode.CorrectLevel.M
    });

    qrcodeDiv.removeAttribute('title');
    qrcodeHint.hidden = true;
    qrcodeDiv.hidden = false;
}

//倒计时结束后，复位QR码、进度条、定时器。
function expireToken()
{
    stopCountdown();
    qrcodeDiv.innerHTML = '';
    qrcodeDiv.hidden = true;
    qrcodeHint.hidden = false;
    qrProgress.hidden = true;
    qrProgressBar.style.width = '100%';
}

function stopCountdown()
{
    if(expiryTimer)
    {
        clearTimeout(expiryTimer);
        expiryTimer = null;
    }
    if(progressRaf)
    {
        cancelAnimationFrame(progressRaf);
        progressRaf = null;
    }
}

//启动倒计时后进度条的线性缩短，以及结束后的处理。
function startCountdown()
{
    stopCountdown();
    qrProgress.hidden = false;
    qrProgressBar.style.width = '100%';
    const start = performance.now();
    function tick(now)
    {
        const elapsed = now - start;
        const remain = Math.max(0, 1 - elapsed / TOKEN_LIFETIME_MS);
        qrProgressBar.style.width = (remain * 100) + '%';
        if(remain > 0)
            progressRaf = requestAnimationFrame(tick);
    }
    progressRaf = requestAnimationFrame(tick);
    expiryTimer = setTimeout(expireToken, TOKEN_LIFETIME_MS);
}

//复选框是否持久化？取消勾选即为清除。
function generateToken()
{
    const id = idInput.value.trim();
    if(!id)
    {
        idInput.focus();
        return;
    }
    currentId = id;
    if(rememberCheck.checked)
    {
        saveId(id);
        clearBtn.hidden = false;
    }
    else
    {
        removeSavedId();
        clearBtn.hidden = true;
    }

    drawQRCode();
    startCountdown();
}

//清除本地记录，回到初始状态。
function clearSavedId()
{
    removeSavedId();
    currentId = '';
    idInput.value = '';
    rememberCheck.checked = false;
    clearBtn.hidden = true;
    expireToken();
    idInput.focus();
}

//如果检测到ID已被存储，缺省ID输入框。
const savedId = readSavedId();
if(savedId)
{
    idInput.value = savedId;
    rememberCheck.checked = true;
    clearBtn.hidden = false;
    currentId = savedId;
}

generateBtn.addEventListener('click', generateToken);
clearBtn.addEventListener('click', clearSavedId);
idInput.addEventListener('keydown', (e) =>
{
    if(e.key === 'Enter') generateToken();
});

//页面被关闭时，清除定时器。
window.addEventListener('beforeunload', stopCountdown);