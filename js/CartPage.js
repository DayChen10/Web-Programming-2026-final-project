const getcart = getCart();

const container = document.getElementById("Cartbase");

let total = 0;

getcart.forEach(function (item) {
    const product = Games.find(p => p.id === item.id);
    //row
    const row = document.createElement("tr");
    //element
    const nameCell = document.createElement("td");
    const priceCell = document.createElement("td");
    const Amount = document.createElement("td");
    const plus = document.createElement("button");
    const minus = document.createElement("button");
    const Option = document.createElement("button");
    //elemet's content
    nameCell.textContent = product.name;
    priceCell.textContent = product.price;
    Amount.textContent = item.quantity;
    plus.textContent = "+";
    minus.textContent = "-";
    Option.textContent = "remove item";
    //class
    plus.className = "removebtn"
    minus.className = "removebtn"
    Option.className = "removebtn"
    //put element ito row
    row.appendChild(nameCell);
    row.appendChild(priceCell);
    row.appendChild(Amount);
    row.appendChild(plus);
    row.appendChild(minus);
    row.appendChild(Option);
    //add row into Cart base 
    container.appendChild(row);

    //detect
    plus.addEventListener("click", function () {
        Add(item.id);
    });
    minus.addEventListener("click", function () {
        Minus(item.id);
    });
    Option.addEventListener("click", function () {
        removeFromCart(item.id);
    });

    total += product.price*item.quantity

});

const totalprice = document.getElementById("sumprice");

totalprice.textContent = `total price: NT$${total}`;

function removeFromCart(id) {
    let cart = getCart();

    cart = cart.filter(item => item.id !== id);

    saveCart(cart);

    window.location.reload();
}

function Add(id) {
    let cart = getCart();

    const item = cart.find(p => p.id === id);
    const Game = Games.find(p => p.id === id);

    amount = item.quantity + 1;

    if(amount > Game.stock){
        return;
    }
    else{
        item.quantity = amount;
        saveCart(cart);
        window.location.reload();
    }
}

function Minus(id) {
    let cart = getCart();

    const item = cart.find(p => p.id === id);
    const Game = Games.find(p => p.id === id);

    amount = item.quantity - 1;

    if(amount == 0){
        removeFromCart(id);
        return;
    }

    item.quantity = amount;
    saveCart(cart);
    window.location.reload();
}

const ClearLS = document.getElementById("ClearLS");

ClearLS.addEventListener("click", function () {
    console.log("clear");
    localStorage.clear();
    window.location.reload();
});