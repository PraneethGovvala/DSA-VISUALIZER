/*=========================================
    QUEUE VISUALIZER
=========================================*/

const queue = [];
const MAX_SIZE = 10;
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

/*=========================================
    DOM ELEMENTS
=========================================*/

const queueContainer = document.getElementById("queueContainer");
const valueInput = document.getElementById("queueValue");

const enqueueBtn = document.getElementById("enqueueBtn");
const dequeueBtn = document.getElementById("dequeueBtn");
const peekFrontBtn = document.getElementById("peekFrontBtn");
const peekRearBtn = document.getElementById("peekRearBtn");
const clearBtn = document.getElementById("clearBtn");

const outputText = document.getElementById("outputText");
const stepText = document.getElementById("stepText");
const stateText = document.getElementById("stateText");

const queueSize = document.getElementById("queueSize");
const queueStatus = document.getElementById("queueStatus");

const timeComplexity = document.getElementById("timeComplexity");
const spaceComplexity = document.getElementById("spaceComplexity");

const pythonCode = document.getElementById("pythonCode");
const explanationText = document.getElementById("explanationText");

let isAnimating = false;

/*=========================================
    SPEED HELPER
=========================================*/

function getSpeedFactor() {

    const speedInput = document.querySelector(".speed input");

    const val = speedInput ? parseInt(speedInput.value, 10) : 50;

    return Math.min(3, Math.max(0.3, val / 50));

}

/*=========================================
    UPDATE INFO
=========================================*/

function updateInfo() {

    queueSize.textContent =
        "Size : " + queue.length + " / " + MAX_SIZE;

    queueStatus.textContent =
        queue.length === 0 ? "Status : Empty" : "Status : Active";

    stateText.textContent =
        queue.length === 0 ? "Empty" : "[ " + queue.join(", ") + " ]";

}

/*=========================================
    RENDER QUEUE
=========================================*/

function renderQueue() {

    queueContainer.innerHTML = "";

    if (queue.length === 0) {

        const hint = document.createElement("div");
        hint.className = "empty-hint";
        hint.textContent = "Queue is empty — enqueue a value to begin.";
        queueContainer.appendChild(hint);
        return;

    }

    queue.forEach((value, index) => {

        const wrap = document.createElement("div");
        wrap.className = "node-wrap";

        const block = document.createElement("div");
        block.className = "ds-node";
        block.dataset.index = index;
        block.style.animationDelay = (index * 0.04) + "s";
        block.style.setProperty("--accent", blockColors[index % blockColors.length]);

        const valueSpan = document.createElement("span");
        valueSpan.className = "node-value";
        valueSpan.textContent = value;

        block.appendChild(valueSpan);

        if (index === 0) {
            const badge = document.createElement("span");
            badge.className = "block-badge badge-front";
            badge.textContent = "FRONT";
            block.appendChild(badge);
        }
        if (index === queue.length - 1) {
            const badge = document.createElement("span");
            badge.className = "block-badge badge-rear";
            badge.textContent = "REAR";
            block.appendChild(badge);
        }

        wrap.appendChild(block);

        queueContainer.appendChild(wrap);

    });

}

/*=========================================
    VALIDATION HELPER
=========================================*/

function readValue() {
    const v = valueInput.value.trim();
    return v === "" ? null : v;
}

/*=========================================
    ENQUEUE
=========================================*/

function enqueueElement() {

    if (isAnimating) return;

    const value = readValue();

    if (value === null) {
        alert("Enter a value");
        return;
    }

    if (queue.length >= MAX_SIZE) {
        alert("Queue is full (max " + MAX_SIZE + ")");
        return;
    }

    pushHistory();
    queue.push(value);

    renderQueue();

    moveCharacter();

    positionCharacterHome();

    updateInfo();

    outputText.textContent = "Enqueued " + value + " at the rear.";

    stepText.textContent = "New element added at the rear (index " + (queue.length - 1) + ").";

    timeComplexity.textContent = "O(1)";
    spaceComplexity.textContent = "O(1)";

    pythonCode.textContent = "q.append(" + value + ")";

    explanationText.textContent =
        "Enqueue adds a new element to the rear of the queue without disturbing the front.";

    valueInput.value = "";

}

enqueueBtn.addEventListener("click", enqueueElement);

/*=========================================
    DEQUEUE
=========================================*/

function dequeueElement() {

    if (isAnimating) return;

    if (queue.length === 0) {
        alert("Queue is Empty");
        return;
    }

    const removedValue = queue[0];
    const blocks = queueContainer.querySelectorAll(".ds-node");
    const targetBlock = blocks[0];

    isAnimating = true;
    dequeueBtn.disabled = true;

    pushHistory();
    outputText.textContent = "Dequeuing " + removedValue + " from the front ...";
    stepText.textContent = "Front element (" + removedValue + ") is removed.";
    explanationText.textContent =
        "Dequeue removes the element at the front, then the next element becomes the new front.";

    const speed = getSpeedFactor();
    const removeMs = 350 / speed;

    animatePopSequence(removedValue, targetBlock, function () {

        queue.shift();

        renderQueue();

        positionCharacterHome();

        updateInfo();

        outputText.textContent = removedValue + " dequeued from the front.";

        stepText.textContent = "Remaining elements keep their order; front pointer moves forward.";

        timeComplexity.textContent = "O(1)";
        spaceComplexity.textContent = "O(1)";

        pythonCode.textContent = "q.popleft()";

        isAnimating = false;
        dequeueBtn.disabled = false;

    });

}

dequeueBtn.addEventListener("click", dequeueElement);

/*=========================================
    PEEK FRONT
=========================================*/

function peekFront() {

    if (isAnimating) return;

    if (queue.length === 0) {
        alert("Queue is Empty");
        return;
    }

    const prevHighlighted = queueContainer.querySelector(".highlight-search");
    if (prevHighlighted) prevHighlighted.classList.remove("highlight-search");

    const blocks = queueContainer.querySelectorAll(".ds-node");
    const targetBlock = blocks[0];

    if (targetBlock) {
        targetBlock.classList.add("highlight-search");
    }

    outputText.textContent = "Front element is " + queue[0] + ".";
    stepText.textContent = "Peek operation completed — front element highlighted.";
    timeComplexity.textContent = "O(1)";
    spaceComplexity.textContent = "O(1)";
    pythonCode.textContent = "q[0]";
    explanationText.textContent =
        "Peek front reads the front value without removing it from the queue.";

}

peekFrontBtn.addEventListener("click", peekFront);

/*=========================================
    PEEK REAR
=========================================*/

function peekRear() {

    if (isAnimating) return;

    if (queue.length === 0) {
        alert("Queue is Empty");
        return;
    }

    const prevHighlighted = queueContainer.querySelector(".highlight-search");
    if (prevHighlighted) prevHighlighted.classList.remove("highlight-search");

    const blocks = queueContainer.querySelectorAll(".ds-node");
    const targetBlock = blocks[blocks.length - 1];

    if (targetBlock) {
        targetBlock.classList.add("highlight-search");
    }

    outputText.textContent = "Rear element is " + queue[queue.length - 1] + ".";
    stepText.textContent = "Peek operation completed — rear element highlighted.";
    timeComplexity.textContent = "O(1)";
    spaceComplexity.textContent = "O(1)";
    pythonCode.textContent = "q[-1]";
    explanationText.textContent =
        "Peek rear reads the rear value without removing it from the queue.";

}

peekRearBtn.addEventListener("click", peekRear);

/*=========================================
    CLEAR
=========================================*/

function clearQueue() {

    if (isAnimating) return;

    if (queue.length) pushHistory();
    queue.length = 0;

    renderQueue();

    positionCharacterHome();

    updateInfo();

    outputText.textContent = "Queue Cleared";

    stepText.textContent = "Removed all elements.";

    pythonCode.textContent = "q.clear()";

    explanationText.textContent =
        "All queue elements have been removed.";

    timeComplexity.textContent = "O(n)";
    spaceComplexity.textContent = "O(1)";

    valueInput.value = "";

}

clearBtn.addEventListener("click", clearQueue);

/*=========================================
    INITIALIZE
=========================================*/

renderQueue();
updateInfo();

/*=========================================
    CHARACTER + DUSTBIN ANIMATION (Stack-style)
=========================================*/

const character = document.getElementById("character");
const dustbin = document.getElementById("dustbin");
const charArea = document.querySelector(".character-area");

function positionCharacterHome() {
    if (!charArea) return;
    const body = document.querySelector(".visualization-body");
    if (!body || !queueContainer) return;
    const bodyRect = body.getBoundingClientRect();
    const contRect = queueContainer.getBoundingClientRect();
    const left = contRect.right - bodyRect.left + 15;
    const bottom = bodyRect.bottom - contRect.bottom + 10;
    charArea.style.left = left + "px";
    charArea.style.bottom = bottom + "px";
    charArea.style.transform = "translateX(0px) scale(1)";
}

window.addEventListener("load", positionCharacterHome);
window.addEventListener("resize", positionCharacterHome);

function moveCharacter() {
    if (!charArea) return;
    charArea.style.transition = ".3s ease";
    charArea.style.transform = "translateX(-15px) scale(1.05)";
    setTimeout(() => {
        charArea.style.transform = "translateX(0px) scale(1)";
    }, 600);
}

function animatePopSequence(value, topBlockEl, done) {

    if (!charArea || !dustbin || !topBlockEl) { done && done(); return; }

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

    stepText.textContent = "Element (" + value + ") jumps out.";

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

                            stepText.textContent = "Operation completed.";
                            charArea.style.transition = "transform " + walkBackMs + "ms ease-in-out";
                            charArea.style.transform = "translateX(0px)";

                            done && done();

                        }, closeMs);

                    }, throwMs + 50);

                }, walkMs + 50);

            }, catchMs + 50);

        }, fallToHandMs + 30);

    }, jumpUpMs + 30);

}

positionCharacterHome();

/*=========================================
    UNDO HISTORY
=========================================*/
const history = [];
function pushHistory(){ history.push(JSON.stringify(queue)); if(history.length>50) history.shift(); }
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
    const restored = diffRestoredValue(prev, queue);
    const apply = () => {
        queue.length = 0; prev.forEach(v=>queue.push(v));
        renderQueue(); positionCharacterHome(); updateInfo();
        outputText.textContent = "Undo applied — " +
            (restored != null ? "retrieved " + restored + " from the bin." : "reverted last operation.");
        stepText.textContent = "Restored the queue to its previous state.";
        pythonCode.textContent = "# undo last operation";
        explanationText.textContent = "Undo restores the queue snapshot from before the last enqueue/dequeue/clear.";
        timeComplexity.textContent="O(n)"; spaceComplexity.textContent="O(n)";
        isAnimating = false;
    };
    if(restored != null && window.DSAAnim){
        isAnimating = true;
        outputText.textContent = "Undoing — retrieving " + restored + " from the dustbin...";
        DSAAnim.animateRetrieveSequence(restored, queueContainer, apply, t => stepText.textContent = t);
    } else { apply(); }
}
document.addEventListener("DOMContentLoaded", ()=>{
    const b=document.getElementById("undoBtn"); if(b) b.addEventListener("click", undoOp);
});