//note this page's content should be moved into database 

const params = new URLSearchParams(window.location.search);

const Games = [
    {
        id: 1,
        name: "Otag Adventure 2",
        author: "TestUser",
        image: "img/Game01.png",
        price: 10,
        stock: 0,
        description: "Play as Otag von Latounea the third, weielding various weapons, Defeat challenging enemy, Upgrade your gear to face the most fearsome chud."
    },
    {
        id: 2,
        name: "Chungus Company",
        author: "TestUser",
        image: "img/Game02.png",
        price: 0,
        stock: 10,
        description :"As the Executive Manager of Chungus Company, lead your group of twelve Chud, venture into the buried facilities of Epstein island, and lay claim on the Gem."
    },
    {
        id: 3,
        name: "FiveNightAtCobson",
        author: "TestUser",
        image: "img/Game03.jpg",
        price: 420,
        stock: 10,
        description :"Five Nights at Cobson's is an absolutely spine chilling genre defining bone tingling aryan slow burn terrifying jumpscare 'jak driven atmosphere oozing a24 released trope subverting dark and eerie gut wrenching aesthetically heavy craft gradual escalation soul shaking dread inducing post horror suspenseful build up a “say more with less” approach blood curdling kino keyed nerve wracking nail biting jaw clenching free of cheap gore kuz, soot, doll and froot approved snopes verified reuters verified ‘zelling free coal killing cobson loving fauci approved pro science truth uncovering jannie decimating glowie zapping vtuber chudding schizophrenic 4cuck killing shitter crashing discoal erasing ‘coinslot closing NAS free anti meds soylent free wholesome pupperino west rising heavenly holy sharty saving IAS gemerald horror game."
    },
    {
        id: 4,
        name: "Gay Twink Autist 6",
        author: "TestUser",
        image :"img/Game04.png",
        price: 2999.9,
        stock: 10,
        description: "follows protagonists Luson and Jacia as an easy score goes wrong, pulling them into a criminal conspiracy across Soy City and the state of Chudderland"
    },
    {
        id: 5,
        name: "ULTRAGRILL",
        author: "TestUser",
        image :"img/Game05.png",
        price: 421,
        stock: 30,
        description :"ULTRAGRILL is a fast-paced ultra-yummer retro FPS that combines the skill-based style cooking of character action games with the unadulterated carnage inspired by the best cooker of the '90s. grill your food with varied destructive kitchware and shower in their sauce to regain your hunger."
    },
    {
        id: 6,
        name: "Tungsten Hunter Rod",
        author: "TestUser",
        image :"img/Game06.png",
        price: 860,
        stock: 99,
        description :"Welcome to a new rod! In Tungsten Hunter: Rod, the latest installment in the series, you can enjoy the ultimate piping experience, using every rod at your disposal to pipe Tungsten in a new rod teeming with surprises and excitement."
    }
];

//Cart
function getCart() {
    return JSON.parse(localStorage.getItem("cart")) || [];
}

function saveCart(cart) {
    localStorage.setItem("cart", JSON.stringify(cart));
}

