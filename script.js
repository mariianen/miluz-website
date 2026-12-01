
// MILUZ - WEBSITE INTERACTIONS

"use strict";

document.addEventListener("DOMContentLoaded", () => {

    // MENU RESPONSIVO

    const menuToggle = document.querySelector(".menu-toggle");
    const navLinks = document.querySelector(".nav-links");

    function closeMenu() {
        navLinks.classList.remove("active");
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.setAttribute("aria-label", "Abrir menu");
    }

    menuToggle.addEventListener("click", () => {

        const isOpen = navLinks.classList.toggle("active");

        menuToggle.setAttribute("aria-expanded", String(isOpen));

        menuToggle.setAttribute(
            "aria-label",
            isOpen ? "Fechar menu" : "Abrir menu"
        );
    });

    navLinks.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", event => {
        if (event.key === "Escape" &&
            navLinks.classList.contains("active")) {
            closeMenu();
            menuToggle.focus();
        }
    });

    window.addEventListener("resize", () => {
        if (window.innerWidth > 760) {
            closeMenu();
        }
    });

    // FAQ INTERATIVO

    const faqItems = document.querySelectorAll(".faq-list details");

    faqItems.forEach(item => {

        item.addEventListener("toggle", () => {

            if (item.open) {

                faqItems.forEach(otherItem => {

                    if (otherItem !== item) {
                        otherItem.open = false;
                    }

                });

            }

        });

    });

    // ANIMACOES SUAVES

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    if (!reducedMotion &&
        "IntersectionObserver" in window &&
        "animate" in Element.prototype) {

        const elements = document.querySelectorAll(
            ".feature-card, .architecture-card, " +
            ".result-card, .about-card, .section-heading"
        );

        const observer = new IntersectionObserver(entries => {

            entries.forEach(entry => {

                if (entry.isIntersecting) {

                    entry.target.animate(
                        [
                            {
                                opacity: 0,
                                transform: "translateY(20px)"
                            },
                            {
                                opacity: 1,
                                transform: "translateY(0)"
                            }
                        ],
                        {
                            duration: 650,
                            easing: "ease-out"
                        }
                    );

                    observer.unobserve(entry.target);

                }

            });

        }, {
            threshold: 0.12
        });

        elements.forEach(element => observer.observe(element));

    }

    // INICIALIZACAO

    console.info("Miluz Website v1.0.0");
    console.info("Website initialized successfully.");
    console.info("Demonstration project.");

});
