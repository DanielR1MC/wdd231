const menuButton = document.querySelector("#menu-toggle");
const primaryNav = document.querySelector("#primary-nav");
const yearSpan = document.querySelector("#current-year");

if (menuButton && primaryNav) {
    menuButton.addEventListener("click", () => {
        const isOpen = primaryNav.classList.toggle("open");
        menuButton.setAttribute("aria-expanded", String(isOpen));
    });
}

if (yearSpan) {
    yearSpan.textContent = String(new Date().getFullYear());
}