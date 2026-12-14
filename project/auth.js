const savedPin =
    localStorage.getItem("userPin");

const authenticated =
    sessionStorage.getItem("authenticated");

const currentPage =
    window.location.pathname;

if (
    !savedPin &&
    !currentPage.endsWith("setup.html")
) {
    window.location.replace("setup.html");
}

if (
    savedPin &&
    authenticated !== "true" &&
    !currentPage.endsWith("pin.html")
) {
    window.location.replace("pin.html");
}