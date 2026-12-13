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
    if (USE_MOCK_AUTH) {

        if (MOCK_USER_ROLE === "guest") {
            return null;
        }

        return {
            id: 1,
            username: "TestUser",
            role: MOCK_USER_ROLE
        };
    }

    // Real backend API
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