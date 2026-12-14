/* Espace groupe : navigation, météo, discussion et assistant collectif simulé.
   Les messages de discussion peuvent utiliser une API si elle est configurée.
   Le mentor collectif fonctionne localement avec des réponses préparées.
*/
document.addEventListener("DOMContentLoaded", () => {

  const client = window.supabaseClient;

async function verifierConnexion() {
    const { data, error } = await client.auth.getUser();

    if (error || !data.user) {
        window.location.href = "connexion.html";
        return false;
    }

    return true;
}

verifierConnexion();
verifierConnexion();

window.addEventListener("pageshow", () => {
    verifierConnexion();
});

  const $ = (selector) => document.querySelector(selector);

  // Déconnexion Supabase
const logoutButton = $("#logout-button");

if (logoutButton) {
    logoutButton.addEventListener("click", async () => {
        logoutButton.disabled = true;
        logoutButton.textContent = "Déconnexion...";

        const client = window.supabaseClient;
        const { error } = await client.auth.signOut();

        if (error) {
            console.error("Erreur de déconnexion :", error);
            alert("Impossible de se déconnecter. Réessaie.");
            logoutButton.disabled = false;
            logoutButton.textContent = "Déconnexion";
            return;
        }

        sessionStorage.removeItem("meteoSelectedGroup");
        window.location.href = "connexion.html";
    });
}

  // Afficher les informations du groupe sélectionné depuis Supabase
let selectedGroup = null;

try {
    selectedGroup = JSON.parse(
        sessionStorage.getItem("meteoSelectedGroup")
    );
} catch (error) {
    selectedGroup = null;
}

async function loadSelectedGroup() {
    const client = window.supabaseClient;

    const memberCount = document.getElementById("gh-member-count");
    const avatarStack = document.getElementById("gh-avatar-stack");

    if (!client) {
        if (memberCount) {
            memberCount.textContent = "Connexion indisponible";
        }
        return;
    }

    try {
        // Vérifier la connexion
        const { data: userData, error: userError } =
            await client.auth.getUser();

        if (userError || !userData.user) {
            window.location.href = "connexion.html";
            return;
        }

        if (!selectedGroup || !selectedGroup.id) {
            if (memberCount) {
                memberCount.textContent = "Aucun groupe sélectionné";
            }
            return;
        }

        // Récupérer les informations actualisées du groupe
        const { data: group, error: groupError } = await client
            .from("groups")
            .select("id, name, description, max_members")
            .eq("id", selectedGroup.id)
            .single();

        if (groupError) throw groupError;

        // Récupérer tous les membres grâce à la fonction SQL sécurisée
        const { data: members, error: membersError } = await client
            .rpc("get_group_members", {
                p_group_id: selectedGroup.id
            });

        if (membersError) throw membersError;

        // Mettre à jour le groupe sélectionné
        selectedGroup = {
            ...selectedGroup,
            ...group,
            members: members || []
        };

        // Signaler que les membres du groupe sont chargés
document.dispatchEvent(
    new CustomEvent("membres-groupe-charges", {
        detail: { userId: userData.user.id }
    })
);


// Actualiser les informations de la discussion collective
const chatGroupName = document.getElementById("gh-chat-group-name");
const chatMemberSummary = document.getElementById("gh-chat-member-summary");
const chatMembers = document.getElementById("gh-chat-members");

if (chatGroupName) {
    chatGroupName.textContent = group.name;
}

if (chatMemberSummary) {
    chatMemberSummary.textContent =
        `Une conversation commune pour ${members.length} membre${members.length > 1 ? "s" : ""}.`;
}

if (chatMembers) {
    chatMembers.replaceChildren();

    const avatarColors = [
        "avatar-peach",
        "avatar-lilac",
        "avatar-sage",
        "avatar-cream"
    ];

    members.forEach((member, index) => {
        const container = document.createElement("div");
        container.className = "gh-chat-member";

        const avatar = document.createElement("span");
        avatar.className =
            "gh-avatar " + avatarColors[index % avatarColors.length];

        const name = member.display_name || member.pseudo || "Membre";
        avatar.textContent = name.charAt(0).toUpperCase();

        const information = document.createElement("span");

        const strong = document.createElement("strong");
        strong.textContent = name;

        const role = document.createElement("small");
        role.textContent =
            member.role === "owner" ? "Créateur du groupe" : "Membre";

        information.append(strong, role);
        container.append(avatar, information);
        chatMembers.appendChild(container);
    });
}


        sessionStorage.setItem(
            "meteoSelectedGroup",
            JSON.stringify(selectedGroup)
        );

        // Afficher le nom et la description
        document.getElementById("gh-group-name").textContent =
            group.name;

        document.getElementById("gh-group-description").textContent =
            group.description || "Un espace à partager.";

        // Afficher le nombre de membres
        const currentCount = members.length;
        const maxMembers = group.max_members || 5;

        if (memberCount) {
            memberCount.textContent =
                `${currentCount} / ${maxMembers} membres`;
        }

        // Afficher les avatars
        if (avatarStack) {
            avatarStack.replaceChildren();

            const avatarColors = [
                "avatar-peach",
                "avatar-lilac",
                "avatar-sage",
                "avatar-cream"
            ];

            members.slice(0, 4).forEach((member, index) => {
                const avatar = document.createElement("span");

                avatar.className =
                    "gh-avatar " +
                    avatarColors[index % avatarColors.length];

                const displayName =
                    member.display_name || member.pseudo || "?";

                avatar.textContent =
                    displayName.charAt(0).toUpperCase();

                avatarStack.appendChild(avatar);
            });
        }

    } catch (error) {
        console.error("Erreur lors du chargement du groupe :", error);

        if (memberCount) {
            memberCount.textContent =
                "Impossible de charger les membres.";
        }
    }
}

loadSelectedGroup();

  // Navigation par vues : une section visible à la fois.
  function showView(name) {
    document.querySelectorAll(".gh-view").forEach((view) => {
      const active = view.id === `view-${name}`;
      view.classList.toggle("is-active", active);
      view.hidden = !active;
    });

    document.querySelectorAll("[data-view]").forEach((button) => {
      if (button.classList.contains("gh-nav-link")) {
        button.classList.toggle("is-current", button.dataset.view === name);
      }
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  document.querySelectorAll("[data-view]").forEach((button) => {
    button.addEventListener("click", () => showView(button.dataset.view));
  });

  // Exercices collectifs sélectionnés à partir du tableau fourni.
  const groupExercises = {
    q2: {
      category: "A1 · Reconnaître émotions et besoins",
      title: "Comprendre émotions et besoins",
      question: "Êtes-vous capable d'identifier la situation à l'origine d'une émotion et le besoin qui y est associé ?",
      steps: [
        "Choisissez une situation fictive simple (un désaccord, un changement de programme, un message mal compris).",
        "Décrivez uniquement les faits observables, sans interprétation.",
        "Ensemble, distinguez le sentiment possible, le besoin associé et une demande concrète.",
        "Comparez vos formulations : sont-elles précises, respectueuses et réalisables ?"
      ],
      prompts: [
        "Qu’est-ce qui relève d’un fait observable, et qu’est-ce qui est une interprétation ?",
        "Quels sentiments et besoins pourraient être en jeu ?",
        "Quelle demande pourrait être formulée sans accusation ?"
      ],
      evidence: "Une grille collective de communication non violente complétée avec l’observation, le sentiment, le besoin associé et une demande concrète."
    },

    q5: {
      category: "A3 · Empathie",
      title: "Lire les émotions en contexte",
      question: "Êtes-vous capable d'identifier les émotions ressenties par autrui à partir de ses expressions, de son comportement et du contexte ?",
      steps: [
        "Lisez une situation fictive ou observez une expression faciale proposée par l’animateur.",
        "Chaque membre note les indices observables avant de proposer une émotion possible.",
        "Mettez en commun les hypothèses et repérez les interprétations différentes.",
        "Distinguez clairement les observations des suppositions : seule la personne concernée peut confirmer ce qu’elle ressent."
      ],
      prompts: [
        "Quels indices précis soutiennent votre hypothèse ?",
        "Quelles autres émotions pourraient expliquer la même situation ?",
        "Comment vérifier votre compréhension sans imposer votre interprétation ?"
      ],
      evidence: "Une synthèse des indices observés, des émotions possibles et des limites des interprétations proposées."
    },

    q6: {
      category: "A3 · Empathie",
      title: "Écouter et reformuler en trinôme",
      question: "Êtes-vous capable d'écouter attentivement une personne et de reformuler ses propos sans les déformer ni porter de jugement ?",
      steps: [
        "Formez des trinômes et répartissez les rôles : personne qui partage, personne qui écoute, observateur.",
        "La personne qui partage choisit une situation fictive ou une expérience qu’elle accepte de raconter.",
        "L’écoutant laisse parler sans interrompre, puis reformule les idées et émotions exprimées sans jugement.",
        "L’observateur utilise une grille simple : écoute jusqu’au bout, fidélité de la reformulation, absence de jugement.",
        "Faites tourner les rôles pour que chacun puisse expérimenter les trois positions."
      ],
      prompts: [
        "La reformulation respecte-t-elle le sens des propos ?",
        "Qu’est-ce qui a aidé la personne à se sentir écoutée ?",
        "Quelles questions permettent de vérifier sa compréhension ?"
      ],
      evidence: "Une grille d’observation complétée par l’observateur et un court retour réflexif de la personne ayant pratiqué l’écoute active."
    },

    q8: {
      category: "A4 · Demande d’aide et limites du numérique",
      title: "Quand l’IA ne suffit plus",
      question: "Êtes-vous capable de reconnaître les situations dans lesquelles l'accompagnement d'une IA ou d'un outil numérique ne suffit plus et où il est nécessaire de solliciter une personne compétente ?",
      steps: [
        "Lisez ensemble trois situations fictives présentant différents niveaux de difficulté.",
        "Pour chacune, repérez ce qu’un outil numérique peut apporter et ce qu’il ne peut pas évaluer ou prendre en charge.",
        "Identifiez le soutien humain adapté : personne de confiance, encadrant ou professionnel compétent.",
        "Justifiez votre orientation et comparez les réponses du groupe."
      ],
      prompts: [
        "À quel moment l’aide numérique atteint-elle ses limites ?",
        "Quel soutien humain serait adapté à cette situation ?",
        "Quels éléments justifient cette orientation ?"
      ],
      evidence: "Des réponses argumentées à trois situations fictives, indiquant les limites de l’accompagnement numérique, le soutien humain nécessaire et les raisons de ce choix."
    },

    q9: {
      category: "A5 · Éthique et discernement",
      title: "Débattre d’un dilemme éthique",
      question: "Êtes-vous capable d'analyser un dilemme éthique en tenant compte des différents points de vue et des conséquences possibles pour les personnes concernées ?",
      steps: [
        "Choisissez un dilemme éthique fictif proposé par l’animateur.",
        "Listez les personnes concernées et les intérêts ou valeurs qui peuvent entrer en tension.",
        "En petits groupes, imaginez plusieurs décisions possibles et leurs conséquences.",
        "Présentez les arguments de chaque groupe puis construisez une conclusion nuancée."
      ],
      prompts: [
        "Qui est concerné par la décision ?",
        "Quels points de vue ou intérêts sont différents ?",
        "Quelles conséquences positives et négatives chaque option pourrait-elle avoir ?",
        "Pourquoi privilégiez-vous une décision plutôt qu’une autre ?"
      ],
      evidence: "Une synthèse argumentée présentant le dilemme, les différents points de vue, les conséquences possibles et la justification du choix retenu."
    },

    q10: {
      category: "A5 · Éthique et discernement",
      title: "Respecter la vie privée",
      question: "Êtes-vous capable de respecter la confidentialité des informations personnelles et de recueillir le consentement d'une personne avant de les partager dans le cadre d'une relation d'aide ?",
      steps: [
        "Étudiez un cas fictif dans lequel un mentor demande à consulter le journal intime d’une personne.",
        "Repérez les informations personnelles et les risques liés à leur partage.",
        "Discutez du consentement : qui peut décider, pour quel usage et dans quelles conditions ?",
        "Formulez une décision respectueuse de la confidentialité et des droits de la personne, en tenant compte du RGPD."
      ],
      prompts: [
        "L’accord de la personne a-t-il été demandé librement et clairement ?",
        "Quelles informations sont réellement nécessaires à partager ?",
        "Comment respecter le choix et les droits de la personne ?"
      ],
      evidence: "Une réponse collective argumentée à la situation fictive, présentant la décision retenue et les principes de confidentialité, de consentement et de protection des données mobilisés."
    },

    q11: {
      category: "A6 · Relation et feedback",
      title: "Faire un retour constructif",
      question: "Êtes-vous capable de formuler un retour constructif et bienveillant à une personne en vous appuyant sur des faits précis ?",
      steps: [
        "En binôme, choisissez une situation concrète et non sensible (par exemple une tâche réalisée ensemble).",
        "Décrivez la Situation, le Comportement observable, puis l’Impact : modèle SCI.",
        "Formulez le retour en vous appuyant sur des faits précis, sans jugement sur la personne.",
        "La personne qui reçoit le feedback indique comment elle l’a compris et s’il lui paraît clair et bienveillant.",
        "Inversez les rôles."
      ],
      prompts: [
        "La situation est-elle décrite précisément ?",
        "Le comportement évoqué est-il observable plutôt que supposé ?",
        "L’impact est-il expliqué sans accusation ?",
        "Le retour est-il compréhensible et bienveillant ?"
      ],
      evidence: "Un feedback écrit structuré selon le modèle Situation – Comportement – Impact, accompagné du retour de la personne qui l’a reçu sur sa clarté, sa pertinence et sa bienveillance."
    },

    q12: {
      category: "A6 · Relation et feedback",
      title: "Accueillir un feedback",
      question: "Êtes-vous capable de prendre en compte un retour reçu, d'en tirer des enseignements et de les utiliser pour améliorer votre manière d'agir ?",
      steps: [
        "À partir d’un feedback fictif ou d’un retour volontaire, prenez un temps pour écouter jusqu’au bout.",
        "Reformulez ce que vous avez compris avant de répondre.",
        "Identifiez les éléments utiles et ceux qui nécessitent une précision.",
        "Construisez un plan d’action personnel en trois points : enseignement retenu, amélioration envisagée, action concrète.",
        "Si la personne le souhaite, elle peut partager une action avec le groupe."
      ],
      prompts: [
        "Qu’ai-je compris du retour reçu ?",
        "Quel élément peut m’aider à progresser ?",
        "Quelle action concrète puis-je essayer ?",
        "Comment pourrai-je observer si cette action m’aide ?"
      ],
      evidence: "Un plan d’action en trois points présentant les enseignements tirés du feedback, les améliorations envisagées et les actions concrètes à mettre en œuvre."
    }
  };

  const exerciseDetail = $("#exercise-detail");
  const exerciseList = $("#exercise-list");
  let currentExercise = "";


  async function openExercise(id) {
    const item = groupExercises[id];
    if (!item) return;

    currentExercise = id;
    $("#exercise-category").textContent = item.category;
    $("#exercise-name").textContent = item.title;
    $("#exercise-question").textContent = item.question;
    $("#exercise-evidence").textContent = item.evidence;

    const fillList = (selector, values) => {
      const list = $(selector);
      list.replaceChildren();

      values.forEach((value) => {
        const li = document.createElement("li");
        li.textContent = value;
        list.append(li);
      });
    };

    fillList("#exercise-steps", item.steps);
    fillList("#exercise-prompts", item.prompts);

    $("#exercise-notes").value = "";
    $("#exercise-save-status").textContent = "Chargement de tes notes...";

    exerciseList.hidden = true;
    $(".gh-exercise-guidance").hidden = true;
    exerciseDetail.hidden = false;
    exerciseDetail.scrollIntoView({ behavior: "smooth", block: "start" });

    try {
      if (!selectedGroup?.id) {
        throw new Error("Ton groupe est encore en cours de chargement.");
      }

      const { data: userData, error: userError } = await client.auth.getUser();

      if (userError) throw userError;
      if (!userData.user) throw new Error("Tu dois être connecté.");

      const { data, error } = await client
        .from("group_exercise_notes")
        .select("note")
        .eq("group_id", selectedGroup.id)
        .eq("user_id", userData.user.id)
        .eq("exercise_id", id)
        .maybeSingle();

      if (error) throw error;

      $("#exercise-notes").value = data?.note || "";
      $("#exercise-save-status").textContent = data
        ? "Ta dernière note a été chargée. ♡"
        : "Tu n'as pas encore enregistré de note pour cet exercice.";
    } catch (error) {
      console.error("Erreur de chargement des notes :", error);
      $("#exercise-save-status").textContent =
        error.message || "Impossible de charger tes notes.";
    }
  }

  exerciseList.querySelectorAll("[data-exercise]").forEach((button) => {
    button.addEventListener("click", () => openExercise(button.dataset.exercise));
  });

  $("#exercise-back").addEventListener("click", () => {
    exerciseDetail.hidden = true;
    exerciseList.hidden = false;
    $(".gh-exercise-guidance").hidden = false;
  });

  $("#exercise-save").addEventListener("click", async () => {
    const saveButton = $("#exercise-save");
    const status = $("#exercise-save-status");

    if (!currentExercise) return;

    if (!selectedGroup?.id) {
      status.textContent = "Ton groupe n'est pas encore chargé.";
      return;
    }

    saveButton.disabled = true;
    status.textContent = "Enregistrement en cours...";

    try {
      const { data: userData, error: userError } = await client.auth.getUser();

      if (userError) throw userError;
      if (!userData.user) throw new Error("Tu dois être connecté.");

      const { error } = await client
        .from("group_exercise_notes")
        .upsert({
          group_id: selectedGroup.id,
          user_id: userData.user.id,
          exercise_id: currentExercise,
          note: $("#exercise-notes").value.trim(),
          updated_at: new Date().toISOString()
        }, {
          onConflict: "group_id,user_id,exercise_id"
        });

      if (error) throw error;

      status.textContent = "Tes notes ont bien été enregistrées dans ton espace personnel. ♡";
    } catch (error) {
      console.error("Erreur d'enregistrement des notes :", error);
      status.textContent = error.message || "Impossible d'enregistrer les notes.";
    } finally {
      saveButton.disabled = false;
    }
  });



// Météo émotionnelle : enregistrement dans Supabase.
let selectedMood = "";

document.querySelectorAll(".gh-mood-option").forEach((button) => {
  button.addEventListener("click", () => {
    selectedMood = button.dataset.mood;

    document.querySelectorAll(".gh-mood-option").forEach((item) => {
      item.setAttribute("aria-pressed", String(item === button));
    });
  });
});

$("#mood-form").addEventListener("submit", async (event) => {
  event.preventDefault();

  const feedback = $("#mood-feedback");
  const moodNote = $("#mood-note");
  const submitButton = $("#mood-form").querySelector('button[type="submit"]');

  if (!selectedMood) {
    feedback.textContent = "Choisis une météo avant de la déposer.";
    return;
  }

  if (!selectedGroup?.id) {
    feedback.textContent = "Ton groupe est encore en cours de chargement. Réessaie dans un instant.";
    return;
  }

  if (submitButton) submitButton.disabled = true;

  try {
    const { data: userData, error: userError } = await client.auth.getUser();

    if (userError) throw userError;
    if (!userData.user) throw new Error("Tu dois être connecté.");

    const { error } = await client
      .from("group_moods")
      .upsert({
        group_id: selectedGroup.id,
        user_id: userData.user.id,
        mood_label: selectedMood,
        note: moodNote.value.trim(),
        updated_at: new Date().toISOString()
      }, {
        onConflict: "group_id,user_id"
      });

    if (error) throw error;

    feedback.textContent = "Ta météo a bien été enregistrée dans ton espace personnel. ♡";
    moodNote.value = "";

  } catch (error) {
    console.error("Erreur d'enregistrement de la météo :", error);
    feedback.textContent = error.message || "Impossible d'enregistrer ta météo.";
  } finally {
    if (submitButton) submitButton.disabled = false;
  }
});


  // Charger la dernière météo enregistrée dans Supabase.
  async function loadSavedMood() {
    if (!selectedGroup?.id) return;

    try {
      const { data: userData, error: userError } = await client.auth.getUser();

      if (userError) throw userError;
      if (!userData.user) return;

      const { data, error } = await client
        .from("group_moods")
        .select("mood_label, note")
        .eq("group_id", selectedGroup.id)
        .eq("user_id", userData.user.id)
        .maybeSingle();

      if (error) throw error;

      if (data) {
        selectedMood = data.mood_label;
        $("#mood-note").value = data.note || "";

        document.querySelectorAll(".gh-mood-option").forEach((button) => {
          button.setAttribute(
            "aria-pressed",
            String(button.dataset.mood === selectedMood)
          );
        });

        $("#mood-feedback").textContent =
          "Ta dernière météo a été chargée. ♡";
      }
    } catch (error) {
      console.error("Erreur de chargement de la météo :", error);
    }
  }

  // Charger la météo lorsque les informations du groupe sont disponibles.
  document.addEventListener("membres-groupe-charges", loadSavedMood);

  // Vérifier si le groupe est déjà chargé.
  if (selectedGroup?.id) {
    loadSavedMood();
  }



  // =========================================
  // DISCUSSION COLLECTIVE AVEC SUPABASE
  // =========================================

  const messagesEl = $("#chat-messages");
  const chatStatus = $("#chat-status");
  const chatFeedback = $("#chat-feedback");
  const chatForm = $("#chat-form");
  const chatInput = $("#chat-input");


  let currentUserId = null;
  let isSendingMessage = false;

  // Afficher un message
  function addChatMessage(message) {
    const article = document.createElement("article");

    const own = message.user_id === currentUserId;
    article.className = `gh-chat-bubble${own ? " own" : " received"}`;

    const author = document.createElement("strong");
    author.textContent = message.author_name || "Membre";

    const body = document.createElement("p");
    body.textContent = message.content || "";

    const time = document.createElement("small");
    time.textContent = message.created_at
      ? new Date(message.created_at).toLocaleTimeString("fr-FR", {
          hour: "2-digit",
          minute: "2-digit"
        })
      : "";

    article.append(author, body, time);
    messagesEl.appendChild(article);
  }

  // Charger les messages du groupe
  async function loadMessages() {
    if (!client || !selectedGroup || !selectedGroup.id) {
      chatStatus.textContent = "Groupe indisponible";
      return;
    }

    try {
      const { data, error } = await client
        .from("group_messages")
        .select("id, group_id, user_id, author_name, content, created_at")
        .eq("group_id", selectedGroup.id)
        .order("created_at", { ascending: true });

      if (error) throw error;

      messagesEl.replaceChildren();

      if (!data || data.length === 0) {
        const empty = document.createElement("p");
        empty.className = "gh-private-empty";
        empty.textContent = "Aucun message pour le moment. Lance la conversation ! ♡";
        messagesEl.appendChild(empty);
      } else {
        data.forEach((message) => addChatMessage(message));
      }

      messagesEl.scrollTop = messagesEl.scrollHeight;

      chatStatus.textContent = "Conversation synchronisée";
      chatFeedback.textContent = "Les messages sont partagés entre les membres du groupe.";
    } catch (error) {
      console.error("Erreur de chargement des messages :", error);
      chatStatus.textContent = "Erreur de synchronisation";
      chatFeedback.textContent = "Impossible de charger les messages.";
    }
  }

  // Vérifier le compte connecté
  async function initializeGroupChat() {
    if (!client) {
      chatStatus.textContent = "Connexion indisponible";
      return;
    }

    try {
      const { data, error } = await client.auth.getUser();

      if (error || !data.user) {
        window.location.href = "connexion.html";
        return;
      }

      currentUserId = data.user.id;

      if (!selectedGroup || !selectedGroup.id) {
        chatStatus.textContent = "Aucun groupe sélectionné";
        return;
      }

      await loadMessages();

      // Actualiser les messages toutes les 5 secondes
      window.setInterval(loadMessages, 5000);

    } catch (error) {
      console.error("Erreur d'initialisation de la discussion :", error);
      chatStatus.textContent = "Connexion impossible";
    }
  }

  // Envoyer un message
  if (chatForm) {
    chatForm.addEventListener("submit", async (event) => {
      event.preventDefault();

      if (isSendingMessage) return;

      const messageText = chatInput.value.trim();

      if (!messageText) return;

      if (messageText.length > 2000) {
        chatFeedback.textContent = "Le message est trop long.";
        return;
      }

      isSendingMessage = true;

      const sendButton = chatForm.querySelector('button[type="submit"]');
      if (sendButton) sendButton.disabled = true;

      try {
        const { error } = await client.rpc("send_group_message", {
          p_group_id: selectedGroup.id,
          p_message: messageText
        });

        if (error) throw error;

        chatInput.value = "";
        chatFeedback.textContent = "Message envoyé ! ♡";

        await loadMessages();

      } catch (error) {
        console.error("Erreur d'envoi du message :", error);
        chatFeedback.textContent =
          error.message || "Impossible d'envoyer le message.";
      } finally {
        isSendingMessage = false;
        if (sendButton) sendButton.disabled = false;
      }
    });
  }

  initializeGroupChat();


// =========================================
// DISCUSSIONS PRIVÉES - SUPABASE
// =========================================

const privateContactsList = $("#private-contacts-list");
const privateMessagesEl = $("#private-chat-messages");
const privateChatName = $("#private-chat-name");
const privateChatStatus = $("#private-chat-status");
const privateChatForm = $("#private-chat-form");
const privateChatInput = $("#private-chat-input");
const privateChatFeedback = $("#private-chat-feedback");

let privateCurrentUserId = null;
let activePrivateContact = null;
let privateMessagesTimer = null;
let isSendingPrivateMessage = false;

// Afficher les membres du groupe
function renderPrivateContacts(userId) {
    privateCurrentUserId = userId;

    if (!privateContactsList || !selectedGroup) return;

    privateContactsList.replaceChildren();

    const members = (selectedGroup.members || []).filter(
        (member) => member.user_id !== userId
    );

    if (members.length === 0) {
        const empty = document.createElement("p");
        empty.className = "gh-private-empty";
        empty.textContent = "Aucun autre membre dans ce groupe pour le moment.";
        privateContactsList.appendChild(empty);
        return;
    }

    const avatarColors = [
        "avatar-peach",
        "avatar-lilac",
        "avatar-sage",
        "avatar-cream"
    ];

    members.forEach((member, index) => {
        const name = member.display_name || member.pseudo || "Membre";

        const button = document.createElement("button");
        button.type = "button";
        button.className = "gh-private-contact";
        button.dataset.privateContact = member.user_id;
        button.setAttribute("aria-pressed", "false");

        const avatar = document.createElement("span");
        avatar.className =
            "gh-avatar " + avatarColors[index % avatarColors.length];
        avatar.textContent = name.charAt(0).toUpperCase();

        const information = document.createElement("span");

        const strong = document.createElement("strong");
        strong.textContent = name;

        const status = document.createElement("small");
        status.textContent = "Conversation privée";

        information.append(strong, status);
        button.append(avatar, information);

        button.addEventListener("click", () => {
            selectPrivateContact(member);
        });

        privateContactsList.appendChild(button);
    });

    if (privateChatName) {
        privateChatName.textContent = "Choisis une conversation";
    }

    if (privateChatStatus) {
        privateChatStatus.textContent = "Messages privés";
    }

    if (privateMessagesEl) {
        privateMessagesEl.replaceChildren();

        const empty = document.createElement("p");
        empty.className = "gh-private-empty";
        empty.textContent = "Choisis un membre pour commencer une conversation.";
        privateMessagesEl.appendChild(empty);
    }
}

// Attendre que les membres du groupe soient chargés
document.addEventListener("membres-groupe-charges", (event) => {
    renderPrivateContacts(event.detail.userId);
});

// Sélectionner un membre
function selectPrivateContact(member) {
    activePrivateContact = member;

    if (privateMessagesTimer) {
        clearInterval(privateMessagesTimer);
        privateMessagesTimer = null;
    }

    const name = member.display_name || member.pseudo || "Membre";

    document.querySelectorAll("[data-private-contact]").forEach((button) => {
        const selected = button.dataset.privateContact === member.user_id;

        button.classList.toggle("is-selected", selected);
        button.setAttribute("aria-pressed", String(selected));
    });

    if (privateChatName) {
        privateChatName.textContent = name;
    }

    if (privateChatStatus) {
        privateChatStatus.textContent = "Conversation privée";
    }

    loadPrivateMessages();

    privateMessagesTimer = setInterval(loadPrivateMessages, 5000);
}

// Charger les messages de la conversation
async function loadPrivateMessages() {
    if (!activePrivateContact || !selectedGroup || !privateCurrentUserId) {
        return;
    }

    const contactId = activePrivateContact.user_id;

    try {
        const { data, error } = await client
            .from("private_messages")
            .select("id, sender_id, recipient_id, content, created_at")
            .eq("group_id", selectedGroup.id)
            .or(
                `and(sender_id.eq.${privateCurrentUserId},recipient_id.eq.${contactId}),and(sender_id.eq.${contactId},recipient_id.eq.${privateCurrentUserId})`
            )
            .order("created_at", { ascending: true });

        if (error) throw error;

        // Ne pas afficher les résultats d'une ancienne conversation
        if (
            !activePrivateContact ||
            activePrivateContact.user_id !== contactId
        ) {
            return;
        }

        privateMessagesEl.replaceChildren();

        if (!data || data.length === 0) {
            const empty = document.createElement("p");
            empty.className = "gh-private-empty";
            empty.textContent =
                "Pas encore de messages avec ce membre. Tu peux commencer la conversation ! ♡";
            privateMessagesEl.appendChild(empty);
        } else {
            data.forEach((message) => {
                const own = message.sender_id === privateCurrentUserId;

                const article = document.createElement("article");
                article.className =
                    `gh-chat-bubble${own ? " own" : ""}`;

                const author = document.createElement("strong");
                author.textContent = own
                    ? "Moi"
                    : (
                        activePrivateContact.display_name ||
                        activePrivateContact.pseudo ||
                        "Membre"
                    );

                const body = document.createElement("p");
                body.textContent = message.content;

                const time = document.createElement("small");
                time.textContent = new Date(
                    message.created_at
                ).toLocaleTimeString("fr-FR", {
                    hour: "2-digit",
                    minute: "2-digit"
                });

                article.append(author, body, time);
                privateMessagesEl.appendChild(article);
            });
        }

        privateMessagesEl.scrollTop = privateMessagesEl.scrollHeight;

        if (privateChatFeedback) {
            privateChatFeedback.textContent =
                "Tes messages privés sont synchronisés avec Supabase. ♡";
        }

    } catch (error) {
        console.error("Erreur de chargement des messages privés :", error);

        if (privateChatFeedback) {
            privateChatFeedback.textContent =
                "Impossible de charger cette conversation.";
        }
    }
}

// Envoyer un message privé
if (privateChatForm) {
    privateChatForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const messageText = privateChatInput.value.trim();

        if (!messageText || isSendingPrivateMessage) return;

        if (!activePrivateContact) {
            privateChatFeedback.textContent =
                "Choisis d'abord un membre pour commencer une conversation.";
            return;
        }

        if (!selectedGroup) {
            privateChatFeedback.textContent =
                "Aucun groupe sélectionné.";
            return;
        }

        isSendingPrivateMessage = true;

        try {
            const { error } = await client.rpc("send_private_message", {
                p_group_id: selectedGroup.id,
                p_recipient_id: activePrivateContact.user_id,
                p_message: messageText
            });

            if (error) throw error;

            privateChatInput.value = "";

            await loadPrivateMessages();

            privateChatFeedback.textContent =
                "Ton message a bien été envoyé. ♡";

        } catch (error) {
            console.error("Erreur d'envoi du message privé :", error);

            privateChatFeedback.textContent =
                error.message || "Impossible d'envoyer le message.";
        } finally {
            isSendingPrivateMessage = false;
        }
    });
}

// Récupérer les membres si leur chargement a déjà eu lieu
if (selectedGroup && selectedGroup.members) {
    client.auth.getUser().then(({ data, error }) => {
        if (!error && data.user) {
            renderPrivateContacts(data.user.id);
        }
    });
}


  // Navigation entre les deux onglets
  document.querySelectorAll("[data-chat-tab]").forEach((tab) => {
    tab.addEventListener("click", () => {
      const selectedTab = tab.dataset.chatTab;

      document.querySelectorAll("[data-chat-tab]").forEach((button) => {
        const active = button === tab;

        button.classList.toggle("is-active", active);
        button.setAttribute("aria-selected", String(active));
      });

      $("#group-chat-view").hidden = selectedTab !== "group";
      $("#private-chat-view").hidden = selectedTab !== "private";
    });
  });


  // Assistant collectif simulé : réponses préparées en JavaScript, sans API.
  const aiConversation = $("#ai-conversation");
  const aiInput = $("#ai-input");
  const aiHistoryKey = "meteoDuCoeur.groupAssistant.v1";

  const groupWelcome = "Bonjour ! Je peux vous aider à mieux communiquer, organiser une activité ou réfléchir ensemble à une situation. Que souhaitez-vous aborder ?";

  let groupHistory = [];

  try {
    groupHistory = JSON.parse(localStorage.getItem(aiHistoryKey) || "[]");
  } catch (_) {
    groupHistory = [];
  }

  function renderGroupHistory() {
    aiConversation.replaceChildren();

    const entries = groupHistory.length
      ? groupHistory
      : [{ text: groupWelcome, user: false }];

    entries.forEach((entry) => {
      const bubble = document.createElement("div");
      bubble.className = `gh-ai-message${entry.user ? " user" : ""}`;
      bubble.textContent = entry.text;
      aiConversation.append(bubble);
    });

    aiConversation.scrollTop = aiConversation.scrollHeight;
  }

  function addAiMessage(text, user = false) {
    groupHistory.push({ text, user });
    groupHistory = groupHistory.slice(-50);

    try {
      localStorage.setItem(aiHistoryKey, JSON.stringify(groupHistory));
    } catch (_) {}

    const bubble = document.createElement("div");
    bubble.className = `gh-ai-message${user ? " user" : ""}`;
    bubble.textContent = text;
    aiConversation.append(bubble);
    aiConversation.scrollTop = aiConversation.scrollHeight;
  }

  function groupAssistantReply(message) {
    const text = message.toLowerCase();

    if (/conflit|désaccord|dispute|tension|fâch/.test(text)) {
      return "Pour aborder un désaccord, proposez un temps de parole où chacun peut expliquer son point de vue sans être interrompu. Essayez de distinguer les faits, les ressentis et les besoins. Vous pouvez ensuite chercher une solution acceptable pour les personnes concernées, sans obliger tout le monde à être d’accord.";
    }

    if (/écout|reformul|parler|discussion|communi/.test(text)) {
      return "Vous pouvez essayer l’écoute active : une personne parle pendant deux minutes, l’autre écoute sans interrompre, puis reformule ce qu’elle a compris. La personne qui a parlé confirme ou précise. Faites ensuite l’inverse. Chacun peut passer son tour.";
    }

    if (/activité|jeu|exercice|ensemble|collectif/.test(text)) {
      return "Voici une activité courte : chacun choisit un mot qui représente son humeur du jour et explique, s’il le souhaite, pourquoi. Les autres écoutent sans commenter ni chercher à résoudre. Terminez en choisissant une petite action collective agréable.";
    }

    if (/question|reformul|formul/.test(text)) {
      return "Pour rendre une question plus ouverte et bienveillante, commencez par « Comment… », « Qu’est-ce qui pourrait… » ou « De quoi aurais-tu besoin… ? ». Évitez les formulations qui supposent une faute ou imposent une réponse. Chacun doit pouvoir ne pas répondre.";
    }

    if (/décision|choisir|vote|accord/.test(text)) {
      return "Pour prendre une décision ensemble, définissez d’abord le sujet, puis laissez chacun proposer une option et expliquer ses raisons. Reformulez les points d’accord et de désaccord. Vérifiez que la décision est comprise et que personne ne se sent forcé de participer.";
    }

    if (/bienveill|respect|règle|cadre|sécur/.test(text)) {
      return "Vous pouvez établir quelques règles communes : écouter sans interrompre, éviter les jugements, respecter la confidentialité, demander l’accord avant de partager une information et laisser à chacun le droit de passer son tour.";
    }

    return "Je peux vous proposer des pistes pour mieux vous écouter, préparer une discussion, gérer un désaccord ou imaginer une activité collective. Peux-tu préciser la situation ou ce que vous souhaitez faire ensemble ?";
  }

  renderGroupHistory();

  document.querySelectorAll("[data-prompt]").forEach((button) => {
    button.addEventListener("click", () => {
      aiInput.value = button.dataset.prompt;
      aiInput.focus();
    });
  });

  $("#ai-form").addEventListener("submit", (event) => {
    event.preventDefault();

    const prompt = aiInput.value.trim();
    if (!prompt) return;

    addAiMessage(prompt, true);
    aiInput.value = "";
    addAiMessage(groupAssistantReply(prompt));

    $("#ai-status").textContent = "Assistant de démonstration actif : réponses préparées par le programme.";
  });




  // Charger le profil depuis Supabase.
  async function getInitialGroupProfile() {
    const { data: userData, error: userError } = await client.auth.getUser();

    if (userError) throw userError;
    if (!userData.user) throw new Error("Tu dois être connecté.");

    const user = userData.user;

    const { data, error } = await client
      .from("profiles")
      .select("pseudo, name, handle, bio, status, avatar_url, theme")
      .eq("id", user.id)
      .maybeSingle();

    if (error) throw error;

    return {
      name: data?.name || data?.pseudo || user.user_metadata?.pseudo || "",
      handle: data?.handle || data?.pseudo || user.user_metadata?.pseudo || "",
      email: user.email || "",
      bio: data?.bio || "",
      status: data?.status || "Disponible",
      avatar: data?.avatar_url || "",
      theme: data?.theme || "nature"
    };
  }

  function renderSoloProfile(profile) {
    const name = profile.name || "Mon profil";
    const handle = profile.handle || "monpseudo";
    const initial = name.trim().charAt(0).toUpperCase() || "M";

    $("#solo-name").value = profile.name || "";
    $("#solo-handle").value = profile.handle || "";
    $("#solo-email").value = profile.email || "";
    $("#solo-bio").value = profile.bio || "";
    $("#solo-status").value = profile.status || "Disponible";

    $("#solo-name-preview").textContent = name;
    $("#solo-handle-preview").textContent = `@${handle.replace(/^@/, "")}`;
    $("#solo-bio-preview").textContent =
      profile.bio || "Ajoute quelques mots pour te présenter…";
    $("#solo-status-preview").textContent = profile.status || "Disponible";

    const avatar = $("#solo-avatar-preview");
    avatar.textContent = initial;

    if (profile.avatar) {
      const image = document.createElement("img");
      image.src = profile.avatar;
      image.alt = `Photo de profil de ${name}`;
      avatar.textContent = "";
      avatar.append(image);
    }
  }

  // Initialiser le profil.
  let currentSoloProfile = {};

  async function initializeSoloProfile() {
    try {
      currentSoloProfile = await getInitialGroupProfile();
      renderSoloProfile(currentSoloProfile);
applySoloTheme(currentSoloProfile.theme || "nature", false);
$("#solo-profile-status").textContent = "";
    } catch (error) {
      console.error("Erreur de chargement du profil :", error);
      $("#solo-profile-status").textContent =
        error.message || "Impossible de charger le profil.";
    }
  }

  initializeSoloProfile();


  // Enregistrer les modifications du profil.
  $("#solo-profile-form").addEventListener("submit", async (event) => {
    event.preventDefault();

    const saveButton = $("#solo-profile-form").querySelector('button[type="submit"]');
    if (saveButton) saveButton.disabled = true;

    try {
      const { data: userData, error: userError } = await client.auth.getUser();

      if (userError) throw userError;
      if (!userData.user) throw new Error("Tu dois être connecté.");

      const profile = {
        name: $("#solo-name").value.trim(),
        handle: $("#solo-handle").value.trim().replace(/^@/, ""),
        bio: $("#solo-bio").value.trim(),
        status: $("#solo-status").value
      };

      const { error } = await client
        .from("profiles")
        .upsert({
          id: userData.user.id,
          pseudo: profile.name,
          ...profile
        }, { onConflict: "id" });

      if (error) throw error;

      currentSoloProfile = {
        ...currentSoloProfile,
        ...profile,
        email: userData.user.email || "",
        avatar: currentSoloProfile.avatar || ""
      };

      renderSoloProfile(currentSoloProfile);
      $("#solo-profile-status").textContent =
        "Profil enregistré dans ton compte. ♡";

    } catch (error) {
      console.error("Erreur d'enregistrement du profil :", error);
      $("#solo-profile-status").textContent =
        error.message || "Impossible d'enregistrer le profil.";
    } finally {
      if (saveButton) saveButton.disabled = false;
    }
  });


  // Ouvrir directement l'éditeur du profil.
  $("#solo-edit-profile").addEventListener("click", () => {
    $("#solo-profile-editor").scrollIntoView({ behavior: "smooth", block: "start" });
    $("#solo-name").focus({ preventScroll: true });
  });

  // Photo de profil enregistrée dans Supabase Storage.
  $("#solo-avatar-file").addEventListener("change", async (event) => {
  const file = event.target.files?.[0];
  if (!file) return;

  if (!/^image\/(png|jpeg|webp)$/.test(file.type) || file.size > 2 * 1024 * 1024) {
    $("#solo-profile-status").textContent =
      "Choisis une image PNG, JPG ou WebP de 2 Mo maximum.";
    event.target.value = "";
    return;
  }

  const input = event.target;
  input.disabled = true;

  try {
    const { data: userData, error: userError } = await client.auth.getUser();

    if (userError) throw userError;
    if (!userData.user) throw new Error("Tu dois être connecté.");

    const user = userData.user;

    const extension = file.type === "image/jpeg" ? "jpg" :
      file.type === "image/png" ? "png" : "webp";

    const filePath = `${user.id}/${Date.now()}.${extension}`;

    const { error: uploadError } = await client.storage
      .from("avatars")
      .upload(filePath, file, {
        contentType: file.type,
        cacheControl: "3600"
      });

    if (uploadError) throw uploadError;

    const { data: urlData } = client.storage
      .from("avatars")
      .getPublicUrl(filePath);

    const avatarUrl = urlData.publicUrl;

    const { error: updateError } = await client
      .from("profiles")
      .update({ avatar_url: avatarUrl })
      .eq("id", user.id);

    if (updateError) throw updateError;

    currentSoloProfile = {
      ...currentSoloProfile,
      avatar: avatarUrl
    };

    renderSoloProfile(currentSoloProfile);

    $("#solo-profile-status").textContent =
      "Photo de profil enregistrée dans ton compte. ♡";

  } catch (error) {
    console.error("Erreur d'enregistrement de la photo :", error);
    $("#solo-profile-status").textContent =
      error.message || "Impossible d'enregistrer cette photo.";
  } finally {
    input.disabled = false;
    input.value = "";
  }
});

  async function applySoloTheme(theme, save = true) {
  const allowed = ["nature", "lavande", "rose", "nuit"];
  const selected = allowed.includes(theme) ? theme : "nature";

  document.body.dataset.soloTheme = selected === "nature" ? "" : selected;

  document.querySelectorAll("[data-theme-choice]").forEach((button) => {
    button.setAttribute(
      "aria-pressed",
      String(button.dataset.themeChoice === selected)
    );
  });

  if (!save) return;

  try {
    const { data: userData, error: userError } = await client.auth.getUser();

    if (userError) throw userError;
    if (!userData.user) throw new Error("Tu dois être connecté.");

    const { error } = await client
      .from("profiles")
      .update({ theme: selected })
      .eq("id", userData.user.id);

    if (error) throw error;

    currentSoloProfile.theme = selected;
    $("#solo-profile-status").textContent = "Thème enregistré dans ton compte. ♡";

  } catch (error) {
    console.error("Erreur d'enregistrement du thème :", error);
    $("#solo-profile-status").textContent =
      error.message || "Impossible d'enregistrer le thème.";
  }
}

document.querySelectorAll("[data-theme-choice]").forEach((button) => {
  button.addEventListener("click", () => {
    applySoloTheme(button.dataset.themeChoice);
  });
});

});
