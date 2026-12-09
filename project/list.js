const moodList = JSON.parse(localStorage.getItem("mood-list")) || [];

moodList.slice().reverse()(entry => {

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