let cryptoKey = null;

// create AES key from user's PIN
async function generateKeyFromPin() {

    const pin = sessionStorage.getItem("sessionPin");

    if (!pin || !/^\d{4}$/.test(pin)) {
        throw new Error("No valid PIN found. Please log in.");
    }

    const encoder = new TextEncoder();

    const pinData = encoder.encode(pin);

    const pinHash = await crypto.subtle.digest(
        "SHA-256",
        pinData
    );

    cryptoKey = await crypto.subtle.importKey(
        "raw",
        pinHash,
        {
            name: "AES-GCM"
        },
        false,
        ["encrypt", "decrypt"]
    );
}

// convert ArrayBuffer to Base64
function arrayBufferToBase64(buffer) {

    let binary = "";

    const bytes = new Uint8Array(buffer);

    for (let i = 0; i < bytes.length; i++) {
        binary += String.fromCharCode(bytes[i]);
    }

    return btoa(binary);
}

// convert Base64 to ArrayBuffer
function base64ToArrayBuffer(base64) {

    const binary = atob(base64);

    const bytes = new Uint8Array(binary.length);

    for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
    }

    return bytes.buffer;
}


// encrypt mood data
async function encryptMessage(message) {

    const encoded =
        new TextEncoder().encode(message);

    const iv =
        crypto.getRandomValues(
            new Uint8Array(12)
        );

    const encrypted =
        await crypto.subtle.encrypt(
            {
                name: "AES-GCM",
                iv: iv
            },
            cryptoKey,
            encoded
        );

    return {
        data: arrayBufferToBase64(encrypted),
        iv: arrayBufferToBase64(iv)
    };
}


// decrypt mood data
async function decryptMessage(data, iv) {

    const decrypted =
        await crypto.subtle.decrypt(
            {
                name: "AES-GCM",
                iv: new Uint8Array(
                    base64ToArrayBuffer(iv)
                )
            },
            cryptoKey,
            base64ToArrayBuffer(data)
        );

    return new TextDecoder().decode(decrypted);
}

async function convertToJson() {
    try {
        await generateKeyFromPin();

        const form =
            document.getElementById("mood-form");

        const formData = {};

        for (const element of form.elements) {
            if (element.name) {
                formData[element.name] = element.value;
            }
        }

        // Get the current date and time
        const now = new Date();

        const formattedTime = now.toLocaleTimeString("en-GB", {
            hour: "2-digit",
            minute: "2-digit"
        });

        // Create the complete mood entry
        const fullForm = {
            ...formData,
            ...globalThis.weather,

            // Record when the mood was submitted
            date: now.toDateString(),
            time: formattedTime,

            // Record connectivity at submission
            offline: !navigator.onLine,

            // Record where the weather came from
            weatherSource:
                globalThis.weather?.weatherSource ?? "unavailable",

            // Record when the weather was retrieved
            weatherRecordedAt:
                globalThis.weather?.weatherRecordedAt ?? null
        };

        let moodList = [];

        const storedData =
            localStorage.getItem("mood-list");

        if (storedData) {
            const encryptedObject =
                JSON.parse(storedData);

            const decryptedJson =
                await decryptMessage(
                    encryptedObject.data,
                    encryptedObject.iv
                );

            moodList = JSON.parse(decryptedJson);
        }

        moodList.push(fullForm);

        const encrypted =
            await encryptMessage(
                JSON.stringify(moodList)
            );

        localStorage.setItem(
            "mood-list",
            JSON.stringify(encrypted)
        );

        console.log("Mood saved:", {
            offline: fullForm.offline,
            weatherSource: fullForm.weatherSource,
            weatherRecordedAt: fullForm.weatherRecordedAt
        });

        // Reset the form
        form.reset();

        document.getElementById(
            "mood-expression"
        ).textContent = "😐";

        document.getElementById(
            "mood-display"
        ).textContent = "What's your mood?";

        document.body.style.setProperty(
            "--c1", "#a798fa"
        );

        document.body.style.setProperty(
            "--c2", "#6767c7"
        );

        document.body.style.setProperty(
            "--c3", "#72d5d6"
        );

    } catch (error) {
        console.error(
            "Mood submission failed:",
            error
        );

        alert(
            "Your mood couldn't be saved. Check the console for details."
        );
    }
}