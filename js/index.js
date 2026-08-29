/* =========================================================
   PARALLEL — LANDING PAGE
   File: public/js/index.js
   FINAL VERSION
========================================================= */

document.addEventListener("DOMContentLoaded", () => {

    /* =========================================
       PAGE ENTRY ANIMATION
    ========================================= */

    requestAnimationFrame(() => {
        document.body.classList.add("page-ready");
    });


    /* =========================================
       SMOOTH SCROLL
    ========================================= */

    const exploreButton = document.querySelector(
        'a[href="#inside"]'
    );

    if (exploreButton) {

        exploreButton.addEventListener("click", (event) => {

            event.preventDefault();

            const insideSection =
                document.querySelector("#inside");

            if (insideSection) {

                insideSection.scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });

            }

        });

    }


    /* =========================================
       NAVBAR SHADOW ON SCROLL
    ========================================= */

    const navbar =
        document.querySelector(".landing-nav");

    const handleScroll = () => {

        if (!navbar) return;

        if (window.scrollY > 20) {

            navbar.classList.add("nav-scrolled");

        } else {

            navbar.classList.remove("nav-scrolled");

        }

    };

    window.addEventListener("scroll", handleScroll, {
        passive: true
    });

    handleScroll();


    /* =========================================
       FEATURE CARD INTERACTION
    ========================================= */

    const featureCards =
        document.querySelectorAll(".feature-card");

    featureCards.forEach((card) => {

        card.addEventListener("click", () => {

            card.classList.add("card-active");

            setTimeout(() => {

                card.classList.remove("card-active");

            }, 250);

        });

    });


    /* =========================================
       BUTTON RIPPLE EFFECT
    ========================================= */

    const buttons =
        document.querySelectorAll(
            ".primary-button, .secondary-button, .nav-signup"
        );

    buttons.forEach((button) => {

        button.addEventListener("click", (event) => {

            const ripple =
                document.createElement("span");

            ripple.classList.add("button-ripple");


            const rect =
                button.getBoundingClientRect();

            const size =
                Math.max(
                    rect.width,
                    rect.height
                );


            ripple.style.width =
                `${size}px`;

            ripple.style.height =
                `${size}px`;


            ripple.style.left =
                `${event.clientX - rect.left - size / 2}px`;

            ripple.style.top =
                `${event.clientY - rect.top - size / 2}px`;


            button.appendChild(ripple);


            ripple.addEventListener("animationend", () => {

                ripple.remove();

            });

        });

    });


    /* =========================================
       PARALLAX EFFECT FOR WORLD
    ========================================= */

    const worldVisual =
        document.querySelector(".world-visual");


    if (worldVisual && window.innerWidth > 850) {

        window.addEventListener("mousemove", (event) => {

            const x =
                event.clientX / window.innerWidth - 0.5;

            const y =
                event.clientY / window.innerHeight - 0.5;


            worldVisual.style.transform =
                `translate(${x * 10}px, ${y * 10}px)`;

        });


        window.addEventListener("mouseleave", () => {

            worldVisual.style.transform =
                "translate(0, 0)";

        });

    }

});