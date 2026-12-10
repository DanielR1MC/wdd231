const bannerEl = document.querySelector("#visitBanner");
const placesGrid = document.querySelector("#discoverContainer");
const placeDialog = document.querySelector("#discoverModal");
const dialogHeading = document.querySelector("#discoverModalTitle");
const dialogAddr = document.querySelector("#discoverModalAddress");
const dialogInfo = document.querySelector("#discoverModalDescription");
const closeDialogBtn = document.querySelector("#closeDiscoverModal");

const PLACES_JSON = "data/discover.json";
const VISIT_STORAGE_KEY = "chamberDiscoverLastVisit";
const DAY_MS = 1000 * 60 * 60 * 24;

function showVisitStatus() {
    if (!bannerEl) {
        return;
    }

    const now = Date.now();
    const lastSaved = Number(localStorage.getItem(VISIT_STORAGE_KEY));
    let text = "Welcome! Let us know if you have any questions.";

    if (lastSaved && !Number.isNaN(lastSaved)) {
        const daysSince = Math.floor((now - lastSaved) / DAY_MS);

        if (daysSince < 1) {
            text = "Back so soon! Awesome!";
        } else if (daysSince === 1) {
            text = "You last visited 1 day ago.";
        } else {
            text = `You last visited ${daysSince} days ago.`;
        }
    }

    bannerEl.textContent = text;
    localStorage.setItem(VISIT_STORAGE_KEY, String(now));
}

function openDetails(spot) {
    if (!placeDialog) {
        return;
    }

    dialogHeading.textContent = spot.title;
    dialogAddr.textContent = `Address: ${spot.address}`;
    dialogInfo.textContent = `${spot.description} ${spot.learnMore || ""}`.trim();
    placeDialog.showModal();
}

function makeSpotCard(spot) {
    const card = document.createElement("article");
    card.className = "discover-card";

    card.innerHTML = `
        <h2 class="card-title"></h2>
        <figure class="card-figure">
            <img loading="lazy" width="300" height="200">
        </figure>
        <address class="card-address"></address>
        <p class="card-desc"></p>
        <button type="button" class="card-btn">Learn more</button>
    `;

    card.querySelector(".card-title").textContent = spot.title;

    const pic = card.querySelector("img");
    pic.src = spot.image;
    pic.alt = spot.alt;

    card.querySelector(".card-address").textContent = spot.address;
    card.querySelector(".card-desc").textContent = spot.description;

    card.querySelector(".card-btn").addEventListener("click", () => openDetails(spot));

    return card;
}

function drawSpots(list) {
    if (!placesGrid) {
        return;
    }

    placesGrid.innerHTML = "";
    const fragment = document.createDocumentFragment();

    for (const spot of list) {
        fragment.appendChild(makeSpotCard(spot));
    }

    placesGrid.appendChild(fragment);
}

async function loadSpots() {
    try {
        const res = await fetch(PLACES_JSON);
        if (!res.ok) {
            throw new Error(`Request failed with status ${res.status}`);
        }
        const payload = await res.json();
        const items = Array.isArray(payload) ? payload : payload.places || [];
        drawSpots(items);
    } catch (err) {
        console.error("Failed to load discover items:", err);
        if (placesGrid) {
            placesGrid.innerHTML = `<p class="error-msg">Unable to load local points of interest right now. Please try again later.</p>`;
        }
    }
}

if (closeDialogBtn && placeDialog) {
    closeDialogBtn.addEventListener("click", () => placeDialog.close());
    placeDialog.addEventListener("click", (e) => {
        if (e.target === placeDialog) {
            placeDialog.close();
        }
    });
}

showVisitStatus();
loadSpots();