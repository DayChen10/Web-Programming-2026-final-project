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

    const price = document.createElement("p");
    price.textContent = Number(game.price) === 0
        ? "Free"
        : `NT$${game.price}`;

    article.append(image, name, price);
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

    const price = document.createElement("p");
    price.textContent = Number(game.price) === 0
        ? "Free"
        : `NT$${game.price}`;

    div.append(image, name);
    article.append(div, price);
    link.appendChild(article);

    return link;
}


function renderShop(games) {
    shopRow.replaceChildren();
    shopCol.querySelectorAll(":scope > a").forEach(link => {
        link.remove();
    });

    // item in row shop
    const featuredIds = [1, 4, 3];
    const rowGames = featuredIds
        .map(id => games.find(game => Number(game.id) === id))
        .filter(Boolean);

    // col shop
    const colGames = games.filter(game =>
        !featuredIds.includes(Number(game.id))
    );

    //append row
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
        const ids = [1, 2, 3, 4, 5, 6];

        const games = await Promise.all(
            ids.map(id => getGame(id))
        );
        const validGames = games.filter(Boolean);

        console.table(validGames);

        renderShop(validGames);
        //debug
        shopStatus.textContent = validGames.length === 0
            ? "No games available."
            : "";

    } catch (error) {

        console.error("Failed to load games:", error);

        shopStatus.textContent = "Failed to load games.";

    }
}

loadShop();
