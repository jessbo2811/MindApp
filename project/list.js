async function loadMoods() {

    await generateKeyFromPin();

    const storedData =
        localStorage.getItem("mood-list");

    if (!storedData) {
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

    moodList
        .slice()
        .reverse()
        .forEach(entry => {

            const bentoMood =
                document.createElement("div");

            bentoMood.className =
                "bento-mood";

            const timeShow =
                document.createElement("p");

            timeShow.innerText =
                `Time: ${entry.time}, ${entry.date}`;

            const moodShow =
                document.createElement("p");

            moodShow.innerText =
                `Mood: ${entry.mood}`;

            bentoMood.appendChild(timeShow);
            bentoMood.appendChild(moodShow);

            if (entry.comments) {

                const commentShow =
                    document.createElement("p");

                commentShow.innerText =
                    `Comment: ${entry.comments}`;

                bentoMood.appendChild(commentShow);
            }

            const weatherShow =
                document.createElement("p");

            weatherShow.innerText =
                `Weather: ${entry.temperature}, ${entry.weather}`;

            bentoMood.appendChild(weatherShow);

            document
                .querySelector(".bento-list")
                .appendChild(bentoMood);
        });
}

loadMoods();