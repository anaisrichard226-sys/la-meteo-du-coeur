
const joinGroupForm = document.getElementById("join-group-form");
const inviteCodeInput = document.getElementById("invite-code");

const groupPreview = document.getElementById("group-preview");
const groupName = document.getElementById("group-name");
const groupDescription = document.getElementById("group-description");

const backToCodeButton = document.getElementById("back-to-code-button");
const joinMessage = document.getElementById("join-message");
const requestJoinButton = document.getElementById("request-join-button");

// Groupes fictifs pour les premiers tests
const groups = {
    "METEO2026": {
        name: "Les petits soleils",
        description: "Un espace pour partager des moments et construire des souvenirs ensemble."
    },
    "ENSEMBLE2026": {
        name: "Les explorateurs",
        description: "Un groupe pour échanger, découvrir et vivre de nouvelles expériences."
    }
};

// Vérification du code d'invitation
joinGroupForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const inviteCode = inviteCodeInput.value.trim().toUpperCase();
    const group = groups[inviteCode];

    joinMessage.textContent = "";

    if (!group) {
        alert("Ce code d'invitation ne correspond à aucun groupe.");
        return;
    }

    groupName.textContent = group.name;
    groupDescription.textContent = group.description;

    joinGroupForm.hidden = true;
    groupPreview.hidden = false;
});

// Retour au formulaire
backToCodeButton.addEventListener("click", function () {
    groupPreview.hidden = true;
    joinGroupForm.hidden = false;

    inviteCodeInput.value = "";
    joinMessage.textContent = "";
});


requestJoinButton.addEventListener("click", function () {
    window.location.href = "groupe.html";
});