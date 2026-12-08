const STORAGE_KEY = "knightspath_favorites";

export function loadFavorites() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (!saved) {
            return [];
        }
        const list = JSON.parse(saved);
        return Array.isArray(list) ? list : [];
    } catch (error) {
        console.error("Could not read favorites from localStorage:", error);
        return [];
    }
}

export function saveFavorites(ids) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
    } catch (error) {
        console.error("Could not save favorites to localStorage:", error);
    }
}

export function toggleFavorite(openingId) {
    const current = loadFavorites();
    const updated = current.includes(openingId)
        ? current.filter((id) => id !== openingId)
        : [...current, openingId];

    saveFavorites(updated);
    return updated;
}