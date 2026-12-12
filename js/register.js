const loginForm = document.getElementById("loginform");

const loginButton = document.getElementById("loginBTN");

const loginMessage = document.getElementById("loginmessage");

loginForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const username =
        document.getElementById("username").value.trim();

    const password =
        document.getElementById("password").value;

    const confirmPassword =
        document.getElementById("cfpassword").value;


    // 前端表單驗證

    if (username.length < 3) {

        loginMessage.textContent =
            "Username is too short";

        return;
    }

    if (password !== confirmPassword) {

        loginMessage.textContent =
            "Passwords do not match";

        return;
    }


    loginButton.disabled = true;
    loginMessage.textContent = "Registering...";

    try {

        const result = await register(
            username,
            password
        );

        loginMessage.textContent = result.message;

        window.location.href = "Login.html";

    } catch (error) {

        loginMessage.textContent = error.message;

    } finally {

        loginButton.disabled = false;

    }
});