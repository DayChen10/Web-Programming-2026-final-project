const gameDialog = document.getElementById("gameDialog");

const gameForm = document.getElementById("gameForm");

const cancelButton =
    document.getElementById("cancelButton");

const saveButton =
    document.getElementById("saveButton");

const adminMessage =
    document.getElementById("adminMessage");

const formMessage =
    document.getElementById("formMessage");


let editingGameId = null;

async function initializeAdminPage() {

    try {

        const user = await getCurrentUser();

        if (!user) {

            window.location.href = "Login.html";

            return;
        }

        if (user.admin !== true) {

            window.location.href = "shop_index.html";

            return;
        }

        //document.getElementById("adminContent").hidden = false;

        await refreshGames();

    } catch (error) {

        console.error(error);

        //window.location.href = "shop_index.html";
    }
}

async function refreshGames() {

    const Games = await getMyGames();

    renderGames(Games);
}

function renderGames(Games) {

    const table = document.getElementById("gameTable");

    table.innerHTML = "";

    Games.forEach(Game => {

        const row = document.createElement("tr");


        const name = document.createElement("td");

        name.textContent = Game.name;


        const price = document.createElement("td");

        price.textContent = `NT$${Game.price}`;


        const stock = document.createElement("td");

        stock.textContent = Game.stock;


        const action = document.createElement("td");


        // Edit Button

        const editButton =
            document.createElement("button");

        editButton.textContent = "Edit";

        editButton.addEventListener("click", function () {

            openEditDialog(Game);

        });


        // Delete Button

        const deleteButton =
            document.createElement("button");

        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", function () {

            removeGame(Game.id);

        });


        action.append(editButton, deleteButton);

        row.append(name, price, stock, action);

        table.appendChild(row);

    });
}

function openEditDialog(Game) {

    editingGameId = Game.id;

    formMessage.textContent = "";

    document.getElementById("dialogTitle").textContent =
        "Edit Game";


    document.getElementById("gameId").value = Game.id;

    document.getElementById("gameId").readOnly = true;


    document.getElementById("gameName").value =
        Game.name;

    document.getElementById("gamePrice").value =
        Game.price;

    document.getElementById("gameStock").value =
        Game.stock;

    document.getElementById("gameImage").value =
        Game.image;

    document.getElementById("gameDescription").value =
        Game.description;


    gameDialog.showModal();
}

gameForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    const data = {

        name: document.getElementById("gameName").value,

        price: Number(
            document.getElementById("gamePrice").value
        ),

        stock: Number(
            document.getElementById("gameStock").value
        ),

        image: document.getElementById("gameImage").value,

        description:
            document.getElementById("gameDescription").value

    };

    saveButton.disabled = true;

    formMessage.textContent = "";

    adminMessage.textContent = "";

    try {

        if (editingGameId === null) {

            data.id = Number(
                document.getElementById("gameId").value
            );

            await createGame(data);

        } else {

            await updateGame(editingGameId, data);

        }

    } catch (error) {

        formMessage.textContent = error.message;

        return;

    } finally {

        saveButton.disabled = false;
    }

    gameDialog.close();

    adminMessage.textContent = "Game saved successfully";

    try {

        await refreshGames();

    } catch (error) {

        adminMessage.textContent =
            "Game saved, but failed to refresh game list";
    }
});

async function removeGame(id) {

    const confirmed = confirm(
        "Are you sure you want to delete this game?"
    );

    if (!confirmed) {
        return;
    }

    try {

        await deleteGame(id);

    } catch (error) {

        adminMessage.textContent = error.message;

        return;
    }

    adminMessage.textContent = "Game deleted successfully";

    try {

        await refreshGames();

    } catch (error) {

        adminMessage.textContent =
            "Game deleted, but failed to refresh game list";
    }
}

cancelButton.addEventListener("click", function () {

    gameDialog.close();

});

initializeAdminPage();