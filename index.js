const userTab = document.querySelector("[data-userWeather]");
const searchTab = document.querySelector("[data-searchWeather]");
const userContainer = document.querySelector(".weather-container");

const grantAccessContainer = document.querySelector(".grant-location-container");
const searchForm = document.querySelector("[data-searchForm]");
const loadingScreen = document.querySelector(".loading-container");
const userInfoContainer = document.querySelector(".user-info-container");
const errorContainer = document.querySelector("[data-errorContainer]");
const errorMsg = document.querySelector("[data-errorMsg]");

let oldTab = userTab;
const API_KEY = "65a4d47ac8477319efae7df6258d35db";
oldTab.classList.add("current-tab");
getfromSessionStorage();

function switchTab(newTab) {
  if (newTab !== oldTab) {
    oldTab.classList.remove("current-tab");
    oldTab = newTab;
    oldTab.classList.add("current-tab");

    if (!searchForm.classList.contains("active")) {
      // Switch to Search tab
      userInfoContainer.classList.remove("active");
      grantAccessContainer.classList.remove("active");
      errorContainer.classList.remove("active");
      searchForm.classList.add("active");
    } else {
      // Switch to Your Weather tab
      searchForm.classList.remove("active");
      userInfoContainer.classList.remove("active");
      errorContainer.classList.remove("active");
      getfromSessionStorage();
    }
  }
}

userTab.addEventListener("click", () => switchTab(userTab));
searchTab.addEventListener("click", () => switchTab(searchTab));

function getfromSessionStorage() {
  const localCoordinates = sessionStorage.getItem("user-coordinates");
  if (!localCoordinates) {
    grantAccessContainer.classList.add("active");
  } else {
    const coordinates = JSON.parse(localCoordinates);
    fetchUserWeatherInfo(coordinates);
  }
}

async function fetchUserWeatherInfo(coordinates) {
  const { lat, lon } = coordinates;
  grantAccessContainer.classList.remove("active");
  errorContainer.classList.remove("active");
  loadingScreen.classList.add("active");

  try {
    const response = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`
    );
    const data = await response.json();
    loadingScreen.classList.remove("active");

    if (data.cod === 200 || !data.cod) {
      userInfoContainer.classList.add("active");
      renderWeatherInfo(data);
    } else {
      showError("Unable to fetch weather for your location.");
    }
  } catch (error) {
    loadingScreen.classList.remove("active");
    showError("Network error. Please check your connection.");
  }
}

function renderWeatherInfo(weatherInfo) {
  const cityName = document.querySelector("[data-cityName]");
  const countryIcon = document.querySelector("[data-countryIcon]");
  const weatherDesc = document.querySelector("[data-weatherDesc]");
  const weatherIcon = document.querySelector("[data-weatherIcon]");
  const temp = document.querySelector("[data-temp]");
  const windspeed = document.querySelector("[data-windspeed]");
  const humidity = document.querySelector("[data-humidity]");
  const cloudiness = document.querySelector("[data-cloudiness]");

  cityName.innerText = weatherInfo?.name;
  countryIcon.src = `https://flagcdn.com/144x108/${weatherInfo?.sys?.country.toLowerCase()}.png`;
  countryIcon.alt = weatherInfo?.sys?.country;
  weatherDesc.innerText = weatherInfo?.weather?.[0]?.description;
  weatherIcon.src = `https://openweathermap.org/img/w/${weatherInfo?.weather?.[0]?.icon}.png`;
  weatherIcon.alt = weatherInfo?.weather?.[0]?.description;
  temp.innerText = `${Math.round(weatherInfo?.main?.temp)}°C`;
  windspeed.innerText = `${weatherInfo?.wind?.speed} m/s`;
  humidity.innerText = `${weatherInfo?.main?.humidity}%`;
  cloudiness.innerText = `${weatherInfo?.clouds?.all}%`;
}

// ✅ Show error message for invalid city or API errors
function showError(message) {
  loadingScreen.classList.remove("active");
  userInfoContainer.classList.remove("active");
  grantAccessContainer.classList.remove("active");
  errorMsg.innerText = message;
  errorContainer.classList.add("active");
}

function getLocation() {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(showPosition, () => {
      showError("Location access denied. Please enable location permissions.");
    });
  } else {
    showError("Geolocation is not supported by your browser.");
  }
}

function showPosition(position) {
  const userCoordinates = {
    lat: position.coords.latitude,
    lon: position.coords.longitude,
  };
  sessionStorage.setItem("user-coordinates", JSON.stringify(userCoordinates));
  fetchUserWeatherInfo(userCoordinates);
}

const grantAccessButton = document.querySelector("[data-grantAccess]");
grantAccessButton.addEventListener("click", getLocation);

const searchInput = document.querySelector("[data-searchInput]");

searchForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const cityName = searchInput.value.trim();
  if (cityName === "") return;
  fetchSearchWeatherInfo(cityName);
});

async function fetchSearchWeatherInfo(city) {
  loadingScreen.classList.add("active");
  userInfoContainer.classList.remove("active");
  grantAccessContainer.classList.remove("active");
  errorContainer.classList.remove("active");

  try {
    const response = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`
    );
    const data = await response.json();
    loadingScreen.classList.remove("active");

    // ✅ Handle invalid city name (API returns cod 404)
    if (data.cod === "404" || data.cod === 404) {
      showError(`"${city}" is not a valid city name. Please check the spelling and try again.`);
    } else if (data.cod === "200" || data.cod === 200 || !data.cod) {
      userInfoContainer.classList.add("active");
      renderWeatherInfo(data);
    } else {
      showError(`Error: ${data.message || "Unable to fetch weather data."}`);
    }
  } catch (err) {
    loadingScreen.classList.remove("active");
    showError("Network error. Please check your connection and try again.");
  }
}
