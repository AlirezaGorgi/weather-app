// ------------------------------
// SELECTORS
// ------------------------------
const searchInput = document.querySelector(".input-search");
const suggestionList = document.querySelector(".search-section .list-group");
const unitOptions = document.querySelectorAll(".drop-desc");
const switchBtn = document.querySelector(".dropdown-switch");
const searchBtn = document.querySelector(".btn-search");
const dayDropdownItems = document.querySelectorAll(
  "#dayDropdown + .dropdown-menu .dropdown-item"
);

const hourlyContainer = document.querySelector(".hourly .list-group");
let selectedDay = "";

let selectedUnits = {
  temperature: "Celsius (°C)",
  wind: "km/h",
  precipitation: "Millimeters (mm)",
};

let currentWeatherData = null;

// ------------------------------
// UTILITY FUNCTIONS
// ------------------------------
function convertToLocalTime(timestamp, timezone, options) {
  return new Date((timestamp + timezone) * 1000).toLocaleString(
    "en-US",
    options
  );
}

function getUnitSymbol(type) {
  if (type === "temperature")
    return selectedUnits.temperature.includes("C") ? "°C" : "°F";
  if (type === "wind")
    return selectedUnits.wind.includes("km") ? "km/h" : "mph";
  if (type === "precipitation")
    return selectedUnits.precipitation.includes("mm") ? "mm" : "in";
}

// ------------------------------
// HANDLE UNIT SELECTION
// ------------------------------
unitOptions.forEach((option) => {
  option.addEventListener("click", () => {
    const section = option.closest("li").dataset.type;
    const isAlreadySelected = selectedUnits[section] === option.textContent;

    // پاک کردن checkmark از تمام گزینه‌های همون بخش
    document.querySelectorAll(".drop-desc").forEach((opt) => {
      if (opt.closest("li").dataset.type === section) {
        const img = opt.querySelector("img.checkmark");
        if (img) img.remove();
      }
    });

    if (!isAlreadySelected) {
      const check = document.createElement("img");
      check.src = "./images/icon-checkmark.svg";
      check.classList.add("checkmark");
      check.style.width = "16px";
      check.style.height = "16px";
      check.style.marginLeft = "auto";
      check.style.display = "inline-block";
      option.appendChild(check);
      selectedUnits[section] = option.textContent;
    } else {
      selectedUnits[section] = null;
    }

    // بعد از تغییر واحدها، دوباره دیتا رو آپدیت کن
    if (currentWeatherData) renderWeatherData(currentWeatherData);
  });
});
// HANDLE DAY SELECTION
// ------------------------------

dayDropdownItems.forEach((item) => {
  item.addEventListener("click", () => {
    dayDropdownItems.forEach((i) => i.classList.remove("active"));
    item.classList.add("active");
    selectedDay = item.textContent;
    const dropdownButton = document.getElementById("dayDropdown");
    dropdownButton.textContent = selectedDay;
    updateHourlyForecastByDay(selectedDay);
  });
});
// ------------------------------
// HANDLE SWITCH METRIC / IMPERIAL
// ------------------------------
switchBtn.addEventListener("click", () => {
  if (switchBtn.textContent.includes("Imperial")) {
    switchBtn.textContent = "Switch to Metric";
    if (selectedUnits.temperature === "Celsius (°C)")
      selectedUnits.temperature = "Fahrenheit (°F)";
    if (selectedUnits.wind === "km/h") selectedUnits.wind = "mph";
    if (selectedUnits.precipitation === "Millimeters (mm)")
      selectedUnits.precipitation = "Inches (in)";
  } else {
    switchBtn.textContent = "Switch to Imperial";
    if (selectedUnits.temperature === "Fahrenheit (°F)")
      selectedUnits.temperature = "Celsius (°C)";
    if (selectedUnits.wind === "mph") selectedUnits.wind = "km/h";
    if (selectedUnits.precipitation === "Inches (in)")
      selectedUnits.precipitation = "Millimeters (mm)";
  }

  if (currentWeatherData) renderWeatherData(currentWeatherData);
});

// ------------------------------
// FETCH CITY SUGGESTIONS
// ------------------------------
const API_KEY = "7154f6bd776587ad94912444b99b1251";

searchInput.addEventListener("input", async (e) => {
  const query = e.target.value.trim();
  if (!query) {
    suggestionList.innerHTML = "";
    suggestionList.classList.add("d-none");
    return;
  }

  try {
    const res = await fetch(
      `https://api.openweathermap.org/data/2.5/find?q=${query}&type=like&sort=population&cnt=5&appid=${API_KEY}`
    );
    if (!res.ok) throw new Error("Error fetching city suggestions");
    const data = await res.json();
    if (!data.list) throw new Error("No cities found");

    suggestionList.innerHTML = data.list
      .map(
        (
          city
        ) => `<li class="list-group-item color-bg text-light" data-city="${city.name},${city.sys.country}">
          ${city.name}, ${city.sys.country}
        </li>`
      )
      .join("");
    suggestionList.classList.remove("d-none");

    document.querySelectorAll(".list-group-item").forEach((item) => {
      item.addEventListener("click", () => {
        searchInput.value = item.dataset.city;
        suggestionList.classList.add("d-none");
      });
    });
  } catch (err) {
    console.error("Error fetching city suggestions:", err);
  }
});

searchBtn.addEventListener("click", () => {
  const city = searchInput.value.trim();
  if (city) {
    fetchWeatherData(city.split(",")[0]);
    searchInput.value = "";
  }
});
// ------------------------------
// FETCH WEATHER DATA
// ------------------------------
async function fetchWeatherData(city) {
  try {
    const res = await fetch(
      `https://api.openweathermap.org/data/2.5/forecast?q=${city}&units=metric&appid=${API_KEY}`
    );
    if (!res.ok) throw new Error("Error fetching weather data");
    const data = await res.json();
    currentWeatherData = data;
    renderWeatherData(data);
    renderInitialHourly();
    searchInput.value = "";
  } catch (err) {
    console.error(err);
  }
}

// ------------------------------
// RENDER WEATHER DATA
// ------------------------------
function renderWeatherData(data) {
  updateWeatherCard(data);
  updateHourlyForecast(data);
  updateDailyForecast(data);
}

// ------------------------------
// UPDATE MAIN CARD
// ------------------------------
function updateWeatherCard(data) {
  const cityName = `${data.city.name}, ${data.city.country}`;
  const mainWeather = data.list[0].weather[0];
  const temp = convertTemp(data.list[0].main.temp, "temperature");
  const timezone = data.city.timezone;

  document.querySelector(".show-temp h3").textContent = cityName;
  document.querySelector(".show-temp h1").textContent = `${temp}${getUnitSymbol(
    "temperature"
  )}`;
  document.querySelector(".show-temp p").textContent = convertToLocalTime(
    data.list[0].dt,
    timezone,
    { weekday: "long", month: "short", day: "numeric" }
  );

  document.querySelector(
    ".card-img"
  ).src = `https://openweathermap.org/img/wn/${mainWeather.icon}@2x.png`;
}

// ------------------------------
// UPDATE HOURLY FORECAST
// ------------------------------
function updateHourlyForecast(data) {
  const hourlyContainer = document.querySelector(".hourly .list-group");
  hourlyContainer.innerHTML = "";
  const timezone = data.city.timezone;

  data.list.slice(0, 8).forEach((hour) => {
    const time = convertToLocalTime(hour.dt, timezone, {
      hour: "numeric",
      hour12: true,
    });
    const temp = convertTemp(hour.main.temp, "temperature");
    const icon = hour.weather[0].icon;

    hourlyContainer.innerHTML += `
      <div class="list-group-items d-flex justify-content-between align-items-center text-light">
        <div class="list-group-left d-flex align-items-center gap-2">
          <img class="hourly-img" src="https://openweathermap.org/img/wn/${icon}@2x.png" alt="${
      hour.weather[0].main
    }" />
          <span>${time}</span>
        </div>
        <div>${temp}${getUnitSymbol("temperature")}</div>
      </div>
    `;
  });
}

// ------------------------------
// UPDATE DAILY FORECAST
// ------------------------------
function updateDailyForecast(data) {
  const dailyContainer = document.querySelector(
    ".forecast-section .d-flex.flex-wrap"
  );
  const days = {};
  const timezone = data.city.timezone;

  data.list.forEach((item) => {
    const dayName = convertToLocalTime(item.dt, timezone, { weekday: "short" });
    if (!days[dayName]) days[dayName] = [];
    days[dayName].push(item);
  });

  dailyContainer.innerHTML = "";

  Object.keys(days)
    .slice(0, 7)
    .forEach((day) => {
      const temps = days[day].map((i) => i.main.temp);
      const min = convertTemp(Math.min(...temps), "temperature");
      const max = convertTemp(Math.max(...temps), "temperature");
      const icon = days[day][0].weather[0].icon;

      dailyContainer.innerHTML += `
        <div class="day-box">
          <div class="day-box__status">
            <p class="day-box__title">${day}</p>
            <img class="day-box__img" src="https://openweathermap.org/img/wn/${icon}@2x.png" alt="${
        days[day][0].weather[0].main
      }" />
          </div>
          <div class="day-box-temp">
            <p class="mb-0">${max}${getUnitSymbol("temperature")}</p>
            <p class="mb-0">${min}${getUnitSymbol("temperature")}</p>
          </div>
        </div>
      `;
    });
}
function updateHourlyForecastByDay(dayName) {
  if (!currentWeatherData) return;
  const timezone = currentWeatherData.city.timezone;

  const filteredHours = currentWeatherData.list.filter((hour) => {
    const hourDay = new Date((hour.dt + timezone) * 1000).toLocaleDateString(
      "en-US",
      { weekday: "long" }
    );
    return hourDay === dayName;
  });

  hourlyContainer.innerHTML = "";

  filteredHours.forEach((hour) => {
    const time = new Date((hour.dt + timezone) * 1000).toLocaleTimeString(
      "en-US",
      { hour: "numeric", hour12: true }
    );
    const temp = convertTemp(hour.main.temp, "temperature");
    const icon = hour.weather[0].icon;

    hourlyContainer.innerHTML += `
      <div class="list-group-items d-flex justify-content-between align-items-center text-light">
        <div class="list-group-left d-flex align-items-center gap-2">
          <img class="hourly-img" src="https://openweathermap.org/img/wn/${icon}@2x.png" alt="${
      hour.weather[0].main
    }" />
          <span>${time}</span>
        </div>
        <div>${temp}${getUnitSymbol("temperature")}</div>
      </div>
    `;
  });
}

// ------------------------------
// OPTIONAL: INITIAL LOAD
// ------------------------------
function renderInitialHourly() {
  const firstDay = new Date(
    (currentWeatherData.list[0].dt + currentWeatherData.city.timezone) * 1000
  ).toLocaleDateString("en-US", { weekday: "long" });
  updateHourlyForecastByDay(firstDay);

  dayDropdownItems.forEach((i) => {
    i.classList.remove("active");
    if (i.textContent === firstDay) i.classList.add("active");
  });
}
// ------------------------------
// CONVERSION FUNCTIONS
// ------------------------------
function convertTemp(temp, type) {
  if (!selectedUnits.temperature) return Math.round(temp);
  if (selectedUnits.temperature.includes("F"))
    return Math.round((temp * 9) / 5 + 32);
  return Math.round(temp);
}

function convertWind(speed) {
  if (!selectedUnits.wind) return Math.round(speed);
  if (selectedUnits.wind.includes("mph")) return Math.round(speed / 1.609);
  return Math.round(speed);
}

function convertPrecipitation(rain) {
  if (!selectedUnits.precipitation) return rain;
  if (selectedUnits.precipitation.includes("in"))
    return +(rain / 25.4).toFixed(1);
  return rain;
}
