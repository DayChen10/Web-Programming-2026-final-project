const shopRow = document.getElementById("shopRow");
const shopCol = document.getElementById("shopCol");
const shopStatus = document.getElementById("shopStatus");

// row shop
function createRowGame(game) {

    const link = document.createElement("a");
    link.href = `Games.html?id=${encodeURIComponent(game.id)}`;

    const article = document.createElement("article");
    article.className = "row-box";

    const image = document.createElement("img");
    image.src = game.image;
    image.alt = game.name;

    const name = document.createElement("h2");
    name.textContent = game.name;

    const metadata = document.createElement("div");
    metadata.className = "row-box-meta";

    const price = document.createElement("p");
    price.className = "game-price";
    price.textContent = Number(game.price) === 0
        ? "Free"
        : `NT$${game.price}`;

    setImageWithFallback(image, game.image, null);
    metadata.append(price);
    article.append(image, name, metadata);
    link.appendChild(article);

    return link;
}


// col shop
function createColGame(game) {

    const link = document.createElement("a");
    link.href = `Games.html?id=${encodeURIComponent(game.id)}`;

    const article = document.createElement("article");
    article.className = "col-box";

    const div = document.createElement("div");
    div.className = "col-box-div";

    const image = document.createElement("img");
    image.src = game.image;
    image.alt = game.name;

    const name = document.createElement("h1");
    name.textContent = game.name;

    const metadata = document.createElement("div");
    metadata.className = "col-box-meta";

    const price = document.createElement("p");
    price.className = "game-price";
    price.textContent = Number(game.price) === 0
        ? "Free"
        : `NT$${game.price}`;

    setImageWithFallback(image, game.image, null);
    div.append(image, name);
    metadata.append(price);
    article.append(div, metadata);
    link.appendChild(article);

    return link;
}


function renderShop(games) {
    shopRow.replaceChildren();
    shopCol.querySelectorAll(":scope > a").forEach(link => {
        link.remove();
    });

    const rowGames = games.slice(0, 5);
    const colGames = games.slice(5);
    rowGames.forEach(game => {
        shopRow.appendChild(createRowGame(game));
    });

    //append col
    colGames.forEach(game => {
        shopCol.appendChild(createColGame(game));
    });
}


//call getgame
async function loadShop() {

    shopStatus.textContent = "Loading...";

    try {
        const games = await fetchDatabaseGames();
        renderShop(games);
        shopStatus.textContent = games.length === 0
            ? "No games found."
            : `Showing ${games.length} games.`;
    } catch (error) {
        console.error("Failed to load database games.", error);
        shopStatus.textContent = `Games unavailable: ${error.message}`;
    }
}

loadShop();
