/* =====================================
   MENTOR SOLO SIMULÉ EN JAVASCRIPT
   Réponses préparées, sans API ni IA réelle.
===================================== */

(function initSoloMentor() {
    const form = document.getElementById("solo-mentor-form");
    const input = document.getElementById("solo-mentor-input");
    const conversation = document.getElementById("solo-mentor-conversation");
    const status = document.getElementById("solo-mentor-status");

    if (!form || !input || !conversation) return;

    const historyKey = "meteoDuCoeur.soloMentor.v1";

    const welcome =
        "Bonjour ! Je suis là pour t'aider à réfléchir, sans jugement. Qu'aimerais-tu aborder aujourd'hui ?";

    let history = [];

    try {
        history = JSON.parse(localStorage.getItem(historyKey) || "[]");
    } catch (_) {
        history = [];
    }

    function saveHistory() {
        history = history.slice(-50);

        try {
            localStorage.setItem(historyKey, JSON.stringify(history));
        } catch (_) {
            if (status) {
                status.textContent =
                    "Le navigateur ne permet pas d'enregistrer davantage de messages.";
            }
        }
    }

    function addBubble(text, user, persist = true) {
        const bubble = document.createElement("div");

        bubble.className = `solo-mentor-message${user ? " user" : ""}`;
        bubble.textContent = text;

        conversation.append(bubble);
        conversation.scrollTop = conversation.scrollHeight;

        if (persist) {
            history.push({ text, user });
            saveHistory();
        }
    }

    function renderHistory() {
        conversation.replaceChildren();

        const entries = history.length
            ? history
            : [{ text: welcome, user: false }];

        entries.forEach((entry) => {
            addBubble(entry.text, entry.user, false);
        });
    }

    function replyTo(message) {
        const text = message.toLowerCase();

        if (/triste|peur|angoiss|stress|colère|énerv|débord|inquiet|émotion|ressens/.test(text)) {
            return "Merci de mettre des mots sur ce que tu traverses. Tu peux prendre ton temps. Essaie de nommer l'émotion la plus présente, puis demande-toi : qu'est-ce qui s'est passé juste avant ? De quoi aurais-tu besoin maintenant ? Tu n'es pas obligé·e de tout raconter.";
        }

        if (/respir|calme|pause|recentr|panique|tendu/.test(text)) {
            return "Voici une petite pause : pose les pieds au sol si tu le souhaites, relâche les épaules et observe doucement ce qui t'entoure. Inspire naturellement, puis laisse l'air ressortir lentement, sans forcer. Recommence quelques fois et arrête si cela devient inconfortable. Comment te sens-tu après cette pause ?";
        }

        if (/aide|parler|confiance|demander|seul|personne/.test(text)) {
            return "Tu pourrais choisir une personne avec qui tu te sens suffisamment en confiance. Tu peux commencer simplement : « J'aimerais te parler de quelque chose. Est-ce que tu aurais un moment pour m'écouter ? » Tu n'as pas besoin de tout expliquer d'un coup. Si la première personne n'est pas disponible, tu peux en choisir une autre.";
        }

        if (/ami|amitié|relation|famille|parent|conflit|dispute/.test(text)) {
            return "Dans une relation, il peut être utile de distinguer ce que tu as observé, ce que tu as ressenti et ce dont tu aurais besoin. Si tu souhaites en parler à l'autre personne, essaie de choisir un moment calme et de parler à partir de ton propre ressenti, sans accusation. Ta sécurité et tes limites comptent aussi.";
        }

        if (/école|cours|étude|examen|pression/.test(text)) {
            return "Quand plusieurs choses pèsent en même temps, essaie de les noter puis de choisir une seule petite étape réaliste pour commencer. Tu peux aussi demander à un adulte de confiance ou à une personne de ton établissement de t'aider à organiser les priorités.";
        }

        if (/merci|ça va|bien|super/.test(text)) {
            return "Merci de me le partager. Qu'est-ce qui contribue à ce que tu te sentes comme ça ? Tu peux aussi simplement profiter de ce moment, sans chercher à l'analyser.";
        }

        return "Je peux t'aider à explorer une émotion, faire une petite pause, réfléchir à une relation ou préparer une demande d'aide. Pour mieux te répondre, peux-tu préciser ce qui te préoccupe ou ce que tu aimerais obtenir ? Je suis un mentor de démonstration : mes réponses sont préparées et ne remplacent pas une personne de confiance ou un professionnel.";
    }

    // Restaurer la conversation précédente.
    renderHistory();

    // Boutons de suggestions.
    document.querySelectorAll("[data-solo-prompt]").forEach((button) => {
        button.addEventListener("click", () => {
            input.value = button.dataset.soloPrompt || "";
            input.focus();
        });
    });

    // Envoyer un message et afficher une réponse préparée.
    form.addEventListener("submit", (event) => {
        event.preventDefault();

        const message = input.value.trim();

        if (!message) return;

        addBubble(message, true);
        input.value = "";

        const reply = replyTo(message);
        addBubble(reply, false);

        if (status) {
            status.textContent =
                "Mentor de démonstration actif : réponses préparées par le programme, sans IA réelle.";
        }
    });
})();