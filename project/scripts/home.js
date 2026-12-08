import { loadFavorites, toggleFavorite } from "./storage.js";

const featuredBox = document.querySelector("#featured-opening");
const favoritesBox = document.querySelector("#favorites-grid");
const DATA_URL = "data/openings.json";

let openingsList = [];

function showFeatured(openings) {
    if (!featuredBox || openings.length === 0) {
        return;
    }

    const featured = openings.find((item) => item.id === "ruy-lopez") || openings[0];

    featuredBox.innerHTML = `
        <h3>${featured.name}</h3>
        <p class="featured-meta">${featured.side} &bull; ${featured.category} &bull; ${featured.difficulty}</p>
        <p class="featured-moves">${featured.moves}</p>
        <p>${featured.summary}</p>
        <p><strong>Main Plan:</strong> ${featured.plan}</p>
        <div class="fav-card-actions">
            <a href="openings.html" class="btn">Open in Catalog</a>
        </div>
    `;
}

function showFavorites() {
    if (!favoritesBox) {
        return;
    }

    const favIds = loadFavorites();
    const saved = openingsList.filter((item) => favIds.includes(item.id));

    if (saved.length === 0) {
        favoritesBox.innerHTML = `
            <p class="empty-msg">You haven't saved any favorite openings yet. Visit the catalog to bookmark lines you want to review.</p>
        `;
        return;
    }

    favoritesBox.innerHTML = saved
        .map(
            (opening) => `
            <article class="fav-card">
                <h3>${opening.name}</h3>
                <p class="featured-meta">${opening.side} &bull; ${opening.category}</p>
                <p class="featured-moves">${opening.moves}</p>
                <p>${opening.summary}</p>
                <div class="fav-card-actions">
                    <button type="button" class="btn-outline remove-fav-btn" data-id="${opening.id}">Remove</button>
                </div>
            </article>
        `
        )
        .join("");

    favoritesBox.querySelectorAll(".remove-fav-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
            toggleFavorite(btn.dataset.id);
            showFavorites();
        });
    });
}

async function startHome() {
    try {
        const res = await fetch(DATA_URL);
        if (!res.ok) {
            throw new Error(`HTTP error: ${res.status}`);
        }
        openingsList = await res.json();
        showFeatured(openingsList);
        showFavorites();
    } catch (error) {
        console.error("Failed to load openings data:", error);
        if (featuredBox) {
            featuredBox.innerHTML = "<p>Unable to load featured opening right now.</p>";
        }
    }
}

startHome();