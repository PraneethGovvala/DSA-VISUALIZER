/*=========================================
    LINKED LIST VISUALIZER
=========================================*/

const list = [];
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

const listContainer = document.getElementById("listContainer");
const valueInput = document.getElementById("listValue");
const indexInput = document.getElementById("listIndex");

const insertHeadBtn = document.getElementById("insertHeadBtn");
const insertTailBtn = document.getElementById("insertTailBtn");
const insertAtBtn = document.getElementById("insertAtBtn");
const deleteBtn = document.getElementById("deleteBtn");
const searchBtn = document.getElementById("searchBtn");
const traverseBtn = document.getElementById("traverseBtn");
const clearBtn = document.getElementById("clearBtn");

const outputText = document.getElementById("outputText");
const stepText = document.getElementById("stepText");
const stateText = document.getElementById("stateText");

const listSize = document.getElementById("listSize");
const listStatus = document.getElementById("listStatus");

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

    listSize.textContent =
        "Size : " + list.length + " / " + MAX_SIZE;

    listStatus.textContent =
        list.length === 0 ? "Status : Empty" : "Status : Active";

    stateText.textContent =
        list.length === 0 ? "Empty" : "HEAD → " + list.join(" → ") + " → NULL";

}

/*=========================================
    RENDER LIST
=========================================*/

function renderList() {

    listContainer.innerHTML = "";

    if (list.length === 0) {

        const hint = document.createElement("div");
        hint.className = "empty-hint";
        hint.textContent = "List is empty — insert a value to begin.";
        listContainer.appendChild(hint);
        return;

    }

    list.forEach((value, index) => {

        const nodeWrap = document.createElement("div");
        nodeWrap.className = "list-node";

        const block = document.createElement("div");
        block.className = "ds-node";
        block.dataset.index = index;
        block.style.animationDelay = (index * 0.05) + "s";
        block.style.setProperty("--accent", blockColors[index % blockColors.length]);

        const valueSpan = document.createElement("span");
        valueSpan.className = "node-value";
        valueSpan.textContent = value;

        block.appendChild(valueSpan);

        if (index === 0) {
            const badge = document.createElement("span");
            badge.className = "block-badge badge-head";
            badge.textContent = "HEAD";
            block.appendChild(badge);
        }

        if (index === list.length - 1) {
            const badge = document.createElement("span");
            badge.className = "block-badge badge-tail";
            badge.textContent = "TAIL";
            block.appendChild(badge);
        }

        nodeWrap.appendChild(block);

        const arrow = document.createElement("span");
        arrow.className = "pointer-arrow";
        arrow.innerHTML = "&#8594;";
        nodeWrap.appendChild(arrow);

        listContainer.appendChild(nodeWrap);

    });

    const nullNode = document.createElement("div");
    nullNode.className = "null-node";
    nullNode.textContent = "NULL";
    listContainer.appendChild(nullNode);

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
        return defaultToEnd ? list.length : null;
    }

    const idx = parseInt(raw, 10);

    if (Number.isNaN(idx)) return NaN;

    return idx;

}

/*=========================================
    INSERT HEAD
=========================================*/

function insertHead() {

    if (isAnimating) return;

    const value = readValue();

    if (value === null) {
        alert("Enter a value");
        return;
    }

    if (list.length >= MAX_SIZE) {
        alert("List is full (max " + MAX_SIZE + ")");
        return;
    }

    pushHistory();
    list.unshift(value);

    renderList();

    moveCharacter();

    positionCharacterHome();

    updateInfo();

    outputText.textContent = value + " inserted at the head.";

    stepText.textContent = "New node created, points to old head, then becomes the new head.";

    timeComplexity.textContent = "O(1)";
    spaceComplexity.textContent = "O(1)";

    pythonCode.textContent =
        "new_node = Node(" + value + ")\nnew_node.next = head\nhead = new_node";

    explanationText.textContent =
        "Insert at head creates a new node pointing to the current head, then updates head to the new node.";

    valueInput.value = "";
    indexInput.value = "";

}

insertHeadBtn.addEventListener("click", insertHead);

/*=========================================
    INSERT TAIL
=========================================*/

function insertTail() {

    if (isAnimating) return;

    const value = readValue();

    if (value === null) {
        alert("Enter a value");
        return;
    }

    if (list.length >= MAX_SIZE) {
        alert("List is full (max " + MAX_SIZE + ")");
        return;
    }

    pushHistory();
    list.push(value);

    renderList();

    moveCharacter();

    positionCharacterHome();

    updateInfo();

    outputText.textContent = value + " inserted at the tail.";

    stepText.textContent = "Traversed to the last node, then linked a new node after it.";

    timeComplexity.textContent = "O(n)";
    spaceComplexity.textContent = "O(1)";

    pythonCode.textContent =
        "new_node = Node(" + value + ")\ncurrent = head\nwhile current.next:\n    current = current.next\ncurrent.next = new_node";

    explanationText.textContent =
        "Insert at tail walks to the last node and links a new node after it, which now points to NULL.";

    valueInput.value = "";
    indexInput.value = "";

}

insertTailBtn.addEventListener("click", insertTail);

/*=========================================
    INSERT AT INDEX
=========================================*/

function insertAtIndex() {

    if (isAnimating) return;

    const value = readValue();

    if (value === null) {
        alert("Enter a value");
        return;
    }

    if (list.length >= MAX_SIZE) {
        alert("List is full (max " + MAX_SIZE + ")");
        return;
    }

    const index = readIndex(true);

    if (Number.isNaN(index) || index < 0 || index > list.length) {
        alert("Enter a valid index between 0 and " + list.length);
        return;
    }

    pushHistory();
    list.splice(index, 0, value);

    renderList();

    moveCharacter();

    positionCharacterHome();

    updateInfo();

    outputText.textContent = value + " inserted at index " + index + ".";

    stepText.textContent = "Traversed to node before index " + index + ", relinked pointers around the new node.";

    timeComplexity.textContent = index === 0 ? "O(1)" : "O(n)";
    spaceComplexity.textContent = "O(1)";

    pythonCode.textContent =
        "new_node = Node(" + value + ")\nnew_node.next = prev.next\nprev.next = new_node";

    explanationText.textContent =
        "Insert at index links the new node between its predecessor and successor by rewiring two pointers.";

    valueInput.value = "";
    indexInput.value = "";

}

insertAtBtn.addEventListener("click", insertAtIndex);

/*=========================================
    DELETE
=========================================*/

function deleteNode() {

    if (isAnimating) return;

    if (list.length === 0) {
        alert("List is Empty");
        return;
    }

    // Prefer VALUE when entered; fall back to index; else delete tail.
    const value = readValue();
    let index;

    if (value !== null) {
        index = list.findIndex(v => String(v) === String(value));
        if (index === -1) {
            alert("Value " + value + " not found in list.");
            return;
        }
    } else {
        index = readIndex(false);
        if (index === null) index = list.length - 1;
        if (Number.isNaN(index) || index < 0 || index >= list.length) {
            alert("Enter a valid index between 0 and " + (list.length - 1));
            return;
        }
    }

    const removedValue = list[index];
    const blocks = listContainer.querySelectorAll(".ds-node");
    const targetBlock = blocks[index];

    isAnimating = true;
    deleteBtn.disabled = true;

    pushHistory();
    outputText.textContent = "Deleting node at index " + index + " (" + removedValue + ") ...";
    stepText.textContent = "Predecessor's next pointer is rewired to skip this node.";
    explanationText.textContent =
        "Delete rewires the previous node's pointer to skip over the removed node, which is then discarded.";

    const speed = getSpeedFactor();
    const removeMs = 350 / speed;

    animatePopSequence(removedValue, targetBlock, function () {

        list.splice(index, 1);

        renderList();

        positionCharacterHome();

        updateInfo();

        outputText.textContent = "Node " + removedValue + " deleted from index " + index + ".";

        stepText.textContent = "Predecessor now points directly to the successor node.";

        timeComplexity.textContent = index === 0 ? "O(1)" : "O(n)";
        spaceComplexity.textContent = "O(1)";

        pythonCode.textContent = "prev.next = prev.next.next";

        isAnimating = false;
        deleteBtn.disabled = false;

        valueInput.value = "";
        indexInput.value = "";

    });

}

deleteBtn.addEventListener("click", deleteNode);

/*=========================================
    DELETE TAIL (REAR)
=========================================*/
function deleteTail(){
    if (isAnimating) return;
    if (list.length === 0) { alert("List is Empty"); return; }
    const index = list.length - 1;
    const removedValue = list[index];
    const blocks = listContainer.querySelectorAll(".ds-node");
    const targetBlock = blocks[index];

    isAnimating = true;
    const btn = document.getElementById("deleteTailBtn");
    if (btn) btn.disabled = true;

    pushHistory();
    outputText.textContent = "Deleting rear node (" + removedValue + ") ...";
    stepText.textContent = "Traverse to the second-last node and set its next to NULL.";
    explanationText.textContent =
        "Delete Tail (Rear) removes the last node. Traverse to the node before tail, then unlink the tail.";

    animatePopSequence(removedValue, targetBlock, function () {
        list.pop();
        renderList();
        positionCharacterHome();
        updateInfo();
        outputText.textContent = "Rear node " + removedValue + " deleted.";
        stepText.textContent = "The previous node is now the new tail (points to NULL).";
        timeComplexity.textContent = "O(n)";
        spaceComplexity.textContent = "O(1)";
        pythonCode.textContent =
            "current = head\nwhile current.next.next:\n    current = current.next\ncurrent.next = None";
        isAnimating = false;
        if (btn) btn.disabled = false;
        valueInput.value = "";
        indexInput.value = "";
    });
}
document.addEventListener("DOMContentLoaded", () => {
    const b = document.getElementById("deleteTailBtn");
    if (b) b.addEventListener("click", deleteTail);
});

/*=========================================
    SEARCH
=========================================*/

function searchNode() {

    if (isAnimating) return;

    if (list.length === 0) {
        alert("List is Empty");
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
    stepText.textContent = "Starting from head, following next pointers.";
    explanationText.textContent =
        "Search walks the list one node at a time via next pointers until a match is found.";
    pythonCode.textContent =
        "current = head\nwhile current:\n    if current.value == " + JSON.stringify(value) + ":\n        return current\n    current = current.next";

    const speed = getSpeedFactor();
    const stepMs = 350 / speed;

    const blocks = listContainer.querySelectorAll(".ds-node");
    let i = 0;
    let foundIndex = -1;

    function step() {

        if (i >= blocks.length) {

            if (foundIndex === -1) {
                outputText.textContent = value + " not found in list.";
                stepText.textContent = "Reached NULL without a match.";
                timeComplexity.textContent = "O(n)";
            }

            isAnimating = false;
            searchBtn.disabled = false;
            return;

        }

        const block = blocks[i];

        stepText.textContent = "Comparing node at index " + i + " (" + list[i] + ") with " + value + ".";

        block.classList.add("highlight-search");

        setTimeout(() => {

            block.classList.remove("highlight-search");

            if (String(list[i]) === String(value)) {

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

searchBtn.addEventListener("click", searchNode);

/*=========================================
    TRAVERSE
=========================================*/

function traverseList() {

    if (isAnimating) return;

    if (list.length === 0) {
        outputText.textContent = "List is Empty";
        return;
    }

    isAnimating = true;
    traverseBtn.disabled = true;

    stepText.textContent = "Following next pointers from head to the last node.";
    explanationText.textContent =
        "Traverse visits every node from head to tail by following next pointers until NULL.";
    pythonCode.textContent = "current = head\nwhile current:\n    print(current.value)\n    current = current.next";
    timeComplexity.textContent = "O(n)";
    spaceComplexity.textContent = "O(1)";

    const speed = getSpeedFactor();
    const stepMs = 300 / speed;

    const blocks = listContainer.querySelectorAll(".ds-node");
    let i = 0;
    let visited = [];

    function step() {

        if (i >= blocks.length) {

            outputText.textContent = "Traversed : " + visited.join(" → ") + " → NULL";
            stepText.textContent = "Traversal complete.";
            isAnimating = false;
            traverseBtn.disabled = false;
            return;

        }

        const block = blocks[i];

        block.classList.add("highlight-search");
        visited.push(list[i]);
        outputText.textContent = "Visiting index " + i + " → " + list[i];

        setTimeout(() => {

            block.classList.remove("highlight-search");
            i++;
            step();

        }, stepMs);

    }

    step();

}

traverseBtn.addEventListener("click", traverseList);

/*=========================================
    CLEAR
=========================================*/

function clearList() {

    if (isAnimating) return;

    if(list.length) pushHistory();
    list.length = 0;

    renderList();

    positionCharacterHome();

    updateInfo();

    outputText.textContent = "List Cleared";

    stepText.textContent = "Removed all nodes.";

    pythonCode.textContent = "head = None";

    explanationText.textContent =
        "All nodes have been removed; head now points to NULL.";

    timeComplexity.textContent = "O(n)";
    spaceComplexity.textContent = "O(1)";

    valueInput.value = "";
    indexInput.value = "";

}

clearBtn.addEventListener("click", clearList);

/*=========================================
    INITIALIZE
=========================================*/

renderList();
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
    if (!body || !listContainer) return;
    const bodyRect = body.getBoundingClientRect();
    const contRect = listContainer.getBoundingClientRect();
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
function pushHistory(){ history.push(JSON.stringify(list)); if(history.length>50) history.shift(); }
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
    const restored = diffRestoredValue(prev, list);
    const apply = () => {
        list.length = 0; prev.forEach(v=>list.push(v));
        renderList(); positionCharacterHome(); updateInfo();
        outputText.textContent = "Undo applied — " +
            (restored != null ? "retrieved " + restored + " from the bin." : "reverted last operation.");
        stepText.textContent = "Restored the linked list to its previous state.";
        pythonCode.textContent = "# undo last operation";
        explanationText.textContent = "Undo restores the linked list snapshot from before the last insert/delete/clear.";
        timeComplexity.textContent="O(n)"; spaceComplexity.textContent="O(n)";
        isAnimating = false;
    };
    if(restored != null && window.DSAAnim){
        isAnimating = true;
        outputText.textContent = "Undoing — retrieving " + restored + " from the dustbin...";
        DSAAnim.animateRetrieveSequence(restored, listContainer, apply, t => stepText.textContent = t);
    } else { apply(); }
}
document.addEventListener("DOMContentLoaded", ()=>{
    const b=document.getElementById("undoBtn"); if(b) b.addEventListener("click", undoOp);
});