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


// called by Submit button
async function convertToJson() {

    // pauses the function until the key is generated
    await generateKeyFromPin();

    // creates a variable called form from the inputs in the mood form
    const form =
        document.getElementById("mood-form");

    // creates an empty object called formData   
    const formData = {};

    // creates a variable called element and goes through every input from the form and assigns it to it
    for (let element of form.elements) {

        // if the element has a name - takes the value and adds it as an object in formData
        if (element.name) {
            formData[element.name] =
                element.value;
        }
    }

    // take all individual objects in formData and weather and make it into its own object
    const fullForm = {
        ...formData,
        ...globalThis.weather
    };

    // creates an empty list called moodList
    let moodList = [];

    // moves the mood list saved in local storage into a variable
    const storedData =
        localStorage.getItem("mood-list");

    // if there is mood data in localStorage...    
    if (storedData) {

        const encryptedObject =
            JSON.parse(storedData);

        const decryptedJson =
            await decryptMessage(
                encryptedObject.data,
                encryptedObject.iv
            );

        moodList =
            JSON.parse(decryptedJson);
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

    console.log("Mood saved");
}