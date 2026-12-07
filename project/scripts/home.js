import { getFavoriteIds, toggleFavoriteId } from "./storage.js";

const featuredContainer = document.querySelector("#featured-opening");
const favoritesContainer = document.querySelector("#favorites-grid");
const DATA_URL = "data/openings.json";

let allOpenings = [];

function renderFeaturedOpening(openings) {
    if (!featuredContainer || openings.length === 0) {
        return;
    }

    const featured = openings.find((item) => item.id === "ruy-lopez") || openings[0];

    featuredContainer.innerHTML = `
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

function renderSavedFavorites() {
    if (!favoritesContainer) {
        return;
    }

    const favoriteIds = getFavoriteIds();
    const savedOpenings = allOpenings.filter((item) => favoriteIds.includes(item.id));

    if (savedOpenings.length === 0) {
        favoritesContainer.innerHTML = `
            <p class="empty-msg">You haven't saved any favorite openings yet. Visit the catalog to bookmark lines you want to review.</p>
        `;
        return;
    }

    favoritesContainer.innerHTML = savedOpenings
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

    const removeButtons = favoritesContainer.querySelectorAll(".remove-fav-btn");
    removeButtons.forEach((button) => {
        button.addEventListener("click", () => {
            const targetId = button.dataset.id;
            toggleFavoriteId(targetId);
            renderSavedFavorites();
        });
    });
}

async function initHome() {
    try {
        const response = await fetch(DATA_URL);
        if (!response.ok) {
            throw new Error(`HTTP error: ${response.status}`);
        }
        allOpenings = await response.json();
        renderFeaturedOpening(allOpenings);
        renderSavedFavorites();
    } catch (error) {
        console.error("Failed to load openings data:", error);
        if (featuredContainer) {
            featuredContainer.innerHTML = "<p>Unable to load featured opening right now.</p>";
        }
    }
}

initHome();