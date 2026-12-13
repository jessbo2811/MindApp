const savedPin = localStorage.getItem("userPin");
const authenticated = sessionStorage.getItem("authenticated");

if (!savedPin) {
    window.location.replace("setup.html");
} else if (authenticated !== "true") {
    window.location.replace("pin.html");
}