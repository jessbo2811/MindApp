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

                // Date and time
                const date =
                    document.createElement("p");

                date.className = "mood-date";

                date.textContent =
                    [entry.date, entry.time]
                        .filter(Boolean)
                        .join(" • ");

                // Mood emoji and name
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

                // Comments
                if (entry.comments) {

                    const comment =
                        document.createElement("p");

                    comment.className =
                        "mood-comment";

                    comment.textContent =
                        entry.comments;

                    card.appendChild(comment);
                }

                // Weather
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