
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


// =====================================
// ESPACE COMMUNAUTAIRE
// =====================================


const boutonsMeteo = document.querySelectorAll(".meteo-bouton");
const statutMeteo = document.getElementById("communaute-meteo-statut");

boutonsMeteo.forEach(function (bouton) {

    bouton.addEventListener("click", function () {

        boutonsMeteo.forEach(function (b) {
            b.classList.remove("active");
        });

        bouton.classList.add("active");

        const meteo = bouton.dataset.meteo;

        statutMeteo.textContent = "Ta météo du jour : " + meteo + " 💛";

    });

});


// =====================================
// 2. MUR DU SOUTIEN
// =====================================

const formulaire = document.getElementById("communaute-formulaire");
const champMessage = document.getElementById("communaute-message");
const filMessages = document.getElementById("communaute-fil");
const statutPublication = document.getElementById("communaute-publication-statut");

if (formulaire) {

    formulaire.addEventListener("submit", function (event) {

        event.preventDefault();

        const message = champMessage.value.trim();

        if (message === "") {
            return;
        }

        const publication = document.createElement("article");
        publication.classList.add("communaute-publication");

        const auteur = document.createElement("div");
        auteur.classList.add("publication-auteur");

        const avatar = document.createElement("span");
        avatar.classList.add("publication-avatar");
        avatar.textContent = "☁️";

        const pseudo = document.createElement("strong");
        pseudo.textContent = "Nuage " + Math.floor(Math.random() * 90 + 10);

        auteur.appendChild(avatar);
        auteur.appendChild(pseudo);

        const texte = document.createElement("p");
        texte.textContent = message;

        const reactions = document.createElement("div");
        reactions.classList.add("publication-reactions");

        const boutonPresence = document.createElement("button");
        boutonPresence.type = "button";
        boutonPresence.dataset.reaction = "present";
        boutonPresence.textContent = "Je suis là 💛 0";

        const boutonMoiAussi = document.createElement("button");
        boutonMoiAussi.type = "button";
        boutonMoiAussi.dataset.reaction = "moi-aussi";
        boutonMoiAussi.textContent = "Moi aussi 🫂 0";

        reactions.appendChild(boutonPresence);
        reactions.appendChild(boutonMoiAussi);

        publication.appendChild(auteur);
        publication.appendChild(texte);
        publication.appendChild(reactions);

        filMessages.prepend(publication);

        champMessage.value = "";

        statutPublication.textContent = "Ton message a été publié ! 💛";

    });

}

// =====================================
// 3. REACTIONS AUX PUBLICATIONS
// =====================================

const fil = document.getElementById("communaute-fil");

if (fil) {

    fil.addEventListener("click", function (event) {

        const bouton = event.target.closest("[data-reaction]");

        if (!bouton || !fil.contains(bouton)) {
            return;
        }

        if (bouton.dataset.clique === "oui") {
            return;
        }

        bouton.dataset.clique = "oui";

        const nombre = bouton.querySelector("span");

        if (nombre) {
            nombre.textContent = Number(nombre.textContent) + 1;
        } else {
            const compteur = document.createElement("span");
            compteur.textContent = " 1";
            bouton.appendChild(compteur);
        }

        bouton.style.backgroundColor = "#DCE6DC";

    });

}


// =====================================
// 4. SALON D'ECOUTE
// =====================================

const boutonEcoute = document.getElementById("demander-ecoute");
const statutEcoute = document.getElementById("ecoute-statut");

if (boutonEcoute && statutEcoute) {

    boutonEcoute.addEventListener("click", function () {

        statutEcoute.textContent =
            "Ta demande est en attente d'une personne disponible. 💛";

        boutonEcoute.textContent = "Demande en attente...";
        boutonEcoute.disabled = true;

    });

}


// =====================================
// 5. SALLES DE PAROLE
// =====================================

const boutonsSalles = document.querySelectorAll(".salle-carte");
const detailsSalle = document.getElementById("salle-details");
const nomSalle = document.getElementById("salle-nom");
const descriptionSalle = document.getElementById("salle-description");
const boutonRejoindre = document.getElementById("rejoindre-salle");
const statutSalle = document.getElementById("salle-statut");

const informationsSalles = {
    etudes: {
        nom: "📚 Salle Études",
        description: "Un espace pour parler des cours, des examens, du stress et partager ses expériences."
    },
    famille: {
        nom: "🏡 Salle Famille",
        description: "Un espace pour échanger sur les relations familiales, les joies et les difficultés."
    },
    amitie: {
        nom: "🧸 Salle Amitié",
        description: "Un espace pour parler des amitiés, des rencontres et des relations."
    },
    amour: {
        nom: "💌 Salle Amour",
        description: "Un espace pour partager ses sentiments, ses histoires et ses questionnements amoureux."
    }
};

let salleSelectionnee = "";

boutonsSalles.forEach(function (bouton) {

    bouton.addEventListener("click", function () {

        salleSelectionnee = bouton.dataset.salle;

        nomSalle.textContent = informationsSalles[salleSelectionnee].nom;

        descriptionSalle.textContent =
            informationsSalles[salleSelectionnee].description;

        statutSalle.textContent = "";

        boutonRejoindre.disabled = false;
        boutonRejoindre.textContent = "Rejoindre la salle 🌷";

        detailsSalle.hidden = false;

        detailsSalle.scrollIntoView({
            behavior: "smooth",
            block: "nearest"
        });

    });

});

if (boutonRejoindre) {

    boutonRejoindre.addEventListener("click", function () {

        statutSalle.textContent =
            "Tu as rejoint la salle " +
            informationsSalles[salleSelectionnee].nom +
            ". Bienvenue ! 💛";

        boutonRejoindre.textContent = "Salle rejointe ✓";
        boutonRejoindre.disabled = true;

    });

}




// =====================================
// INSCRIPTION ET CONNEXION AVEC SUPABASE
// =====================================

// INSCRIPTION
const signupForm = document.getElementById("signup-form");

if (signupForm) {
    signupForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const email = document.getElementById("email").value.trim();
        const pseudo = document.getElementById("pseudo").value.trim();
        const password = document.getElementById("password").value;
        const confirmPassword = document.getElementById("confirm-password").value;

        if (password !== confirmPassword) {
            alert("Les deux mots de passe ne correspondent pas.");
            return;
        }

        if (!window.supabaseClient) {
            alert("La connexion au serveur est indisponible.");
            return;
        }

        try {
            const { data, error } = await window.supabaseClient.auth.signUp({
                email: email,
                password: password,
                options: {
                    data: {
                        pseudo: pseudo
                    }
                }
            });

            if (error) {
                alert("Erreur lors de l'inscription : " + error.message);
                return;
            }

            // Si la confirmation par e-mail est désactivée,
            // l'utilisateur dispose immédiatement d'une session.
            if (data.session) {
                sessionStorage.setItem(
                    "meteoDemoUser",
                    JSON.stringify({
                        email: email,
                        pseudo: pseudo
                    })
                );

                alert("Bienvenue " + pseudo + " ! Ton compte a été créé.");

                window.location.href = "choix-espace.html";
            } else {
                // Si la confirmation est activée dans Supabase.
                alert(
                    "Ton compte a été créé ! Consulte ta boîte mail " +
                    "pour confirmer ton adresse, puis connecte-toi."
                );
            }

        } catch (error) {
            console.error(error);
            alert("Une erreur inattendue est survenue pendant l'inscription.");
        }
    });
}


// =====================================
// CONNEXION
// =====================================

const loginForm = document.getElementById("login-form");

if (loginForm) {
    loginForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;

        if (!window.supabaseClient) {
            alert("La connexion au serveur est indisponible.");
            return;
        }

        try {
            const { data, error } =
                await window.supabaseClient.auth.signInWithPassword({
                    email: email,
                    password: password
                });

            if (error) {
                alert("Impossible de se connecter : " + error.message);
                return;
            }

            // Récupérer le pseudonyme enregistré dans le profil.
            const { data: profile } = await window.supabaseClient
                .from("profiles")
                .select("pseudo")
                .eq("id", data.user.id)
                .maybeSingle();

            const pseudo =
                profile?.pseudo ||
                data.user.user_metadata?.pseudo ||
                email.split("@")[0];

            // Conserver ces informations pour les anciennes pages
            // qui les utilisent encore. Aucun mot de passe n'est stocké.
            sessionStorage.setItem(
                "meteoDemoUser",
                JSON.stringify({
                    email: email,
                    pseudo: pseudo
                })
            );

            alert("Connexion réussie ! Bienvenue " + pseudo + " 🌤️");

            window.location.href = "choix-espace.html";

        } catch (error) {
            console.error(error);
            alert("Une erreur inattendue est survenue pendant la connexion.");
        }
    });
}
