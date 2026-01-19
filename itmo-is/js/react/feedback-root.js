import { ReviewsApp } from "./components/ReviewsApp.js";
import { RemoteReviewsApp } from "./components/RemoteReviewsApp.js";

(() => {
    if (!window.React || !window.ReactDOM) {
        console.error("React не найден на странице");
        return;
    }

    const { createElement: h } = React;
    const { createRoot } = ReactDOM;

    const formRootEl = document.getElementById("reviews-root");
    if (formRootEl) {
        const root = createRoot(formRootEl);
        root.render(h(ReviewsApp, { mode: "form" }));
    }

    const localListRootEl = document.getElementById("local-reviews-root");
    if (localListRootEl) {
        const root = createRoot(localListRootEl);
        root.render(h(ReviewsApp, { mode: "list" }));
    }

    const remoteRootEl = document.getElementById("remote-reviews-root");
    if (remoteRootEl) {
        const root = createRoot(remoteRootEl);
        root.render(h(RemoteReviewsApp));
    }
})();
