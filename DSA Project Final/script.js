// ================================
// Welcome Message
// ================================

window.onload = function () {

    showWelcome();

    animateCards();

};


// ================================
// Welcome Notification
// ================================

function showWelcome(){

    setTimeout(() => {

        alert("🚀 Welcome to the DSA Visualizer!");

    },500);

}



// ================================
// Card Animation
// ================================

function animateCards(){

    const cards=document.querySelectorAll(".card");

    cards.forEach((card,index)=>{

        card.style.opacity="0";

        card.style.transform="translateY(50px)";

        setTimeout(()=>{

            card.style.transition="0.8s";

            card.style.opacity="1";

            card.style.transform="translateY(0px)";

        },index*250);

    });

}



// ================================
// Dark / Light Mode
// ================================

const mode=document.getElementById("mode");

let dark=true;

mode.addEventListener("click",()=>{

    if(dark){

        document.body.style.background="#f8fafc";
        document.body.style.color="#111827";

        document.querySelectorAll(".card").forEach(card=>{

            card.style.background="white";
            card.style.color="#111827";

        });

        mode.innerHTML="☀️";

        dark=false;

    }

    else{

        document.body.style.background="linear-gradient(-45deg,#0f172a,#1e293b,#2563eb,#0f766e)";
        document.body.style.backgroundSize="400% 400%";
        document.body.style.color="white";

        document.querySelectorAll(".card").forEach(card=>{

            card.style.background="rgba(255,255,255,.08)";
            card.style.color="white";

        });

        mode.innerHTML="🌙";

        dark=true;

    }

});



// ================================
// Card Click Animation
// ================================

const cards=document.querySelectorAll(".card");

cards.forEach(card=>{

    card.addEventListener("mousedown",()=>{

        card.style.transform="scale(0.95)";

    });

    card.addEventListener("mouseup",()=>{

        card.style.transform="scale(1.05)";

        setTimeout(()=>{

            card.style.transform="scale(1)";

        },150);

    });

});



// ================================
// Floating Glow Effect
// ================================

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

            duration:2500,

            iterations:1

        });

    });

},4000);



// ================================
// Hero Text Glow
// ================================

const hero=document.querySelector(".hero h1");

setInterval(()=>{

    hero.style.textShadow="0px 0px 20px #38bdf8";

    setTimeout(()=>{

        hero.style.textShadow="none";

    },600);

},2500);



// ================================
// Card Hover Sound Effect (Optional)
// ================================

// Uncomment if you add an audio file

/*
const hoverSound=new Audio("assets/hover.mp3");

cards.forEach(card=>{

card.addEventListener("mouseenter",()=>{

hoverSound.play();

});

});
*/



// ================================
// Console Message
// ================================

console.log("DSA Visualizer Loaded Successfully 🚀");