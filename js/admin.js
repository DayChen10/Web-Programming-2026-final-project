const gameDialog = document.getElementById("gameDialog");
const gameForm = document.getElementById("gameForm");
const addGameButton = document.getElementById("addGameButton");
const cancelButton = document.getElementById("cancelButton");
const saveButton = document.getElementById("saveButton");
const adminMessage = document.getElementById("adminMessage");
const formMessage = document.getElementById("formMessage");
const gameTable = document.getElementById("gameTable");
const gameIdField = document.getElementById("gameIdField");
const gameIdInput = document.getElementById("gameId");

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

        await refreshGames();
    } catch (error) {
        console.error("Could not initialize the admin page.", error);
        adminMessage.textContent = "Unable to load games. Please try again.";
    }
}

async function refreshGames() {
    renderGames(await getMyGames());
}

function renderGames(games) {
    gameTable.replaceChildren();

    if (games.length === 0) {
        const row = document.createElement("tr");
        const cell = document.createElement("td");
        cell.colSpan = 3;
        cell.textContent = "No games found.";
        row.appendChild(cell);
        gameTable.appendChild(row);
        return;
    }

    for (const game of games) {
        const row = document.createElement("tr");

        const name = document.createElement("td");
        name.textContent = game.name;

        const price = document.createElement("td");
        price.textContent = Number(game.price) === 0 ? "Free" : `NT$${game.price}`;

        const actions = document.createElement("div");
        actions.className = "admin-actions";

        const editButton = document.createElement("button");
        editButton.type = "button";
        editButton.textContent = "Edit";
        editButton.addEventListener("click", () => openEditDialog(game));

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.textContent = "Delete";
        deleteButton.addEventListener("click", () => removeGame(game.id));

        actions.append(editButton, deleteButton);

        const actionCell = document.createElement("td");
        actionCell.appendChild(actions);

        row.append(name, price, actionCell);
        gameTable.appendChild(row);
    }
}

function openAddDialog() {
    editingGameId = null;
    gameForm.reset();
    gameIdField.hidden = true;
    formMessage.textContent = "";
    adminMessage.textContent = "";
    document.getElementById("dialogTitle").textContent = "Add Game";
    saveButton.textContent = "Create Game";
    gameDialog.showModal();
}

function openEditDialog(game) {
    editingGameId = String(game.id);
    gameIdField.hidden = false;
    gameIdInput.value = editingGameId;
    formMessage.textContent = "";
    adminMessage.textContent = "";
    document.getElementById("dialogTitle").textContent = "Edit Game";
    saveButton.textContent = "Save Changes";

    document.getElementById("gameName").value = game.name;
    document.getElementById("gamePrice").value = game.price;
    document.getElementById("gameImage").value = game.image || "";
    document.getElementById("gameDescription").value = game.description || "";

    gameDialog.showModal();
}

gameForm.addEventListener("submit", async event => {
    event.preventDefault();

    const data = {
        name: document.getElementById("gameName").value.trim(),
        price: Number(document.getElementById("gamePrice").value),
        image: document.getElementById("gameImage").value.trim(),
        description: document.getElementById("gameDescription").value.trim()
    };
    const isCreating = editingGameId === null;

    saveButton.disabled = true;
    formMessage.textContent = "";
    adminMessage.textContent = "";

    try {
        if (isCreating) {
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
    gameForm.reset();
    editingGameId = null;
    adminMessage.textContent = isCreating
        ? "Game created successfully."
        : "Game updated successfully.";

    try {
        await refreshGames();
    } catch (error) {
        console.error("Could not refresh the game list.", error);
        adminMessage.textContent = "Game saved, but the list could not be refreshed.";
    }
});

async function removeGame(id) {
    if (!confirm("Are you sure you want to delete this game?")) return;

    adminMessage.textContent = "";
    try {
        await deleteGame(id);
        adminMessage.textContent = "Game deleted successfully.";
        await refreshGames();
    } catch (error) {
        console.error("Could not delete the game.", error);
        adminMessage.textContent = error.message;
    }
}

addGameButton.addEventListener("click", openAddDialog);

cancelButton.addEventListener("click", () => {
    gameDialog.close();
    gameForm.reset();
    editingGameId = null;
});

initializeAdminPage();
