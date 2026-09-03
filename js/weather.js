// ========== 天气小部件 ==========
async function updateWeather() {
    const weatherText = document.getElementById('weatherText');
    if (!weatherText) return;

    // 检查缓存（30分钟内不重复请求）
    const cached = localStorage.getItem('mtc_weather');
    if (cached) {
        try {
            const data = JSON.parse(cached);
            if (Date.now() - data.timestamp < 30 * 60 * 1000) {
                weatherText.textContent = data.text;
                // 后台静默更新，不阻塞显示
                fetchWeatherData();
                return;
            }
        } catch (e) {}
    }

    weatherText.textContent = '加载中...';
    fetchWeatherData();
}

async function fetchWeatherData() {
    const weatherText = document.getElementById('weatherText');
    if (!weatherText) return;

    try {
        // 1. 通过IP获取用户位置（使用支持CORS的免费服务）
        const ipResponse = await fetch('https://ipapi.co/json/');
        if (!ipResponse.ok) throw new Error('IP定位失败');
        const ipData = await ipResponse.json();
        if (ipData.error || !ipData.latitude) throw new Error('IP定位错误');

        const city = ipData.city || '未知';
        const lat = ipData.latitude;
        const lon = ipData.longitude;

        // 2. 获取天气数据
        const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=temperature_2m_max,temperature_2m_min,wind_speed_10m_max&timezone=auto`;
        const weatherResponse = await fetch(weatherUrl);
        if (!weatherResponse.ok) throw new Error('天气获取失败');
        const weatherData = await weatherResponse.json();

        const daily = weatherData.daily;
        const maxTemp = Math.round(daily.temperature_2m_max[0]);
        const minTemp = Math.round(daily.temperature_2m_min[0]);
        const windSpeed = daily.wind_speed_10m_max[0];

        // 风力等级描述（km/h 转蒲福风级）
        function getWindDesc(speed) {
            if (speed < 1) return '无风';
            if (speed < 12) return '轻风';
            if (speed < 20) return '微风';
            if (speed < 29) return '和风';
            if (speed < 39) return '清风';
            if (speed < 50) return '强风';
            return '烈风';
        }

        const windDesc = getWindDesc(windSpeed);
        const text = `${city} ${maxTemp}°C ~${minTemp}°C ${windDesc}`;

        weatherText.textContent = text;
        localStorage.setItem('mtc_weather', JSON.stringify({ text, timestamp: Date.now() }));
    } catch (error) {
        console.error('天气更新失败:', error);
        // 尝试备用IP定位服务
        try {
            const backupResponse = await fetch('https://ipwho.is/');
            if (!backupResponse.ok) throw new Error('备用IP定位失败');
            const backupData = await backupResponse.json();
            if (!backupData.success && backupData.success !== undefined) throw new Error('备用IP定位错误');

            const city = backupData.city || '未知';
            const lat = backupData.latitude;
            const lon = backupData.longitude;

            const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=temperature_2m_max,temperature_2m_min,wind_speed_10m_max&timezone=auto`;
            const weatherResponse = await fetch(weatherUrl);
            if (!weatherResponse.ok) throw new Error('天气获取失败');
            const weatherData = await weatherResponse.json();

            const daily = weatherData.daily;
            const maxTemp = Math.round(daily.temperature_2m_max[0]);
            const minTemp = Math.round(daily.temperature_2m_min[0]);
            const windSpeed = daily.wind_speed_10m_max[0];

            function getWindDesc(speed) {
                if (speed < 1) return '无风';
                if (speed < 12) return '轻风';
                if (speed < 20) return '微风';
                if (speed < 29) return '和风';
                if (speed < 39) return '清风';
                if (speed < 50) return '强风';
                return '烈风';
            }

            const windDesc = getWindDesc(windSpeed);
            const text = `${city} ${maxTemp}°C ~${minTemp}°C ${windDesc}`;

            weatherText.textContent = text;
            localStorage.setItem('mtc_weather', JSON.stringify({ text, timestamp: Date.now() }));
        } catch (backupError) {
            console.error('备用天气更新失败:', backupError);
            weatherText.textContent = '天气获取失败';
        }
    }
}

// 页面加载后启动
updateWeather();
// 每小时刷新一次
setInterval(updateWeather, 60 * 60 * 1000);
