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

let databaseGamesPromise;

async function fetchDatabaseGames() {
    if (!databaseGamesPromise) {
        databaseGamesPromise = (async () => {
            const response = await fetch(`${API_BASE_URL}/games`);
            if (!response.ok) {
                throw new Error(`HTTP Error: ${response.status}`);
            }

            const databaseGames = await response.json();
            if (!Array.isArray(databaseGames)) {
                throw new Error("The games API returned an invalid response.");
            }
            if (databaseGames.some(game => !game || !game.id || typeof game.name !== "string")) {
                throw new Error("The games API returned an invalid game.");
            }

            return databaseGames;
        })();
    }

    return databaseGamesPromise;
}

function findMatchingGame(games, game) {
    const gameName = typeof game.name === "string" ? game.name.trim().toLowerCase() : "";
    return games.find(item => item && String(item.id ?? item._id) === String(game.id))
        || games.find(item => item && typeof item.name === "string"
            && item.name.trim().toLowerCase() === gameName);
}

function setImageWithFallback(image, databaseImage, mockImage) {
    const sources = [...new Set([databaseImage, mockImage, "/img/shtem.png"]
        .filter(source => typeof source === "string" && source.trim())
        .map(source => source.trim()))];
    let sourceIndex = 0;

    image.onerror = () => {
        sourceIndex += 1;
        if (sourceIndex < sources.length) {
            image.src = sources[sourceIndex];
        } else {
            image.onerror = null;
        }
    };
    image.src = sources[0] || "/img/shtem.png";
}

function updateMockGameImages(databaseGames) {
    const mockCards = document.querySelectorAll(
        ".shop-row .row-box, .shop-col:not(#databaseGames) .col-box"
    );

    for (const card of mockCards) {
        const link = card.closest("a");
        const image = card.querySelector("img");
        if (!link || !image) continue;

        const gameId = new URL(link.href, window.location.href).searchParams.get("id");
        const mockGame = Games.find(game => String(game.id) === gameId);
        if (!mockGame) continue;

        const databaseGame = findMatchingGame(databaseGames, mockGame);
        setImageWithFallback(image, databaseGame?.image, mockGame.image);
    }
}

async function setGamePageImage(image, game) {
    const mockGame = findMatchingGame(Games, game);
    let databaseImage = game.dataSource === "database" ? game.image : null;

    try {
        const databaseGames = await fetchDatabaseGames();
        const databaseGame = findMatchingGame(databaseGames, game);
        if (databaseGame?.image) {
            databaseImage = databaseGame.image;
        }
    } catch (error) {
        console.error("Failed to check the database image; using the mock image fallback.", error);
    }

    setImageWithFallback(image, databaseImage, mockGame?.image || game.image);
}

//Cart
function getCart() {
    const cart = JSON.parse(localStorage.getItem("cart") || "[]");
    return Array.isArray(cart) ? cart : [];
}

function saveCart(cart) {
    localStorage.setItem("cart", JSON.stringify(cart));
}

function getCartEntriesForGame(cart, game) {
    const ids = new Set([String(game.id)]);
    const mockGame = findMatchingGame(Games, game);
    if (mockGame) ids.add(String(mockGame.id));
    return cart.filter(item => item && ids.has(String(item.id)));
}

async function loadDatabaseGames() {
    const container = document.getElementById("databaseGames");
    const status = document.getElementById("databaseGamesStatus");
    if (!container || !status) return;

    try {
        const databaseGames = await fetchDatabaseGames();
        updateMockGameImages(databaseGames);

        if (databaseGames.length === 0) {
            status.textContent = "No games found.";
            return;
        }

        const gameCards = document.createDocumentFragment();
        for (const game of databaseGames) {
            const link = document.createElement("a");
            link.href = `Games.html?id=${encodeURIComponent(game.id)}`;

            const article = document.createElement("article");
            article.className = "col-box";

            const details = document.createElement("div");
            details.className = "col-box-div";

            const image = document.createElement("img");
            image.alt = game.name;
            const mockGame = findMatchingGame(Games, game);
            setImageWithFallback(image, game.image, mockGame?.image);

            const name = document.createElement("h1");
            name.textContent = game.name;

            details.append(image, name);

            const metadata = document.createElement("div");
            metadata.className = "col-box-meta";

            const price = document.createElement("p");
            price.className = "game-price";
            price.textContent = Number(game.price) === 0
                ? "Free"
                : `NT$${game.price}`;

            metadata.append(price);
            article.append(details, metadata);
            link.append(article);
            gameCards.append(link);
        }

        container.append(gameCards);
        status.textContent = `Showing ${databaseGames.length} games.`;
    } catch (error) {
        updateMockGameImages([]);
        console.error("Failed to load database games.", error);
        status.textContent = `Games unavailable: ${error.message}`;
    }
}

loadDatabaseGames();

