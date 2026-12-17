async function initializeGamePage() {

    const params = new URLSearchParams(window.location.search);
    const id = Number(params.get("id"));

    // 改為透過 API 取得商品資料
    const Game = await getGame(id);

    console.log(id);

    document.getElementById("image").src = Game.image;
    document.getElementById("name").textContent = Game.name;
    document.getElementById("author").textContent = `Author:${Game.author}`;
    document.getElementById("description").textContent = Game.description;
    document.getElementById("price").textContent = `NT$${Game.price}`;

    //button
    const button = document.getElementById("ATCbutton");

    if (Game.stock <= 0) {
        button.disabled = true;
        button.textContent = "Sold Out";
    } else {
        button.disabled = false;
        button.textContent = "Add to Cart";
    }

    //dectect Add to Cart buttom press
    const comfirm = document.getElementById("Comfirm");

    button.addEventListener("click", function () {
        console.log("xd")
        let cart = getCart();
        let existingItem = cart.find(item => item.id === id);

        if (existingItem)
        {
            existingItem.quantity++;
        }
        else
        {
            cart.push({id: id,quantity: 1});
        }

        saveCart(cart);
        comfirm.showModal();
    });
}

initializeGamePage();