
// Afficher ou masquer le mot de passe

const passwordInput = document.getElementById("password");
const togglePassword = document.getElementById("toggle-password");

if (passwordInput && togglePassword) {
    togglePassword.addEventListener("click", function () {

        if (passwordInput.type === "password") {
            passwordInput.type = "text";
            togglePassword.textContent = "◎";
            togglePassword.setAttribute(
                "aria-label",
                "Masquer le mot de passe"
            );
        } else {
            passwordInput.type = "password";
            togglePassword.textContent = "◉";
            togglePassword.setAttribute(
                "aria-label",
                "Afficher le mot de passe"
            );
        }

    });
}
