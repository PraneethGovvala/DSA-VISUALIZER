/*=========================================
  SHARED CHARACTER + DUSTBIN ANIMATION
  Used by non-linear data structures (tree, graph, heap)
  and available as a fallback for any page.
=========================================*/
(function (global) {

    function getSpeedFactor() {
        const el = document.querySelector(".speed input");
        const v = el ? parseInt(el.value, 10) : 50;
        return Math.min(3, Math.max(0.3, v / 50));
    }

    function positionCharacterHome(anchorEl) {
        const charArea = document.querySelector(".character-area");
        const body = document.querySelector(".visualization-body");
        if (!charArea || !body) return;
        const anchor = anchorEl || body;
        const bodyRect = body.getBoundingClientRect();
        const aRect = anchor.getBoundingClientRect();
        const left = Math.min(
            bodyRect.width - 170,
            (aRect.right - bodyRect.left) + 15
        );
        charArea.style.left = Math.max(20, left) + "px";
        charArea.style.bottom = "12px";
        charArea.style.transform = "translateX(0px) scale(1)";
    }

    function moveCharacter() {
        const charArea = document.querySelector(".character-area");
        if (!charArea) return;
        charArea.style.transition = ".3s ease";
        charArea.style.transform = "translateX(-15px) scale(1.05)";
        setTimeout(() => {
            charArea.style.transform = "translateX(0px) scale(1)";
        }, 600);
    }

    function animatePopSequence(value, sourceEl, done, stepSetter) {

        const charArea = document.querySelector(".character-area");
        const dustbin = document.getElementById("dustbin");
        const body = document.querySelector(".visualization-body");
        const step = stepSetter || function(){};

        if (!charArea || !dustbin || !sourceEl || !body) {
            done && done();
            return;
        }

        const bodyRect = body.getBoundingClientRect();
        const topRect = sourceEl.getBoundingClientRect();
        const charRect = charArea.getBoundingClientRect();
        const binRect = dustbin.getBoundingClientRect();

        const sp = getSpeedFactor();
        const jumpUpMs = 250 / sp;
        const fallMs = 300 / sp;
        const catchMs = 300 / sp;
        const walkMs = 800 / sp;
        const throwMs = 400 / sp;
        const closeMs = 450 / sp;
        const walkBackMs = 700 / sp;

        const node = document.createElement("div");
        node.className = "popped-node";
        node.textContent = value;

        const startLeft = topRect.left - bodyRect.left + (topRect.width - 70) / 2;
        const startTop = topRect.top - bodyRect.top;

        node.style.left = startLeft + "px";
        node.style.top = startTop + "px";
        body.appendChild(node);
        void node.offsetWidth;

        const handLeft = charRect.left - bodyRect.left + charRect.width * 0.35;
        const handTop = charRect.top - bodyRect.top + charRect.height * 0.3;

        const peakLeft = startLeft;
        const peakTop = startTop - 90;

        step("Element (" + value + ") jumps out.");

        node.style.transition =
            "left " + jumpUpMs + "ms ease-out, top " + jumpUpMs + "ms ease-out, transform " + jumpUpMs + "ms ease-out";

        requestAnimationFrame(() => {
            node.style.left = peakLeft + "px";
            node.style.top = peakTop + "px";
            node.style.transform = "rotate(-10deg)";
        });

        setTimeout(() => {

            node.style.transition =
                "left " + fallMs + "ms ease-in, top " + fallMs + "ms cubic-bezier(.55,0,.85,.35), transform " + fallMs + "ms ease-in";
            node.style.left = handLeft + "px";
            node.style.top = handTop + "px";
            node.style.transform = "rotate(15deg)";

            setTimeout(() => {

                step("The person catches the element.");
                node.style.transition = "transform " + catchMs + "ms ease";
                node.style.transform = "rotate(0deg)";

                charArea.style.transition = "transform " + catchMs + "ms ease";
                charArea.style.transform = "scale(1.08)";

                setTimeout(() => {
                    charArea.style.transform = "scale(1)";
                }, catchMs);

                setTimeout(() => {

                    step("The person walks to the dustbin.");
                    const walkTargetLeft = binRect.left - bodyRect.left - charRect.width * 0.7;
                    const deltaX = walkTargetLeft - (charRect.left - bodyRect.left);

                    charArea.style.transition = "transform " + walkMs + "ms ease-in-out";
                    charArea.style.transform = "translateX(" + deltaX + "px)";

                    node.style.transition =
                        "left " + walkMs + "ms ease-in-out, top " + walkMs + "ms ease-in-out";
                    node.style.left = (handLeft + deltaX) + "px";
                    node.style.top = (handTop - 4) + "px";

                    setTimeout(() => {

                        step("The person throws the node into the dustbin.");
                        const binLeft = binRect.left - bodyRect.left + binRect.width * 0.35;
                        const binTop = binRect.top - bodyRect.top + binRect.height * 0.1;

                        node.style.transition =
                            "left " + throwMs + "ms ease-in, top " + throwMs + "ms ease-in, transform " + throwMs + "ms ease-in, opacity " + throwMs + "ms ease-in";
                        node.style.left = binLeft + "px";
                        node.style.top = binTop + "px";
                        node.style.transform = "rotate(180deg) scale(.4)";
                        node.style.opacity = "0";

                        setTimeout(() => {

                            step("Dustbin closes.");
                            dustbin.classList.add("dustbin-shake");

                            const check = document.createElement("div");
                            check.className = "checkmark-pop";
                            check.textContent = "✅";
                            check.style.left = (binLeft + 30) + "px";
                            check.style.top = (binTop - 10) + "px";
                            body.appendChild(check);

                            requestAnimationFrame(() => {
                                check.style.opacity = "1";
                                check.style.transform = "scale(1.1)";
                            });

                            node.remove();

                            setTimeout(() => {

                                dustbin.classList.remove("dustbin-shake");
                                check.style.opacity = "0";
                                setTimeout(() => check.remove(), 300);

                                step("Operation completed.");
                                charArea.style.transition = "transform " + walkBackMs + "ms ease-in-out";
                                charArea.style.transform = "translateX(0px)";

                                done && done();

                            }, closeMs);

                        }, throwMs + 50);

                    }, walkMs + 50);

                }, catchMs + 50);

            }, fallMs + 30);

        }, jumpUpMs + 30);

    }

    /* Reverse of pop: character walks to bin, retrieves the node,
       walks back and places it near targetEl (or its home position). */
    function animateRetrieveSequence(value, targetEl, done, stepSetter) {

        const charArea = document.querySelector(".character-area");
        const dustbin = document.getElementById("dustbin");
        const body = document.querySelector(".visualization-body");
        const step = stepSetter || function(){};

        if (!charArea || !dustbin || !body) { done && done(); return; }

        const bodyRect = body.getBoundingClientRect();
        const charRect = charArea.getBoundingClientRect();
        const binRect = dustbin.getBoundingClientRect();

        const sp = getSpeedFactor();
        const walkMs = 800 / sp;
        const pickMs = 400 / sp;
        const walkBackMs = 800 / sp;
        const dropMs = 400 / sp;

        step("The person walks to the dustbin to retrieve " + value + ".");

        const walkTargetLeft = binRect.left - bodyRect.left - charRect.width * 0.7;
        const deltaX = walkTargetLeft - (charRect.left - bodyRect.left);

        charArea.style.transition = "transform " + walkMs + "ms ease-in-out";
        charArea.style.transform = "translateX(" + deltaX + "px)";

        setTimeout(() => {

            step("Dustbin opens; the person picks up " + value + ".");
            dustbin.classList.add("dustbin-shake");

            const binLeft = binRect.left - bodyRect.left + binRect.width * 0.35;
            const binTop = binRect.top - bodyRect.top + binRect.height * 0.1;

            const node = document.createElement("div");
            node.className = "popped-node";
            node.textContent = value;
            node.style.left = binLeft + "px";
            node.style.top = binTop + "px";
            node.style.opacity = "0";
            node.style.transform = "rotate(180deg) scale(.4)";
            body.appendChild(node);
            void node.offsetWidth;

            const handLeftAtBin = (charRect.left - bodyRect.left) + deltaX + charRect.width * 0.35;
            const handTop = charRect.top - bodyRect.top + charRect.height * 0.3;

            node.style.transition =
                "left " + pickMs + "ms ease-out, top " + pickMs + "ms ease-out, opacity " + pickMs + "ms ease, transform " + pickMs + "ms ease";

            requestAnimationFrame(() => {
                node.style.left = handLeftAtBin + "px";
                node.style.top = handTop + "px";
                node.style.opacity = "1";
                node.style.transform = "rotate(0deg) scale(1)";
            });

            setTimeout(() => {

                dustbin.classList.remove("dustbin-shake");

                step("The person walks back with " + value + ".");

                charArea.style.transition = "transform " + walkBackMs + "ms ease-in-out";
                charArea.style.transform = "translateX(0px)";

                const finalHandLeft = charRect.left - bodyRect.left + charRect.width * 0.35;
                node.style.transition =
                    "left " + walkBackMs + "ms ease-in-out, top " + walkBackMs + "ms ease-in-out";
                node.style.left = finalHandLeft + "px";
                node.style.top = handTop + "px";

                setTimeout(() => {

                    step("Places " + value + " back into the structure.");

                    let targetLeft = finalHandLeft;
                    let targetTop = handTop - 90;

                    if (targetEl && targetEl.getBoundingClientRect) {
                        const r = targetEl.getBoundingClientRect();
                        targetLeft = r.left - bodyRect.left + (r.width - 70) / 2;
                        targetTop = r.top - bodyRect.top;
                    }

                    node.style.transition =
                        "left " + dropMs + "ms ease-in, top " + dropMs + "ms ease-in, opacity " + dropMs + "ms ease";
                    node.style.left = targetLeft + "px";
                    node.style.top = targetTop + "px";

                    setTimeout(() => {
                        node.style.opacity = "0";
                        setTimeout(() => { node.remove(); done && done(); }, 220);
                    }, dropMs);

                }, walkBackMs + 30);

            }, pickMs + 60);

        }, walkMs + 60);

    }

    global.DSAAnim = {
        positionCharacterHome: positionCharacterHome,
        moveCharacter: moveCharacter,
        animatePopSequence: animatePopSequence,
        getSpeedFactor: getSpeedFactor,
        animateRetrieveSequence: animateRetrieveSequence
    };

})(window);
