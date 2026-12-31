const moodEmojis = [
    "",
    "😡",
    "😟",
    "😢",
    "🙂",
    "😌",
    "😄",
    "🤩"
];

const moodNames = [
    "",
    "Angry",
    "Anxious",
    "Sad",
    "Okay",
    "Calm",
    "Happy",
    "Excited"
];

async function loadMoods() {

    const container = document.getElementById("mood-history");

    try {
        await generateKeyFromPin();

        const storedData = localStorage.getItem("mood-list");

        if (!storedData) {
            container.textContent = "No moods logged yet.";
            return;
        }

        const encryptedObject = JSON.parse(storedData);

        const decryptedJson = await decryptMessage(
            encryptedObject.data,
            encryptedObject.iv
        );

        const moodList = JSON.parse(decryptedJson);

        container.replaceChildren();

        moodList
            .slice()
            .reverse()
            .forEach(entry => {

                // CREATE CARD
                const card = document.createElement("article");

                const moodNumber = Number(entry.mood);

                card.className = `bento-mood mood-${moodNumber}`;

                // DATE AND TIME
                const date = document.createElement("p");
                date.className = "mood-date";

                date.textContent = [
                    entry.date,
                    entry.time
                ].filter(Boolean).join(" • ");

                card.appendChild(date);

                // MOOD EMOJI AND NAME
                const moodEmoji =
                    moodEmojis[moodNumber] || "😐";

                const moodName =
                    moodNames[moodNumber] || "Unknown";

                const moodTitle = document.createElement("h3");
                moodTitle.className = "mood-title";

                moodTitle.textContent =
                    `${moodEmoji} ${moodName}`;

                card.appendChild(moodTitle);

                // COMMENTS
                if (entry.comments) {
                    const comment = document.createElement("p");
                    comment.className = "mood-comment";
                    comment.textContent = entry.comments;

                    card.appendChild(comment);
                }

                // WEATHER AND STATUS
                const weather = document.createElement("p");
                weather.className = "mood-weather";

                if (entry.temperature || entry.weather) {

                    const weatherText = document.createElement("span");

                    weatherText.textContent =
                        `🌤️ ${[
                            entry.temperature,
                            entry.weather
                        ].filter(Boolean).join(" • ")}`;

                    weather.appendChild(weatherText);

                } else {

                    const unavailable = document.createElement("span");

                    unavailable.textContent = "🌤️ Unavailable";
                    unavailable.className = "mood-status";

                    weather.appendChild(unavailable);
                }

                // OFFLINE INDICATOR
                if (entry.offline === true) {

                    const offlineLabel = document.createElement("span");

                    offlineLabel.className = "mood-status";
                    offlineLabel.textContent = " · offline";

                    weather.appendChild(offlineLabel);
                }

                // CACHED WEATHER INDICATOR
                if (entry.weatherSource === "cached") {

                    const cachedLabel = document.createElement("span");

                    cachedLabel.className = "mood-status";
                    cachedLabel.textContent = " · cached";

                    // Weather retrieval time on hover
                    if (entry.weatherRecordedAt) {
                        const updated = new Date(entry.weatherRecordedAt);

                        if (!isNaN(updated.getTime())) {
                            cachedLabel.title =
                                "Weather last updated: " +
                                updated.toLocaleString("en-GB");
                        }
                    }

                    weather.appendChild(cachedLabel);
                }

                card.appendChild(weather);

                // ADD CARD
                container.appendChild(card);
            });

    } catch (error) {
        console.error("Failed to load mood history:", error);

        container.textContent =
            "Unable to load your mood history.";
    }
}

loadMoods();