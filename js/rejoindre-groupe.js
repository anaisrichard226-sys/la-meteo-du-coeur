
const joinGroupForm = document.getElementById("join-group-form");
const inviteCodeInput = document.getElementById("invite-code");

const groupPreview = document.getElementById("group-preview");
const groupName = document.getElementById("group-name");
const groupDescription = document.getElementById("group-description");

const backToCodeButton = document.getElementById("back-to-code-button");
const joinMessage = document.getElementById("join-message");
const requestJoinButton = document.getElementById("request-join-button");

let selectedGroup = null;
let selectedCode = null;

// Quelques groupes fictifs pour la démonstration
const demoGroups = {
    "METEO2026": {
        name: "Les petits soleils",
        description: "Un espace pour partager des moments et construire des souvenirs ensemble.",
        members: []
    },
    "ENSEMBLE2026": {
        name: "Les explorateurs",
        description: "Un groupe pour échanger, découvrir et vivre de nouvelles expériences.",
        members: []
    }
};

// Récupérer les groupes créés dans le navigateur
function getGroups() {
    let savedGroups = {};

    try {
        savedGroups = JSON.parse(
            localStorage.getItem("meteoDemoGroups")
        ) || {};
    } catch (error) {
        savedGroups = {};
    }

    return {
        ...demoGroups,
        ...savedGroups
    };
}

// Rechercher un groupe avec son code
if (joinGroupForm) {
    joinGroupForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const inviteCode = inviteCodeInput.value.trim().toUpperCase();
        const groups = getGroups();

        selectedGroup = groups[inviteCode] || null;
        selectedCode = inviteCode;

        joinMessage.textContent = "";

        if (!selectedGroup) {
            joinMessage.textContent =
                "Aucun groupe ne correspond à ce code. Vérifie-le et réessaie.";
            return;
        }

        groupName.textContent = selectedGroup.name;
        groupDescription.textContent = selectedGroup.description;

        joinGroupForm.hidden = true;
        groupPreview.hidden = false;
    });
}

// Revenir à la saisie du code
if (backToCodeButton) {
    backToCodeButton.addEventListener("click", function () {
        groupPreview.hidden = true;
        joinGroupForm.hidden = false;

        inviteCodeInput.value = "";
        joinMessage.textContent = "";
        selectedGroup = null;
        selectedCode = null;
    });
}

// Rejoindre le groupe trouvé
if (requestJoinButton) {
    requestJoinButton.addEventListener("click", function () {
        if (!selectedGroup || !selectedCode) {
            return;
        }

        // Récupérer les groupes enregistrés
        let savedGroups = {};

        try {
            savedGroups = JSON.parse(
                localStorage.getItem("meteoDemoGroups")
            ) || {};
        } catch (error) {
            savedGroups = {};
        }

        // Récupérer le pseudonyme de démonstration
        let utilisateur = null;

        try {
            utilisateur = JSON.parse(
                sessionStorage.getItem("meteoDemoUser")
            );
        } catch (error) {
            utilisateur = null;
        }

        const pseudo = utilisateur?.pseudo || "Visiteur";

        // Ajouter le membre au groupe
        const groupToJoin = {
            ...selectedGroup,
            members: selectedGroup.members || []
        };

        if (!groupToJoin.members.includes(pseudo)) {
            groupToJoin.members.push(pseudo);
        }

        // Enregistrer le groupe et le groupe sélectionné
        savedGroups[selectedCode] = groupToJoin;

        localStorage.setItem(
            "meteoDemoGroups",
            JSON.stringify(savedGroups)
        );

        sessionStorage.setItem(
            "meteoSelectedGroup",
            JSON.stringify(groupToJoin)
        );

        joinMessage.textContent =
            "Tu as rejoint le groupe ! Bienvenue 💛";

        window.location.href = "groupe-accueil.html";
    });
}
