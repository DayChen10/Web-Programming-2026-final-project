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
        console.error("Unable to load game.", error);
        message.textContent = "Unable to load game.";
        return;
    }

    if (!Game) {
        message.textContent = "Game was not found.";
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
    message.textContent = "";

    button.disabled = false;
    button.textContent = "Add to Cart";

    //dectect Add to Cart buttom press
    const comfirm = document.getElementById("Comfirm");

    button.addEventListener("click", function () {
        const cart = getCart();
        const matchingItems = getCartEntriesForGame(cart, Game);
        const quantity = matchingItems.reduce((total, item) => {
            return total + (Number.isInteger(item.quantity) ? item.quantity : 0);
        }, 0);

        let cartItem;
        if (matchingItems.length > 0) {
            cartItem = matchingItems[0];
            cartItem.id = String(Game.id);
            cartItem.quantity = quantity + 1;
            for (const duplicate of matchingItems.slice(1)) {
                cart.splice(cart.indexOf(duplicate), 1);
            }
        } else {
            cartItem = { id: String(Game.id), quantity: 1 };
            cart.push(cartItem);
        }
        cartItem.name = Game.name;
        cartItem.price = Game.price;
        cartItem.image = Game.image;

        saveCart(cart);
        comfirm.showModal();
    });
}

initializeGamePage();