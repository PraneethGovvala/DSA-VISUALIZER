/*=========================================
  TREE VISUALIZER (Binary Search Tree)
=========================================*/

const svg = document.getElementById("treeSvg");
const input = document.getElementById("treeValue");
const speedRange = document.getElementById("speedRange");

const outputText = document.getElementById("outputText");
const stepText = document.getElementById("stepText");
const stateText = document.getElementById("stateText");
const treeSize = document.getElementById("treeSize");
const treeStatus = document.getElementById("treeStatus");
const timeC = document.getElementById("timeComplexity");
const spaceC = document.getElementById("spaceComplexity");
const explain = document.getElementById("explanationText");
const pyCode = document.getElementById("pythonCode");

const SVG_NS = "http://www.w3.org/2000/svg";
let root = null;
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

/* ============ HELPERS ============ */
function delay(ms){return new Promise(r=>setTimeout(r,ms));}
function speed(){ return 1100 - (parseInt(speedRange.value) * 10); }

function setLock(v){
    isAnimating = v;
    document.querySelectorAll(".controls button").forEach(b=>b.disabled=v);
}

function countNodes(n){ return n?1+countNodes(n.left)+countNodes(n.right):0; }

function updateInfo(){
    const c = countNodes(root);
    treeSize.textContent = "Nodes : "+c;
    treeStatus.textContent = "Status : "+(c===0?"Empty":"Active");
}

/* ============ BST OPERATIONS ============ */
class Node{ constructor(v){ this.v=v; this.left=null; this.right=null; } }

function insertBST(node, v){
    if(!node) return new Node(v);
    if(v < node.v) node.left = insertBST(node.left, v);
    else if(v > node.v) node.right = insertBST(node.right, v);
    return node;
}

function minValueNode(n){ while(n.left) n = n.left; return n; }

function deleteBST(node, v){
    if(!node) return null;
    if(v < node.v) node.left = deleteBST(node.left, v);
    else if(v > node.v) node.right = deleteBST(node.right, v);
    else{
        if(!node.left) return node.right;
        if(!node.right) return node.left;
        const succ = minValueNode(node.right);
        node.v = succ.v;
        node.right = deleteBST(node.right, succ.v);
    }
    return node;
}

/* ============ LAYOUT + RENDER ============ */
function treeDepth(n){ return n ? 1 + Math.max(treeDepth(n.left), treeDepth(n.right)) : 0; }

function computeLayout(){
    const positions = new Map();
    const width = svg.clientWidth || 800;
    const height = svg.clientHeight || 420;
    const pad = 40;

    const maxDepth = Math.max(treeDepth(root) - 1, 1);
    const stepY = (height - 80) / maxDepth;

    // Recursive bisection: each node sits at the midpoint of its horizontal
    // slot; left subtree takes the left half, right subtree the right half.
    // This guarantees visible branching even for skewed BSTs.
    (function assign(n, depth, xMin, xMax){
        if(!n) return;
        const x = (xMin + xMax) / 2;
        positions.set(n, { x, y: pad + depth * stepY });
        assign(n.left,  depth + 1, xMin, x);
        assign(n.right, depth + 1, x,    xMax);
    })(root, 0, 80, width - pad);



    return positions;
}

function render(){
    svg.innerHTML = "";
    // gradient + arrowhead marker defs
    const defs = document.createElementNS(SVG_NS,"defs");
    defs.innerHTML = `
        <linearGradient id="nodeGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#8B5CF6"/>
            <stop offset="100%" stop-color="#6D28D9"/>
        </linearGradient>
        <marker id="treeArrow" viewBox="0 0 10 10" refX="9" refY="5"
                markerWidth="5" markerHeight="5" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 z" fill="#B8A6F5" opacity="0.7"/>
        </marker>`;
    svg.appendChild(defs);

    if(!root){ updateInfo(); return; }

    const pos = computeLayout();
    const R = 22; // node radius

    // Root pointer box (top-left) with arrow into the root node
    const rp = pos.get(root);
    const boxX = 12, boxY = Math.max(rp.y - 14, 12), boxW = 46, boxH = 28;
    const ptrG = document.createElementNS(SVG_NS,"g");
    ptrG.setAttribute("class","tree-root-ptr");
    ptrG.innerHTML = `
        <rect x="${boxX}" y="${boxY}" width="${boxW}" height="${boxH}"
              rx="4" fill="#EDE9FE" stroke="#7C3AED" stroke-width="2"/>
        <text x="${boxX + boxW/2}" y="${boxY + boxH/2 + 4}"
              text-anchor="middle" font-size="12" font-weight="700"
              fill="#4C1D95">root</text>
        <circle cx="${boxX + boxW - 10}" cy="${boxY + boxH/2}" r="3" fill="#4C1D95"/>`;
    svg.appendChild(ptrG);

    // Arrow from root pointer to the root node (stops at node edge)
    const startX = boxX + boxW;
    const startY = boxY + boxH/2;
    const dx = rp.x - startX, dy = rp.y - startY;
    const len = Math.hypot(dx, dy) || 1;
    const endX = rp.x - (dx/len)*R;
    const endY = rp.y - (dy/len)*R;
    const ptrLine = document.createElementNS(SVG_NS,"line");
    ptrLine.setAttribute("x1",startX); ptrLine.setAttribute("y1",startY);
    ptrLine.setAttribute("x2",endX);   ptrLine.setAttribute("y2",endY);
    ptrLine.setAttribute("class","tree-edge");
    ptrLine.setAttribute("marker-end","url(#treeArrow)");
    svg.appendChild(ptrLine);

    // Edges (parent -> child), shortened to stop at child circle edge
    (function drawEdges(n){
        if(!n) return;
        const p = pos.get(n);
        [n.left, n.right].forEach(c=>{
            if(!c) return;
            const cp = pos.get(c);
            const ex = cp.x - p.x, ey = cp.y - p.y;
            const L = Math.hypot(ex, ey) || 1;
            const x1 = p.x  + (ex/L)*R;
            const y1 = p.y  + (ey/L)*R;
            const x2 = cp.x - (ex/L)*R;
            const y2 = cp.y - (ey/L)*R;
            const line = document.createElementNS(SVG_NS,"line");
            line.setAttribute("x1",x1); line.setAttribute("y1",y1);
            line.setAttribute("x2",x2); line.setAttribute("y2",y2);
            line.setAttribute("class","tree-edge");
            line.setAttribute("marker-end","url(#treeArrow)");
            svg.appendChild(line);
            drawEdges(c);
        });
    })(root);

    // Nodes
    let colorIdx = 0;
    pos.forEach((p, n)=>{
        const g = document.createElementNS(SVG_NS,"g");
        g.setAttribute("class","tree-node");
        g.setAttribute("data-v", n.v);
        g.setAttribute("transform",`translate(${p.x},${p.y})`);
        applyNodeColor(g, colorIdx++);

        const c = document.createElementNS(SVG_NS,"circle");
        c.setAttribute("r",R);
        g.appendChild(c);

        const t = document.createElementNS(SVG_NS,"text");
        t.textContent = n.v;
        g.appendChild(t);

        svg.appendChild(g);
    });
    updateInfo();
}


function highlight(v, cls){
    const g = svg.querySelector(`.tree-node[data-v="${v}"]`);
    if(g) g.classList.add(cls);
}
function clearHighlights(){
    svg.querySelectorAll(".tree-node").forEach(g=>{
        g.classList.remove("highlight","visited","found");
    });
}

/* ============ ANIMATED OPERATIONS ============ */
async function animatedInsert(v){
    if(!root){ root = new Node(v); render(); return ["Created root "+v]; }
    const steps = [];
    let cur = root;
    while(true){
        highlight(cur.v,"highlight");
        steps.push("Visit "+cur.v);
        stepText.textContent = "Visiting "+cur.v;
        await delay(speed());
        if(v < cur.v){
            if(!cur.left){ cur.left = new Node(v); break; }
            cur = cur.left;
        } else if(v > cur.v){
            if(!cur.right){ cur.right = new Node(v); break; }
            cur = cur.right;
        } else { steps.push("Duplicate "+v+" ignored"); break; }
    }
    render();
    return steps;
}

async function animatedSearch(v){
    const steps = [];
    let cur = root;
    while(cur){
        highlight(cur.v,"highlight");
        steps.push("Compare with "+cur.v);
        stepText.textContent = "Comparing "+v+" with "+cur.v;
        await delay(speed());
        if(v === cur.v){
            svg.querySelector(`.tree-node[data-v="${cur.v}"]`)?.classList.add("found");
            steps.push("Found "+v);
            return {found:true, steps};
        }
        cur = v < cur.v ? cur.left : cur.right;
    }
    steps.push("Not found");
    return {found:false, steps};
}

async function animatedInorder(){
    const res = [];
    async function go(n){
        if(!n) return;
        await go(n.left);
        highlight(n.v,"visited");
        res.push(n.v);
        stateText.textContent = "["+res.join(", ")+"]";
        await delay(speed()/2);
        await go(n.right);
    }
    await go(root);
    return res;
}
async function animatedPreorder(){
    const res = [];
    async function go(n){
        if(!n) return;
        highlight(n.v,"visited"); res.push(n.v);
        stateText.textContent = "["+res.join(", ")+"]";
        await delay(speed()/2);
        await go(n.left); await go(n.right);
    }
    await go(root);
    return res;
}
async function animatedPostorder(){
    const res = [];
    async function go(n){
        if(!n) return;
        await go(n.left); await go(n.right);
        highlight(n.v,"visited"); res.push(n.v);
        stateText.textContent = "["+res.join(", ")+"]";
        await delay(speed()/2);
    }
    await go(root);
    return res;
}


async function animatedLevelorder(){
    const res = [];
    if(!root) return res;
    const q = [root];
    while(q.length){
        const n = q.shift();
        highlight(n.v,"visited");
        res.push(n.v);
        stateText.textContent = "["+res.join(", ")+"]";
        await delay(speed()/2);
        if(n.left) q.push(n.left);
        if(n.right) q.push(n.right);
    }
    return res;
}

/* ============ BUTTONS ============ */
document.getElementById("insertBtn").onclick = async ()=>{
    if(isAnimating) return;
    const values = input.value.split(",").map(s=>parseInt(s.trim())).filter(n=>!isNaN(n));
    if(values.length===0){ outputText.textContent = "Enter valid number(s), separated by commas."; return; }
    setLock(true); clearHighlights(); pushHistory();
    if(window.DSAAnim) DSAAnim.moveCharacter();
    const allSteps = [];
    for(const v of values){
        const steps = await animatedInsert(v);
        allSteps.push("Insert "+v+":");
        steps.forEach(s=>allSteps.push("  "+s));
    }
    outputText.textContent = "Inserted "+values.join(", ");
    stepText.innerHTML = allSteps.map(s=>"• "+s).join("<br>");
    timeC.textContent="O(log n) avg / O(n) worst"; spaceC.textContent="O(1)";
    explain.textContent = "Insert traverses down comparing with each node; smaller goes left, larger goes right.";
    pyCode.textContent = "def insert(root, v):\n    if not root: return Node(v)\n    if v<root.v: root.left=insert(root.left,v)\n    else: root.right=insert(root.right,v)\n    return root";
    input.value="";
    await delay(500); clearHighlights(); setLock(false);
};

document.getElementById("deleteBtn").onclick = async ()=>{
    if(isAnimating) return;
    const values = input.value.split(",").map(s=>parseInt(s.trim())).filter(n=>!isNaN(n));
    if(values.length===0){ outputText.textContent = "Enter valid number(s), separated by commas."; return; }
    setLock(true); clearHighlights();
    const allSteps = [];
    const deleted = [], missing = [];
    for(const v of values){
        clearHighlights();
        const res = await animatedSearch(v);
        allSteps.push("Delete "+v+":");
        res.steps.forEach(s=>allSteps.push("  "+s));
        if(!res.found){
            missing.push(v);
            allSteps.push("  Not found — skipped");
            continue;
        }
        pushHistory();
        const targetEl = svg.querySelector(`.tree-node[data-v="${v}"]`);
        if (targetEl && window.DSAAnim) {
            await new Promise(resolve=>{
                DSAAnim.animatePopSequence(v, targetEl, ()=>{
                    root = deleteBST(root, v);
                    render(); positionHome();
                    resolve();
                }, (t)=>{ stepText.textContent = t; });
            });
        } else {
            root = deleteBST(root, v);
            render();
        }
        deleted.push(v);
        allSteps.push("  Removed "+v);
    }
    let msg = "";
    if(deleted.length) msg += "Deleted "+deleted.join(", ");
    if(missing.length) msg += (msg?" | ":"")+"Not found: "+missing.join(", ");
    outputText.textContent = msg || "Nothing to delete.";
    stepText.innerHTML = allSteps.map(s=>"• "+s).join("<br>");
    timeC.textContent="O(log n) avg / O(n) worst"; spaceC.textContent="O(1)";
    explain.textContent = "Delete: find node, then remove — replace with inorder successor if two children.";
    pyCode.textContent = "def delete(root, v):\n    # standard BST delete\n    ...";
    input.value="";
    await delay(600); clearHighlights(); setLock(false);
};

document.getElementById("searchBtn").onclick = async ()=>{
    if(isAnimating) return;
    const values = input.value.split(",").map(s=>parseInt(s.trim())).filter(n=>!isNaN(n));
    if(values.length===0){ outputText.textContent = "Enter valid number(s), separated by commas."; return; }
    setLock(true); clearHighlights();
    if(window.DSAAnim) DSAAnim.moveCharacter();
    const allSteps = [];
    const found = [], notFound = [];
    for(const v of values){
        clearHighlights();
        const res = await animatedSearch(v);
        allSteps.push("Search "+v+":");
        res.steps.forEach(s=>allSteps.push("  "+s));
        (res.found?found:notFound).push(v);
    }
    let msg = "";
    if(found.length) msg += "Found "+found.join(", ");
    if(notFound.length) msg += (msg?" | ":"")+"Not present: "+notFound.join(", ");
    outputText.textContent = msg;
    stepText.innerHTML = allSteps.map(s=>"• "+s).join("<br>");
    timeC.textContent="O(log n) avg"; spaceC.textContent="O(1)";
    explain.textContent = "Search compares target with each node and moves left or right until found.";
    pyCode.textContent = "def search(root, v):\n    if not root or root.v==v: return root\n    return search(root.left,v) if v<root.v else search(root.right,v)";
    input.value="";
    await delay(700); clearHighlights(); setLock(false);
};

async function runTrav(kind){
    if(isAnimating) return;
    if(!root){ outputText.textContent="Tree is empty."; return; }
    setLock(true); clearHighlights();
    if(window.DSAAnim) DSAAnim.moveCharacter();
    stateText.textContent = "[]";
    let res;
    if(kind==="in") res = await animatedInorder();
    else if(kind==="pre") res = await animatedPreorder();
    else if(kind==="post") res = await animatedPostorder();
    else res = await animatedLevelorder();
    const label = kind==="level" ? "Level Order" : kind.toUpperCase()+"order";
    outputText.textContent = label+": "+res.join(", ");
    stepText.innerHTML = "• Visited "+res.length+" nodes<br>• Order: "+res.join(" → ");
    timeC.textContent="O(n)"; spaceC.textContent = kind==="level" ? "O(w)" : "O(h)";
    pyCode.textContent = kind==="in" ? "def inorder(r):\n    if r:\n        inorder(r.left)\n        print(r.v)\n        inorder(r.right)"
        : kind==="pre" ? "def preorder(r):\n    if r:\n        print(r.v)\n        preorder(r.left)\n        preorder(r.right)"
        : kind==="post" ? "def postorder(r):\n    if r:\n        postorder(r.left)\n        postorder(r.right)\n        print(r.v)"
        : "from collections import deque\ndef level_order(r):\n    if not r: return\n    q = deque([r])\n    while q:\n        n = q.popleft()\n        print(n.v)\n        if n.left: q.append(n.left)\n        if n.right: q.append(n.right)";
    explain.textContent = kind==="in" ? "Inorder: Left → Node → Right (sorted for BST)"
        : kind==="pre" ? "Preorder: Node → Left → Right"
        : kind==="post" ? "Postorder: Left → Right → Node"
        : "Level Order: BFS — visit nodes level-by-level using a queue.";
    await delay(500); clearHighlights(); setLock(false);
}

async function buildSkewed(direction){
    if(isAnimating) return;
    const values = input.value.split(",").map(s=>parseInt(s.trim())).filter(n=>!isNaN(n));
    if(values.length===0){ outputText.textContent = "Enter value(s) separated by commas to build a skewed tree."; return; }
    setLock(true); clearHighlights(); pushHistory();
    if(window.DSAAnim) DSAAnim.moveCharacter();
    root = null;
    const steps = [];
    for(const v of values){
        const node = new Node(v);
        if(!root){
            root = node;
            steps.push("Root = "+v);
        } else {
            let cur = root;
            if(direction==="right"){
                while(cur.right) cur = cur.right;
                cur.right = node;
                steps.push("Attach "+v+" as right child of "+cur.v);
            } else {
                while(cur.left) cur = cur.left;
                cur.left = node;
                steps.push("Attach "+v+" as left child of "+cur.v);
            }
        }
        render();
        highlight(v,"highlight");
        stepText.textContent = steps[steps.length-1];
        await delay(speed());
    }
    clearHighlights();
    const label = direction==="right" ? "Full Right Skewed" : "Full Left Skewed";
    outputText.textContent = label+" tree built: "+values.join(", ");
    stepText.innerHTML = steps.map(s=>"• "+s).join("<br>");
    timeC.textContent="O(n)"; spaceC.textContent="O(n)";
    explain.textContent = direction==="right"
        ? "Full Right Skewed: every new node is attached as the right child of the previous node, forming a chain leaning right."
        : "Full Left Skewed: every new node is attached as the left child of the previous node, forming a chain leaning left.";
    pyCode.textContent = direction==="right"
        ? "def right_skew(values):\n    root = Node(values[0])\n    cur = root\n    for v in values[1:]:\n        cur.right = Node(v)\n        cur = cur.right\n    return root"
        : "def left_skew(values):\n    root = Node(values[0])\n    cur = root\n    for v in values[1:]:\n        cur.left = Node(v)\n        cur = cur.left\n    return root";
    input.value="";
    await delay(500); setLock(false);
}

async function buildComplete(){
    if(isAnimating) return;
    const values = input.value.split(",").map(s=>parseInt(s.trim())).filter(n=>!isNaN(n));
    if(values.length===0){ outputText.textContent = "Enter comma-separated values to build a complete binary tree."; return; }
    setLock(true); clearHighlights(); pushHistory();
    if(window.DSAAnim) DSAAnim.moveCharacter();
    root = new Node(values[0]);
    const steps = ["Root = "+values[0]];
    render(); highlight(values[0],"highlight"); await delay(speed());
    const queue = [root];
    for(let i=1;i<values.length;i++){
        const parent = queue[0];
        const child = new Node(values[i]);
        if(!parent.left){
            parent.left = child;
            steps.push("Insert "+values[i]+" as left child of "+parent.v);
        } else {
            parent.right = child;
            steps.push("Insert "+values[i]+" as right child of "+parent.v);
            queue.shift();
        }
        queue.push(child);
        render();
        clearHighlights(); highlight(values[i],"highlight");
        stepText.textContent = steps[steps.length-1];
        await delay(speed());
    }
    clearHighlights();
    outputText.textContent = "Complete Binary Tree built: "+values.join(", ");
    stepText.innerHTML = steps.map(s=>"• "+s).join("<br>");
    timeC.textContent="O(n)"; spaceC.textContent="O(n)";
    explain.textContent = "Complete Binary Tree: every level is fully filled except possibly the last, which is filled from left to right. Built by level-order insertion.";
    pyCode.textContent = "from collections import deque\ndef complete(values):\n    root = Node(values[0])\n    q = deque([root])\n    i = 1\n    while i < len(values):\n        p = q[0]\n        if not p.left:\n            p.left = Node(values[i]); q.append(p.left); i += 1\n        else:\n            p.right = Node(values[i]); q.append(p.right); q.popleft(); i += 1\n    return root";
    input.value="";
    await delay(500); setLock(false);
}

async function buildFull(){
    if(isAnimating) return;
    let values = input.value.split(",").map(s=>parseInt(s.trim())).filter(n=>!isNaN(n));
    if(values.length===0){ outputText.textContent = "Enter comma-separated values to build a full binary tree."; return; }
    // Full binary tree: every internal node has exactly 2 children.
    // Valid node counts are odd (1, 3, 5, 7, ...). Trim last if even.
    let trimmed = false;
    if(values.length % 2 === 0){ values = values.slice(0, -1); trimmed = true; }
    setLock(true); clearHighlights(); pushHistory();
    if(window.DSAAnim) DSAAnim.moveCharacter();
    root = new Node(values[0]);
    const steps = ["Root = "+values[0]];
    render(); highlight(values[0],"highlight"); await delay(speed());
    // Level-order: give each queued node exactly 2 children until values run out.
    const queue = [root];
    let i = 1;
    while(i < values.length){
        const parent = queue.shift();
        parent.left  = new Node(values[i]);
        steps.push("Insert "+values[i]+" as left child of "+parent.v);
        render(); clearHighlights(); highlight(values[i],"highlight");
        stepText.textContent = steps[steps.length-1];
        await delay(speed());
        i++;
        parent.right = new Node(values[i]);
        steps.push("Insert "+values[i]+" as right child of "+parent.v);
        render(); clearHighlights(); highlight(values[i],"highlight");
        stepText.textContent = steps[steps.length-1];
        await delay(speed());
        i++;
        queue.push(parent.left, parent.right);
    }
    clearHighlights();
    let msg = "Full Binary Tree built: "+values.join(", ");
    if(trimmed) msg += " (last value dropped — full trees need an odd node count)";
    outputText.textContent = msg;
    stepText.innerHTML = steps.map(s=>"• "+s).join("<br>");
    timeC.textContent="O(n)"; spaceC.textContent="O(n)";
    explain.textContent = "Full Binary Tree: every node has either 0 or 2 children. Built by giving each parent exactly two children in level order.";
    pyCode.textContent = "from collections import deque\ndef full(values):\n    # requires odd len(values)\n    root = Node(values[0]); q = deque([root]); i = 1\n    while i < len(values):\n        p = q.popleft()\n        p.left  = Node(values[i]);   i += 1\n        p.right = Node(values[i]);   i += 1\n        q.extend([p.left, p.right])\n    return root";
    input.value="";
    await delay(500); setLock(false);
}


document.getElementById("clearBtn").onclick = ()=>{
    if(isAnimating) return;
    if(root) pushHistory();
    root = null; render(); positionHome();
    outputText.textContent="Tree cleared.";
    stepText.textContent="Waiting for operation...";
    stateText.textContent="Empty";
};

window.addEventListener("resize", ()=>render());
render();

/* ============ UNDO + CHARACTER ============ */
const treeHistory = [];
function serializeTree(n){ if(!n) return null; return {v:n.v,l:serializeTree(n.left),r:serializeTree(n.right)}; }
function deserializeTree(o){ if(!o) return null; const n=new Node(o.v); n.left=deserializeTree(o.l); n.right=deserializeTree(o.r); return n; }
function pushHistory(){ treeHistory.push(JSON.stringify(serializeTree(root))); if(treeHistory.length>50) treeHistory.shift(); }

function positionHome(){
    const svg = document.getElementById("treeSvg");
    if (window.DSAAnim) DSAAnim.positionCharacterHome(svg);
}
window.addEventListener("load", positionHome);
window.addEventListener("resize", positionHome);

function collectValues(n, out){ if(!n) return; out.push(n.v); collectValues(n.left,out); collectValues(n.right,out); }
function diffRestoredTreeValue(prevRoot, currRoot){
    const p=[], c=[]; collectValues(prevRoot,p); collectValues(currRoot,c);
    if(p.length <= c.length) return null;
    const cc = c.map(String);
    for(const v of p){ const i = cc.indexOf(String(v)); if(i>=0) cc.splice(i,1); else return v; }
    return p[p.length-1];
}
async function undoTree(){
    if(isAnimating) return;
    if(treeHistory.length===0){ outputText.textContent="Nothing to undo."; stepText.textContent="History is empty."; return; }
    const prevRoot = deserializeTree(JSON.parse(treeHistory.pop()));
    const restored = diffRestoredTreeValue(prevRoot, root);
    const apply = () => {
        root = prevRoot;
        render(); positionHome();
        outputText.textContent = "Undo applied — " +
            (restored != null ? "retrieved " + restored + " from the bin." : "reverted last operation.");
        stepText.textContent = "Restored the tree to its previous state.";
        explain.textContent = "Undo restores the tree snapshot from before the last insert/delete/clear.";
        timeC.textContent="O(n)"; spaceC.textContent="O(n)";
        isAnimating = false;
    };
    if(restored != null && window.DSAAnim){
        isAnimating = true;
        outputText.textContent = "Undoing — retrieving " + restored + " from the dustbin...";
        const svg = document.getElementById("treeSvg");
        DSAAnim.animateRetrieveSequence(restored, svg, apply, t => stepText.textContent = t);
    } else { apply(); }
}
document.addEventListener("DOMContentLoaded", ()=>{
    const b=document.getElementById("undoBtn"); if(b) b.addEventListener("click", undoTree);
});

/* =========================================================================
   EXTENDED TREE OPERATIONS (additive — original code above is untouched)
   Covers: perfect / random / update / reset, extra traversals (zigzag,
   boundary, vertical, diagonal, morris in/pre), views (L/R/T/B),
   properties (height, diameter, width, counts, isBalanced/Full/Complete/
   Perfect/Skewed, min/max), relations (LCA, parent, sibling, ancestors,
   root->leaf paths, max path sum, longest path), transformations
   (mirror, invert, clone, serialize).
========================================================================= */
(function(){
    const $ = id => document.getElementById(id);
    const setExplain = (t,tc,sc,py) => {
        if(t!=null) explain.textContent = t;
        if(tc!=null) timeC.textContent = tc;
        if(sc!=null) spaceC.textContent = sc;
        if(py!=null) pyCode.textContent = py;
    };
    const findNode = (n,v)=> !n?null : n.v===v?n : (findNode(n.left,v)||findNode(n.right,v));
    const heightOf = n => n?1+Math.max(heightOf(n.left),heightOf(n.right)):0;

    async function highlightList(list, cls="visited", d=null){
        clearHighlights();
        for(const v of list){ highlight(v,cls); await delay(d ?? speed()/2); }
    }

    /* --------- PERFECT BINARY TREE --------- */
    async function buildPerfect(){
        if(isAnimating) return;
        let values = input.value.split(",").map(s=>parseInt(s.trim())).filter(n=>!isNaN(n));
        if(values.length===0){ outputText.textContent="Enter values for a perfect tree."; return; }
        // perfect => 2^k - 1 nodes
        const k = Math.floor(Math.log2(values.length+1));
        const need = Math.pow(2,k)-1;
        const trimmed = values.length !== need;
        values = values.slice(0,need);
        setLock(true); clearHighlights(); pushHistory();
        if(window.DSAAnim) DSAAnim.moveCharacter();
        root = new Node(values[0]);
        const q=[root]; let i=1;
        while(i<values.length){
            const p=q.shift();
            p.left=new Node(values[i++]); q.push(p.left);
            render(); highlight(p.left.v,"highlight"); await delay(speed());
            if(i<values.length){ p.right=new Node(values[i++]); q.push(p.right);
                render(); clearHighlights(); highlight(p.right.v,"highlight"); await delay(speed()); }
        }
        clearHighlights();
        outputText.textContent="Perfect Binary Tree built"+(trimmed?" (trimmed to "+need+" values)":"")+": "+values.join(", ");
        setExplain("Perfect Binary Tree: all internal nodes have two children and all leaves are at the same level (2^k-1 nodes).","O(n)","O(n)",
            "def perfect(values):\n    # requires len(values) == 2**k - 1\n    from collections import deque\n    root=Node(values[0]); q=deque([root]); i=1\n    while i<len(values):\n        p=q.popleft()\n        p.left=Node(values[i]); q.append(p.left); i+=1\n        p.right=Node(values[i]); q.append(p.right); i+=1\n    return root");
        input.value=""; await delay(400); setLock(false);
    }

    /* --------- RANDOM TREE --------- */
    async function buildRandom(){
        if(isAnimating) return;
        const n = Math.max(5, Math.min(15, parseInt(input.value)||10));
        setLock(true); clearHighlights(); pushHistory();
        root = null;
        const used = new Set();
        for(let i=0;i<n;i++){
            let v; do{ v=Math.floor(Math.random()*90)+10; }while(used.has(v));
            used.add(v);
            root = insertBST(root, v);
            render(); highlight(v,"highlight"); await delay(speed()/2);
        }
        clearHighlights();
        outputText.textContent="Random BST built with "+n+" nodes.";
        setExplain("Random Tree: inserts n random unique values into a BST.","O(n log n) avg","O(n)","import random\ndef random_bst(n):\n    root=None\n    for v in random.sample(range(10,100),n):\n        root=insert(root,v)\n    return root");
        input.value=""; await delay(300); setLock(false);
    }

    /* --------- UPDATE --------- */
    async function updateNode(){
        if(isAnimating) return;
        const parts = input.value.split(",").map(s=>parseInt(s.trim())).filter(n=>!isNaN(n));
        if(parts.length<2){ outputText.textContent="Enter oldValue,newValue"; return; }
        const [oldV,newV] = parts;
        setLock(true); clearHighlights();
        const res = await animatedSearch(oldV);
        if(!res.found){ outputText.textContent="Node "+oldV+" not found."; setLock(false); return; }
        pushHistory();
        // BST-safe update: delete + insert
        root = deleteBST(root, oldV);
        root = insertBST(root, newV);
        render(); highlight(newV,"found"); await delay(600);
        clearHighlights();
        outputText.textContent="Updated "+oldV+" → "+newV;
        setExplain("Update in a BST: delete the old value then insert the new one to preserve BST ordering.","O(log n) avg","O(1)",
            "def update(root,old,new):\n    root=delete(root,old)\n    return insert(root,new)");
        input.value=""; setLock(false);
    }

    /* --------- RESET --------- */
    function resetTree(){
        if(isAnimating) return;
        if(root) pushHistory();
        root=null; render(); positionHome();
        outputText.textContent="Tree reset.";
        stepText.textContent="State cleared.";
        stateText.textContent="Empty";
        setExplain("Reset clears the tree to an empty state.","O(1)","O(1)","root = None");
    }

    /* --------- ZIGZAG --------- */
    async function zigzagTrav(){
        if(isAnimating||!root){ outputText.textContent = root?"":"Tree is empty."; return; }
        setLock(true); clearHighlights();
        const res=[]; let q=[root]; let ltr=true;
        while(q.length){
            const level=[], next=[];
            for(const n of q){ level.push(n.v); if(n.left) next.push(n.left); if(n.right) next.push(n.right); }
            const ordered = ltr?level:level.slice().reverse();
            for(const v of ordered){ highlight(v,"visited"); res.push(v); stateText.textContent="["+res.join(", ")+"]"; await delay(speed()/2); }
            q=next; ltr=!ltr;
        }
        outputText.textContent="Zigzag: "+res.join(", ");
        setExplain("Zigzag traversal: alternate left-to-right and right-to-left at each level.","O(n)","O(n)",
            "def zigzag(root):\n    if not root: return []\n    q,res,ltr=[root],[],True\n    while q:\n        vals=[n.v for n in q]\n        res += vals if ltr else vals[::-1]\n        q=[c for n in q for c in (n.left,n.right) if c]\n        ltr=not ltr\n    return res");
        await delay(400); clearHighlights(); setLock(false);
    }

    /* --------- BOUNDARY --------- */
    async function boundaryTrav(){
        if(isAnimating||!root){ outputText.textContent = root?"":"Tree is empty."; return; }
        setLock(true); clearHighlights();
        const isLeaf = n => !n.left && !n.right;
        const res=[root.v];
        (function leftB(n){ if(!n||isLeaf(n)) return; res.push(n.v); n.left?leftB(n.left):leftB(n.right); })(root.left);
        (function leaves(n){ if(!n) return; leaves(n.left); if(isLeaf(n) && n!==root) res.push(n.v); leaves(n.right); })(root);
        const rightAcc=[];
        (function rightB(n){ if(!n||isLeaf(n)) return; n.right?rightB(n.right):rightB(n.left); rightAcc.push(n.v); })(root.right);
        res.push(...rightAcc);
        await highlightList(res,"visited");
        stateText.textContent="["+res.join(", ")+"]";
        outputText.textContent="Boundary: "+res.join(", ");
        setExplain("Boundary traversal: root, left boundary (top→bottom), all leaves (L→R), right boundary (bottom→top).","O(n)","O(n)",
            "def boundary(root): ...");
        await delay(400); clearHighlights(); setLock(false);
    }

    /* --------- VERTICAL ORDER --------- */
    async function verticalTrav(){
        if(isAnimating||!root){ outputText.textContent = root?"":"Tree is empty."; return; }
        setLock(true); clearHighlights();
        const map = new Map(); // hd -> [values]
        (function go(n,hd){ if(!n) return; if(!map.has(hd)) map.set(hd,[]); map.get(hd).push(n.v); go(n.left,hd-1); go(n.right,hd+1); })(root,0);
        const keys=[...map.keys()].sort((a,b)=>a-b);
        const res=[]; for(const k of keys) res.push(...map.get(k));
        await highlightList(res,"visited");
        stateText.textContent="["+res.join(", ")+"]";
        outputText.textContent="Vertical Order: "+res.join(", ");
        setExplain("Vertical order groups nodes by horizontal distance from the root.","O(n log n)","O(n)","def vertical(root): ...");
        await delay(400); clearHighlights(); setLock(false);
    }

    /* --------- DIAGONAL --------- */
    async function diagonalTrav(){
        if(isAnimating||!root){ outputText.textContent = root?"":"Tree is empty."; return; }
        setLock(true); clearHighlights();
        const map=new Map();
        (function go(n,d){ if(!n) return; if(!map.has(d)) map.set(d,[]); map.get(d).push(n.v); go(n.left,d+1); go(n.right,d); })(root,0);
        const keys=[...map.keys()].sort((a,b)=>a-b);
        const res=[]; for(const k of keys) res.push(...map.get(k));
        await highlightList(res,"visited");
        stateText.textContent="["+res.join(", ")+"]";
        outputText.textContent="Diagonal: "+res.join(", ");
        setExplain("Diagonal traversal: nodes on the same slope (left edge = new diagonal).","O(n)","O(n)","def diagonal(root): ...");
        await delay(400); clearHighlights(); setLock(false);
    }

    /* --------- MORRIS INORDER / PREORDER --------- */
    async function morris(kind){
        if(isAnimating||!root){ outputText.textContent = root?"":"Tree is empty."; return; }
        setLock(true); clearHighlights();
        const res=[]; let cur=root;
        while(cur){
            if(!cur.left){
                if(kind==="in") res.push(cur.v);
                highlight(cur.v,"visited");
                if(kind==="pre") { /* already pushed */ }
                stateText.textContent="["+res.join(", ")+"]";
                await delay(speed()/2);
                cur=cur.right;
            } else {
                let pre=cur.left;
                while(pre.right && pre.right!==cur) pre=pre.right;
                if(!pre.right){
                    if(kind==="pre"){ res.push(cur.v); highlight(cur.v,"visited"); stateText.textContent="["+res.join(", ")+"]"; await delay(speed()/2); }
                    pre.right=cur; cur=cur.left;
                } else {
                    pre.right=null;
                    if(kind==="in"){ res.push(cur.v); highlight(cur.v,"visited"); stateText.textContent="["+res.join(", ")+"]"; await delay(speed()/2); }
                    cur=cur.right;
                }
            }
        }
        outputText.textContent="Morris "+(kind==="in"?"Inorder":"Preorder")+": "+res.join(", ");
        setExplain("Morris "+(kind==="in"?"Inorder":"Preorder")+": O(1) space using threaded links.","O(n)","O(1)",
            "def morris_"+kind+"(root): ...");
        await delay(400); clearHighlights(); setLock(false);
    }

    /* --------- VIEWS --------- */
    function viewNodes(kind){
        const res=[];
        if(!root) return res;
        if(kind==="left"||kind==="right"){
            const lvl=new Map();
            (function go(n,d){ if(!n) return;
                if(kind==="left"){ if(!lvl.has(d)) lvl.set(d,n.v); }
                else lvl.set(d,n.v);
                go(n.left,d+1); go(n.right,d+1);
            })(root,0);
            for(const k of [...lvl.keys()].sort((a,b)=>a-b)) res.push(lvl.get(k));
        } else {
            const map=new Map();
            const q=[{n:root,hd:0}];
            while(q.length){
                const {n,hd}=q.shift();
                if(kind==="top"){ if(!map.has(hd)) map.set(hd,n.v); }
                else map.set(hd,n.v);
                if(n.left) q.push({n:n.left,hd:hd-1});
                if(n.right) q.push({n:n.right,hd:hd+1});
            }
            for(const k of [...map.keys()].sort((a,b)=>a-b)) res.push(map.get(k));
        }
        return res;
    }
    async function runView(kind){
        if(isAnimating||!root){ outputText.textContent = root?"":"Tree is empty."; return; }
        setLock(true); clearHighlights();
        const res=viewNodes(kind);
        await highlightList(res,"found");
        stateText.textContent="["+res.join(", ")+"]";
        const label={left:"Left",right:"Right",top:"Top",bottom:"Bottom"}[kind]+" View";
        outputText.textContent=label+": "+res.join(", ");
        setExplain(label+": nodes visible from that side of the tree.","O(n)","O(n)","def "+kind+"_view(root): ...");
        await delay(500); clearHighlights(); setLock(false);
    }

    /* --------- PROPERTIES --------- */
    async function showHeight(){
        if(!root){ outputText.textContent="Tree is empty."; return; }
        const h=heightOf(root);
        outputText.textContent="Height = "+h; stepText.textContent="Longest edges from root to any leaf = "+(h-1);
        setExplain("Height = number of nodes on the longest root-to-leaf path.","O(n)","O(h)","def height(r): return 0 if not r else 1+max(height(r.left),height(r.right))");
    }
    async function showDiameter(){
        if(!root){ outputText.textContent="Tree is empty."; return; }
        let d=0; (function go(n){ if(!n) return 0; const l=go(n.left),r=go(n.right); d=Math.max(d,l+r); return 1+Math.max(l,r); })(root);
        outputText.textContent="Diameter = "+d;
        setExplain("Diameter: longest path (in edges) between any two nodes.","O(n)","O(h)","def diameter(r): ...");
    }
    async function showWidth(){
        if(!root){ outputText.textContent="Tree is empty."; return; }
        let w=0, q=[root];
        while(q.length){ w=Math.max(w,q.length); const nx=[]; for(const n of q){ if(n.left) nx.push(n.left); if(n.right) nx.push(n.right); } q=nx; }
        outputText.textContent="Maximum Width = "+w;
        setExplain("Width = maximum number of nodes at any level.","O(n)","O(n)","def width(r): ...");
    }
    async function showCounts(){
        if(!root){ outputText.textContent="Tree is empty."; return; }
        let total=0,leaf=0,internal=0,full=0,half=0;
        (function go(n){ if(!n) return; total++;
            const L=!!n.left, R=!!n.right;
            if(!L && !R) leaf++;
            else { internal++; if(L&&R) full++; else half++; }
            go(n.left); go(n.right);
        })(root);
        outputText.textContent=`Total=${total} · Leaf=${leaf} · Internal=${internal} · Full=${full} · Half=${half} · Size=${total}`;
        setExplain("Total/Leaf/Internal/Full/Half node counts and tree size.","O(n)","O(h)","def counts(r): ...");
    }
    function isBalanced(n){ if(!n) return {h:0,ok:true}; const l=isBalanced(n.left),r=isBalanced(n.right); return {h:1+Math.max(l.h,r.h),ok:l.ok&&r.ok&&Math.abs(l.h-r.h)<=1}; }
    function isFullTree(n){ if(!n) return true; if(!n.left && !n.right) return true; if(n.left && n.right) return isFullTree(n.left) && isFullTree(n.right); return false; }
    function isCompleteTree(){
        if(!root) return true;
        const q=[root]; let seenNull=false;
        while(q.length){ const n=q.shift(); if(!n){ seenNull=true; continue; } if(seenNull) return false; q.push(n.left); q.push(n.right); }
        return true;
    }
    function isPerfectTree(){
        if(!root) return true;
        const h=heightOf(root); let count=0;
        (function go(n){ if(!n) return; count++; go(n.left); go(n.right); })(root);
        return count === Math.pow(2,h)-1;
    }
    function isSkewed(){
        let cur=root, dir=null;
        while(cur){
            if(cur.left && cur.right) return false;
            if(cur.left){ if(dir==="R") return false; dir=dir||"L"; cur=cur.left; }
            else if(cur.right){ if(dir==="L") return false; dir=dir||"R"; cur=cur.right; }
            else break;
        }
        return true;
    }
    async function propMsg(label, ok, extra=""){
        if(!root){ outputText.textContent="Tree is empty."; return; }
        outputText.textContent=label+": "+(ok?"YES":"NO")+(extra?" — "+extra:"");
        setExplain(label+" property check.","O(n)","O(h)","# property check");
    }

    /* --------- MIN / MAX / LCA / RELATIONS --------- */
    async function findMin(){
        if(!root){ outputText.textContent="Tree is empty."; return; }
        setLock(true); clearHighlights();
        let cur=root; const path=[];
        while(cur){ path.push(cur.v); highlight(cur.v,"visited"); await delay(speed()/2); if(!cur.left) break; cur=cur.left; }
        highlight(cur.v,"found");
        outputText.textContent="Min = "+cur.v+" · Path: "+path.join(" → ");
        setExplain("Minimum in a BST is the leftmost node.","O(h)","O(1)","def min(r):\n    while r.left: r=r.left\n    return r.v");
        await delay(600); clearHighlights(); setLock(false);
    }
    async function findMax(){
        if(!root){ outputText.textContent="Tree is empty."; return; }
        setLock(true); clearHighlights();
        let cur=root; const path=[];
        while(cur){ path.push(cur.v); highlight(cur.v,"visited"); await delay(speed()/2); if(!cur.right) break; cur=cur.right; }
        highlight(cur.v,"found");
        outputText.textContent="Max = "+cur.v+" · Path: "+path.join(" → ");
        setExplain("Maximum in a BST is the rightmost node.","O(h)","O(1)","def max(r):\n    while r.right: r=r.right\n    return r.v");
        await delay(600); clearHighlights(); setLock(false);
    }
    async function findLCA(){
        if(!root){ outputText.textContent="Tree is empty."; return; }
        const parts=input.value.split(",").map(s=>parseInt(s.trim())).filter(n=>!isNaN(n));
        if(parts.length<2){ outputText.textContent="Enter two values: a,b"; return; }
        const [a,b]=parts;
        setLock(true); clearHighlights();
        function go(n){ if(!n) return null; if(n.v===a||n.v===b) return n; const L=go(n.left),R=go(n.right); return L&&R?n:(L||R); }
        const lca=go(root);
        if(!lca){ outputText.textContent="LCA not found."; setLock(false); return; }
        highlight(lca.v,"found");
        outputText.textContent=`LCA(${a},${b}) = ${lca.v}`;
        setExplain("Lowest Common Ancestor: deepest node that is an ancestor of both.","O(n)","O(h)","def lca(r,a,b): ...");
        await delay(700); clearHighlights(); setLock(false);
    }
    function relationsPath(v){
        const path=[];
        (function go(n){ if(!n||path[path.length-1]?.v===v) return; path.push(n); if(n.v===v) return; go(n.left); if(path[path.length-1]?.v===v) return; go(n.right); if(path[path.length-1]?.v!==v) path.pop(); })(root);
        return path.length && path[path.length-1].v===v ? path : null;
    }
    async function showParent(){
        const v=parseInt(input.value); if(isNaN(v)||!root){ outputText.textContent="Enter a value."; return; }
        const p=relationsPath(v);
        if(!p){ outputText.textContent=v+" not in tree."; return; }
        if(p.length===1){ outputText.textContent=v+" is the root (no parent)."; return; }
        const par=p[p.length-2].v;
        clearHighlights(); highlight(par,"found");
        outputText.textContent="Parent of "+v+" = "+par;
        setExplain("Parent: the immediate ancestor of a node.","O(n)","O(h)","def parent(r,v): ...");
    }
    async function showSibling(){
        const v=parseInt(input.value); if(isNaN(v)||!root){ outputText.textContent="Enter a value."; return; }
        const p=relationsPath(v); if(!p||p.length<2){ outputText.textContent="No sibling (root or missing)."; return; }
        const par=p[p.length-2]; const sib = par.left && par.left.v===v ? par.right : par.left;
        if(!sib){ outputText.textContent=v+" has no sibling."; return; }
        clearHighlights(); highlight(sib.v,"found");
        outputText.textContent="Sibling of "+v+" = "+sib.v;
        setExplain("Sibling: the other child of the same parent.","O(n)","O(h)","def sibling(r,v): ...");
    }
    async function showAncestors(){
        const v=parseInt(input.value); if(isNaN(v)||!root){ outputText.textContent="Enter a value."; return; }
        const p=relationsPath(v); if(!p){ outputText.textContent=v+" not found."; return; }
        const anc=p.slice(0,-1).map(n=>n.v);
        await highlightList(anc,"visited");
        outputText.textContent="Ancestors of "+v+": "+(anc.length?anc.join(" → "):"(none)");
        setExplain("Ancestors: all nodes on the path from root to the target's parent.","O(n)","O(h)","def ancestors(r,v): ...");
    }

    /* --------- PATHS / SUMS / LONGEST --------- */
    function rootToLeafPaths(){
        const out=[]; const cur=[];
        (function go(n){ if(!n) return; cur.push(n.v);
            if(!n.left && !n.right) out.push([...cur]);
            else { go(n.left); go(n.right); }
            cur.pop();
        })(root); return out;
    }
    async function showPaths(){
        if(!root){ outputText.textContent="Tree is empty."; return; }
        const paths=rootToLeafPaths();
        outputText.innerHTML = "Root→Leaf Paths ("+paths.length+"):<br>" + paths.map(p=>"• "+p.join(" → ")+"  = "+p.reduce((a,b)=>a+b,0)).join("<br>");
        setExplain("All root-to-leaf paths and their sums.","O(n²) worst","O(h)","def paths(r): ...");
    }
    async function showMaxPathSum(){
        if(!root){ outputText.textContent="Tree is empty."; return; }
        let best=-Infinity;
        (function go(n){ if(!n) return 0;
            const L=Math.max(0,go(n.left)), R=Math.max(0,go(n.right));
            best=Math.max(best, L+R+n.v);
            return n.v+Math.max(L,R);
        })(root);
        outputText.textContent="Maximum Path Sum = "+best;
        setExplain("Maximum path sum between any two nodes (path need not go through root).","O(n)","O(h)","def maxPathSum(r): ...");
    }
    async function highlightLongest(){
        if(!root){ outputText.textContent="Tree is empty."; return; }
        // longest root-to-leaf path
        let bestLen=-1, bestPath=[];
        const cur=[];
        (function go(n){ if(!n) return; cur.push(n.v);
            if(!n.left && !n.right){ if(cur.length>bestLen){ bestLen=cur.length; bestPath=[...cur]; } }
            else { go(n.left); go(n.right); }
            cur.pop();
        })(root);
        setLock(true); await highlightList(bestPath,"found",speed()/2);
        outputText.textContent="Longest Path: "+bestPath.join(" → ")+" (length "+bestLen+")";
        setExplain("Longest root-to-leaf path highlighted.","O(n)","O(h)","def longest(r): ...");
        await delay(800); clearHighlights(); setLock(false);
    }

    /* --------- TRANSFORMATIONS --------- */
    function mirrorInPlace(n){ if(!n) return; const t=n.left; n.left=n.right; n.right=t; mirrorInPlace(n.left); mirrorInPlace(n.right); }
    async function mirrorOp(){
        if(isAnimating||!root){ outputText.textContent = root?"":"Tree is empty."; return; }
        setLock(true); pushHistory(); mirrorInPlace(root); render();
        outputText.textContent="Tree mirrored.";
        setExplain("Mirror: swap left and right children at every node.","O(n)","O(h)","def mirror(r):\n    if r: r.left,r.right=r.right,r.left; mirror(r.left); mirror(r.right)");
        await delay(400); setLock(false);
    }
    async function invertOp(){ await mirrorOp(); outputText.textContent="Tree inverted (mirror)."; }
    async function cloneOp(){
        if(!root){ outputText.textContent="Nothing to clone."; return; }
        const s = JSON.stringify(serializeTree(root));
        outputText.textContent="Cloned tree serialized to memory ("+s.length+" bytes). Use Undo to restore original after modifications.";
        setExplain("Clone: deep-copy the tree by serialize+deserialize.","O(n)","O(n)","def clone(r): ...");
    }
    async function serializeOp(){
        if(!root){ outputText.textContent="Tree is empty."; return; }
        const s=JSON.stringify(serializeTree(root));
        outputText.textContent="Serialized: "+s;
        stateText.textContent=s;
        setExplain("Serialize: encode the tree structure as a string.","O(n)","O(n)","def serialize(r): ...");
    }

    /* --------- CREATE TREE (BST from values) --------- */
    async function createTree(){
        if(isAnimating) return;
        const values = input.value.split(",").map(s=>parseInt(s.trim())).filter(n=>!isNaN(n));
        if(values.length===0){ outputText.textContent="Enter comma-separated values to create a tree."; return; }
        setLock(true); clearHighlights(); pushHistory();
        if(window.DSAAnim) DSAAnim.moveCharacter();
        root=null;
        const steps=[];
        for(const v of values){
            root=insertBST(root,v);
            render(); clearHighlights(); highlight(v,"highlight");
            steps.push("Insert "+v);
            stepText.textContent="Inserting "+v;
            await delay(speed()/2);
        }
        clearHighlights();
        outputText.textContent="Tree created: "+values.join(", ");
        stepText.innerHTML=steps.map(s=>"• "+s).join("<br>");
        setExplain("Create Tree: builds a Binary Search Tree by inserting each value in order (smaller left, larger right).","O(n log n) avg","O(n)",
            "def create(values):\n    root=None\n    for v in values:\n        root=insert(root,v)\n    return root");
        input.value=""; await delay(400); setLock(false);
    }

    /* --------- COUNT TOTAL NODES --------- */
    async function countTotal(){
        if(!root){ outputText.textContent="Tree is empty."; return; }
        const c=countNodes(root);
        outputText.textContent="Total Nodes = "+c;
        stepText.textContent="Recursively counted every node in the tree.";
        setExplain("Count Total Nodes: count the current node plus all nodes in both subtrees.","O(n)","O(h)",
            "def count(r):\n    if not r: return 0\n    return 1+count(r.left)+count(r.right)");
    }

    /* --------- COUNT LEAF NODES --------- */
    async function countLeaf(){
        if(!root){ outputText.textContent="Tree is empty."; return; }
        const leaves=[];
        (function go(n){ if(!n) return; if(!n.left && !n.right) leaves.push(n.v); go(n.left); go(n.right); })(root);
        clearHighlights(); leaves.forEach(v=>highlight(v,"found"));
        outputText.textContent="Leaf Nodes = "+leaves.length+" ["+leaves.join(", ")+"]";
        stepText.textContent="Highlighted all nodes with no children.";
        setExplain("Count Leaf Nodes: leaves are nodes with no left and no right child.","O(n)","O(h)",
            "def leaves(r):\n    if not r: return 0\n    if not r.left and not r.right: return 1\n    return leaves(r.left)+leaves(r.right)");
    }

    /* --------- WIRE-UP --------- */

    const on=(id,fn)=>{ const el=$(id); if(el) el.onclick=fn; };
    on("perfectBtn",buildPerfect);
    on("randomBtn",buildRandom);
    on("updateBtn",updateNode);
    on("resetBtn",resetTree);
    on("createBtn",createTree);
    on("inorderBtn",()=>runTrav("in"));
    on("preorderBtn",()=>runTrav("pre"));
    on("postorderBtn",()=>runTrav("post"));
    on("levelorderBtn",()=>runTrav("level"));
    on("countTotalBtn",countTotal);
    on("countLeafBtn",countLeaf);
    on("zigzagBtn",zigzagTrav);
    on("boundaryBtn",boundaryTrav);
    on("verticalBtn",verticalTrav);
    on("diagonalBtn",diagonalTrav);
    on("morrisInBtn",()=>morris("in"));
    on("morrisPreBtn",()=>morris("pre"));
    on("leftViewBtn",()=>runView("left"));
    on("rightViewBtn",()=>runView("right"));
    on("topViewBtn",()=>runView("top"));
    on("bottomViewBtn",()=>runView("bottom"));
    on("heightBtn",showHeight);
    on("diameterBtn",showDiameter);
    on("widthBtn",showWidth);
    on("countBtn",showCounts);
    on("isBalancedBtn",()=>propMsg("Balanced", isBalanced(root).ok));
    on("isFullChkBtn",()=>propMsg("Full", isFullTree(root)));
    on("isCompleteChkBtn",()=>propMsg("Complete", isCompleteTree()));
    on("isPerfectChkBtn",()=>propMsg("Perfect", isPerfectTree()));
    on("isSkewedChkBtn",()=>propMsg("Skewed", isSkewed()));
    on("minBtn",findMin);
    on("maxBtn",findMax);
    on("lcaBtn",findLCA);
    on("parentBtn",showParent);
    on("siblingBtn",showSibling);
    on("ancestorsBtn",showAncestors);
    on("pathsBtn",showPaths);
    on("pathSumBtn",showMaxPathSum);
    on("longestPathBtn",highlightLongest);
    on("mirrorBtn",mirrorOp);
    on("invertBtn",invertOp);
    on("cloneBtn",cloneOp);
    on("serializeBtn",serializeOp);
})();
