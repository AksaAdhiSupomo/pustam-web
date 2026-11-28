const hamburger = document.getElementById("hamburger");
const navMenu = document.getElementById("navMenu");

if (hamburger && navMenu) {
    const mobileQuery = window.matchMedia("(max-width: 900px)");

    const setMenuOpen = (isOpen) => {
        const isMobile = mobileQuery.matches;
        const shouldOpen = isMobile && isOpen;

        navMenu.classList.toggle("active", shouldOpen);
        hamburger.setAttribute("aria-expanded", String(shouldOpen));
        hamburger.setAttribute(
            "aria-label",
            shouldOpen ? "Tutup menu navigasi" : "Buka menu navigasi"
        );
        hamburger.textContent = shouldOpen ? "✕" : "☰";

        // Desktop selalu interaktif; pada mobile hanya menu tertutup yang inert.
        navMenu.inert = isMobile && !shouldOpen;
    };

    // Sinkronkan status awal sesuai viewport saat halaman dimuat.
    setMenuOpen(false);

    hamburger.addEventListener("click", () => {
        const isOpen = hamburger.getAttribute("aria-expanded") === "true";
        setMenuOpen(!isOpen);
    });

    navMenu.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => setMenuOpen(false));
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && hamburger.getAttribute("aria-expanded") === "true") {
            setMenuOpen(false);
            hamburger.focus();
        }
    });

    // Saat berpindah breakpoint, tutup menu mobile dan perbarui inert.
    const handleViewportChange = () => {
        const focusIsInsideMenu = navMenu.contains(document.activeElement);
        setMenuOpen(false);

        // Jangan biarkan fokus tertinggal di dalam menu yang baru menjadi inert.
        if (mobileQuery.matches && focusIsInsideMenu) {
            hamburger.focus();
        }
    };

    if (typeof mobileQuery.addEventListener === "function") {
        mobileQuery.addEventListener("change", handleViewportChange);
    } else {
        // Fallback untuk browser lama yang belum mendukung MediaQueryList.addEventListener.
        mobileQuery.addListener(handleViewportChange);
    }
}
