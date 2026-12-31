async function savePin() {

    const pin =
        document.getElementById("pin1").value +
        document.getElementById("pin2").value +
        document.getElementById("pin3").value +
        document.getElementById("pin4").value;

    if (!/^\d{4}$/.test(pin)) {
        alert("Please enter a valid 4-digit PIN");
        return;
    }

    const salt = crypto.getRandomValues(new Uint8Array(16));
    const hashedPin = await hashPin(pin, salt);

    localStorage.setItem("pinSalt", JSON.stringify(Array.from(salt)));
    localStorage.setItem("pinHash", JSON.stringify(hashedPin));

    window.location.href = "pin.html";
}

async function checkPin() {


    console.log("checkPin has started");
    const pin =
        document.getElementById("pin1").value +
        document.getElementById("pin2").value +
        document.getElementById("pin3").value +
        document.getElementById("pin4").value;

    if (!/^\d{4}$/.test(pin)) {
        alert("Please enter a valid 4-digit PIN.");
        return;
    }

    const storedSalt = JSON.parse(localStorage.getItem("pinSalt"));
    const storedHash = JSON.parse(localStorage.getItem("pinHash"));

    if (!storedSalt || !storedHash) {
        alert("Please create a PIN first.");
        return;
    }

    const enteredHash = await hashPin(
        pin,
        new Uint8Array(storedSalt)
    );

    const isCorrect =
        enteredHash.length === storedHash.length &&
        enteredHash.every((byte, index) => byte === storedHash[index]);

if (isCorrect) {

    console.log("PIN verified successfully");
    sessionStorage.setItem("authenticated", "true");

    sessionStorage.setItem("sessionPin", pin);

    window.location.href = "index.html";

    } else {

        alert("Incorrect PIN. Please try again.");

    }
}

async function hashPin(pin, salt) {
    const encoder = new TextEncoder();

    const keyMaterial = await crypto.subtle.importKey(
        "raw",
        encoder.encode(pin),
        "PBKDF2",
        false,
        ["deriveBits"]
    );

    const hash = await crypto.subtle.deriveBits(
        {
            name: "PBKDF2",
            salt: salt,
            iterations: 600000,
            hash: "SHA-256"
        },
        keyMaterial,
        256
    );

    return Array.from(new Uint8Array(hash));
}

const pinInputs = document.querySelectorAll(".pin-entry input");

pinInputs.forEach((input, index) => {

    input.addEventListener("input", () => {

        input.value = input.value.replace(/\D/g, "");

        if (input.value && index < pinInputs.length - 1) {
            pinInputs[index + 1].focus();
        }

    });

    input.addEventListener("keydown", (event) => {

        if (event.key === "Backspace" &&
            input.value === "" &&
            index > 0) {

            pinInputs[index - 1].focus();
        }

    });

});