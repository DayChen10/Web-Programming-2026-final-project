const loginForm = document.getElementById("loginform");

const loginButton = document.getElementById("loginBTN");

const loginMessage = document.getElementById("loginmessage");

loginForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const username = document.getElementById("username").value;

    const password = document.getElementById("password").value;

    loginButton.disabled = true;
    loginMessage.textContent = "Logging in...";

    try {

        const result = await login(username, password);

        loginMessage.textContent = result.message;

        window.location.href = "shop_index.html";

    } catch (error) {

        loginMessage.textContent = error.message;

    } finally {

        loginButton.disabled = false;

    }
});