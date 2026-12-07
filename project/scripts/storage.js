const FAVORITES_KEY = "knightspath_favorites";

export function getFavoriteIds() {
    try {
        const raw = localStorage.getItem(FAVORITES_KEY);
        if (!raw) {
            return [];
        }
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
        console.error("Could not read favorites from localStorage:", error);
        return [];
    }
}

export function saveFavoriteIds(ids) {
    try {
        localStorage.setItem(FAVORITES_KEY, JSON.stringify(ids));
    } catch (error) {
        console.error("Could not save favorites to localStorage:", error);
    }
}

export function toggleFavoriteId(openingId) {
    const currentIds = getFavoriteIds();
    const exists = currentIds.includes(openingId);
    const updatedIds = exists
        ? currentIds.filter((id) => id !== openingId)
        : [...currentIds, openingId];

    saveFavoriteIds(updatedIds);
    return updatedIds;
}