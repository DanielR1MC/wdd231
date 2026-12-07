import { getFavoriteIds, toggleFavoriteId } from "./storage.js";

const gridContainer = document.querySelector("#openings-grid");
const resultsCount = document.querySelector("#results-count");
const sideButtons = document.querySelectorAll(".filter-btn[data-side]");
const categorySelect = document.querySelector("#category-select");
const difficultySelect = document.querySelector("#difficulty-select");
const searchInput = document.querySelector("#search-input");
const resetButton = document.querySelector("#reset-filters-btn");

const modal = document.querySelector("#opening-modal");
const modalTitle = document.querySelector("#modal-title");
const modalBody = document.querySelector("#modal-body");
const closeModalButton = document.querySelector("#close-modal-btn");

const boardModal = document.querySelector("#board-modal");
const boardModalTitle = document.querySelector("#board-modal-title");
const boardModalImg = document.querySelector("#board-modal-img");
const boardModalMoves = document.querySelector("#board-modal-moves");
const closeBoardButton = document.querySelector("#close-board-btn");

const DATA_URL = "data/openings.json";

let openingsData = [];
let activeSide = "All";

function getFilteredOpenings() {
    const selectedCategory = categorySelect ? categorySelect.value : "All";
    const selectedDifficulty = difficultySelect ? difficultySelect.value : "All";
    const query = searchInput ? searchInput.value.trim().toLowerCase() : "";

    return openingsData.filter((opening) => {
        const matchesSide = activeSide === "All" || opening.side === activeSide;
        const matchesCategory = selectedCategory === "All" || opening.category === selectedCategory;
        const matchesDifficulty = selectedDifficulty === "All" || opening.difficulty === selectedDifficulty;
        const matchesQuery =
            query === "" ||
            opening.name.toLowerCase().includes(query) ||
            opening.moves.toLowerCase().includes(query) ||
            opening.category.toLowerCase().includes(query) ||
            opening.summary.toLowerCase().includes(query);

        return matchesSide && matchesCategory && matchesDifficulty && matchesQuery;
    });
}

function updateSummary(filteredList) {
    if (!resultsCount) {
        return;
    }

    const favoriteIds = getFavoriteIds();
    const savedCount = openingsData.reduce(
        (acc, item) => (favoriteIds.includes(item.id) ? acc + 1 : acc),
        0
    );

    resultsCount.textContent = `Showing ${filteredList.length} of ${openingsData.length} openings (${savedCount} saved in favorites)`;
}

function openOpeningModal(openingId) {
    const opening = openingsData.find((item) => item.id === openingId);
    if (!opening || !modal || !modalTitle || !modalBody) {
        return;
    }

    const isSaved = getFavoriteIds().includes(opening.id);
    modalTitle.textContent = opening.name;

    modalBody.innerHTML = `
        <p class="opening-tags">${opening.side} &bull; ${opening.category} &bull; ${opening.difficulty}</p>
        <p class="opening-moves">${opening.moves}</p>
        <p>${opening.summary}</p>
        <div class="dialog-plan-box">
            <strong>Strategic Plan:</strong>
            <p>${opening.plan}</p>
        </div>
        <div class="opening-card-actions">
            <button type="button" class="${isSaved ? "btn-saved" : "btn-outline"} modal-fav-btn" data-id="${opening.id}">
                ${isSaved ? "Saved in Favorites" : "Save to Favorites"}
            </button>
        </div>
    `;

    const modalFavBtn = modalBody.querySelector(".modal-fav-btn");
    if (modalFavBtn) {
        modalFavBtn.addEventListener("click", () => {
            toggleFavoriteId(opening.id);
            const nowSaved = getFavoriteIds().includes(opening.id);
            modalFavBtn.className = `${nowSaved ? "btn-saved" : "btn-outline"} modal-fav-btn`;
            modalFavBtn.textContent = nowSaved ? "Saved in Favorites" : "Save to Favorites";
            renderCatalog();
        });
    }

    if (typeof modal.showModal === "function") {
        modal.showModal();
    }
}

function openBoardModal(openingId) {
    const opening = openingsData.find((item) => item.id === openingId);
    if (!opening || !boardModal || !boardModalTitle || !boardModalImg || !boardModalMoves) {
        return;
    }

    boardModalTitle.textContent = opening.name;
    boardModalImg.src = opening.image;
    boardModalImg.alt = `${opening.name} full board position`;
    boardModalMoves.textContent = opening.moves;

    if (typeof boardModal.showModal === "function") {
        boardModal.showModal();
    }
}

function renderCatalog() {
    if (!gridContainer) {
        return;
    }

    const filtered = getFilteredOpenings();
    const favoriteIds = getFavoriteIds();
    updateSummary(filtered);

    if (filtered.length === 0) {
        gridContainer.innerHTML = `
            <div class="empty-state">
                <p>No openings match your current filters. Try resetting or searching another term.</p>
            </div>
        `;
        return;
    }

    gridContainer.innerHTML = filtered
        .map((opening) => {
            const isSaved = favoriteIds.includes(opening.id);
            return `
                <article class="opening-card">
                    <div class="opening-card-top">
                        <div class="card-media">
                            <img src="${opening.image}" alt="${opening.name} chessboard setup" loading="lazy" width="400" height="400">
                            <button type="button" class="expand-img-btn" data-id="${opening.id}">Full Board</button>
                        </div>
                        <p class="opening-tags">${opening.side} &bull; ${opening.category} &bull; ${opening.difficulty}</p>
                        <h2>${opening.name}</h2>
                        <p class="opening-moves">${opening.moves}</p>
                        <p>${opening.summary}</p>
                    </div>
                    <div class="opening-card-actions">
                        <button type="button" class="btn view-plan-btn" data-id="${opening.id}">View Plan</button>
                        <button type="button" class="${isSaved ? "btn-saved" : "btn-outline"} fav-toggle-btn" data-id="${opening.id}">
                            ${isSaved ? "Saved" : "Favorite"}
                        </button>
                    </div>
                </article>
            `;
        })
        .join("");

    gridContainer.querySelectorAll(".expand-img-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
            openBoardModal(btn.dataset.id);
        });
    });

    gridContainer.querySelectorAll(".view-plan-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
            openOpeningModal(btn.dataset.id);
        });
    });

    gridContainer.querySelectorAll(".fav-toggle-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
            toggleFavoriteId(btn.dataset.id);
            renderCatalog();
        });
    });
}

function bindFilterEvents() {
    sideButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
            activeSide = btn.dataset.side || "All";
            sideButtons.forEach((item) => item.classList.remove("active"));
            btn.classList.add("active");
            renderCatalog();
        });
    });

    if (categorySelect) {
        categorySelect.addEventListener("change", renderCatalog);
    }

    if (difficultySelect) {
        difficultySelect.addEventListener("change", renderCatalog);
    }

    if (searchInput) {
        searchInput.addEventListener("input", renderCatalog);
    }

    if (resetButton) {
        resetButton.addEventListener("click", () => {
            activeSide = "All";
            sideButtons.forEach((btn) => {
                btn.classList.toggle("active", btn.dataset.side === "All");
            });
            if (categorySelect) categorySelect.value = "All";
            if (difficultySelect) difficultySelect.value = "All";
            if (searchInput) searchInput.value = "";
            renderCatalog();
        });
    }

    if (closeModalButton && modal) {
        closeModalButton.addEventListener("click", () => modal.close());
        modal.addEventListener("click", (event) => {
            if (event.target === modal) {
                modal.close();
            }
        });
    }

    if (closeBoardButton && boardModal) {
        closeBoardButton.addEventListener("click", () => boardModal.close());
        boardModal.addEventListener("click", (event) => {
            if (event.target === boardModal) {
                boardModal.close();
            }
        });
    }
}

async function initOpeningsPage() {
    bindFilterEvents();

    try {
        const response = await fetch(DATA_URL);
        if (!response.ok) {
            throw new Error(`HTTP error: ${response.status}`);
        }
        openingsData = await response.json();
        renderCatalog();
    } catch (error) {
        console.error("Error loading openings JSON:", error);
        if (resultsCount) {
            resultsCount.textContent = "Error loading openings.";
        }
        if (gridContainer) {
            gridContainer.innerHTML = `
                <div class="empty-state">
                    <p>Could not load openings right now. Please check your connection or local server and try again.</p>
                </div>
            `;
        }
    }
}

initOpeningsPage();