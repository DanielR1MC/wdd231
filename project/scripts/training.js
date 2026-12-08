import { loadFavorites } from "./storage.js";

const openingSelect = document.querySelector("#primary-opening");
const repertoireBox = document.querySelector("#saved-repertoire-list");
const form = document.querySelector("#training-form");
const timestampInput = document.querySelector("#submitted-at");
const DATA_URL = "data/openings.json";

function cleanText(text) {
    return String(text)
        .replaceAll("&", "&amp;")
        .replaceAll('"', "&quot;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;");
}

function fillSelectOptions(openings, favIds) {
    if (!openingSelect) {
        return;
    }

    const white = openings.filter((item) => item.side === "White");
    const black = openings.filter((item) => item.side === "Black");

    const toOptions = (list) =>
        list
            .map((item) => {
                const label = `${item.name} (${item.side})`;
                return `<option value="${cleanText(label)}">${cleanText(item.name)} — ${cleanText(item.moves)}</option>`;
            })
            .join("");

    openingSelect.innerHTML = `
        <option value="" disabled selected>Choose an opening or defense</option>
        <optgroup label="White Repertoire">
            ${toOptions(white)}
        </optgroup>
        <optgroup label="Black Repertoire">
            ${toOptions(black)}
        </optgroup>
    `;

    if (favIds.length > 0) {
        const firstFav = openings.find((item) => item.id === favIds[0]);
        if (firstFav) {
            openingSelect.value = `${firstFav.name} (${firstFav.side})`;
        }
    }
}

function drawSavedRepertoire(openings, favIds) {
    if (!repertoireBox) {
        return;
    }

    const saved = openings.filter((item) => favIds.includes(item.id));

    if (saved.length === 0) {
        repertoireBox.innerHTML = `
            <p>You don't have any saved favorites yet. Bookmark lines in the catalog to see them here.</p>
        `;
        return;
    }

    repertoireBox.innerHTML = saved
        .map((item) => {
            const label = `${item.name} (${item.side})`;
            return `
                <div class="repertoire-item">
                    <span class="repertoire-meta">${cleanText(item.side)} &bull; ${cleanText(item.difficulty)}</span>
                    <strong>${cleanText(item.name)}</strong>
                    <span class="repertoire-moves">${cleanText(item.moves)}</span>
                    <button type="button" class="select-repertoire-btn" data-value="${cleanText(label)}">
                        Use in Form
                    </button>
                </div>
            `;
        })
        .join("");

    repertoireBox.querySelectorAll(".select-repertoire-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
            if (openingSelect) {
                openingSelect.value = btn.dataset.value;
                openingSelect.focus();
            }
        });
    });
}

async function startTraining() {
    if (form && timestampInput) {
        form.addEventListener("submit", () => {
            timestampInput.value = new Date().toLocaleString();
        });
    }

    try {
        const res = await fetch(DATA_URL);
        if (!res.ok) {
            throw new Error(`HTTP error: ${res.status}`);
        }
        const openings = await res.json();
        const favIds = loadFavorites();

        fillSelectOptions(openings, favIds);
        drawSavedRepertoire(openings, favIds);
    } catch (error) {
        console.error("Error loading openings for training page:", error);
        if (openingSelect) {
            openingSelect.innerHTML = `<option value="Ruy Lopez (White)">Ruy Lopez (White)</option>`;
        }
        if (repertoireBox) {
            repertoireBox.innerHTML = `<p>Unable to load saved openings right now.</p>`;
        }
    }
}

startTraining();