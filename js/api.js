//get game information using id GET
async function getGame(id, source = "auto") {
    const stringId = String(id ?? "");
    const localGame = Games.find(item => String(item.id) === stringId);
    const isDatabaseId = /^[a-f\d]{24}$/i.test(stringId);

    if (!["auto", "mock", "database"].includes(source)) {
        throw new Error(`Unknown game data source "${source}".`);
    }
    if (source === "mock") {
        if (!localGame) throw new Error(`Game ID "${stringId}" is not in the local catalog.`);
        return { ...localGame, dataSource: "mock" };
    }
    if (source === "auto" && localGame && !isDatabaseId) {
        return { ...localGame, dataSource: "mock" };
    }

    try {
        if (!isDatabaseId && !localGame) {
            throw new Error(`Game ID "${stringId}" is not in the local catalog.`);
        }

        // Previous default behavior preferred a database name match for every local ID.
        const response = await fetch(
            isDatabaseId
                ? `${API_BASE_URL}/games/${encodeURIComponent(stringId)}`
                : `${API_BASE_URL}/games`
        );

        if (!response.ok) {
            throw new Error(`HTTP Error: ${response.status}`);
        }

        const result = await response.json();
        if (isDatabaseId) {
            const matchingLocalGame = Games.find(
                item => item.name.trim().toLowerCase() === result.name?.trim().toLowerCase()
            );
            return matchingLocalGame
                ? {
                    ...matchingLocalGame,
                    ...result,
                    id: matchingLocalGame.id,
                    stock: result.stock ?? matchingLocalGame.stock,
                    dataSource: "database"
                }
                : { ...result, dataSource: "database" };
        }

        if (!Array.isArray(result)) {
            throw new Error("The games API returned an invalid response.");
        }

        const databaseGame = result.find(
            game => typeof game.name === "string"
                && game.name.trim().toLowerCase() === localGame.name.trim().toLowerCase()
        );
        if (databaseGame) {
            return {
                ...localGame,
                ...databaseGame,
                id: localGame.id,
                stock: databaseGame.stock ?? localGame.stock,
                dataSource: "database"
            };
        }

        if (source === "database") {
            throw new Error(`No database game matched "${localGame.name}".`);
        }

        console.warn(`No database game matched "${localGame.name}"; using local mock data.`);
        return { ...localGame, dataSource: "mock" };

    } catch (error) {
        if (source === "database" || !localGame) {
            throw error;
        }

        console.warn("Database lookup failed. Using local mock data.");
        console.error(error);
        // Previous strict comparison did not match IDs read from the URL as strings:
        // const Game = Games.find(item => item.id === id);
        return { ...localGame, dataSource: "mock" };
    }
}


//login POST

async function login(username, password) {

    const response = await fetch(
        `${API_BASE_URL}/user/login`,
        {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            credentials: "include",

            body: JSON.stringify({
                username: username,
                password: password
            })
        }
    );

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || "Login failed");
    }

    return result;
}

//register POST

async function register(username, password) {

    const response = await fetch(
        `${API_BASE_URL}/user/register`,
        {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            credentials: "include",

            body: JSON.stringify({
                username: username,
                password: password
            })
        }
    );

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || "Registration failed");
    }

    return result;
}
//確認目前登入+cookie
async function getCurrentUser() {

    // 測試用登入 

    // if (USE_MOCK_AUTH) {
    //     return {
    //         username: "TestUser",
    //         admin: MOCK_USER_ADMIN
    //     };
    // }


    // 實際後端對街
    const response = await fetch(
        `${API_BASE_URL}/auth/me`,
        {
            credentials: "include"
        }
    );

    if (response.status === 401) {
        return null;
    }

    if (!response.ok) {
        throw new Error("Failed to check login status");
    }

    return await response.json();
}
//登出
async function logout() {

    const response = await fetch(
        `${API_BASE_URL}/user/logout`,
        {
            method: "POST",

            credentials: "include"
        }
    );

    if (!response.ok) {
        throw new Error("Logout failed");
    }
}
//get game for admin page
async function getMyGames() {
    // Previous mock-only lookup:
    // if (USE_MOCK_AUTH) {
    //     const user = await getCurrentUser();
    //     if (!user || user.admin !== true) {
    //         throw new Error("Permission denied");
    //     }
    //     return Games.filter(item => item.author === user.username);
    // }

    const response = await fetch(
        `${API_BASE_URL}/author/games`,
        {
            method: "GET",
            credentials: "include"
        }
    );

    // Previous generic failure:
    // if (!response.ok) {
    //     throw new Error("Failed to load games");
    // }
    if (!response.ok) {
        const result = await response.json();
        throw new Error(result.message || "Failed to load games.");
    }

    return await response.json();
}

async function createGame(data) {
    const response = await fetch(`${API_BASE_URL}/games`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.message || "Failed to create game.");
    return result;
}

//change stuff in admin page
async function updateGame(id, data) {

    const response = await fetch(
        `${API_BASE_URL}/games/${id}`,
        {
            method: "PATCH",

            credentials: "include",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(data)
        }
    );

    // Previous generic failure:
    // if (!response.ok) {
    //     throw new Error("Failed to update game");
    // }
    const result = await response.json();
    if (!response.ok) throw new Error(result.message || "Failed to update game.");
    return result;
}
//delete game in admin page
async function deleteGame(id) {

    const response = await fetch(
        `${API_BASE_URL}/games/${id}`,
        {
            method: "DELETE",
            credentials: "include"
        }
    );

    if (!response.ok) {
        // Previous generic failure: throw new Error("Failed to delete game");
        const result = await response.json();
        throw new Error(result.message || "Failed to delete game.");
    }
}