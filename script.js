const API_KEY = '3d2ed763c38cb050e99d4ca3e77763f8'; 
const cityInput = document.getElementById('city-input');
const searchBtn = document.getElementById('search-btn');
const locationName = document.getElementById('location-name');
const dateTime = document.getElementById('date-time');
const weatherIcon = document.getElementById('weather-icon');
const temperature = document.getElementById('temperature');
const weatherDescription = document.getElementById('weather-description');
const feelsLike = document.getElementById('feels-like');
const humidity = document.getElementById('humidity');
const windSpeed = document.getElementById('wind-speed');
const pressure = document.getElementById('pressure');
const weatherDisplay = document.getElementById('weather-display');
const errorMessage = document.getElementById('error-message');
const loadingSpinner = document.getElementById('loading');
const forecastContainer = document.getElementById('forecast-container');

function getGeolocation() {
    if (navigator.geolocation) {
        loadingSpinner.style.display = 'block';
        weatherDisplay.style.display = 'none';
        errorMessage.style.display = 'none';
        forecastContainer.style.display = 'none';
        navigator.geolocation.getCurrentPosition(position => {
            const lat = position.coords.latitude;
            const lon = position.coords.longitude;
            fetchWeatherDataByCoords(lat, lon);
        }, () => {
            displayError('Unable to retrieve your location. Please enter a city manually.');
            loadingSpinner.style.display = 'none';
        });
    } else {
        displayError('Geolocation is not supported by your browser. Please enter a city manually.');
    }
}

async function fetchWeatherDataByCoords(lat, lon) {
    try {
        const currentResponse = await fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`);
        const forecastResponse = await fetch(`https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`);
        if (!currentResponse.ok || !forecastResponse.ok) {
            throw new Error('Weather data not found.');
        }
        const currentData = await currentResponse.json();
        const forecastData = await forecastResponse.json();
        displayCurrentWeather(currentData);
        displayFiveDayForecast(forecastData);
    } catch (error) {
        displayError('Error fetching weather data. Please try again.');
        console.error('Error fetching weather data:', error);
    } finally {
        loadingSpinner.style.display = 'none';
    }
}

async function fetchWeatherDataByCity(city) {
    if (city.trim() === '') return;
    loadingSpinner.style.display = 'block';
    weatherDisplay.style.display = 'none';
    errorMessage.style.display = 'none';
    forecastContainer.style.display = 'none';
    try {
        const currentResponse = await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`);
        const forecastResponse = await fetch(`https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${API_KEY}&units=metric`);
        if (!currentResponse.ok || !forecastResponse.ok) {
            throw new Error('City not found. Please check the spelling.');
        }
        const currentData = await currentResponse.json();
        const forecastData = await forecastResponse.json();
        displayCurrentWeather(currentData);
        displayFiveDayForecast(forecastData);
    } catch (error) {
        displayError(error.message);
        console.error('Error fetching weather data:', error);
    } finally {
        loadingSpinner.style.display = 'none';
    }
}

function displayCurrentWeather(data) {
    const date = new Date();
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    locationName.textContent = `${data.name}, ${data.sys.country}`;
    dateTime.textContent = date.toLocaleDateString('en-US', options);
    weatherIcon.src = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;
    temperature.textContent = Math.round(data.main.temp);
    weatherDescription.textContent = data.weather[0].description;
    feelsLike.textContent = `${Math.round(data.main.feels_like)}°C`;
    humidity.textContent = `${data.main.humidity}%`;
    windSpeed.textContent = `${data.wind.speed} m/s`;
    pressure.textContent = `${data.main.pressure} hPa`;
    weatherDisplay.style.display = 'block';
}

function displayFiveDayForecast(data) {
    forecastContainer.innerHTML = '';
    const dailyForecasts = {};

    data.list.forEach(item => {
        const date = new Date(item.dt * 1000).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
        if (!dailyForecasts[date]) {
            dailyForecasts[date] = {
                temp_max: -Infinity,
                temp_min: Infinity,
                icon: item.weather[0].icon,
                description: item.weather[0].description
            };
        }
        dailyForecasts[date].temp_max = Math.max(dailyForecasts[date].temp_max, item.main.temp_max);
        dailyForecasts[date].temp_min = Math.min(dailyForecasts[date].temp_min, item.main.temp_min);
    });

    for (const date in dailyForecasts) {
        const forecast = dailyForecasts[date];
        const dayDiv = document.createElement('div');
        dayDiv.classList.add('forecast-day');
        dayDiv.innerHTML = `
            <h3>${date}</h3>
            <img src="https://openweathermap.org/img/wn/${forecast.icon}@2x.png" alt="Weather icon">
            <p class="forecast-temp">${Math.round(forecast.temp_max)}° / ${Math.round(forecast.temp_min)}°</p>
            <p class="forecast-desc">${forecast.description}</p>
        `;
        forecastContainer.appendChild(dayDiv);
    }
    forecastContainer.style.display = 'grid';
}

function displayError(message) {
    errorMessage.textContent = message;
    errorMessage.style.display = 'block';
    weatherDisplay.style.display = 'none';
    if (forecastContainer) {
        forecastContainer.style.display = 'none';
    }
}

searchBtn.addEventListener('click', () => {
    fetchWeatherDataByCity(cityInput.value);
});

cityInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        fetchWeatherDataByCity(cityInput.value);
    }
});

document.addEventListener('DOMContentLoaded', getGeolocation);