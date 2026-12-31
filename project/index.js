const API_KEY = "7bddc59f2ca9436ea55142237261011";

const WEATHER_STORAGE_KEY = "mind-app-last-weather";

let currentLocation = null;
let currentWeather = null;

// DATE AND TIME
function updateDateTime() {
    const now = new Date();

    const formattedTime = now.toLocaleTimeString("en-GB", {
        hour: "2-digit",
        minute: "2-digit"
    });

    const formattedDate = now.toDateString();

    globalThis.weather = {
        ...globalThis.weather,
        date: formattedDate,
        time: formattedTime
    };

    const locationContainer = document.getElementById("location");

    if (!locationContainer) return;

    let timeElement = document.getElementById("location-time");
    let dateElement = document.getElementById("location-date");

    if (!timeElement) {
        timeElement = document.createElement("p");
        timeElement.id = "location-time";
        locationContainer.appendChild(timeElement);
    }

    if (!dateElement) {
        dateElement = document.createElement("p");
        dateElement.id = "location-date";
        locationContainer.appendChild(dateElement);
    }

    timeElement.textContent = formattedTime;
    dateElement.textContent = formattedDate;
}

// DISPLAY LOCATION
function displayLocation(location) {
    const container = document.getElementById("location");

    if (!container) return;

    let nameElement = document.getElementById("location-name");
    let regionElement = document.getElementById("location-region");

    if (!nameElement) {
        nameElement = document.createElement("h2");
        nameElement.id = "location-name";
        container.prepend(nameElement);
    }

    if (!regionElement) {
        regionElement = document.createElement("p");
        regionElement.id = "location-region";
        nameElement.after(regionElement);
    }

    nameElement.textContent = location.name;

    regionElement.textContent =
        `${location.region}, ${location.country}`;
}

// DISPLAY WEATHER
function displayWeather(data, offline = false, recordedAt = null) {
    const weatherContainer = document.getElementById("weather");

    if (!weatherContainer) return;

    weatherContainer.replaceChildren();

    const temperature = data.current.temp_c + "°C";
    const condition = data.current.condition.text;

    const weatherIcon = document.createElement("img");

    weatherIcon.src = data.current.condition.icon.startsWith("//")
        ? "https:" + data.current.condition.icon
        : data.current.condition.icon;

    weatherIcon.alt = "Weather icon";

    const weatherTemperature = document.createElement("p");
    weatherTemperature.textContent = temperature;

    const weatherCondition = document.createElement("p");
    weatherCondition.textContent = condition;

    weatherContainer.appendChild(weatherIcon);
    weatherContainer.appendChild(weatherTemperature);
    weatherContainer.appendChild(weatherCondition);

    if (offline) {
    const offlineMessage = document.createElement("p");

    const lastUpdated = recordedAt
        ? new Date(recordedAt).toLocaleString("en-GB")
        : "Unknown";

    offlineMessage.textContent =
        `Last available weather (updated ${lastUpdated})`;

    weatherContainer.appendChild(offlineMessage);
    }

    globalThis.weather = {
        ...globalThis.weather,

        temperature: temperature,
        weather: condition,

        weatherSource: globalThis.weather?.weatherSource ?? "unavailable",

        weatherRecordedAt: globalThis.weather?.weatherRecordedAt ?? null,

        offline: !navigator.onLine

    };

    displayLocation(data.location);
    updateDateTime();
}

// LOAD SAVED WEATHER
function loadSavedWeather() {
    try {
        const saved = localStorage.getItem(
            WEATHER_STORAGE_KEY
        );

        if (!saved) {
            document.getElementById("weather").textContent =
                "Weather unavailable offline";

            return;
        }

        const savedWeather = JSON.parse(saved);

        displayWeather(
            savedWeather.data,
            true,
            savedWeather.recordedAt
        );

    } catch (error) {
        console.error(
            "Unable to load saved weather:",
            error
        );

        document.getElementById("weather").textContent =
            "Weather unavailable";
    }
}

// FETCH WEATHER
async function getWeather(position) {
    const lat = position.coords.latitude;
    const lon = position.coords.longitude;

    try {
        const response = await fetch(
            `https://api.weatherapi.com/v1/current.json?key=${API_KEY}&q=${lat},${lon}`
        );

        if (!response.ok) {
            throw new Error("Weather API request failed");
        }

        const data = await response.json();

        // Save weather for offline use
        const savedWeather = {
            data: data,
            recordedAt: new Date().toISOString()
        };

        localStorage.setItem(
            WEATHER_STORAGE_KEY,
            JSON.stringify(savedWeather)
        );

        displayWeather(
            data,
            false,
            savedWeather.recordedAt
        );

    } catch (error) {
        console.error("Weather request failed:", error);

        loadSavedWeather();
    }
}

// INITIALISE
window.addEventListener("load", () => {

    // Date and time work independently of the API
    updateDateTime();

    // Update the clock every minute
    setInterval(updateDateTime, 60000);

    // Show previously saved weather immediately
    loadSavedWeather();

    // Try to retrieve current weather
    if (navigator.onLine) {
        navigator.geolocation.getCurrentPosition(
            getWeather,
            error => {
                console.error("Geolocation failed:", error);
                loadSavedWeather();
            }
        );
    }
});


const expression = ["", "😡", "😟", "😢", "🙂", "😌", "😄", "🤩"];
const emotions = ["", "Angry", "Anxious", "Sad", "Okay", "Calm", "Happy", "Excited"];

const slider = document.getElementById("slider");
const emoji = document.getElementById("mood-expression");
const mood = document.getElementById("mood-display");

const gradients = {
    1: ["#ff7b7b", "#ff4d4d", "#c92a2a"],
    2: ["#d8b4fe", "#a855f7", "#7e22ce"],
    3: ["#818cf8", "#4f46e5", "#312e81"],
    4: ["#a798fa", "#6767c7", "#72d5d6"],
    5: ["#86efac", "#34d399", "#2dd4bf"],
    6: ["#fde047", "#facc15", "#f59e0b"],
    7: ["#f9a8d4", "#fb7185", "#fb923c"]
};

slider.addEventListener("input", () => {
    const value = slider.value;

    mood.textContent = emotions[value];
    emoji.textContent = expression[value];

    const [c1, c2, c3] = gradients[value];
    document.body.style.setProperty("--c1", c1);
    document.body.style.setProperty("--c2", c2);
    document.body.style.setProperty("--c3", c3);
});

async function shareJSON() {

    const storedData = localStorage.getItem("mood-list");

    if (!storedData) {
        alert("No mood data available to share.");
        return;
    }

    try {
        // Convert encrypted JSON into an object
        const encryptedData = JSON.parse(storedData);

        // Convert encrypted object into formatted JSON
        const jsonString = JSON.stringify(encryptedData, null, 2);

        // Create text file containing encrypted JSON
        const file = new File(
            [jsonString],
            "mind-app-data.txt",
            { type: "text/plain" }
        );

        // Check native sharing support
        if (!navigator.share) {
            alert("Native sharing is not supported.");
            return;
        }

        // Check file sharing support
        if (!navigator.canShare?.({ files: [file] })) {
            alert("File sharing is not supported.");
            return;
        }

        // Open native sharing menu
        await navigator.share({
            files: [file],
            title: "Mind App Mood Data"
        });

        console.log("Share completed");

    } catch (error) {

        if (error.name === "AbortError") {
            console.log("Sharing cancelled.");
        } else {
            console.error("Share error:", error);
            alert("Unable to share mood data.");
        }
    }
}

const shareBtn = document.getElementById("share");

shareBtn.addEventListener("click", async (e) => {
    e.preventDefault();

    await shareJSON();
});

if ("serviceWorker" in navigator) {
  navigator.serviceWorker
    .register("./sw.js")
    .then(serviceWorker => {
      console.log("Service Worker registered: ", serviceWorker);
    })
    .catch(error => {
      console.error("Error registering the Service Worker: ", error);
    });
}