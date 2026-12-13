function savePin() {
    const pin =
        document.getElementById("pin1").value +
        document.getElementById("pin2").value +
        document.getElementById("pin3").value +
        document.getElementById("pin4").value;

    if (!/^\d{4}$/.test(pin)) {
        alert("Please enter a valid 4-digit PIN");
        return;
    }

    localStorage.setItem("userPin", pin);
    window.location.href = "pin.html";
}

function checkPin() {
    const pin =
        document.getElementById("pin1").value +
        document.getElementById("pin2").value +
        document.getElementById("pin3").value +
        document.getElementById("pin4").value;

    const savedPin = localStorage.getItem("userPin");

    if (pin === savedPin && /^\d{4}$/.test(pin)) {
        sessionStorage.setItem("authenticated", "true");
        window.location.href = "index.html";
    } else {
        alert("Incorrect PIN. Please try again.");
    }
}

if (window.location.pathname.endsWith("setup.html")) {
    if (localStorage.getItem("userPin")) {
        window.location.replace("pin.html");
    }
}

if (window.location.pathname.endsWith("pin.html")) {
    if (!localStorage.getItem("userPin")) {
        window.location.replace("setup.html");
    }
}
