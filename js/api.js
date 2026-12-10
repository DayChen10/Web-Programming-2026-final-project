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