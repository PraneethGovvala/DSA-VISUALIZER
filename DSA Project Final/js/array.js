/*=========================================
    ARRAY VISUALIZER
=========================================*/

const array = [];
const MAX_SIZE = 10;


/*=========================================
    DOM ELEMENTS
=========================================*/

const arrayContainer = document.getElementById("arrayContainer");
const arrowsRow = document.getElementById("arrowsRow");
const valueInput = document.getElementById("arrayValue");
const indexInput = document.getElementById("arrayIndex");

const insertBtn = document.getElementById("insertBtn");
const deleteBtn = document.getElementById("deleteBtn");
const updateBtn = document.getElementById("updateBtn");
const searchBtn = document.getElementById("searchBtn");
const traverseBtn = document.getElementById("traverseBtn");
const clearBtn = document.getElementById("clearBtn");

const outputText = document.getElementById("outputText");
const stepText = document.getElementById("stepText");
const stateText = document.getElementById("stateText");

const arraySize = document.getElementById("arraySize");
const arrayStatus = document.getElementById("arrayStatus");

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

    arraySize.textContent =
        "Size : " + array.length + " / " + MAX_SIZE;

    arrayStatus.textContent =
        array.length === 0 ? "Status : Empty" : "Status : Active";

    stateText.textContent =
        array.length === 0 ? "Empty" : "[ " + array.join(", ") + " ]";

}

/*=========================================
    COLOR PALETTE (per index)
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

/*=========================================
    RENDER ARRAY
=========================================*/

function renderArray() {

    arrayContainer.innerHTML = "";
    arrowsRow.innerHTML = "";

    if (array.length === 0) {

        const hint = document.createElement("div");
        hint.className = "empty-hint";
        hint.textContent = "Array is empty — insert a value to begin.";
        arrayContainer.appendChild(hint);
        return;

    }

    array.forEach((value, index) => {

        const arrow = document.createElement("div");
        arrow.className = "arrow-down";
        arrow.innerHTML = "&#8595;";
        arrowsRow.appendChild(arrow);

        const item = document.createElement("div");
        item.className = "array-item";

        const block = document.createElement("div");
        block.className = "array-block";
        block.dataset.index = index;
        block.style.animationDelay = (index * 0.04) + "s";
        block.style.setProperty("--accent", blockColors[index % blockColors.length]);

        const valueSpan = document.createElement("span");
        valueSpan.className = "block-value";
        valueSpan.textContent = value;

        block.appendChild(valueSpan);

        const indexSpan = document.createElement("div");
        indexSpan.className = "block-index";
        indexSpan.textContent = "[" + index + "]";

        item.appendChild(block);
        item.appendChild(indexSpan);

        arrayContainer.appendChild(item);

    });

}
/*=========================================
    VALIDATION HELPERS
=========================================*/

function readValue() {
    const v = valueInput.value.trim();
    return v === "" ? null : v;
}

function readIndex(defaultToEnd) {

    const raw = indexInput.value.trim();

    if (raw === "") {
        return defaultToEnd ? array.length : null;
    }

    const idx = parseInt(raw, 10);

    if (Number.isNaN(idx)) return NaN;

    return idx;

}

/*=========================================
    INSERT
=========================================*/

function insertElement() {

    if (isAnimating) return;

    const value = readValue();

    if (value === null) {
        alert("Enter a value");
        return;
    }

    if (array.length >= MAX_SIZE) {
        alert("Array is full (max " + MAX_SIZE + ")");
        return;
    }

    let index = readIndex(true);

    if (Number.isNaN(index) || index < 0 || index > array.length) {
        alert("Enter a valid index between 0 and " + array.length);
        return;
    }

    pushHistory();
    array.splice(index, 0, value);

    renderArray();

    moveCharacter();

    positionCharacterHome();

    updateInfo();

    outputText.textContent = value + " inserted at index " + index + ".";

    stepText.textContent = index === array.length - 1
        ? "Appended " + value + " at the end (index " + index + ")."
        : "Shifted elements right from index " + index + ", then inserted " + value + ".";

    timeComplexity.textContent = index === array.length - 1 ? "O(1)" : "O(n)";
    spaceComplexity.textContent = "O(1)";

    pythonCode.textContent =
        index === array.length - 1
            ? "arr.append(" + value + ")"
            : "arr.insert(" + index + ", " + value + ")";

    explanationText.textContent =
        "Insert places a new element at the given index, shifting later elements one position to the right.";

    valueInput.value = "";
    indexInput.value = "";

}

insertBtn.addEventListener("click", insertElement);

/*=========================================
    DELETE
=========================================*/

function deleteElement() {

    if (isAnimating) return;

    if (array.length === 0) {
        alert("Array is Empty");
        return;
    }

    let index = readIndex(false);

    if (index === null) {
        index = array.length - 1;
    }

    if (Number.isNaN(index) || index < 0 || index >= array.length) {
        alert("Enter a valid index between 0 and " + (array.length - 1));
        return;
    }

    const removedValue = array[index];
    const blocks = arrayContainer.querySelectorAll(".array-block");
    const targetBlock = blocks[index];

    isAnimating = true;
    deleteBtn.disabled = true;

    pushHistory();
    outputText.textContent = "Deleting " + removedValue + " at index " + index + " ...";
    stepText.textContent = "Element at index " + index + " (" + removedValue + ") is removed.";
    explanationText.textContent =
        "Delete removes the element at the given index, then shifts later elements one position to the left.";

    const speed = getSpeedFactor();
    const removeMs = 350 / speed;

    animatePopSequence(removedValue, targetBlock, function () {

        array.splice(index, 1);

        renderArray();

        positionCharacterHome();

        updateInfo();

        outputText.textContent = removedValue + " deleted from index " + index + ".";

        stepText.textContent = "Remaining elements shifted left to fill the gap.";

        timeComplexity.textContent = index === array.length ? "O(1)" : "O(n)";
        spaceComplexity.textContent = "O(1)";

        pythonCode.textContent = "arr.pop(" + index + ")";

        isAnimating = false;
        deleteBtn.disabled = false;

        indexInput.value = "";

    });

}

deleteBtn.addEventListener("click", deleteElement);

/*=========================================
    UPDATE
=========================================*/

function updateElement() {

    if (isAnimating) return;

    if (array.length === 0) {
        alert("Array is Empty");
        return;
    }

    const value = readValue();
    const index = readIndex(false);

    if (value === null) {
        alert("Enter a value");
        return;
    }

    if (index === null || Number.isNaN(index) || index < 0 || index >= array.length) {
        alert("Enter a valid index between 0 and " + (array.length - 1));
        return;
    }

    pushHistory();
    const oldValue = array[index];
    array[index] = value;

    renderArray();

    updateInfo();

    const blocks = arrayContainer.querySelectorAll(".array-block");
    const targetBlock = blocks[index];

    if (targetBlock) {
        targetBlock.classList.add("updated");
    }

    outputText.textContent = "Index " + index + " updated: " + oldValue + " → " + value + ".";

    stepText.textContent = "Value at index " + index + " overwritten in place.";

    timeComplexity.textContent = "O(1)";
    spaceComplexity.textContent = "O(1)";

    pythonCode.textContent = "arr[" + index + "] = " + value;

    explanationText.textContent =
        "Update overwrites the value at a known index directly, without moving any other elements.";

    valueInput.value = "";
    indexInput.value = "";

}

updateBtn.addEventListener("click", updateElement);

/*=========================================
    SEARCH
=========================================*/

function searchElement() {

    if (isAnimating) return;

    if (array.length === 0) {
        alert("Array is Empty");
        return;
    }

    const value = readValue();

    if (value === null) {
        alert("Enter a value to search");
        return;
    }

    isAnimating = true;
    searchBtn.disabled = true;

    outputText.textContent = "Searching for " + value + " ...";
    stepText.textContent = "Scanning array from index 0.";
    explanationText.textContent =
        "Search checks each element one by one from the start until a match is found.";
    pythonCode.textContent =
        "for i, v in enumerate(arr):\n    if v == " + JSON.stringify(value) + ":\n        return i";

    const speed = getSpeedFactor();
    const stepMs = 350 / speed;

    const blocks = arrayContainer.querySelectorAll(".array-block");
    let i = 0;
    let foundIndex = -1;

    function step() {

        if (i >= blocks.length) {

            if (foundIndex === -1) {
                outputText.textContent = value + " not found in array.";
                stepText.textContent = "Reached end of array without a match.";
                timeComplexity.textContent = "O(n)";
            }

            isAnimating = false;
            searchBtn.disabled = false;
            return;

        }

        const block = blocks[i];

        stepText.textContent = "Comparing index " + i + " (" + array[i] + ") with " + value + ".";

        block.classList.add("highlight-search");

        setTimeout(() => {

            block.classList.remove("highlight-search");

            if (String(array[i]) === String(value)) {

                foundIndex = i;
                block.classList.add("found");

                outputText.textContent = value + " found at index " + i + ".";
                stepText.textContent = "Match found — search stops here.";
                timeComplexity.textContent = "O(" + (i + 1) + ")";
                spaceComplexity.textContent = "O(1)";

                isAnimating = false;
                searchBtn.disabled = false;
                return;

            }

            i++;
            step();

        }, stepMs);

    }

    step();

    valueInput.value = "";

}

searchBtn.addEventListener("click", searchElement);

/*=========================================
    TRAVERSE
=========================================*/

function traverseArray() {

    if (isAnimating) return;

    if (array.length === 0) {
        outputText.textContent = "Array is Empty";
        return;
    }

    isAnimating = true;
    traverseBtn.disabled = true;

    stepText.textContent = "Visiting each element from index 0 to " + (array.length - 1) + ".";
    explanationText.textContent =
        "Traverse visits every element from the first index to the last, in order.";
    pythonCode.textContent = "for v in arr:\n    print(v)";
    timeComplexity.textContent = "O(n)";
    spaceComplexity.textContent = "O(1)";

    const speed = getSpeedFactor();
    const stepMs = 300 / speed;

    const blocks = arrayContainer.querySelectorAll(".array-block");
    let i = 0;
    let visited = [];

    function step() {

        if (i >= blocks.length) {

            outputText.textContent = "Traversed : " + visited.join(" → ");
            stepText.textContent = "Traversal complete.";
            isAnimating = false;
            traverseBtn.disabled = false;
            return;

        }

        const block = blocks[i];

        block.classList.add("highlight-search");
        visited.push(array[i]);
        outputText.textContent = "Visiting index " + i + " → " + array[i];

        setTimeout(() => {

            block.classList.remove("highlight-search");
            i++;
            step();

        }, stepMs);

    }

    step();

}

traverseBtn.addEventListener("click", traverseArray);

/*=========================================
    CLEAR
=========================================*/

function clearArray() {

    if (isAnimating) return;

    if (array.length) pushHistory();
    array.length = 0;

    renderArray();

    positionCharacterHome();

    updateInfo();

    outputText.textContent = "Array Cleared";

    stepText.textContent = "Removed all elements.";

    pythonCode.textContent = "arr.clear()";

    explanationText.textContent =
        "All array elements have been removed.";

    timeComplexity.textContent = "O(n)";
    spaceComplexity.textContent = "O(1)";

    valueInput.value = "";
    indexInput.value = "";

}

clearBtn.addEventListener("click", clearArray);

/*=========================================
    INITIALIZE
=========================================*/

renderArray();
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
    if (!body || !arrayContainer) return;
    const bodyRect = body.getBoundingClientRect();
    const contRect = arrayContainer.getBoundingClientRect();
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
function pushHistory() {
    history.push(JSON.stringify(array));
    if (history.length > 50) history.shift();
}
function undoOp() {
    if (isAnimating) return;
    if (history.length === 0) {
        outputText.textContent = "Nothing to undo.";
        stepText.textContent = "History is empty.";
        return;
    }
    const prev = JSON.parse(history.pop());
    const restored = diffRestoredValue(prev, array);

    const apply = () => {
        array.length = 0;
        prev.forEach(v => array.push(v));
        renderArray();
        positionCharacterHome();
        updateInfo();
        outputText.textContent = "Undo applied — retrieved " +
            (restored != null ? restored + " from the bin." : "previous state.");
        stepText.textContent = "Restored the array to its previous state.";
        pythonCode.textContent = "# undo last operation";
        explanationText.textContent =
            "Undo restores the array snapshot captured just before the last mutating operation.";
        timeComplexity.textContent = "O(n)";
        spaceComplexity.textContent = "O(n)";
        isAnimating = false;
    };

    if (restored != null && window.DSAAnim) {
        isAnimating = true;
        outputText.textContent = "Undoing — retrieving " + restored + " from the dustbin...";
        DSAAnim.animateRetrieveSequence(restored, arrayContainer,
            apply, t => stepText.textContent = t);
    } else {
        apply();
    }
}

function diffRestoredValue(prev, curr) {
    if (prev.length <= curr.length) return null;
    const c = curr.map(String);
    for (const v of prev) {
        const i = c.indexOf(String(v));
        if (i >= 0) c.splice(i, 1);
        else return v;
    }
    return prev[prev.length - 1];
}
document.addEventListener("DOMContentLoaded", () => {
    const btn = document.getElementById("undoBtn");
    if (btn) btn.addEventListener("click", undoOp);
});