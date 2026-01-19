import { loadReviews, saveReviews } from "../storage/ReviewsStorage.js";

const { createElement: h, useState, useEffect } = React;

function syncReviews(nextReviews, setReviews) {
    setReviews(nextReviews);
    saveReviews(nextReviews);
    window.dispatchEvent(new CustomEvent("homie:reviews-updated"));
}

function RatingStars({ rating }) {
    const stars = [];
    const normalized = Number(rating) || 0;

    for (let i = 0; i < 5; i++) {
        stars.push(
            h(
                "span",
                {
                    key: i,
                    className:
                        i < normalized
                            ? "review__star review__star--active"
                            : "review__star",
                },
                "★"
            )
        );
    }
    return h("span", { className: "review__rating" }, stars);
}

function ReviewItem({ item, onUpdate, onDelete }) {
    const [isEditing, setIsEditing] = useState(false);

    const [name, setName] = useState(item.name || "");
    const [email, setEmail] = useState(item.email || "");
    const [rating, setRating] = useState(String(item.rating ?? ""));
    const [message, setMessage] = useState(item.message || item.text || "");
    const [error, setError] = useState("");

    const emailValue = item.email || "";
    const date = item.createdAt || item.date || "";

    function resetLocalState() {
        setName(item.name || "");
        setEmail(item.email || "");
        setRating(String(item.rating ?? ""));
        setMessage(item.message || item.text || "");
        setError("");
    }

    function handleEditClick() {
        resetLocalState();
        setIsEditing(true);
    }

    function handleDeleteClick() {
        if (!confirm("Удалить этот отзыв?")) return;
        onDelete(item.id);
    }

    function handleCancelClick() {
        resetLocalState();
        setIsEditing(false);
    }

    function handleSave(e) {
        e.preventDefault();
        setError("");

        if (!name.trim() || !email.trim() || !rating || !message.trim()) {
            setError("Пожалуйста, заполните все поля формы.");
            return;
        }

        if (name.trim().length < 2) {
            setError("Имя должно быть не короче 2 символов.");
            return;
        }

        if (message.trim().length < 10) {
            setError("Текст должен быть не короче 10 символов.");
            return;
        }

        const updated = {
            ...item,
            name: name.trim(),
            email: email.trim(),
            rating: Number(rating),
            message: message.trim(),
        };

        onUpdate(updated);
        setIsEditing(false);
    }

    if (!isEditing) {
        return h(
            "li",
            { className: "reviews__item" },
            h(
                "article",
                { className: "review card" },
                h(
                    "header",
                    { className: "review__header" },
                    h(
                        "div",
                        { className: "review__author" },
                        h(
                            "strong",
                            { className: "review__name" },
                            item.name || "Гость"
                        ),
                        emailValue &&
                        h(
                            "span",
                            { className: "review__email" },
                            ` ${emailValue}`
                        )
                    ),
                    h(
                        "div",
                        { className: "review__meta" },
                        date &&
                        h(
                            "time",
                            { className: "review__time" },
                            date
                        ),
                        " · ",
                        h(RatingStars, { rating: item.rating })
                    )
                ),
                h(
                    "p",
                    { className: "review__message" },
                    item.message || item.text || ""
                ),
                h(
                    "div",
                    { className: "review__actions" },
                    h(
                        "button",
                        {
                            type: "button",
                            className: "btn btn--ghost",
                            onClick: handleEditClick,
                        },
                        "Редактировать"
                    ),
                    h(
                        "button",
                        {
                            type: "button",
                            className: "btn btn--danger",
                            onClick: handleDeleteClick,
                        },
                        "Удалить"
                    )
                )
            )
        );
    }

    return h(
        "li",
        { className: "reviews__item" },
        h(
            "article",
            { className: "review card" },
            h(
                "form",
                { className: "review__edit", onSubmit: handleSave },
                h(
                    "div",
                    { className: "form__row" },
                    h(
                        "label",
                        { className: "form__label" },
                        "Имя",
                        h("input", {
                            className: "form__input",
                            type: "text",
                            value: name,
                            onInput: (e) => setName(e.target.value),
                        })
                    ),
                    h(
                        "label",
                        { className: "form__label" },
                        "Email",
                        h("input", {
                            className: "form__input",
                            type: "email",
                            value: email,
                            onInput: (e) => setEmail(e.target.value),
                        })
                    )
                ),
                h(
                    "div",
                    { className: "form__row" },
                    h(
                        "label",
                        { className: "form__label" },
                        "Оценка",
                        h(
                            "select",
                            {
                                className: "form__input",
                                value: rating,
                                onChange: (e) => setRating(e.target.value),
                            },
                            h("option", { value: "5" }, "5"),
                            h("option", { value: "4" }, "4"),
                            h("option", { value: "3" }, "3"),
                            h("option", { value: "2" }, "2"),
                            h("option", { value: "1" }, "1")
                        )
                    )
                ),
                h(
                    "label",
                    { className: "form__label" },
                    "Отзыв",
                    h("textarea", {
                        className: "form__input",
                        rows: 4,
                        value: message,
                        onInput: (e) => setMessage(e.target.value),
                    })
                ),
                error &&
                h(
                    "p",
                    { className: "form__error" },
                    error
                ),
                h(
                    "div",
                    { className: "form__actions" },
                    h(
                        "button",
                        { type: "submit", className: "btn btn--primary" },
                        "Сохранить"
                    ),
                    h(
                        "button",
                        {
                            type: "button",
                            className: "btn",
                            onClick: handleCancelClick,
                        },
                        "Отмена"
                    )
                )
            )
        )
    );
}

function ReviewForm({ onAdd }) {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [rating, setRating] = useState("");
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    function handleSubmit(e) {
        e.preventDefault();

        if (!name.trim() || !email.trim() || !rating || !message.trim()) {
            setError("Пожалуйста, заполните все поля формы.");
            return;
        }

        if (name.trim().length < 2) {
            setError("Имя должно быть минимум 2 символа.");
            return;
        }

        if (message.trim().length < 10) {
            setError("Текст отзыва минимум 10 символов.");
            return;
        }

        const newReview = {
            id: Date.now(),
            name: name.trim(),
            email: email.trim(),
            rating: Number(rating),
            message: message.trim(),
            createdAt: new Date().toLocaleString("ru-RU"),
        };

        onAdd(newReview);

        setName("");
        setEmail("");
        setRating("");
        setMessage("");
        setError("");
    }

    function handleReset() {
        setName("");
        setEmail("");
        setRating("");
        setMessage("");
        setError("");
    }

    return h(
        "form",
        { className: "form card", onSubmit: handleSubmit },
        h(
            "div",
            { className: "form__row" },
            h(
                "label",
                { className: "form__label" },
                "Имя",
                h("input", {
                    className: "form__input",
                    type: "text",
                    value: name,
                    onInput: (e) => setName(e.target.value),
                    placeholder: "Иван",
                })
            ),
            h(
                "label",
                { className: "form__label" },
                "Email",
                h("input", {
                    className: "form__input",
                    type: "email",
                    value: email,
                    onInput: (e) => setEmail(e.target.value),
                    placeholder: "ivan@example.com",
                })
            )
        ),
        h(
            "div",
            { className: "form__row" },
            h(
                "label",
                { className: "form__label" },
                "Оценка",
                h(
                    "select",
                    {
                        className: "form__input",
                        value: rating,
                        onChange: (e) => setRating(e.target.value),
                    },
                    h("option", { value: "", disabled: true }, "— выберите —"),
                    h("option", { value: "5" }, "5"),
                    h("option", { value: "4" }, "4"),
                    h("option", { value: "3" }, "3"),
                    h("option", { value: "2" }, "2"),
                    h("option", { value: "1" }, "1")
                )
            )
        ),
        h(
            "label",
            { className: "form__label" },
            "Отзыв",
            h("textarea", {
                className: "form__input",
                rows: 4,
                value: message,
                onInput: (e) => setMessage(e.target.value),
                placeholder: "Что вам понравилось?",
            })
        ),
        error &&
        h(
            "p",
            { className: "form__error" },
            error
        ),
        h(
            "div",
            { className: "form__actions" },
            h(
                "button",
                { type: "submit", className: "btn btn--primary" },
                "Добавить отзыв"
            ),
            h(
                "button",
                {
                    type: "button",
                    className: "btn",
                    onClick: handleReset,
                },
                "Сбросить"
            )
        )
    );
}

export function ReviewsApp({ mode = "all" }) {
    const [reviews, setReviews] = useState([]);

    useEffect(() => {
        function loadFromStorage() {
            const items = loadReviews();
            setReviews(items);
        }

        loadFromStorage();

        function handleUpdated() {
            loadFromStorage();
        }

        window.addEventListener("homie:reviews-updated", handleUpdated);

        return () => {
            window.removeEventListener("homie:reviews-updated", handleUpdated);
        };
    }, []);

    function handleAddReview(newReview) {
        const next = [newReview, ...reviews];
        syncReviews(next, setReviews);
    }

    function handleUpdateReview(updated) {
        const next = reviews.map((r) => (r.id === updated.id ? updated : r));
        syncReviews(next, setReviews);
    }

    function handleDeleteReview(id) {
        const next = reviews.filter((r) => r.id !== id);
        syncReviews(next, setReviews);
    }

    let listContent;
    if (!reviews.length) {
        listContent = h(
            "p",
            { className: "reviews__empty" },
            "Пока нет сохранённых отзывов. Добавьте первый через форму."
        );
    } else {
        listContent = h(
            "ul",
            { className: "reviews" },
            reviews.map((item) =>
                h(ReviewItem, {
                    key: item.id ?? item.createdAt ?? JSON.stringify(item),
                    item,
                    onUpdate: handleUpdateReview,
                    onDelete: handleDeleteReview,
                })
            )
        );
    }

    return h(
        React.Fragment,
        null,
        mode !== "list" && h(ReviewForm, { onAdd: handleAddReview }),
        mode !== "form" && listContent
    );
}
