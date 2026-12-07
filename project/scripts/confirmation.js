const detailsContainer = document.querySelector("#confirmation-details");

function escapeHtml(value) {
    return value
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#39;");
}

function renderConfirmation() {
    if (!detailsContainer) {
        return;
    }

    const params = new URLSearchParams(window.location.search);

    if (!params.has("playerName") && !params.has("primaryOpening")) {
        detailsContainer.innerHTML = `
            <div class="summary-row">
                <dt>Notice</dt>
                <dd>No submission data found. Please fill out the training form first so we can generate your study summary.</dd>
            </div>
        `;
        return;
    }

    const fields = [
        { label: "Full Name", value: params.get("playerName") || "Not provided" },
        { label: "Email Address", value: params.get("playerEmail") || "Not provided" },
        { label: "Current Level", value: params.get("skillLevel") || "Not specified" },
        { label: "Daily Study Time", value: params.get("dailyMinutes") || "Not specified" },
        { label: "Primary Opening", value: params.get("primaryOpening") || "Not selected" },
        { label: "Training Focus", value: params.get("trainingFocus") || "Not specified" },
        { label: "Goals & Notes", value: params.get("studyNotes")?.trim() || "None added" },
        { label: "Submitted At", value: params.get("submittedAt") || new Date().toLocaleString() }
    ];

    detailsContainer.innerHTML = fields
        .map(
            (field) => `
                <div class="summary-row">
                    <dt>${field.label}</dt>
                    <dd>${escapeHtml(field.value)}</dd>
                </div>
            `
        )
        .join("");
}

renderConfirmation();