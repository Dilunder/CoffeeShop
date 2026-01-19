(() => {
    const currentFile = (() => {
        let file = location.pathname.split("/").pop();
        if (!file || file === "/") file = "index.html";
        return file.toLowerCase();
    })();

    document.addEventListener("DOMContentLoaded", () => {
        document.querySelectorAll(".nav__link").forEach((a) => {
            const href = a.getAttribute("href");
            if (!href) return;
            const file = href.split("/").pop().toLowerCase() || "index.html";
            if (file === currentFile) a.classList.add("nav__link--active");
        });
    });

    const timeOrigin = (performance.timeOrigin || (performance.timing && performance.timing.navigationStart)) || Date.now();

    window.addEventListener("load", () => {
        // performance.now() — время с момента timeOrigin
        const ms = Math.round(performance.now ? performance.now() : (Date.now() - timeOrigin));
        const slot = document.querySelector("[data-loadtime]");
        if (slot) slot.textContent = `${ms} ms`;
    });
})();
