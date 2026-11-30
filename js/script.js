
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



// Afficher ou masquer les mots de passe

const passwordToggles = document.querySelectorAll(".toggle-password");

passwordToggles.forEach(function (toggle) {
    toggle.addEventListener("click", function () {
        const input = document.getElementById(toggle.dataset.target);

        if (input.type === "password") {
            input.type = "text";
            toggle.textContent = "◎";
            toggle.setAttribute("aria-label", "Masquer le mot de passe");
        } else {
            input.type = "password";
            toggle.textContent = "◉";
            toggle.setAttribute("aria-label", "Afficher le mot de passe");
        }
    });
});
