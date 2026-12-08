import { loadFavorites, toggleFavorite } from "./storage.js";

const grid = document.querySelector("#openings-grid");
const countLabel = document.querySelector("#results-count");
const sideBtns = document.querySelectorAll(".filter-btn[data-side]");
const categorySelect = document.querySelector("#category-select");
const difficultySelect = document.querySelector("#difficulty-select");
const searchBox = document.querySelector("#search-input");
const resetBtn = document.querySelector("#reset-filters-btn");

const planModal = document.querySelector("#opening-modal");
const planTitle = document.querySelector("#modal-title");
const planBody = document.querySelector("#modal-body");
const closePlanBtn = document.querySelector("#close-modal-btn");

const boardModal = document.querySelector("#board-modal");
const boardTitle = document.querySelector("#board-modal-title");
const boardImg = document.querySelector("#board-modal-img");
const boardMoves = document.querySelector("#board-modal-moves");
const closeBoardBtn = document.querySelector("#close-board-btn");

const DATA_URL = "data/openings.json";

let openings = [];
let currentSide = "All";

function filterOpenings() {
    const category = categorySelect ? categorySelect.value : "All";
    const difficulty = difficultySelect ? difficultySelect.value : "All";
    const term = searchBox ? searchBox.value.trim().toLowerCase() : "";

    return openings.filter((item) => {
        const sideOk = currentSide === "All" || item.side === currentSide;
        const catOk = category === "All" || item.category === category;
        const diffOk = difficulty === "All" || item.difficulty === difficulty;
        const searchOk =
            !term ||
            item.name.toLowerCase().includes(term) ||
            item.moves.toLowerCase().includes(term) ||
            item.category.toLowerCase().includes(term) ||
            item.summary.toLowerCase().includes(term);

        return sideOk && catOk && diffOk && searchOk;
    });
}

function updateCounter(visibleList) {
    if (!countLabel) {
        return;
    }

    const favIds = loadFavorites();
    const savedTotal = openings.reduce(
        (acc, item) => (favIds.includes(item.id) ? acc + 1 : acc),
        0
    );

    countLabel.textContent = `Showing ${visibleList.length} of ${openings.length} openings (${savedTotal} saved in favorites)`;
}

function openPlanDialog(id) {
    const item = openings.find((entry) => entry.id === id);
    if (!item || !planModal || !planTitle || !planBody) {
        return;
    }

    const isSaved = loadFavorites().includes(item.id);
    planTitle.textContent = item.name;

    planBody.innerHTML = `
        <p class="opening-tags">${item.side} &bull; ${item.category} &bull; ${item.difficulty}</p>
        <p class="opening-moves">${item.moves}</p>
        <p>${item.summary}</p>
        <div class="dialog-plan-box">
            <strong>Strategic Plan:</strong>
            <p>${item.plan}</p>
        </div>
        <div class="opening-card-actions">
            <button type="button" class="${isSaved ? "btn-saved" : "btn-outline"} modal-fav-btn" data-id="${item.id}">
                ${isSaved ? "Saved in Favorites" : "Save to Favorites"}
            </button>
        </div>
    `;

    const favBtn = planBody.querySelector(".modal-fav-btn");
    if (favBtn) {
        favBtn.addEventListener("click", () => {
            toggleFavorite(item.id);
            const savedNow = loadFavorites().includes(item.id);
            favBtn.className = `${savedNow ? "btn-saved" : "btn-outline"} modal-fav-btn`;
            favBtn.textContent = savedNow ? "Saved in Favorites" : "Save to Favorites";
            drawCatalog();
        });
    }

    if (typeof planModal.showModal === "function") {
        planModal.showModal();
    }
}

function openBoardDialog(id) {
    const item = openings.find((entry) => entry.id === id);
    if (!item || !boardModal || !boardTitle || !boardImg || !boardMoves) {
        return;
    }

    boardTitle.textContent = item.name;
    boardImg.src = item.image;
    boardImg.alt = `${item.name} full board position`;
    boardMoves.textContent = item.moves;

    if (typeof boardModal.showModal === "function") {
        boardModal.showModal();
    }
}

function drawCatalog() {
    if (!grid) {
        return;
    }

    const filtered = filterOpenings();
    const favIds = loadFavorites();
    updateCounter(filtered);

    if (filtered.length === 0) {
        grid.innerHTML = `
            <div class="empty-state">
                <p>No openings match your current filters. Try resetting or searching another term.</p>
            </div>
        `;
        return;
    }

    grid.innerHTML = filtered
        .map((item) => {
            const isSaved = favIds.includes(item.id);
            return `
                <article class="opening-card">
                    <div class="opening-card-top">
                        <div class="card-media">
                            <img src="${item.image}" alt="${item.name} chessboard setup" loading="lazy" width="400" height="400">
                            <button type="button" class="expand-img-btn" data-id="${item.id}">Full Board</button>
                        </div>
                        <p class="opening-tags">${item.side} &bull; ${item.category} &bull; ${item.difficulty}</p>
                        <h2>${item.name}</h2>
                        <p class="opening-moves">${item.moves}</p>
                        <p>${item.summary}</p>
                    </div>
                    <div class="opening-card-actions">
                        <button type="button" class="btn view-plan-btn" data-id="${item.id}">View Plan</button>
                        <button type="button" class="${isSaved ? "btn-saved" : "btn-outline"} fav-toggle-btn" data-id="${item.id}">
                            ${isSaved ? "Saved" : "Favorite"}
                        </button>
                    </div>
                </article>
            `;
        })
        .join("");

    grid.querySelectorAll(".expand-img-btn").forEach((btn) => {
        btn.addEventListener("click", () => openBoardDialog(btn.dataset.id));
    });

    grid.querySelectorAll(".view-plan-btn").forEach((btn) => {
        btn.addEventListener("click", () => openPlanDialog(btn.dataset.id));
    });

    grid.querySelectorAll(".fav-toggle-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
            toggleFavorite(btn.dataset.id);
            drawCatalog();
        });
    });
}

function setupFilters() {
    sideBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
            currentSide = btn.dataset.side || "All";
            sideBtns.forEach((b) => b.classList.remove("active"));
            btn.classList.add("active");
            drawCatalog();
        });
    });

    if (categorySelect) {
        categorySelect.addEventListener("change", drawCatalog);
    }

    if (difficultySelect) {
        difficultySelect.addEventListener("change", drawCatalog);
    }

    if (searchBox) {
        searchBox.addEventListener("input", drawCatalog);
    }

    if (resetBtn) {
        resetBtn.addEventListener("click", () => {
            currentSide = "All";
            sideBtns.forEach((btn) => {
                btn.classList.toggle("active", btn.dataset.side === "All");
            });
            if (categorySelect) categorySelect.value = "All";
            if (difficultySelect) difficultySelect.value = "All";
            if (searchBox) searchBox.value = "";
            drawCatalog();
        });
    }

    if (closePlanBtn && planModal) {
        closePlanBtn.addEventListener("click", () => planModal.close());
        planModal.addEventListener("click", (e) => {
            if (e.target === planModal) {
                planModal.close();
            }
        });
    }

    if (closeBoardBtn && boardModal) {
        closeBoardBtn.addEventListener("click", () => boardModal.close());
        boardModal.addEventListener("click", (e) => {
            if (e.target === boardModal) {
                boardModal.close();
            }
        });
    }
}

async function startCatalog() {
    setupFilters();

    try {
        const res = await fetch(DATA_URL);
        if (!res.ok) {
            throw new Error(`HTTP error: ${res.status}`);
        }
        openings = await res.json();
        drawCatalog();
    } catch (error) {
        console.error("Error loading openings JSON:", error);
        if (countLabel) {
            countLabel.textContent = "Error loading openings.";
        }
        if (grid) {
            grid.innerHTML = `
                <div class="empty-state">
                    <p>Could not load openings right now. Please check your connection or local server and try again.</p>
                </div>
            `;
        }
    }
}

startCatalog();