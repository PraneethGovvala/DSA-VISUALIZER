// ===========================================
// DSA Visualizer - Data Structures Page
// ===========================================

// Welcome Animation

window.addEventListener("load", () => {

    document.body.style.opacity = "0";

    setTimeout(() => {

        document.body.style.transition = "opacity 0.8s ease";

        document.body.style.opacity = "1";

    }, 100);

});

// ===========================================
// Card Animation
// ===========================================

const cards = document.querySelectorAll(".card");

cards.forEach((card, index) => {

    card.style.opacity = "0";
    card.style.transform = "translateY(40px)";

    setTimeout(() => {

        card.style.transition = "all 0.6s ease";

        card.style.opacity = "1";
        card.style.transform = "translateY(0px)";

    }, index * 250);

});

// ===========================================
// Hover Sound Effect (Optional)
// ===========================================

cards.forEach(card => {

    card.addEventListener("mouseenter", () => {

        card.style.boxShadow =
        "0 20px 40px rgba(37,99,235,.35)";

    });

    card.addEventListener("mouseleave", () => {

        card.style.boxShadow =
        "0 15px 35px rgba(0,0,0,.30)";

    });

});

// ===========================================
// Button Animation
// ===========================================

const buttons = document.querySelectorAll("button");

buttons.forEach(button => {

    button.addEventListener("click", () => {

        button.style.transform = "scale(0.95)";

        setTimeout(() => {

            button.style.transform = "scale(1)";

        }, 150);

    });

});

// ===========================================
// Feature Card Animation
// ===========================================

const features = document.querySelectorAll(".feature");

features.forEach((feature, index) => {

    feature.style.opacity = "0";
    feature.style.transform = "translateY(30px)";

    setTimeout(() => {

        feature.style.transition = "0.7s";

        feature.style.opacity = "1";
        feature.style.transform = "translateY(0px)";

    }, 700 + index * 250);

});

// ===========================================
// Floating Effect
// ===========================================

setInterval(() => {

    cards.forEach(card => {

        card.animate([

            {
                transform: "translateY(0px)"
            },

            {
                transform: "translateY(-8px)"
            },

            {
                transform: "translateY(0px)"
            }

        ], {

            duration: 3000,

            iterations: 1

        });

    });

}, 3500);

// ===========================================
// Click Animation
// ===========================================

cards.forEach(card => {

    card.addEventListener("click", () => {

        card.style.transform = "scale(0.96)";

        setTimeout(() => {

            card.style.transform = "scale(1.02)";

        }, 120);

        setTimeout(() => {

            card.style.transform = "scale(1)";

        }, 250);

    });

});

// ===========================================
// Scroll Animation
// ===========================================

window.addEventListener("scroll", () => {

    const hero = document.querySelector(".hero");

    if (window.scrollY > 50) {

        hero.style.opacity = "0.9";

    } else {

        hero.style.opacity = "1";

    }

});

// ===========================================
// Console Message
// ===========================================

console.log("✅ Data Structures Page Loaded Successfully");