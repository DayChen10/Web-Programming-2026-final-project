const container = document.getElementById("Cartbase");
const cartMessage = document.getElementById("cartMessage");
const totalPrice = document.getElementById("sumprice");

function findCartProduct(item, databaseGames, databaseAvailable) {
    const itemId = String(item.id);
    const databaseGame = databaseGames.find(game => String(game.id) === itemId);
    if (databaseGame) return databaseGame;

    const mockGame = Games.find(game => String(game.id) === itemId);
    if (mockGame) {
        return findMatchingGame(databaseGames, mockGame) || mockGame;
    }

    if (!databaseAvailable && typeof item.name === "string" && Number.isFinite(Number(item.price))) {
        return {
            id: itemId,
            name: item.name,
            price: Number(item.price),
            image: item.image
        };
    }

    return null;
}

function renderCart(cart, products) {
    container.replaceChildren();
    let total = 0;

    if (cart.length === 0) {
        const row = document.createElement("tr");
        const cell = document.createElement("td");
        cell.colSpan = 4;
        cell.textContent = "Your cart is empty.";
        row.appendChild(cell);
        container.appendChild(row);
    }

    for (const item of cart) {
        const itemId = String(item.id);
        const product = products.get(itemId);
        const row = document.createElement("tr");

        const nameCell = document.createElement("td");
        nameCell.textContent = product?.name || item.name || "Unavailable game";

        const priceCell = document.createElement("td");
        priceCell.textContent = product
            ? Number(product.price) === 0 ? "Free" : `NT$${product.price}`
            : "Unavailable";

        const quantityCell = document.createElement("td");
        const quantity = document.createElement("span");
        quantity.textContent = String(item.quantity);

        const plus = document.createElement("button");
        plus.type = "button";
        plus.textContent = "+";
        plus.disabled = !product;
        plus.addEventListener("click", () => changeQuantity(itemId, 1));

        const minus = document.createElement("button");
        minus.type = "button";
        minus.textContent = "-";
        minus.addEventListener("click", () => changeQuantity(itemId, -1));

        const quantityControls = document.createElement("div");
        quantityControls.className = "cart-quantity-controls";
        quantityControls.append(minus, quantity, plus);
        quantityCell.appendChild(quantityControls);

        const optionsCell = document.createElement("td");
        const remove = document.createElement("button");
        remove.type = "button";
        remove.textContent = "Remove";
        remove.addEventListener("click", () => removeFromCart(itemId));
        optionsCell.appendChild(remove);

        row.append(nameCell, priceCell, quantityCell, optionsCell);
        container.appendChild(row);

        if (product && Number.isFinite(Number(product.price))) {
            total += Number(product.price) * item.quantity;
        }
    }

    totalPrice.textContent = `total price: NT$${total}`;
}

async function loadCart() {
    let databaseGames = [];
    let databaseAvailable = true;
    const messages = [];

    try {
        databaseGames = await fetchDatabaseGames();
    } catch (error) {
        databaseAvailable = false;
        console.error("Could not refresh game data for the cart.", error);
        messages.push("Game data could not be refreshed; saved cart items are shown when available.");
    }

    const products = new Map();
    const normalizedCart = [];
    let invalidItems = false;

    for (const item of getCart()) {
        if (!item || item.id === undefined || item.id === null
            || !Number.isInteger(item.quantity) || item.quantity < 1) {
            invalidItems = true;
            continue;
        }

        const product = findCartProduct(item, databaseGames, databaseAvailable);
        const itemId = String(product?.id ?? item.id);
        const normalizedItem = { ...item, id: itemId };

        if (product) {
            normalizedItem.name = product.name;
            normalizedItem.price = Number(product.price);
            normalizedItem.image = product.image;
            products.set(itemId, product);
        } else {
            products.set(itemId, null);
            messages.push("Some cart items could not be found and can be removed.");
        }

        const existingItem = normalizedCart.find(cartItem => String(cartItem.id) === itemId);
        if (existingItem) {
            existingItem.quantity += normalizedItem.quantity;
        } else {
            normalizedCart.push(normalizedItem);
        }
    }

    if (invalidItems) messages.push("Some invalid cart entries were removed.");

    saveCart(normalizedCart);
    cartMessage.textContent = [...new Set(messages)].join(" ");
    renderCart(normalizedCart, products);
}

function removeFromCart(id) {
    const cart = getCart().filter(item => String(item.id) !== String(id));
    saveCart(cart);
    loadCart();
}

function changeQuantity(id, change) {
    const cart = getCart();
    const item = cart.find(cartItem => String(cartItem.id) === String(id));
    if (!item) return;

    item.quantity += change;
    if (item.quantity < 1) {
        removeFromCart(id);
        return;
    }

    saveCart(cart);
    loadCart();
}

document.getElementById("ClearLS").addEventListener("click", function () {
    saveCart([]);
    loadCart();
});

loadCart();
