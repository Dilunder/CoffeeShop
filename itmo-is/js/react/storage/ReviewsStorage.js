const STORAGE_KEY = "homie_feedback_v1";

export function loadReviews() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return [];
        const data = JSON.parse(raw);
        if (!Array.isArray(data)) return [];
        return data;
    } catch (e) {
        console.error("Не удалось прочитать отзывы из localStorage:", e);
        return [];
    }
}

export function saveReviews(items) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (e) {
        console.error("Не удалось сохранить отзывы в localStorage:", e);
    }
}
