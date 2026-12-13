const logoutButton = document.getElementById("logout");
const loginLink = document.getElementById("loginLink");
const adminLink = document.getElementById("adminLink");

async function checkLoginStatus() {
    try {

        const user = await getCurrentUser();

        if (user) {//登入後

            loginLink.hidden = true;

            adminLink.hidden = user.role !== "admin";

            logoutButton.hidden = false;
        } else {//未登入

            loginLink.hidden = false;

            adminLink.hidden = true;

            logoutButton.hidden = true;

        }

    } catch (error) {

        console.error(error);

        loginLink.hidden = false;

        adminLink.hidden = true;

        logoutButton.hidden = true;

    }
}


logoutButton.addEventListener("click", async function() {
    
    try {
        
        await logout();
        
        window.location.href = "Login.html";
        
    } catch (error) {
        
        console.error(error);
        
    }
});
checkLoginStatus();