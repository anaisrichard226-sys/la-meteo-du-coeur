
const createGroupForm = document.getElementById("create-group-form");

if (createGroupForm) {
    createGroupForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const name = document.getElementById("group-name").value.trim();
        const description = document.getElementById("group-description").value.trim();
        const pseudo = document.getElementById("group-pseudo").value.trim();

        if (!name || !pseudo) {
            alert("Merci de renseigner le nom du groupe et ton pseudonyme.");
            return;
        }

        if (!window.supabaseClient) {
            alert("La connexion au serveur est indisponible.");
            return;
        }

        const submitButton = createGroupForm.querySelector(
            'button[type="submit"]'
        );

        if (submitButton) submitButton.disabled = true;

        try {
            // Vérifier que l'utilisateur est connecté
            const { data: userData, error: userError } =
                await window.supabaseClient.auth.getUser();

            if (userError || !userData.user) {
                alert("Tu dois être connecté pour créer un groupe.");
                window.location.href = "connexion.html";
                return;
            }

            // Créer le groupe dans Supabase
            const { data, error } = await window.supabaseClient.rpc(
                "create_group",
                {
                    p_name: name,
                    p_description: description,
                    p_member_name: pseudo
                }
            );

            if (error) {
                console.error(error);
                alert("Impossible de créer le groupe : " + error.message);
                return;
            }

            const newGroup = Array.isArray(data) ? data[0] : data;

            if (!newGroup) {
                alert("Le groupe n'a pas pu être créé.");
                return;
            }

            // Conserver le groupe sélectionné pour la page suivante
            sessionStorage.setItem(
                "meteoSelectedGroup",
                JSON.stringify(newGroup)
            );

            alert(
                "Ton groupe a été créé ! 🎉\n\n" +
                "Nom : " + newGroup.name + "\n" +
                "Code d'invitation : " + newGroup.invite_code +
                "\n\nConserve ce code pour inviter d'autres personnes."
            );

            window.location.href = "groupe-accueil.html";

        } catch (error) {
            console.error(error);
            alert("Une erreur inattendue est survenue.");
        } finally {
            if (submitButton) submitButton.disabled = false;
        }
    });
}
