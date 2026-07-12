/*=========================================
  GRAPH VISUALIZER (Undirected)
=========================================*/

const svg = document.getElementById("graphSvg");
const nodeInput = document.getElementById("nodeInput");
const edgeInput = document.getElementById("edgeInput");
const speedRange = document.getElementById("speedRange");

const outputText = document.getElementById("outputText");
const stepText = document.getElementById("stepText");
const stateText = document.getElementById("stateText");
const nodeCount = document.getElementById("nodeCount");
const edgeCount = document.getElementById("edgeCount");
const timeC = document.getElementById("timeComplexity");
const spaceC = document.getElementById("spaceComplexity");
const explain = document.getElementById("explanationText");
const pyCode = document.getElementById("pythonCode");

const SVG_NS = "http://www.w3.org/2000/svg";
const adj = new Map();  // id -> Set(neighbors)
const positions = new Map(); // id -> {x,y}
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
function speed(){ return 1200 - (parseInt(speedRange.value)*10); }
function setLock(v){
    isAnimating = v;
    document.querySelectorAll(".controls button").forEach(b=>b.disabled=v);
}

function edgeCountValue(){
    let c=0;
    adj.forEach(s=>c+=s.size);
    return c/2;
}
function updateInfo(){
    nodeCount.textContent = "Nodes : "+adj.size;
    edgeCount.textContent = "Edges : "+edgeCountValue();
}

/* Layout: circle */
function layout(){
    const width = svg.clientWidth || 800;
    const height = svg.clientHeight || 420;
    const cx = width/2, cy = height/2;
    const r = Math.min(width,height)/2 - 60;
    const ids = [...adj.keys()];
    ids.forEach((id, i)=>{
        const a = (i/ids.length)*Math.PI*2 - Math.PI/2;
        positions.set(id, { x: cx + r*Math.cos(a), y: cy + r*Math.sin(a) });
    });
}

function render(){
    layout();
    svg.innerHTML = "";
    const defs = document.createElementNS(SVG_NS,"defs");
    defs.innerHTML = `<linearGradient id="gnodeGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#8B5CF6"/>
        <stop offset="100%" stop-color="#6D28D9"/>
    </linearGradient>`;
    svg.appendChild(defs);

    const drawn = new Set();
    adj.forEach((set, id)=>{
        const p = positions.get(id);
        set.forEach(n=>{
            const key = [id,n].sort().join("|");
            if(drawn.has(key)) return;
            drawn.add(key);
            const q = positions.get(n);
            const line = document.createElementNS(SVG_NS,"line");
            line.setAttribute("x1",p.x); line.setAttribute("y1",p.y);
            line.setAttribute("x2",q.x); line.setAttribute("y2",q.y);
            line.setAttribute("class","graph-edge");
            line.setAttribute("data-a", id); line.setAttribute("data-b", n);
            svg.appendChild(line);
        });
    });

    let colorIdx = 0;
    adj.forEach((_, id)=>{
        const p = positions.get(id);
        const g = document.createElementNS(SVG_NS,"g");
        g.setAttribute("class","graph-node");
        g.setAttribute("data-id", id);
        g.setAttribute("transform",`translate(${p.x},${p.y})`);
        applyNodeColor(g, colorIdx++);
        const c = document.createElementNS(SVG_NS,"circle");
        c.setAttribute("r",26);
        g.appendChild(c);
        const t = document.createElementNS(SVG_NS,"text");
        t.textContent = id;
        g.appendChild(t);
        svg.appendChild(g);
    });
    updateInfo();
}

function highlightNode(id, cls){
    const g = svg.querySelector(`.graph-node[data-id="${CSS.escape(id)}"]`);
    if(g) g.classList.add(cls);
}
function highlightEdge(a,b){
    svg.querySelectorAll(".graph-edge").forEach(e=>{
        const ea=e.getAttribute("data-a"), eb=e.getAttribute("data-b");
        if((ea===a&&eb===b)||(ea===b&&eb===a)) e.classList.add("visited");
    });
}
function clearHighlights(){
    svg.querySelectorAll(".graph-node").forEach(g=>g.classList.remove("current","visited","start"));
    svg.querySelectorAll(".graph-edge").forEach(e=>e.classList.remove("visited"));
}

/* ============ OPERATIONS ============ */
document.getElementById("addNodeBtn").onclick = ()=>{
    if(isAnimating) return;
    const id = nodeInput.value.trim();
    if(!id){ outputText.textContent="Enter a node label."; return; }
    if(adj.has(id)){ outputText.textContent="Node "+id+" already exists."; return; }
    pushHistory();
    adj.set(id, new Set());
    render();
    outputText.textContent = "Added node "+id;
    stepText.innerHTML = "• Created empty adjacency list for "+id;
    timeC.textContent="O(1)"; spaceC.textContent="O(V)";
    explain.textContent = "Adding a node creates a new key in the adjacency map.";
    pyCode.textContent = "graph[node] = []";
    nodeInput.value="";
};

function parseEdge(){
    const raw = edgeInput.value.trim();
    const parts = raw.split(/[-,\s]+/).filter(Boolean);
    if(parts.length!==2) return null;
    return parts;
}

document.getElementById("addEdgeBtn").onclick = ()=>{
    if(isAnimating) return;
    const p = parseEdge();
    if(!p){ outputText.textContent = "Edge format: A-B"; return; }
    const [a,b] = p;
    if(a===b){ outputText.textContent="Self-loops not supported."; return; }
    pushHistory();
    if(!adj.has(a)) adj.set(a, new Set());
    if(!adj.has(b)) adj.set(b, new Set());
    adj.get(a).add(b); adj.get(b).add(a);
    render();
    outputText.textContent = "Added edge "+a+" — "+b;
    stepText.innerHTML = "• Linked "+a+" and "+b;
    timeC.textContent="O(1)"; spaceC.textContent="O(E)";
    explain.textContent = "Undirected edge is added to both nodes' adjacency lists.";
    pyCode.textContent = "graph[a].append(b)\ngraph[b].append(a)";
    edgeInput.value="";
};

document.getElementById("removeEdgeBtn").onclick = async ()=>{
    if(isAnimating) return;
    const p = parseEdge();
    if(!p){ outputText.textContent = "Edge format: A-B"; return; }
    const [a,b] = p;
    if(!adj.get(a)?.has(b)){ outputText.textContent="No edge between "+a+" and "+b; return; }
    pushHistory();
    setLock(true);
    const label = a+"-"+b;
    const edgeEl = svg.querySelector(`.graph-edge[data-a="${CSS.escape(a)}"][data-b="${CSS.escape(b)}"]`) ||
                   svg.querySelector(`.graph-edge[data-a="${CSS.escape(b)}"][data-b="${CSS.escape(a)}"]`);
    if (edgeEl && window.DSAAnim) {
        await new Promise(resolve=>{
            DSAAnim.animatePopSequence(label, edgeEl, ()=>{
                adj.get(a).delete(b); adj.get(b).delete(a);
                render(); positionHome();
                resolve();
            }, (t)=>{ stepText.textContent = t; });
        });
    } else {
        adj.get(a).delete(b); adj.get(b).delete(a);
        render();
    }
    setLock(false);
    outputText.textContent = "Removed edge "+a+" — "+b;
    stepText.innerHTML = "• Unlinked "+a+" and "+b;
    timeC.textContent="O(1)"; spaceC.textContent="O(1)";
    explain.textContent = "Removes each endpoint from the other's neighbor set.";
    edgeInput.value="";
};

async function bfs(start){
    const visited = new Set([start]);
    const order = [];
    const queue = [start];
    highlightNode(start,"start");
    while(queue.length){
        const cur = queue.shift();
        highlightNode(cur,"current");
        order.push(cur);
        stateText.textContent = "["+order.join(", ")+"]";
        stepText.textContent = "Visit "+cur;
        await delay(speed());
        for(const n of adj.get(cur)){
            if(!visited.has(n)){
                visited.add(n);
                highlightEdge(cur, n);
                queue.push(n);
            }
        }
        svg.querySelector(`.graph-node[data-id="${CSS.escape(cur)}"]`)?.classList.remove("current");
        svg.querySelector(`.graph-node[data-id="${CSS.escape(cur)}"]`)?.classList.add("visited");
    }
    return order;
}

async function dfs(start){
    const visited = new Set();
    const order = [];
    highlightNode(start,"start");
    async function go(u, parent){
        if(visited.has(u)) return;
        visited.add(u);
        highlightNode(u,"current");
        if(parent) highlightEdge(parent, u);
        order.push(u);
        stateText.textContent = "["+order.join(", ")+"]";
        stepText.textContent = "Visit "+u;
        await delay(speed());
        svg.querySelector(`.graph-node[data-id="${CSS.escape(u)}"]`)?.classList.remove("current");
        svg.querySelector(`.graph-node[data-id="${CSS.escape(u)}"]`)?.classList.add("visited");
        for(const n of adj.get(u)){
            if(!visited.has(n)) await go(n, u);
        }
    }
    await go(start, null);
    return order;
}

async function runTraversal(kind){
    if(isAnimating) return;
    const start = nodeInput.value.trim() || [...adj.keys()][0];
    if(!start || !adj.has(start)){ outputText.textContent="Enter valid start node."; return; }
    setLock(true); clearHighlights();
    stateText.textContent = "[]";
    const order = kind==="bfs" ? await bfs(start) : await dfs(start);
    outputText.textContent = kind.toUpperCase()+" from "+start+": "+order.join(" → ");
    timeC.textContent="O(V+E)"; spaceC.textContent="O(V)";
    explain.textContent = kind==="bfs"
        ? "BFS explores level by level using a queue."
        : "DFS explores as deep as possible before backtracking (recursion / stack).";
    pyCode.textContent = kind==="bfs"
        ? "from collections import deque\nq = deque([start])\nwhile q:\n    u = q.popleft()\n    ..."
        : "def dfs(u):\n    visited.add(u)\n    for n in graph[u]:\n        if n not in visited: dfs(n)";
    await delay(600); setLock(false);
}
document.getElementById("bfsBtn").onclick = ()=>runTraversal("bfs");
document.getElementById("dfsBtn").onclick = ()=>runTraversal("dfs");

document.getElementById("clearBtn").onclick = ()=>{
    if(isAnimating) return;
    if(adj.size) pushHistory();
    adj.clear(); positions.clear(); render(); positionHome();
    outputText.textContent="Graph cleared.";
    stepText.textContent="Waiting for operation...";
    stateText.textContent="Empty";
};

window.addEventListener("resize", render);
render();

/* ============ UNDO + CHARACTER ============ */
const graphHistory = [];
function serializeGraph(){
    const obj = {};
    adj.forEach((set, id)=>{ obj[id] = [...set]; });
    return obj;
}
function restoreGraph(obj){
    adj.clear();
    Object.keys(obj).forEach(k=>{ adj.set(k, new Set(obj[k])); });
    render(); positionHome();
}
function pushHistory(){ graphHistory.push(JSON.stringify(serializeGraph())); if(graphHistory.length>50) graphHistory.shift(); }

function positionHome(){
    const svg = document.getElementById("graphSvg");
    if (window.DSAAnim) DSAAnim.positionCharacterHome(svg);
}
window.addEventListener("load", positionHome);
window.addEventListener("resize", positionHome);

function diffRestoredGraphNode(prevObj, currObj){
    const prevKeys = Object.keys(prevObj);
    const currSet = new Set(Object.keys(currObj));
    for(const k of prevKeys){ if(!currSet.has(k)) return k; }
    return null;
}
async function undoGraph(){
    if(isAnimating) return;
    if(graphHistory.length===0){ outputText.textContent="Nothing to undo."; stepText.textContent="History is empty."; return; }
    const prev = JSON.parse(graphHistory.pop());
    const currObj = serializeGraph();
    const restored = diffRestoredGraphNode(prev, currObj);
    const apply = () => {
        restoreGraph(prev);
        outputText.textContent = "Undo applied — " +
            (restored != null ? "retrieved " + restored + " from the bin." : "reverted last operation.");
        stepText.textContent = "Restored the graph to its previous state.";
        explain.textContent = "Undo restores the graph snapshot from before the last add/remove/clear.";
        timeC.textContent="O(V+E)"; spaceC.textContent="O(V+E)";
        isAnimating = false;
    };
    if(restored != null && window.DSAAnim){
        isAnimating = true;
        outputText.textContent = "Undoing — retrieving " + restored + " from the dustbin...";
        const svg = document.getElementById("graphSvg");
        DSAAnim.animateRetrieveSequence(restored, svg, apply, t => stepText.textContent = t);
    } else { apply(); }
}
document.addEventListener("DOMContentLoaded", ()=>{
    const b=document.getElementById("undoBtn"); if(b) b.addEventListener("click", undoGraph);
});
