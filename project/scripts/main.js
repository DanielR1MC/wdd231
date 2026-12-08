const menuBtn = document.querySelector("#menu-toggle");
const nav = document.querySelector("#primary-nav");
const yearEl = document.querySelector("#current-year");

if (menuBtn && nav) {
    menuBtn.addEventListener("click", () => {
        const open = nav.classList.toggle("open");
        menuBtn.setAttribute("aria-expanded", String(open));
    });
}

if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
}