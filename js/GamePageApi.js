async function initializeGamePage() {

    const params = new URLSearchParams(window.location.search);
    // const id = Number(params.get("id"));
    const id = params.get("id");
    const requestedSource = params.get("source") || "auto";
    const source = ["auto", "mock", "database"].includes(requestedSource)
        ? requestedSource
        : "auto";
    const message = document.getElementById("gameMessage");
    const button = document.getElementById("ATCbutton");
    button.disabled = true;

    // 改為透過 API 取得商品資料
    // const Game = await getGame(id);
    let Game;
    try {
        Game = await getGame(id, source);
    } catch (error) {
        message.textContent = `Unable to load game: ${error.message}`;
        return;
    }

    if (!Game) {
        message.textContent = "Game was not found in the database or local catalog.";
        return;
    }

    console.log(id);

    const image = document.getElementById("image");
    image.alt = Game.name;
    await setGamePageImage(image, Game);
    document.getElementById("name").textContent = Game.name;
    document.getElementById("author").textContent = `Author:${Game.author}`;
    document.getElementById("description").textContent = Game.description;
    document.getElementById("price").textContent = `NT$${Game.price}`;
    message.textContent = Game.dataSource === "database"
        ? "Game details loaded from the database."
        : "Showing local mock data.";

    //button
    const cartGame = Games.find(item => String(item.id) === String(Game.id));

    if (!cartGame) {
        button.textContent = "Cart unavailable";
    } else if (Game.stock <= 0) {
        button.disabled = true;
        button.textContent = "Sold Out";
    } else {
        button.disabled = false;
        button.textContent = "Add to Cart";
    }

    //dectect Add to Cart buttom press
    const comfirm = document.getElementById("Comfirm");

    if (cartGame && Game.stock > 0) button.addEventListener("click", function () {
        console.log("xd")
        let cart = getCart();
        let existingItem = cart.find(item => item.id === cartGame.id);

        if (existingItem)
        {
            existingItem.quantity++;
        }
        else
        {
            cart.push({id: cartGame.id,quantity: 1});
        }

        saveCart(cart);
        comfirm.showModal();
    });
}

initializeGamePage();