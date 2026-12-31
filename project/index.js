const API_KEY = "7bddc59f2ca9436ea55142237261011";

window.addEventListener("load", () => {
    navigator.geolocation.getCurrentPosition(getWeather);
});

async function getWeather(position) {

    const lat = position.coords.latitude;
    const lon = position.coords.longitude;

    function formatTime(number) {
        return number < 10 ? '0' + number : number;
    }

    try {

        const response = await fetch(
            `https://api.weatherapi.com/v1/current.json?key=${API_KEY}&q=${lat},${lon}`
        );

        if (!response.ok) {
            throw new Error("Weather API request failed");
        }

        const data = await response.json();

        const now = new Date();

        const temperature = data.current.temp_c + '°C';
        const weather = data.current.condition.text;

        const formattedTime =
            `${formatTime(now.getHours())}:${formatTime(now.getMinutes())}`;

        const jsonWeather = {
            temperature: temperature,
            weather: weather,
            date: now.toDateString(),
            time: formattedTime
        };

        globalThis.weather = jsonWeather;

        const locationContainer =
            document.getElementById("location");

        locationContainer.replaceChildren();

        const locationName =
            document.createElement("h2");

        locationName.textContent =
            data.location.name;

        const locationRegion =
            document.createElement("p");

        locationRegion.textContent =
            `${data.location.region}, ${data.location.country}`;

        const locationTime =
            document.createElement("p");

        locationTime.textContent =
            formattedTime;

        const locationDate =
            document.createElement("p");

        locationDate.textContent =
            now.toDateString();

        locationContainer.appendChild(locationName);
        locationContainer.appendChild(locationRegion);
        locationContainer.appendChild(locationTime);
        locationContainer.appendChild(locationDate);

        const weatherContainer =
            document.getElementById("weather");

        weatherContainer.replaceChildren();

        const weatherIcon =
            document.createElement("img");

        weatherIcon.src =
            `https:${data.current.condition.icon}`;

        weatherIcon.alt =
            "Weather icon";

        const weatherTemperature =
            document.createElement("p");

        weatherTemperature.textContent =
            temperature;

        const weatherCondition =
            document.createElement("p");

        weatherCondition.textContent =
            weather;

        weatherContainer.appendChild(weatherIcon);
        weatherContainer.appendChild(weatherTemperature);
        weatherContainer.appendChild(weatherCondition);

    } catch (error) {

        console.error(error);

        document.getElementById("weather").textContent =
            "Failed to load weather data";

    }
}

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