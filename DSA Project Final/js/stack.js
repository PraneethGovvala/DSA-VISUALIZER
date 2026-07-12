/*=========================================
    STACK VISUALIZER
=========================================*/

const stack = [];
const MAX_SIZE = 10;

/*=========================================
    COLOR PALETTE (per index, same as array)
=========================================*/
const blockColors = [
    "139,92,246",   // violet
    "59,130,246",   // blue
    "6,182,212",    // cyan
    "16,185,129",   // emerald
    "245,158,11",   // amber
    "244,63,94",    // rose
    "217,70,239",   // fuchsia
    "56,189,248",   // sky
    "132,204,22",   // lime
    "249,115,22"    // orange
];
/*DOM ELEMENTS
=========================================*/

const stackContainer = document.getElementById("stackContainer");
const input = document.getElementById("stackValue");

const pushBtn = document.getElementById("pushBtn");
const popBtn = document.getElementById("popBtn");
const peekBtn = document.getElementById("peekBtn");
const displayBtn = document.getElementById("displayBtn");
const clearBtn = document.getElementById("clearBtn");

const outputText = document.getElementById("outputText");
const stepText = document.getElementById("stepText");
const stateText = document.getElementById("stateText");

const stackSize = document.getElementById("stackSize");
const stackStatus = document.getElementById("stackStatus");

const timeComplexity = document.getElementById("timeComplexity");
const spaceComplexity = document.getElementById("spaceComplexity");

const explanationText = document.getElementById("explanationText");

const character = document.getElementById("character");
const dustbin = document.getElementById("dustbin");
const charArea = document.querySelector(".character-area");

let isAnimating = false;

/*=========================================
    UPDATE INFO
=========================================*/

function updateInfo() {

    stackSize.textContent =
        "Size : " + stack.length + " / " + MAX_SIZE;

    stackStatus.textContent =
        stack.length === 0 ? "Status : Empty" : "Status : Active";

}

/*=========================================
    RENDER STACK
=========================================*/

function renderStack() {

    stackContainer.innerHTML = "";

    stack.forEach((value, index) => {

        const block = document.createElement("div");

        block.className = "stack-block";

        block.innerHTML = value;

        block.style.setProperty("--accent", blockColors[index % blockColors.length]);
        stackContainer.appendChild(block)
    });

}

/*=========================================
    SPEED HELPER
=========================================*/

function getSpeedFactor() {

    const speedInput = document.querySelector(".speed input");

    const val = speedInput ? parseInt(speedInput.value, 10) : 50;

    return Math.min(3, Math.max(0.3, val / 50));

}

/*=========================================
    CHARACTER POSITIONING
=========================================*/

function positionCharacterHome() {

    const body = document.querySelector(".visualization-body");
    const bodyRect = body.getBoundingClientRect();
    const stackRect = stackContainer.getBoundingClientRect();

    const left = stackRect.right - bodyRect.left + 15;
    const bottom = bodyRect.bottom - stackRect.bottom + 10;

    charArea.style.left = left + "px";
    charArea.style.bottom = bottom + "px";

}

window.addEventListener("load", positionCharacterHome);
window.addEventListener("resize", positionCharacterHome);

/*=========================================
    CHARACTER PUSH ANIMATION
=========================================*/

function moveCharacter() {

    charArea.style.transition = ".3s ease";

    charArea.style.transform = "translateX(-15px) scale(1.05)";

    setTimeout(() => {

        charArea.style.transform = "translateX(0px) scale(1)";

    }, 600);

}

/*=========================================
    PUSH
=========================================*/

function pushElement() {

    const value = input.value.trim();

    if (value === "") {
        alert("Enter a value");
        return;
    }

    if (stack.length >= MAX_SIZE) {
        alert("Stack Overflow");
        return;
    }

    pushHistory();
    stack.push(value);

    moveCharacter();

    renderStack();

    positionCharacterHome();

    updateInfo();

    outputText.textContent = value + " pushed into stack.";

    stepText.textContent = "Inserted " + value + " at the TOP.";

    stateText.textContent = "Top = " + value;

    timeComplexity.textContent = "O(1)";

    spaceComplexity.textContent = "O(1)";

    explanationText.textContent =
        "Push inserts a new element at the top of the stack.";

    input.value = "";

}

pushBtn.addEventListener("click", () => {
    pushElement();
});

popBtn.addEventListener("click", popElement);

peekBtn.addEventListener("click", peekElement);

displayBtn.addEventListener("click", displayStack);

clearBtn.addEventListener("click", clearStack);

/*=========================================
    POP
=========================================*/

function popElement() {

    if (isAnimating) return;

    if (stack.length === 0) {
        alert("Stack Underflow");
        return;
    }

    isAnimating = true;
    popBtn.disabled = true;

    const poppedValue = stack[stack.length - 1];
    const topBlock = stackContainer.lastElementChild;

    pushHistory();
    outputText.textContent = "Popping " + poppedValue + " ...";
    stepText.textContent = "Top element (" + poppedValue + ") is selected.";
    explanationText.textContent = "Pop removes the top-most element from the stack.";

    animatePopSequence(poppedValue, topBlock, function () {

        stack.pop();

        renderStack();

        positionCharacterHome();

        updateInfo();

        outputText.textContent = poppedValue + " popped from stack.";

        stepText.textContent = "Pop operation completed successfully.";

        stateText.textContent =
            stack.length ? "Top = " + stack[stack.length - 1] : "Empty";

        timeComplexity.textContent = "O(1)";
        spaceComplexity.textContent = "O(1)";

        isAnimating = false;
        popBtn.disabled = false;

    });

}

function animatePopSequence(value, topBlockEl, done) {

    const body = document.querySelector(".visualization-body");
    const bodyRect = body.getBoundingClientRect();
    const topRect = topBlockEl.getBoundingClientRect();
    const charRect = charArea.getBoundingClientRect();
    const binRect = dustbin.getBoundingClientRect();

    const speed = getSpeedFactor();
    const jumpUpMs = 250 / speed;
    const fallToHandMs = 300 / speed;
    const catchMs = 300 / speed;
    const walkMs = 800 / speed;
    const throwMs = 400 / speed;
    const closeMs = 450 / speed;
    const walkBackMs = 700 / speed;

    topBlockEl.style.visibility = "hidden";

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

    stepText.textContent = "Top element (" + value + ") jumps out of the stack.";

    node.style.transition =
        "left " + jumpUpMs + "ms ease-out, top " + jumpUpMs + "ms ease-out, transform " + jumpUpMs + "ms ease-out";

    requestAnimationFrame(() => {
        node.style.left = peakLeft + "px";
        node.style.top = peakTop + "px";
        node.style.transform = "rotate(-10deg)";
    });

    setTimeout(() => {

        node.style.transition =
            "left " + fallToHandMs + "ms ease-in, top " + fallToHandMs + "ms cubic-bezier(.55,0,.85,.35), transform " + fallToHandMs + "ms ease-in";

        node.style.left = handLeft + "px";
        node.style.top = handTop + "px";
        node.style.transform = "rotate(15deg)";

        setTimeout(() => {

            stepText.textContent = "The person catches the element.";

            node.style.transition = "transform " + catchMs + "ms ease";
            node.style.transform = "rotate(0deg)";

            charArea.style.transition = "transform " + catchMs + "ms ease";
            charArea.style.transform = "scale(1.08)";

            setTimeout(() => {
                charArea.style.transform = "scale(1)";
            }, catchMs);

            setTimeout(() => {

                stepText.textContent = "The person walks to the dustbin.";

                const walkTargetLeft = binRect.left - bodyRect.left - charRect.width * 0.7;
                const deltaX = walkTargetLeft - (charRect.left - bodyRect.left);

                charArea.style.transition = "transform " + walkMs + "ms ease-in-out";
                charArea.style.transform = "translateX(" + deltaX + "px)";

                node.style.transition =
                    "left " + walkMs + "ms ease-in-out, top " + walkMs + "ms ease-in-out";
                node.style.left = (handLeft + deltaX) + "px";
                node.style.top = (handTop - 4) + "px";

                setTimeout(() => {

                    stepText.textContent = "The person throws the node into the dustbin.";

                    const binLeft = binRect.left - bodyRect.left + binRect.width * 0.35;
                    const binTop = binRect.top - bodyRect.top + binRect.height * 0.1;

                    node.style.transition =
                        "left " + throwMs + "ms ease-in, top " + throwMs + "ms ease-in, transform " + throwMs + "ms ease-in, opacity " + throwMs + "ms ease-in";
                    node.style.left = binLeft + "px";
                    node.style.top = binTop + "px";
                    node.style.transform = "rotate(180deg) scale(.4)";
                    node.style.opacity = "0";

                    setTimeout(() => {

                        stepText.textContent = "Dustbin closes.";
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

                            stepText.textContent = "Pop operation completed.";
                            charArea.style.transition = "transform " + walkBackMs + "ms ease-in-out";
                            charArea.style.transform = "translateX(0px)";

                            done();

                        }, closeMs);

                    }, throwMs + 50);

                }, walkMs + 50);

            }, catchMs + 50);

        }, fallToHandMs + 30);

    }, jumpUpMs + 30);

}

/*=========================================
    PEEK
=========================================*/

function peekElement() {

    if (stack.length === 0) {

        alert("Stack is Empty");

        return;

    }

    // clear any previous peek highlight first
    const prevHighlighted = stackContainer.querySelector(".peek-highlight");
    if (prevHighlighted) prevHighlighted.classList.remove("peek-highlight");

    const top = stack[stack.length - 1];
    const topBlock = stackContainer.lastElementChild;

    if (topBlock) {
        topBlock.classList.add("peek-highlight");
    }

    outputText.textContent = "Top Element : " + top;

    stepText.textContent = "Peek operation completed — top element highlighted.";

    stateText.textContent = "Top = " + top;

    explanationText.textContent =
        "Peek returns the top element without removing it.";

    timeComplexity.textContent = "O(1)";
    spaceComplexity.textContent = "O(1)";

}

/*=========================================
    CLEAR
=========================================*/

function clearStack() {

    if (stack.length) pushHistory();
    stack.length = 0;

    renderStack();

    positionCharacterHome();

    updateInfo();

    outputText.textContent = "Stack Cleared";

    stateText.textContent = "Empty";

    stepText.textContent = "Removed all elements.";

    explanationText.textContent =
        "All stack elements have been removed.";

    timeComplexity.textContent = "O(n)";
    spaceComplexity.textContent = "O(1)";

}
/*=========================================
    DISPLAY
=========================================*/
function displayStack() {

    if (stack.length === 0) {
        outputText.textContent = "Stack is Empty";
        stepText.textContent = "No elements to display.";
        stateText.textContent = "Empty";
        explanationText.textContent = "Display shows all current elements in the stack, from bottom to top.";
        timeComplexity.textContent = "O(n)";
        spaceComplexity.textContent = "O(1)";
        return;
    }

    outputText.textContent = "Stack : [ " + stack.join(", ") + " ]";

    stepText.textContent = "Displaying all elements from bottom to top.";

    stateText.textContent = "Top = " + stack[stack.length - 1];

    explanationText.textContent =
        "Display shows all current elements in the stack, from bottom to top.";

    timeComplexity.textContent = "O(n)";
    spaceComplexity.textContent = "O(1)";

    const speed = getSpeedFactor();
    const stepMs = 150 / speed;

    const blocks = stackContainer.querySelectorAll(".stack-block");

    blocks.forEach((block, i) => {
        setTimeout(() => {
            block.classList.add("display-highlight");
        }, i * stepMs);
    });

}
/*=========================================
    INITIALIZE
=========================================*/

renderStack();
updateInfo();
positionCharacterHome();

/*=========================================
    UNDO HISTORY
=========================================*/
const history = [];
function pushHistory(){ history.push(JSON.stringify(stack)); if(history.length>50) history.shift(); }
function diffRestoredValue(prev, curr){
    if(prev.length <= curr.length) return null;
    const c = curr.map(String);
    for(const v of prev){ const i=c.indexOf(String(v)); if(i>=0) c.splice(i,1); else return v; }
    return prev[prev.length-1];
}
function undoOp(){
    if(isAnimating) return;
    if(history.length===0){ outputText.textContent="Nothing to undo."; stepText.textContent="History is empty."; return; }
    const prev = JSON.parse(history.pop());
    const restored = diffRestoredValue(prev, stack);
    const apply = () => {
        stack.length = 0; prev.forEach(v=>stack.push(v));
        renderStack(); positionCharacterHome(); updateInfo();
        outputText.textContent = "Undo applied — " +
            (restored != null ? "retrieved " + restored + " from the bin." : "reverted last operation.");
        stepText.textContent = "Restored the stack to its previous state.";
        stateText.textContent = stack.length ? "Top = " + stack[stack.length-1] : "Empty";
        explanationText.textContent = "Undo restores the stack snapshot from before the last push/pop/clear.";
        timeComplexity.textContent = "O(n)"; spaceComplexity.textContent = "O(n)";
        isAnimating = false;
    };
    if(restored != null && window.DSAAnim){
        isAnimating = true;
        outputText.textContent = "Undoing — retrieving " + restored + " from the dustbin...";
        DSAAnim.animateRetrieveSequence(restored, stackContainer, apply, t => stepText.textContent = t);
    } else { apply(); }
}
document.addEventListener("DOMContentLoaded", ()=>{
    const b=document.getElementById("undoBtn"); if(b) b.addEventListener("click", undoOp);
});