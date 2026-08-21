const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const citySuggestions = document.getElementById("citySuggestions");

const city = document.getElementById("city");
const temperature = document.getElementById("temperature");
const condition = document.getElementById("condition");
const humidity = document.getElementById("humidity");
const wind = document.getElementById("wind");
const weatherIcon = document.getElementById("weatherIcon");
const error = document.getElementById("error");

const indianCities = [
    "Mumbai", "Delhi", "Bengaluru", "Hyderabad", "Chennai", "Kolkata",
    "Pune", "Ahmedabad", "Jaipur", "Lucknow", "Kanpur", "Nagpur",
    "Indore", "Thane", "Bhopal", "Visakhapatnam", "Patna", "Vadodara",
    "Ghaziabad", "Ludhiana", "Agra", "Nashik", "Faridabad", "Meerut",
    "Rajkot", "Kalyan", "Vasai", "Varanasi", "Srinagar", "Aurangabad",
    "Dhanbad", "Amritsar", "Navi Mumbai", "Allahabad", "Ranchi", "Howrah",
    "Gwalior", "Jabalpur", "Coimbatore", "Vijayawada", "Madurai",
    "Raipur", "Kochi", "Chandigarh", "Gurugram", "Noida"
];

cityInput.addEventListener("input", updateSuggestions);
searchBtn.addEventListener("click", getWeather);

function updateSuggestions() {
    const inputValue = cityInput.value.trim().toLowerCase();

    if (!inputValue) {
        citySuggestions.innerHTML = "";
        return;
    }

    const matches = indianCities.filter((cityName) =>
        cityName.toLowerCase().includes(inputValue)
    ).slice(0, 8);

    citySuggestions.innerHTML = matches
        .map((cityName) => `<option value="${cityName}"></option>`)
        .join("");
}

function getWeatherSvg(iconText) {
    const svg = `
        <svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120">
            <rect width="120" height="120" fill="transparent"/>
            <text x="50%" y="55%" text-anchor="middle" font-size="56">${iconText}</text>
        </svg>
    `;
    return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function getWeatherIcon(code) {
    const map = {
        0: "☀️",
        1: "🌤️",
        2: "⛅",
        3: "☁️",
        45: "🌫️",
        48: "🌫️",
        51: "🌦️",
        53: "🌦️",
        55: "🌧️",
        56: "🌧️",
        57: "🌧️",
        61: "🌦️",
        63: "🌧️",
        65: "🌧️",
        66: "🌧️",
        67: "🌧️",
        71: "🌨️",
        73: "🌨️",
        75: "🌨️",
        77: "❄️",
        80: "🌦️",
        81: "🌧️",
        82: "⛈️",
        85: "🌨️",
        86: "🌨️",
        95: "⛈️",
        96: "⛈️",
        99: "⛈️"
    };

    return map[code] || "🌤️";
}

async function getWeather() {
    const cityName = cityInput.value.trim();

    if (cityName === "") {
        error.textContent = "Please enter a city name";
        return;
    }

    error.textContent = "";

    try {
        const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityName)}&count=1&language=en&format=json`;
        const geoResponse = await fetch(geoUrl);
        const geoData = await geoResponse.json();

        if (!geoResponse.ok || !geoData.results || geoData.results.length === 0) {
            throw new Error("City not found. Please try another city name.");
        }

        const place = geoData.results[0];
        const forecastUrl = `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&timezone=auto`;
        const forecastResponse = await fetch(forecastUrl);
        const forecastData = await forecastResponse.json();

        if (!forecastResponse.ok || !forecastData.current) {
            throw new Error("Could not load weather data.");
        }

        const current = forecastData.current;
        const weatherCode = current.weather_code;
        const iconText = getWeatherIcon(weatherCode);

        city.textContent = place.name;
        temperature.textContent = `${Math.round(current.temperature_2m)}°C`;
        condition.textContent = "Current weather";
        humidity.textContent = `${current.relative_humidity_2m}%`;
        wind.textContent = `${Math.round(current.wind_speed_10m)} km/h`;
        weatherIcon.src = getWeatherSvg(iconText);
        weatherIcon.alt = iconText;

    } catch (err) {
        error.textContent = err.message || "Something went wrong";
    }
}