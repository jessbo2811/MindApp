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

    const container =
        document.getElementById("mood-history");

    try {
        await generateKeyFromPin();

        const storedData =
            localStorage.getItem("mood-list");

        if (!storedData) {
            container.textContent =
                "No moods logged yet.";
            return;
        }

        const encryptedObject =
            JSON.parse(storedData);

        const decryptedJson =
            await decryptMessage(
                encryptedObject.data,
                encryptedObject.iv
            );

        const moodList =
            JSON.parse(decryptedJson);

        container.replaceChildren();

        moodList
            .slice()
            .reverse()
            .forEach(entry => {

                const card =
                    document.createElement("article");

                card.className = "bento-mood";

                // DATE AND TIME
                const date =
                    document.createElement("p");

                date.className = "mood-date";

                date.textContent =
                    [entry.date, entry.time]
                        .filter(Boolean)
                        .join(" • ");

                // MOOD EMOJI AND NAME
                const moodNumber =
                    Number(entry.mood);

                const moodEmoji =
                    moodEmojis[moodNumber] || "😐";

                const moodName =
                    moodNames[moodNumber] || "Unknown";

                const moodTitle =
                    document.createElement("h3");

                moodTitle.className = "mood-title";

                moodTitle.textContent =
                    `${moodEmoji} ${moodName}`;

                card.appendChild(date);
                card.appendChild(moodTitle);

                // COMMENTS
                if (entry.comments) {

                    const comment =
                        document.createElement("p");

                    comment.className =
                        "mood-comment";

                    comment.textContent =
                        entry.comments;

                    card.appendChild(comment);
                }

                // WEATHER
                if (entry.temperature || entry.weather) {

                    const weather =
                        document.createElement("p");

                    weather.className =
                        "mood-weather";

                    weather.textContent =
                        `🌤️ ${[
                            entry.temperature,
                            entry.weather
                        ].filter(Boolean).join(" • ")}`;

                    card.appendChild(weather);
                }

                // RECORDED OFFLINE
                if (entry.offline === true) {

                    const offlineLabel =
                        document.createElement("p");

                    offlineLabel.className =
                        "mood-offline";

                    offlineLabel.textContent =
                        "📴 Recorded offline";

                    card.appendChild(offlineLabel);
                }

                // CACHED WEATHER
                if (entry.weatherSource === "cached") {

                    const cachedLabel =
                        document.createElement("p");

                    cachedLabel.className =
                        "mood-cached-weather";

                    cachedLabel.textContent =
                        "🌤️ Last available weather";

                    card.appendChild(cachedLabel);

                    // WEATHER LAST UPDATED
                    if (entry.weatherRecordedAt) {

                        const updatedDate =
                            new Date(entry.weatherRecordedAt);

                        if (!isNaN(updatedDate.getTime())) {

                            const updatedLabel =
                                document.createElement("p");

                            updatedLabel.className =
                                "mood-weather-updated";

                            updatedLabel.textContent =
                                "🕒 Weather last updated: " +
                                updatedDate.toLocaleString("en-GB", {
                                    day: "numeric",
                                    month: "short",
                                    year: "numeric",
                                    hour: "2-digit",
                                    minute: "2-digit"
                                });

                            card.appendChild(updatedLabel);
                        }
                    }
                }

                // WEATHER UNAVAILABLE
                if (entry.weatherSource === "unavailable") {

                    const unavailableLabel =
                        document.createElement("p");

                    unavailableLabel.className =
                        "mood-weather-unavailable";

                    unavailableLabel.textContent =
                        "🌤️ Weather unavailable";

                    card.appendChild(unavailableLabel);
                }

                container.appendChild(card);

            });

    } catch (error) {

        console.error(
            "Failed to load mood history:",
            error
        );

        container.textContent =
            "Unable to load your mood history.";
    }
}

loadMoods();