const API_KEY = "7bddc59f2ca9436ea55142237261011&q";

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

        const data = await response.json();
        const now = new Date();
        const temperature = data.current.temp_c + '°C'
        const weather = data.current.condition.text
        const formattedTime = `${formatTime(now.getHours())}:${formatTime(now.getMinutes())}`;
        const jsonWeather = {temperature: temperature, weather: weather, date: now.toDateString(), time: formattedTime};
        globalThis.weather = jsonWeather;

        document.getElementById("location").innerHTML = `
            <h2>${data.location.name}</h2>
            <p>${data.location.region}, ${data.location.country}</p>
            <p>${formattedTime}</p>
            <p>${now.toDateString()}</p>
        `;

        document.getElementById("weather").innerHTML = `
            <img src="https:${data.current.condition.icon}" alt="weather icon">
            <p>${data.current.temp_c}°C</p>
            <p>${data.current.condition.text}</p>
        `;
    }
    catch (error) {
        console.error(error);
        document.getElementById("weather").textContent =
            "Failed to load weather data";
    }
}

function convertToJson() {
    let form = document.getElementById("mood-form");
    let formData = {};

    for (let i = 0; i < form.elements.length; i++) {
        let element = form.elements[i];
        if (element.type !== "submit") {
            formData[element.name] = element.value;
        }
    }

    let fullForm = Object.assign({}, formData, globalThis.weather);

    let moodList = JSON.parse(localStorage.getItem("mood-list")) || [];

    moodList.push(fullForm);

    localStorage.setItem('mood-list', JSON.stringify(moodList));
    console.log(localStorage);
}

const moodList = JSON.parse(localStorage.getItem("mood-list")) || [];

moodList.forEach(entry => {

    const bentoMood = document.createElement("div");
    bentoMood.className = "bento-mood";

    const timeShow = document.createElement("p");
    timeShow.innerText = `Time: ${entry.time}, ${entry.date}`;

    const moodShow = document.createElement("p");
    moodShow.innerText = `Mood: ${entry.mood}`;

    const commentShow = document.createElement("p");
    commentShow.innerText = `Comment: ${entry.comments}`;

    const weatherShow = document.createElement("p");
    weatherShow.innerText = `Weather: ${entry.temperature}, ${entry.weather}`;

    bentoMood.appendChild(timeShow);
    bentoMood.appendChild(moodShow);
    bentoMood.appendChild(commentShow);
    bentoMood.appendChild(weatherShow);

    document.querySelector(".bento-list").appendChild(bentoMood);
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

 