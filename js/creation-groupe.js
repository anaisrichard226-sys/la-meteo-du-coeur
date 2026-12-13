
const createGroupForm = document.getElementById("create-group-form");

if (createGroupForm) {
    createGroupForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const name = document.getElementById("group-name").value.trim();
        const description = document.getElementById("group-description").value.trim();
        const pseudo = document.getElementById("group-pseudo").value.trim();

        if (!name || !pseudo) {
            alert("Merci de renseigner le nom du groupe et ton pseudonyme.");
            return;
        }

        // Récupération des groupes déjà créés
        let groups = {};

        try {
            groups = JSON.parse(localStorage.getItem("meteoDemoGroups")) || {};
        } catch (error) {
            groups = {};
        }

        // Création d'un code d'invitation unique
        let inviteCode;

        do {
            inviteCode = "METEO-" + Math.random()
                .toString(36)
                .substring(2, 6)
                .toUpperCase();
        } while (groups[inviteCode]);

        const newGroup = {
            name: name,
            description: description || "Un espace pour partager et échanger ensemble.",
            creator: pseudo,
            inviteCode: inviteCode,
            members: [pseudo]
        };

        groups[inviteCode] = newGroup;

        localStorage.setItem("meteoDemoGroups", JSON.stringify(groups));

        sessionStorage.setItem(
            "meteoSelectedGroup",
            JSON.stringify(newGroup)
        );

        alert(
            "Ton groupe a été créé ! 🎉\n\n" +
            "Nom : " + name + "\n" +
            "Code d'invitation : " + inviteCode +
            "\n\nConserve ce code pour inviter d'autres personnes."
        );

        window.location.href = "groupe-accueil.html";
    });
}
