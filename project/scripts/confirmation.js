const detailsBox = document.querySelector("#confirmation-details");

function cleanHtml(text) {
    return String(text)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#39;");
}

function showConfirmation() {
    if (!detailsBox) {
        return;
    }

    const params = new URLSearchParams(window.location.search);

    if (!params.has("playerName") && !params.has("primaryOpening")) {
        detailsBox.innerHTML = `
            <div class="summary-row">
                <dt>Notice</dt>
                <dd>No submission data found. Please fill out the training form first so we can generate your study summary.</dd>
            </div>
        `;
        return;
    }

    const rows = [
        { label: "Full Name", value: params.get("playerName") || "Not provided" },
        { label: "Email Address", value: params.get("playerEmail") || "Not provided" },
        { label: "Current Level", value: params.get("skillLevel") || "Not specified" },
        { label: "Daily Study Time", value: params.get("dailyMinutes") || "Not specified" },
        { label: "Primary Opening", value: params.get("primaryOpening") || "Not selected" },
        { label: "Training Focus", value: params.get("trainingFocus") || "Not specified" },
        { label: "Goals & Notes", value: params.get("studyNotes")?.trim() || "None added" },
        { label: "Submitted At", value: params.get("submittedAt") || new Date().toLocaleString() }
    ];

    detailsBox.innerHTML = rows
        .map(
            (row) => `
                <div class="summary-row">
                    <dt>${row.label}</dt>
                    <dd>${cleanHtml(row.value)}</dd>
                </div>
            `
        )
        .join("");
}

showConfirmation();