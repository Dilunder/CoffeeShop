const { createElement: h, useState } = React;

function RemoteRatingStars({ rating }) {
    const normalized = Number(rating) || 0;

    return h(
        "span",
        { className: "review__rating" },
        [...Array(5)].map((_, i) =>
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
        )
    );
}

function RemoteReviewItem({ item }) {
    return h(
        "article",
        { className: "review card" },
        h(
            "header",
            { className: "review__header" },
            h(
                "div",
                { className: "review__author" },
                h("strong", { className: "review__name" }, item.name),
                item.email &&
                h(
                    "span",
                    { className: "review__email" },
                    ` ${item.email}`
                )
            ),

            h(
                "div",
                { className: "review__meta" },
                item.createdAt &&
                h("time", { className: "review__time" }, item.createdAt),
                " · ",
                h(RemoteRatingStars, { rating: item.rating })
            )
        ),
        h("p", { className: "review__message" }, item.message)
    );
}

export function RemoteReviewsApp() {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    async function handleLoad() {
        setError("");
        setLoading(true);

        try {
            const postId = Math.floor(Math.random() * 5) + 1; // 1–5
            const res = await fetch(
                `https://jsonplaceholder.typicode.com/comments?postId=${postId}`
            );

            if (!res.ok) {
                throw new Error("Response was not ok");
            }

            const data = await res.json();

            const normalized = data.map((comment) => ({
                id: comment.id,
                name: comment.name,
                email: comment.email,
                rating: Math.floor(Math.random() * 5) + 1,
                message: comment.body,
                createdAt: new Date().toLocaleString("ru-RU"),
            }));

            setItems(normalized);
        } catch (e) {
            console.error(e);
            setError("Не удалось загрузить отзывы. Попробуйте ещё раз.");
        } finally {
            setLoading(false);
        }
    }

    const list =
        items.length === 0
            ? h(
                "p",
                { className: "reviews__empty" },
                "Пока нет загруженных онлайн-отзывов."
            )
            : h(
                "div",
                { className: "reviews" },
                items.map((item) =>
                    h(RemoteReviewItem, {
                        key: item.id,
                        item,
                    })
                )
            );

    return h(
        React.Fragment,
        null,
        h(
            "div",
            { className: "reviews__controls" },
            h(
                "button",
                {
                    type: "button",
                    className: "btn btn--ghost",
                    onClick: handleLoad,
                },
                loading ? "Загружаем..." : "Загрузить отзывы с сервера"
            ),
            h(
                "span",
                { className: "reviews__hint" },
                "Каждый раз подгружается случайный набор онлайн-отзывов"
            )
        ),
        loading &&
        h(
            "div",
            { className: "loader" },
            h("img", {
                src: "static/img/loader.gif",
                alt: "Загрузка...",
                className: "loader__img",
            })
        ),
        error &&
        h(
            "p",
            { className: "error-message" },
            error
        ),
        list
    );
}
