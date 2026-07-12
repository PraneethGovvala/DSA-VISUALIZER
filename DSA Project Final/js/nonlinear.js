// =====================================
// Non-Linear Data Structures Page
// =====================================

window.onload = function () {

    animateCards();

};

// =====================================
// Card Animation
// =====================================

function animateCards(){

const cards=document.querySelectorAll(".card");

cards.forEach((card,index)=>{

card.style.opacity="0";

card.style.transform="translateY(40px)";

setTimeout(()=>{

card.style.transition="0.7s";

card.style.opacity="1";

card.style.transform="translateY(0px)";

},index*200);

});

}

// =====================================
// Floating Animation
// =====================================

setInterval(()=>{

document.querySelectorAll(".card").forEach(card=>{

card.animate([

{
transform:"translateY(0px)"
},

{
transform:"translateY(-8px)"
},

{
transform:"translateY(0px)"
}

],{

duration:3000,

iterations:1

});

});

},3500);

// =====================================
// Click Effect
// =====================================

document.querySelectorAll(".card").forEach(card=>{

card.addEventListener("click",()=>{

card.style.transform="scale(0.96)";

setTimeout(()=>{

card.style.transform="scale(1.03)";

},100);

setTimeout(()=>{

card.style.transform="scale(1)";

},250);

});

});

// =====================================
// Information Cards Animation
// =====================================

const infoCards=document.querySelectorAll(".info-box");

infoCards.forEach((card,index)=>{

card.style.opacity="0";

card.style.transform="translateY(30px)";

setTimeout(()=>{

card.style.transition="0.8s";

card.style.opacity="1";

card.style.transform="translateY(0px)";

},600+(index*250));

});

// =====================================
// Console Message
// =====================================

console.log("✅ Non-Linear Data Structures Loaded Successfully");