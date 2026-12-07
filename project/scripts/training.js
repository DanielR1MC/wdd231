import { getFavoriteIds } from "./storage.js";

const openingSelect = document.querySelector("#primary-opening");
const repertoireList = document.querySelector("#saved-repertoire-list");
const trainingForm = document.querySelector("#training-form");
const submittedAtInput = document.querySelector("#submitted-at");

const DATA_URL = "data/openings.json";

function escapeAttr(value) {
    return String(value)
        .replaceAll("&", "&amp;")
        .replaceAll('"', "&quot;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;");
}

function populateOpeningSelect(openings, favoriteIds) {
    if (!openingSelect) {
        return;
    }

    const whiteOpenings = openings.filter((item) => item.side === "White");
    const blackOpenings = openings.filter((item) => item.side === "Black");

    const buildOptions = (list) =>
        list
            .map((item) => {
                const optionValue = `${item.name} (${item.side})`;
                return `<option value="${escapeAttr(optionValue)}">${escapeAttr(item.name)} — ${escapeAttr(item.moves)}</option>`;
            })
            .join("");

    openingSelect.innerHTML = `
        <option value="" disabled selected>Choose an opening or defense</option>
        <optgroup label="White Repertoire">
            ${buildOptions(whiteOpenings)}
        </optgroup>
        <optgroup label="Black Repertoire">
            ${buildOptions(blackOpenings)}
        </optgroup>
    `;

    if (favoriteIds.length > 0) {
        const firstFavorite = openings.find((item) => item.id === favoriteIds[0]);
        if (firstFavorite) {
            openingSelect.value = `${firstFavorite.name} (${firstFavorite.side})`;
        }
    }
}

function renderSavedRepertoire(openings, favoriteIds) {
    if (!repertoireList) {
        return;
    }

    const savedOpenings = openings.filter((item) => favoriteIds.includes(item.id));

    if (savedOpenings.length === 0) {
        repertoireList.innerHTML = `
            <p>You don't have any saved favorites yet. Bookmark lines in the catalog to see them here.</p>
        `;
        return;
    }

    repertoireList.innerHTML = savedOpenings
        .map((item) => {
            const optionValue = `${item.name} (${item.side})`;
            return `
                <div class="repertoire-item">
                    <span class="repertoire-meta">${escapeAttr(item.side)} &bull; ${escapeAttr(item.difficulty)}</span>
                    <strong>${escapeAttr(item.name)}</strong>
                    <span class="repertoire-moves">${escapeAttr(item.moves)}</span>
                    <button type="button" class="select-repertoire-btn" data-value="${escapeAttr(optionValue)}">
                        Use in Form
                    </button>
                </div>
            `;
        })
        .join("");

    repertoireList.querySelectorAll(".select-repertoire-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
            if (openingSelect) {
                openingSelect.value = btn.dataset.value;
                openingSelect.focus();
            }
        });
    });
}

async function initTrainingPage() {
    if (trainingForm && submittedAtInput) {
        trainingForm.addEventListener("submit", () => {
            submittedAtInput.value = new Date().toLocaleString();
        });
    }

    try {
        const response = await fetch(DATA_URL);
        if (!response.ok) {
            throw new Error(`HTTP error: ${response.status}`);
        }
        const openings = await response.json();
        const favoriteIds = getFavoriteIds();

        populateOpeningSelect(openings, favoriteIds);
        renderSavedRepertoire(openings, favoriteIds);
    } catch (error) {
        console.error("Error loading openings for training page:", error);
        if (openingSelect) {
            openingSelect.innerHTML = `<option value="Ruy Lopez (White)">Ruy Lopez (White)</option>`;
        }
        if (repertoireList) {
            repertoireList.innerHTML = `<p>Unable to load saved openings right now.</p>`;
        }
    }
}

initTrainingPage();