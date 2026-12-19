//get game information using id GET
async function getGame(id) {

    try {

        const response = await fetch(
            `${API_BASE_URL}/games/${id}`
        );

        if (!response.ok) {
            throw new Error(`HTTP Error: ${response.status}`);
        }

        return await response.json();

    } catch (error) {

        console.warn("Fetch failed. Using data from Shtem_shop");
        console.error(error);

        const Game = Games.find(item => item.id === id);

        return Game;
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