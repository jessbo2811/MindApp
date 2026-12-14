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

    const encoder = new TextEncoder();

    const hashBuffer = await crypto.subtle.digest(
        "SHA-256",
        encoder.encode(pin)
    );

    const hashHex = Array
        .from(new Uint8Array(hashBuffer))
        .map(byte => byte.toString(16).padStart(2, "0"))
        .join("");

    localStorage.setItem("userPin", hashHex);

    window.location.href = "pin.html";
}

async function checkPin() {

    const pin =
        document.getElementById("pin1").value +
        document.getElementById("pin2").value +
        document.getElementById("pin3").value +
        document.getElementById("pin4").value;

    const encoder = new TextEncoder();

    const hashBuffer = await crypto.subtle.digest(
        "SHA-256",
        encoder.encode(pin)
    );

    const hashHex = Array
        .from(new Uint8Array(hashBuffer))
        .map(byte => byte.toString(16).padStart(2, "0"))
        .join("");

    const savedPin =
        localStorage.getItem("userPin");

    if (
        hashHex === savedPin &&
        /^\d{4}$/.test(pin)
    ) {

        sessionStorage.setItem(
            "authenticated",
            "true"
        );

        window.location.href =
            "index.html";

    } else {

        alert(
            "Incorrect PIN. Please try again."
        );
    }
}