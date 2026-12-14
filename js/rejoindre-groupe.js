
const client = window.supabaseClient;

const joinGroupForm = document.getElementById("join-group-form");
const inviteCodeInput = document.getElementById("invite-code");

const groupPreview = document.getElementById("group-preview");
const groupName = document.getElementById("group-name");
const groupDescription = document.getElementById("group-description");

const backToCodeButton = document.getElementById("back-to-code-button");
const joinMessage = document.getElementById("join-message");
const requestJoinButton = document.getElementById("request-join-button");

const myGroupsList = document.getElementById("my-groups-list");

let selectedGroup = null;
let selectedCode = null;

// Vérifier la connexion de l'utilisateur
async function getCurrentUser() {
    const { data, error } = await client.auth.getUser();

    if (error || !data.user) {
        window.location.href = "connexion.html";
        return null;
    }

    return data.user;
}

// Charger les groupes déjà rejoints
async function loadMyGroups() {
    myGroupsList.textContent = "Chargement de tes groupes...";

    const user = await getCurrentUser();

    if (!user) return;

    const { data, error } = await client
        .from("group_members")
        .select(`
            group_id,
            role,
            groups (
                id,
                name,
                description
            )
        `)
        .eq("user_id", user.id);

    if (error) {
        console.error(error);
        myGroupsList.textContent =
            "Impossible de charger tes groupes pour le moment.";
        return;
    }

    myGroupsList.replaceChildren();

    if (!data || data.length === 0) {
        myGroupsList.textContent =
            "Tu n'as pas encore rejoint de groupe.";
        return;
    }

    data.forEach((membership) => {
        const group = membership.groups;

        if (!group) return;

        const card = document.createElement("article");
        card.className = "choice-card";

        const title = document.createElement("h3");
        title.textContent = group.name;

        const description = document.createElement("p");
        description.textContent =
            group.description || "Un espace à partager.";

        const button = document.createElement("button");
        button.type = "button";
        button.textContent = "Ouvrir le groupe";

        button.addEventListener("click", () => {
            sessionStorage.setItem(
                "meteoSelectedGroup",
                JSON.stringify(group)
            );

            window.location.href = "groupe-accueil.html";
        });

        card.append(title, description, button);
        myGroupsList.appendChild(card);
    });
}

// Rechercher un groupe avec son code
if (joinGroupForm) {
    joinGroupForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const user = await getCurrentUser();
        if (!user) return;

        const inviteCode = inviteCodeInput.value.trim().toUpperCase();

        joinMessage.textContent = "Recherche du groupe...";

        const { data, error } = await client
            .rpc("preview_group", {
                p_invite_code: inviteCode
            });

        if (error) {
            console.error(error);
            joinMessage.textContent =
                "Une erreur est survenue pendant la recherche.";
            return;
        }

        if (!data || data.length === 0) {
            joinMessage.textContent =
                "Aucun groupe ne correspond à ce code. Vérifie-le et réessaie.";
            return;
        }

        selectedGroup = data[0];
        selectedCode = inviteCode;

        groupName.textContent = selectedGroup.name;
        groupDescription.textContent =
            selectedGroup.description || "";

        joinGroupForm.hidden = true;
        groupPreview.hidden = false;
        joinMessage.textContent = "";
    });
}

// Revenir à la saisie du code
if (backToCodeButton) {
    backToCodeButton.addEventListener("click", () => {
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
    requestJoinButton.addEventListener("click", async () => {
        if (!selectedGroup || !selectedCode) return;

        requestJoinButton.disabled = true;
        joinMessage.textContent = "Inscription au groupe...";

        const { data, error } = await client
            .rpc("join_group", {
                p_invite_code: selectedCode
            });

        requestJoinButton.disabled = false;

        if (error) {
            console.error(error);
            joinMessage.textContent =
                "Impossible de rejoindre ce groupe : " + error.message;
            return;
        }

        const joinedGroup = Array.isArray(data) ? data[0] : data;

        if (!joinedGroup) {
            joinMessage.textContent =
                "Le groupe n'a pas pu être récupéré.";
            return;
        }

        sessionStorage.setItem(
            "meteoSelectedGroup",
            JSON.stringify(joinedGroup)
        );

        joinMessage.textContent =
            "Tu as rejoint le groupe ! Bienvenue 💛";

        window.location.href = "groupe-accueil.html";
    });
}

// Charger automatiquement les groupes à l'ouverture
loadMyGroups();
