const API_KEY = "5096d0ef44d1c2542f8ded651c439b5a";
const consoleBox = document.getElementById("terminal");
const submitBtn = document.getElementById("searchBtn");

const addLog = (text, type) => {
  const div = document.createElement("div");
  div.className = `log-line type-${type}`;
  div.innerHTML = `<span>[${new Date().toLocaleTimeString()}]</span> ${text}`;
  consoleBox.appendChild(div);
  consoleBox.scrollTop = consoleBox.scrollHeight;
};

async function processWeatherData(locationName) {
  const target = locationName || document.getElementById("cityInput").value;
  if (!target) return;

  consoleBox.innerHTML = "";
  addLog("STARTING DATA FETCH", "sync");

  // Event Loop Demo for Lab Requirements
  setTimeout(() => addLog("MACRO: Timer Finished", "macro"), 0);
  Promise.resolve().then(() => addLog("MICRO: Promise Resolved", "micro"));

  try {
    addLog(`CONTACTING SERVER: ${target}`, "async");
    let result;

    // Custom Overrides
    const cleanTarget = target.toLowerCase();
    if (cleanTarget === 'iran') {
      result = { name: "Iran", sys: { country: "IR" }, main: { temp: 100, humidity: 10 }, weather: [{ description: "Boiling" }], wind: { speed: 8 } };
    } else if (cleanTarget === 'trijal') {
      result = { name: "Trijal", sys: { country: "IN" }, main: { temp: 0, humidity: 80 }, weather: [{ description: "Freezing" }], wind: { speed: 0 } };
    } else {
      const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(target)}&units=metric&appid=${API_KEY}`;
      const response = await fetch(url);
      if (!response.ok) throw new Error("Location not recognized");
      result = await response.json();
    }

    updateInterface(result);
    saveToHistory(target);
    addLog("SUCCESS: Data Integrated", "async");
  } catch (err) {
    addLog(`ERROR: ${err.message}`, "async");
    alert("Notice: " + err.message);
  }

  addLog("PROCESS FINISHED", "sync");
}

function updateInterface(data) {
  const { name, main, weather, wind, sys } = data;
  document.getElementById("out-city").innerText = `${name}, ${sys.country}`;
  document.getElementById("out-temp").innerText = `${Math.round(main.temp)}°C`;
  document.getElementById("out-cond").innerText = weather[0].description.toUpperCase();
  document.getElementById("out-hum").innerText = `${main.humidity}%`;
  document.getElementById("out-wind").innerText = `${wind.speed} m/s`;
}

function saveToHistory(city) {
  let list = JSON.parse(localStorage.getItem("weather_logs")) || [];
  if (!list.includes(city)) {
    list = [city, ...list].slice(0, 5);
    localStorage.setItem("weather_logs", JSON.stringify(list));
    renderHistory();
  }
}

function renderHistory() {
  const container = document.getElementById("logHistory");
  const data = JSON.parse(localStorage.getItem("weather_logs")) || [];
  container.innerHTML = data.map(item => 
    `<button class="hist-btn" onclick="processWeatherData('${item}')">${item}</button>`
  ).join('');
}

submitBtn.addEventListener("click", () => processWeatherData());
window.onload = renderHistory;