const hamburger = document.getElementById("hamburger");
const navMenu = document.getElementById("navMenu");

if (hamburger && navMenu) {
    const mobileQuery = window.matchMedia("(max-width: 900px)");

    const setMenuOpen = (isOpen) => {
        const isMobile = mobileQuery.matches;
        const shouldOpen = isMobile && isOpen;

        navMenu.classList.toggle("active", shouldOpen);
        hamburger.classList.toggle("is-open", shouldOpen);
        hamburger.setAttribute("aria-expanded", String(shouldOpen));
        hamburger.setAttribute(
            "aria-label",
            shouldOpen ? "Tutup menu navigasi" : "Buka menu navigasi"
        );

        // Desktop selalu interaktif; menu mobile tertutup tidak menerima fokus.
        navMenu.inert = isMobile && !shouldOpen;
    };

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

    const handleViewportChange = () => {
        const focusIsInsideMenu = navMenu.contains(document.activeElement);
        setMenuOpen(false);

        if (mobileQuery.matches && focusIsInsideMenu) {
            hamburger.focus();
        }
    };

    if (typeof mobileQuery.addEventListener === "function") {
        mobileQuery.addEventListener("change", handleViewportChange);
    } else {
        mobileQuery.addListener(handleViewportChange);
    }
}

const revealTargets = document.querySelectorAll(
    ".about-heading, .about-content, .services .section-topline, .service-card, " +
    ".advantages .section-topline, .adv-card, .footer-brand, .footer-contact"
);
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (!prefersReducedMotion && "IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
        (entries, observer) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) {
                    return;
                }

                entry.target.classList.add("is-visible");
                observer.unobserve(entry.target);
            });
        },
        { threshold: 0.12, rootMargin: "0px 0px -32px 0px" }
    );

    revealTargets.forEach((target) => {
        target.classList.add("reveal-on-scroll");
        revealObserver.observe(target);
    });
}

const hero = document.querySelector(".hero");
const heroImage = hero && hero.querySelector(".hero-visual-frame img");
const parallaxViewport = window.matchMedia(
    "(min-width: 901px) and (hover: hover) and (pointer: fine)"
);
const parallaxReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const limitedPerformance =
    navigator.hardwareConcurrency <= 2 ||
    navigator.deviceMemory <= 2 ||
    Boolean(navigator.connection && navigator.connection.saveData);

if (hero && heroImage && "IntersectionObserver" in window) {
    let parallaxActive = false;
    let heroNearViewport = false;
    let animationFrame = 0;
    let heroDocumentTop = 0;
    let heroObserver;

    const updateParallax = () => {
        animationFrame = 0;

        if (!parallaxActive || !heroNearViewport) {
            return;
        }

        const scrollDistance = Math.max(
            0,
            Math.min(window.scrollY - heroDocumentTop, 600)
        );

        heroImage.style.setProperty(
            "--hero-image-y",
            `${-Math.min(scrollDistance * 0.035, 18)}px`
        );
        hero.style.setProperty(
            "--hero-grid-y",
            `${-Math.min(scrollDistance * 0.012, 7)}px`
        );
    };

    const scheduleParallax = () => {
        if (parallaxActive && heroNearViewport && animationFrame === 0) {
            animationFrame = window.requestAnimationFrame(updateParallax);
        }
    };

    const handleResize = () => {
        heroDocumentTop = hero.getBoundingClientRect().top + window.scrollY;
        scheduleParallax();
    };

    const stopParallax = () => {
        if (!parallaxActive) {
            return;
        }

        parallaxActive = false;
        heroObserver.disconnect();
        window.removeEventListener("scroll", scheduleParallax);
        window.removeEventListener("resize", handleResize);

        if (animationFrame !== 0) {
            window.cancelAnimationFrame(animationFrame);
            animationFrame = 0;
        }

        heroNearViewport = false;
        hero.classList.remove("parallax-enabled");
        heroImage.style.removeProperty("--hero-image-y");
        hero.style.removeProperty("--hero-grid-y");
    };

    const startParallax = () => {
        if (parallaxActive) {
            return;
        }

        parallaxActive = true;
        heroDocumentTop = hero.getBoundingClientRect().top + window.scrollY;
        hero.classList.add("parallax-enabled");
        heroObserver = new IntersectionObserver(
            ([entry]) => {
                heroNearViewport = entry.isIntersecting;
                scheduleParallax();
            },
            { rootMargin: "120px 0px" }
        );
        heroObserver.observe(hero);
        window.addEventListener("scroll", scheduleParallax, { passive: true });
        window.addEventListener("resize", handleResize, { passive: true });
    };

    const syncParallax = () => {
        if (parallaxViewport.matches && !parallaxReducedMotion.matches && !limitedPerformance) {
            startParallax();
        } else {
            stopParallax();
        }
    };

    const watchMotionSetting = (mediaQuery) => {
        if (typeof mediaQuery.addEventListener === "function") {
            mediaQuery.addEventListener("change", syncParallax);
        } else {
            mediaQuery.addListener(syncParallax);
        }
    };

    watchMotionSetting(parallaxViewport);
    watchMotionSetting(parallaxReducedMotion);
    syncParallax();
}

let scrollProgressFrame = 0;
const updateScrollProgress = () => {
    scrollProgressFrame = 0;
    const scrollableHeight =
        document.documentElement.scrollHeight - window.innerHeight;
    const progress =
        scrollableHeight > 0
            ? Math.max(0, Math.min(window.scrollY / scrollableHeight, 1))
            : 0;

    document.documentElement.style.setProperty("--scroll-progress", String(progress));
};
const scheduleScrollProgress = () => {
    if (scrollProgressFrame === 0) {
        scrollProgressFrame = window.requestAnimationFrame(updateScrollProgress);
    }
};

window.addEventListener("scroll", scheduleScrollProgress, { passive: true });
window.addEventListener("resize", scheduleScrollProgress, { passive: true });
scheduleScrollProgress();

const navSections = [...document.querySelectorAll("#navMenu .nav-link")]
    .map((link) => {
        const href = link.getAttribute("href");
        const targetId = href === "#" ? "beranda" : href && href.slice(1);

        return { link, section: targetId && document.getElementById(targetId) };
    })
    .filter((item) => item.section);
const observedNavSections = [...new Set(navSections.map((item) => item.section))];

if (observedNavSections.length > 0 && "IntersectionObserver" in window) {
    let activeSectionObserver;

    const observeNavSections = () => {
        if (activeSectionObserver) {
            activeSectionObserver.disconnect();
        }

        const topInset = Math.floor(window.innerHeight * 0.4);
        const bottomInset = Math.floor(window.innerHeight * 0.5);
        activeSectionObserver = new IntersectionObserver(
            (entries) => {
                const activeEntry = entries
                    .filter((entry) => entry.isIntersecting)
                    .sort(
                        (first, second) =>
                            second.intersectionRect.height - first.intersectionRect.height
                    )[0];

                if (!activeEntry) {
                    return;
                }

                navSections.forEach(({ link, section }) => {
                    const isActive = section === activeEntry.target;
                    link.classList.toggle("is-active", isActive);

                    if (isActive) {
                        link.setAttribute("aria-current", "location");
                    } else {
                        link.removeAttribute("aria-current");
                    }
                });
            },
            { rootMargin: `-${topInset}px 0px -${bottomInset}px 0px` }
        );

        observedNavSections.forEach((section) => activeSectionObserver.observe(section));
    };

    observeNavSections();
    window.addEventListener("resize", observeNavSections, { passive: true });
}

const floatingWhatsApp = document.querySelector(".floating-whatsapp");
const footer = document.querySelector(".footer");
const serviceCards = [...document.querySelectorAll(".service-card")];
const smallViewport = window.matchMedia("(max-width: 900px)");

if (floatingWhatsApp && hero && footer && "IntersectionObserver" in window) {
    let heroIsVisible = false;
    let footerIsVisible = false;
    const visibleServiceCards = new Set();
    const updateFloatingButtonVisibility = () => {
        floatingWhatsApp.classList.toggle(
            "is-hidden",
            heroIsVisible ||
                footerIsVisible ||
                (smallViewport.matches && visibleServiceCards.size > 0)
        );
    };
    const floatingButtonObserver = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.target === hero) {
                    heroIsVisible = entry.isIntersecting;
                } else if (entry.target === footer) {
                    footerIsVisible = entry.isIntersecting;
                } else if (serviceCards.includes(entry.target)) {
                    if (entry.isIntersecting) {
                        visibleServiceCards.add(entry.target);
                    } else {
                        visibleServiceCards.delete(entry.target);
                    }
                }
            });

            updateFloatingButtonVisibility();
        },
        { threshold: 0 }
    );

    floatingWhatsApp.classList.add("is-hidden");
    floatingButtonObserver.observe(hero);
    floatingButtonObserver.observe(footer);
    serviceCards.forEach((card) => floatingButtonObserver.observe(card));
    window.addEventListener("resize", updateFloatingButtonVisibility, { passive: true });
}

const measurementIdMeta = document.querySelector('meta[name="ga4-measurement-id"]');
const ga4MeasurementId = measurementIdMeta ? measurementIdMeta.content.trim() : "";
const validGa4MeasurementId = /^G-[A-Z0-9]{10}$/.test(ga4MeasurementId);

if (validGa4MeasurementId) {
    if (document.documentElement.dataset.pustamGa4Initialized !== "true") {
        document.documentElement.dataset.pustamGa4Initialized = "true";
        window.dataLayer = window.dataLayer || [];
        window.gtag =
            window.gtag ||
            function () {
                window.dataLayer.push(arguments);
            };

        if (!document.querySelector(`script[data-pustam-ga4="${ga4MeasurementId}"]`)) {
            const ga4Script = document.createElement("script");
            ga4Script.async = true;
            ga4Script.src =
                `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ga4MeasurementId)}`;
            ga4Script.dataset.pustamGa4 = ga4MeasurementId;
            document.head.appendChild(ga4Script);
        }

        window.gtag("js", new Date());
        window.gtag("config", ga4MeasurementId);
    }

    if (document.documentElement.dataset.pustamConversionTracking !== "true") {
        document.documentElement.dataset.pustamConversionTracking = "true";
        document.addEventListener(
            "click",
            (event) => {
                if (event.defaultPrevented || !(event.target instanceof Element)) {
                    return;
                }

                const whatsappLink = event.target.closest('a[href*="wa.me/"]');
                if (whatsappLink && typeof window.gtag === "function") {
                    window.gtag("event", "generate_lead", { method: "WhatsApp" });
                }
            },
            true
        );
    }
}
