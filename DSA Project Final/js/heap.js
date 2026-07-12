/*=========================================
  HEAP VISUALIZER (Binary Heap Min/Max)
=========================================*/

const svg = document.getElementById("heapSvg");
const arrayContainer = document.getElementById("arrayContainer");
const input = document.getElementById("heapValue");
const heapTypeSel = document.getElementById("heapType");
const speedRange = document.getElementById("speedRange");

const outputText = document.getElementById("outputText");
const stepText = document.getElementById("stepText");
const stateText = document.getElementById("stateText");
const heapSize = document.getElementById("heapSize");
const heapStatus = document.getElementById("heapStatus");
const timeC = document.getElementById("timeComplexity");
const spaceC = document.getElementById("spaceComplexity");
const explain = document.getElementById("explanationText");
const pyCode = document.getElementById("pythonCode");

const SVG_NS = "http://www.w3.org/2000/svg";
let heap = [];
let isAnimating = false;

/* ============ COLORFUL NODE PALETTE ============ */
const NODE_PALETTE = ["#EC4899","#2DD4BF","#3B82F6","#22C55E","#F59E0B","#A855F7"];
function hexToRgb(hex){ const h=hex.replace('#',''); return [parseInt(h.substr(0,2),16),parseInt(h.substr(2,2),16),parseInt(h.substr(4,2),16)]; }
function applyNodeColor(el, idx){
    const col = NODE_PALETTE[idx % NODE_PALETTE.length];
    const [r,g,b] = hexToRgb(col);
    el.style.setProperty("--node-color", col);
    el.style.setProperty("--node-fill", `rgba(${r},${g},${b},0.16)`);
    el.style.setProperty("--node-glow", `rgba(${r},${g},${b},0.65)`);
}

function delay(ms){return new Promise(r=>setTimeout(r,ms));}
function speed(){ return 900 - (parseInt(speedRange.value)*8); }
function setLock(v){
    isAnimating = v;
    document.querySelectorAll(".controls button").forEach(b=>b.disabled=v);
}
function cmp(a,b){ return heapTypeSel.value==="min" ? a<b : a>b; }

function updateInfo(){
    heapSize.textContent = "Size : "+heap.length;
    heapStatus.textContent = "Status : "+(heap.length===0 ? "Empty" : "Active");
}

/* ============ RENDER ============ */
function render(){
    svg.innerHTML = "";
    const defs = document.createElementNS(SVG_NS,"defs");
    defs.innerHTML = `<linearGradient id="hnodeGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#8B5CF6"/>
        <stop offset="100%" stop-color="#6D28D9"/>
    </linearGradient>`;
    svg.appendChild(defs);

    if(heap.length===0){ renderArray(); updateInfo(); return; }

    const width = svg.clientWidth || 800;
    const height = svg.clientHeight || 380;
    const levels = Math.floor(Math.log2(heap.length))+1;
    const stepY = Math.min(80, (height-60)/Math.max(levels,1));

    const positions = [];
    for(let i=0;i<heap.length;i++){
        const level = Math.floor(Math.log2(i+1));
        const nodesInLevel = Math.pow(2, level);
        const posInLevel = i - (nodesInLevel - 1);
        const x = width * (posInLevel + 0.5) / nodesInLevel;
        const y = 40 + level * stepY;
        positions.push({x,y});
    }

    // edges
    for(let i=1;i<heap.length;i++){
        const parent = Math.floor((i-1)/2);
        const p = positions[parent], c = positions[i];
        const line = document.createElementNS(SVG_NS,"line");
        line.setAttribute("x1",p.x); line.setAttribute("y1",p.y);
        line.setAttribute("x2",c.x); line.setAttribute("y2",c.y);
        line.setAttribute("class","heap-edge");
        svg.appendChild(line);
    }

    // nodes
    heap.forEach((v, i)=>{
        const p = positions[i];
        const g = document.createElementNS(SVG_NS,"g");
        g.setAttribute("class","heap-node"+(i===0?" root":""));
        g.setAttribute("data-i", i);
        g.setAttribute("transform",`translate(${p.x},${p.y})`);
        applyNodeColor(g, i);
        const c = document.createElementNS(SVG_NS,"circle");
        c.setAttribute("r",22);
        g.appendChild(c);
        const t = document.createElementNS(SVG_NS,"text");
        t.textContent = v;
        g.appendChild(t);
        svg.appendChild(g);
    });

    renderArray();
    updateInfo();
}

function renderArray(){
    arrayContainer.innerHTML = "";
    heap.forEach((v,i)=>{
        const cell = document.createElement("div");
        cell.className = "array-cell"; cell.dataset.i = i;
        cell.textContent = v;
        arrayContainer.appendChild(cell);
    });
}

function highlight(i, cls){
    svg.querySelector(`.heap-node[data-i="${i}"]`)?.classList.add(cls);
    arrayContainer.querySelector(`.array-cell[data-i="${i}"]`)?.classList.add(cls);
}
function clearHighlights(){
    svg.querySelectorAll(".heap-node").forEach(g=>g.classList.remove("highlight","swap"));
    arrayContainer.querySelectorAll(".array-cell").forEach(c=>c.classList.remove("highlight","swap"));
}

/* ============ HEAP OPS ============ */
async function siftUp(i){
    const steps = [];
    while(i>0){
        const parent = Math.floor((i-1)/2);
        highlight(i,"highlight"); highlight(parent,"highlight");
        stepText.textContent = "Compare index "+i+" ("+heap[i]+") with parent "+parent+" ("+heap[parent]+")";
        await delay(speed());
        if(cmp(heap[i], heap[parent])){
            [heap[i], heap[parent]] = [heap[parent], heap[i]];
            steps.push("Swap "+heap[parent]+" ↔ "+heap[i]);
            render();
            highlight(parent,"swap"); highlight(i,"swap");
            await delay(speed()/2);
            i = parent;
            clearHighlights();
        } else {
            steps.push("Heap property satisfied");
            clearHighlights();
            break;
        }
    }
    return steps;
}

async function siftDown(i){
    const steps = [];
    const n = heap.length;
    while(true){
        const l = 2*i+1, r = 2*i+2;
        let target = i;
        if(l<n && cmp(heap[l], heap[target])) target = l;
        if(r<n && cmp(heap[r], heap[target])) target = r;
        highlight(i,"highlight");
        stepText.textContent = "Check children of "+i;
        await delay(speed());
        if(target !== i){
            [heap[i], heap[target]] = [heap[target], heap[i]];
            steps.push("Swap index "+i+" ↔ "+target);
            render();
            highlight(target,"swap"); highlight(i,"swap");
            await delay(speed()/2);
            i = target;
            clearHighlights();
        } else {
            clearHighlights();
            break;
        }
    }
    return steps;
}

/* ============ BUTTONS ============ */
document.getElementById("insertBtn").onclick = async ()=>{
    if(isAnimating) return;
    const v = parseInt(input.value);
    if(isNaN(v)){ outputText.textContent="Enter a valid number."; return; }
    setLock(true); clearHighlights(); pushHistory();
    heap.push(v); render();
    highlight(heap.length-1,"highlight");
    await delay(speed()/2);
    const steps = await siftUp(heap.length-1);
    outputText.textContent = "Inserted "+v;
    stepText.innerHTML = ("Insert at end, then sift up:<br>"+steps.map(s=>"• "+s).join("<br>"));
    stateText.textContent = "["+heap.join(", ")+"]";
    timeC.textContent="O(log n)"; spaceC.textContent="O(1)";
    explain.textContent = "Insert at the last position and 'sift up' — swap with parent while heap property is violated.";
    pyCode.textContent = "import heapq\nheapq.heappush(heap, v)";
    input.value=""; clearHighlights(); setLock(false);
};

document.getElementById("deleteBtn").onclick = async ()=>{
    if(isAnimating) return;
    if(heap.length===0){ outputText.textContent="Heap is empty."; return; }
    setLock(true); clearHighlights(); pushHistory();
    const rootV = heap[0];
    highlight(0,"swap");
    await delay(speed());
    const rootEl = svg.querySelector('.heap-node[data-i="0"]');
    if (rootEl && window.DSAAnim) {
        await new Promise(resolve=>{
            DSAAnim.animatePopSequence(rootV, rootEl, resolve, (t)=>{ stepText.textContent = t; });
        });
    }
    const last = heap.pop();
    if(heap.length>0){
        heap[0] = last;
        render();
        highlight(0,"highlight");
        await delay(speed()/2);
        await siftDown(0);
    } else render();
    positionHome();
    outputText.textContent = "Extracted root: "+rootV;
    stepText.innerHTML = "• Remove root ("+rootV+")<br>• Move last element to root<br>• Sift down to restore heap";
    stateText.textContent = heap.length ? "["+heap.join(", ")+"]" : "Empty";
    timeC.textContent="O(log n)"; spaceC.textContent="O(1)";
    explain.textContent = "Remove root, move last element to root, then 'sift down' to restore heap.";
    pyCode.textContent = "heapq.heappop(heap)";
    clearHighlights(); setLock(false);
};

document.getElementById("peekBtn").onclick = async ()=>{
    if(isAnimating) return;
    if(heap.length===0){ outputText.textContent="Heap is empty."; return; }
    clearHighlights();
    highlight(0,"highlight");
    outputText.textContent = "Root: "+heap[0];
    stepText.innerHTML = "• Return heap[0] without removal";
    stateText.textContent = "["+heap.join(", ")+"]";
    timeC.textContent="O(1)"; spaceC.textContent="O(1)";
    explain.textContent = "Peek returns the root without modifying the heap.";
    pyCode.textContent = "root = heap[0]";
    await delay(700); clearHighlights();
};

document.getElementById("heapifyBtn").onclick = async ()=>{
    if(isAnimating) return;
    setLock(true); clearHighlights(); pushHistory();
    heap = Array.from({length:7}, ()=>Math.floor(Math.random()*90)+10);
    render();
    stepText.textContent = "Heapifying random array...";
    for(let i=Math.floor(heap.length/2)-1; i>=0; i--){
        await siftDown(i);
    }
    outputText.textContent = "Heapified: ["+heap.join(", ")+"]";
    stepText.innerHTML = "• Build heap by sifting down from last non-leaf<br>• Final: ["+heap.join(", ")+"]";
    stateText.textContent = "["+heap.join(", ")+"]";
    timeC.textContent="O(n)"; spaceC.textContent="O(1)";
    explain.textContent = "Build-heap runs sift-down from the last non-leaf backwards — O(n) total.";
    pyCode.textContent = "import heapq\nheapq.heapify(arr)";
    clearHighlights(); setLock(false);
};

document.getElementById("clearBtn").onclick = ()=>{
    if(isAnimating) return;
    if(heap.length) pushHistory();
    heap = []; render(); positionHome();
    outputText.textContent = "Heap cleared.";
    stepText.textContent = "Waiting for operation...";
    stateText.textContent = "Empty";
};

window.addEventListener("resize", render);
render();

/* ============ UNDO + CHARACTER ============ */
const heapHistory = [];
function pushHistory(){ heapHistory.push(JSON.stringify(heap)); if(heapHistory.length>50) heapHistory.shift(); }

function positionHome(){
    const svg = document.getElementById("heapSvg");
    if (window.DSAAnim) DSAAnim.positionCharacterHome(svg);
}
window.addEventListener("load", positionHome);
window.addEventListener("resize", positionHome);

function diffRestoredHeapValue(prev, curr){
    if(prev.length <= curr.length) return null;
    const c = curr.map(String);
    for(const v of prev){ const i=c.indexOf(String(v)); if(i>=0) c.splice(i,1); else return v; }
    return prev[prev.length-1];
}
async function undoHeap(){
    if(isAnimating) return;
    if(heapHistory.length===0){ outputText.textContent="Nothing to undo."; stepText.textContent="History is empty."; return; }
    const prev = JSON.parse(heapHistory.pop());
    const restored = diffRestoredHeapValue(prev, heap);
    const apply = () => {
        heap = prev;
        render(); positionHome();
        outputText.textContent = "Undo applied — " +
            (restored != null ? "retrieved " + restored + " from the bin." : "reverted last operation.");
        stepText.textContent = "Restored the heap to its previous state.";
        stateText.textContent = heap.length ? "["+heap.join(", ")+"]" : "Empty";
        explain.textContent = "Undo restores the heap snapshot from before the last insert/extract/heapify/clear.";
        timeC.textContent="O(n)"; spaceC.textContent="O(n)";
        isAnimating = false;
    };
    if(restored != null && window.DSAAnim){
        isAnimating = true;
        outputText.textContent = "Undoing — retrieving " + restored + " from the dustbin...";
        const svg = document.getElementById("heapSvg");
        DSAAnim.animateRetrieveSequence(restored, svg, apply, t => stepText.textContent = t);
    } else { apply(); }
}
document.addEventListener("DOMContentLoaded", ()=>{
    const b=document.getElementById("undoBtn"); if(b) b.addEventListener("click", undoHeap);
});
