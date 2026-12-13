/* Espace groupe : navigation, météo, discussion et assistant collectif simulé.
   Les messages de discussion peuvent utiliser une API si elle est configurée.
   Le mentor collectif fonctionne localement avec des réponses préparées.
*/
document.addEventListener("DOMContentLoaded", () => {
  const API_BASE = window.GROUP_API_BASE || "";
  const GROUP_ID = window.GROUP_ID || "demo-group";
  const storageKey = "meteoDuCoeur.groupHome.v2";
  const $ = (selector) => document.querySelector(selector);

  // Afficher les informations du groupe sélectionné
let selectedGroup = null;

try {
    selectedGroup = JSON.parse(
        sessionStorage.getItem("meteoSelectedGroup")
    );
} catch (error) {
    selectedGroup = null;
}

if (selectedGroup) {
    const groupName = document.getElementById("gh-group-name");
    const groupDescription = document.getElementById("gh-group-description");

    if (groupName) {
        groupName.textContent = selectedGroup.name;
    }

    if (groupDescription) {
        groupDescription.textContent = selectedGroup.description;
    }

    // Afficher les membres du groupe
const members = Array.isArray(selectedGroup.members)
    ? selectedGroup.members
    : [];

const memberCount = document.getElementById("gh-member-count");
const avatarStack = document.getElementById("gh-avatar-stack");

if (memberCount) {
    memberCount.textContent =
        members.length + (members.length > 1 ? " membres" : " membre");
}

if (avatarStack) {
    avatarStack.innerHTML = "";

    const avatarColors = [
        "avatar-peach",
        "avatar-lilac",
        "avatar-sage",
        "avatar-cream"
    ];

    members.slice(0, 4).forEach((pseudo, index) => {
        const avatar = document.createElement("span");

        avatar.className =
            "gh-avatar " + avatarColors[index % avatarColors.length];

        avatar.textContent = pseudo.charAt(0).toUpperCase();

        avatarStack.appendChild(avatar);
    });
}
}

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

  function openExercise(id) {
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

    const notes = readExerciseNotes();
    $("#exercise-notes").value = notes[id] || "";
    $("#exercise-save-status").textContent = "Les notes restent locales à cet appareil.";

    exerciseList.hidden = true;
    $(".gh-exercise-guidance").hidden = true;
    exerciseDetail.hidden = false;
    exerciseDetail.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function readExerciseNotes() {
    try {
      return JSON.parse(localStorage.getItem(`${storageKey}.exerciseNotes`)) || {};
    } catch (_) {
      return {};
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

  $("#exercise-save").addEventListener("click", () => {
    const notes = readExerciseNotes();
    notes[currentExercise] = $("#exercise-notes").value.trim();

    try {
      localStorage.setItem(`${storageKey}.exerciseNotes`, JSON.stringify(notes));
      $("#exercise-save-status").textContent = "Notes enregistrées sur cet appareil. ♡";
    } catch (_) {
      $("#exercise-save-status").textContent = "Impossible d’enregistrer les notes sur cet appareil.";
    }
  });

  function readLocal() {
    try {
      return JSON.parse(localStorage.getItem(storageKey)) || { mood: null, messages: [] };
    } catch (_) {
      return { mood: null, messages: [] };
    }
  }

  function saveLocal(data) {
    try {
      localStorage.setItem(storageKey, JSON.stringify(data));
      return true;
    } catch (_) {
      return false;
    }
  }

  // Météo émotionnelle : enregistrement local tant qu'une API n'est pas branchée.
  let selectedMood = "";

  document.querySelectorAll(".gh-mood-option").forEach((button) => {
    button.addEventListener("click", () => {
      selectedMood = button.dataset.mood;
      document.querySelectorAll(".gh-mood-option").forEach((item) => {
        item.setAttribute("aria-pressed", String(item === button));
      });
    });
  });

  $("#mood-form").addEventListener("submit", (event) => {
    event.preventDefault();

    const feedback = $("#mood-feedback");

    if (!selectedMood) {
      feedback.textContent = "Choisis une météo avant de la déposer.";
      return;
    }

    const data = readLocal();
    data.mood = {
      label: selectedMood,
      note: $("#mood-note").value.trim(),
      date: new Date().toISOString()
    };

    feedback.textContent = saveLocal(data)
      ? "Ta météo a été enregistrée sur cet appareil. ♡"
      : "Impossible d’enregistrer la météo.";

    if (feedback.textContent.includes("enregistrée")) {
      $("#mood-note").value = "";
    }
  });

  // Discussion : si GROUP_API_BASE est défini, le navigateur utilise les routes API.
  const messagesEl = $("#chat-messages");
  const chatStatus = $("#chat-status");
  const chatFeedback = $("#chat-feedback");

  function addChatMessage(message, own = false) {
    const article = document.createElement("article");
    article.className = `gh-chat-bubble${own ? " own" : ""}`;

    const author = document.createElement("strong");
    author.textContent = message.author || (own ? "Moi" : "Membre");

    const body = document.createElement("p");
    body.textContent = message.text || "";

    const time = document.createElement("small");
    time.textContent = message.createdAt
      ? new Date(message.createdAt).toLocaleTimeString("fr-FR", {
          hour: "2-digit",
          minute: "2-digit"
        })
      : "À l’instant";

    article.append(author, body, time);
    messagesEl.append(article);
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  function localMessages() {
    return readLocal().messages || [];
  }

  function renderLocalMessages() {
    messagesEl.querySelectorAll(".gh-chat-bubble.local").forEach((node) => node.remove());

    localMessages().forEach((message) => {
      addChatMessage(message, message.author === "Moi");
      messagesEl.lastElementChild.classList.add("local");
    });
  }

  async function loadMessages() {
    if (!API_BASE) {
      renderLocalMessages();
      return;
    }

    try {
      const response = await fetch(
        `${API_BASE}/groups/${encodeURIComponent(GROUP_ID)}/messages`,
        { credentials: "include" }
      );

      if (!response.ok) throw new Error("Chargement indisponible");

      const data = await response.json();
      messagesEl.querySelectorAll(".gh-chat-bubble").forEach((node) => node.remove());
      (data.messages || []).forEach((message) => addChatMessage(message, message.isMine));

      chatStatus.textContent = "Conversation synchronisée";
      chatFeedback.textContent = "Les messages sont chargés depuis le serveur du groupe.";
    } catch (_) {
      chatStatus.textContent = "Serveur indisponible";
      chatFeedback.textContent = "Impossible de joindre le serveur. Vérifie la connexion ou réessaie plus tard.";
    }
  }

  $("#chat-form").addEventListener("submit", async (event) => {
    event.preventDefault();

    const input = $("#chat-input");
    const text = input.value.trim();

    if (!text) return;

    if (API_BASE) {
      try {
        const response = await fetch(
          `${API_BASE}/groups/${encodeURIComponent(GROUP_ID)}/messages`,
          {
            method: "POST",
            credentials: "include",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ text })
          }
        );

        if (!response.ok) throw new Error("Envoi impossible");

        const result = await response.json();
        addChatMessage(
          result.message || { author: "Moi", text, createdAt: new Date().toISOString() },
          true
        );
        input.value = "";
      } catch (_) {
        chatFeedback.textContent = "Le message n’a pas pu être envoyé au serveur.";
      }
    } else {
      const data = readLocal();
      data.messages = data.messages || [];
      data.messages.push({
        author: "Moi",
        text,
        createdAt: new Date().toISOString()
      });

      if (saveLocal(data)) {
        addChatMessage(data.messages[data.messages.length - 1], true);
        messagesEl.lastElementChild.classList.add("local");
        input.value = "";
      }

      chatFeedback.textContent = "Message enregistré uniquement sur cet appareil (mode démonstration).";
    }
  });

  loadMessages();

  if (API_BASE) {
    window.setInterval(loadMessages, 8000);
  }


  // =========================================
  // DISCUSSIONS PRIVÉES
  // =========================================

  const privateStorageKey = `meteoDuCoeur.privateMessages.${GROUP_ID}.v1`;

  const privateContacts = document.querySelectorAll("[data-private-contact]");
  const privateMessagesEl = $("#private-chat-messages");
  const privateChatName = $("#private-chat-name");
  const privateChatStatus = $("#private-chat-status");
  const privateChatForm = $("#private-chat-form");
  const privateChatInput = $("#private-chat-input");
  const privateChatFeedback = $("#private-chat-feedback");

  let activePrivateContact = "";

  function readPrivateMessages() {
    try {
      return JSON.parse(localStorage.getItem(privateStorageKey)) || {};
    } catch (_) {
      return {};
    }
  }

  function savePrivateMessages(messages) {
    try {
      localStorage.setItem(privateStorageKey, JSON.stringify(messages));
      return true;
    } catch (_) {
      return false;
    }
  }

  function renderPrivateMessages(contactName) {
    if (!privateMessagesEl) return;

    privateMessagesEl.replaceChildren();

    const conversations = readPrivateMessages();
    const messages = conversations[contactName] || [];

    if (messages.length === 0) {
      const empty = document.createElement("p");
      empty.className = "gh-private-empty";
      empty.textContent = `Pas encore de messages avec ${contactName}. Tu peux commencer la conversation ! ♡`;
      privateMessagesEl.append(empty);
      return;
    }

    messages.forEach((message) => {
      const article = document.createElement("article");
      article.className = `gh-chat-bubble${message.author === "Moi" ? " own" : ""}`;

      const author = document.createElement("strong");
      author.textContent = message.author;

      const body = document.createElement("p");
      body.textContent = message.text;

      const time = document.createElement("small");
      time.textContent = message.createdAt
        ? new Date(message.createdAt).toLocaleTimeString("fr-FR", {
            hour: "2-digit",
            minute: "2-digit"
          })
        : "";

      article.append(author, body, time);
      privateMessagesEl.append(article);
    });

    privateMessagesEl.scrollTop = privateMessagesEl.scrollHeight;
  }

  function selectPrivateContact(contactName) {
    activePrivateContact = contactName;

    privateContacts.forEach((button) => {
      const selected = button.dataset.privateContact === contactName;

      button.classList.toggle("is-selected", selected);
      button.setAttribute("aria-pressed", String(selected));
    });

    privateChatName.textContent = contactName;
    privateChatStatus.textContent = "Conversation privée";

    privateChatFeedback.textContent =
      "Démonstration : les messages restent enregistrés sur cet appareil.";

    renderPrivateMessages(contactName);
  }

  // Sélection d'un membre
  privateContacts.forEach((button) => {
    button.addEventListener("click", () => {
      selectPrivateContact(button.dataset.privateContact);
    });
  });

  // Envoi d'un message privé
  if (privateChatForm) {
    privateChatForm.addEventListener("submit", (event) => {
      event.preventDefault();

      const messageText = privateChatInput.value.trim();

      if (!messageText) return;

      if (!activePrivateContact) {
        privateChatFeedback.textContent =
          "Choisis d'abord un membre pour commencer une conversation.";
        return;
      }

      const conversations = readPrivateMessages();

      if (!conversations[activePrivateContact]) {
        conversations[activePrivateContact] = [];
      }

      conversations[activePrivateContact].push({
        author: "Moi",
        text: messageText,
        createdAt: new Date().toISOString()
      });

      if (savePrivateMessages(conversations)) {
        privateChatInput.value = "";
        renderPrivateMessages(activePrivateContact);

        privateChatFeedback.textContent =
          "Ton message a été enregistré sur cet appareil. ♡";
      } else {
        privateChatFeedback.textContent =
          "Impossible d'enregistrer le message sur cet appareil.";
      }
    });
  }

  // Ouverture automatique de la première conversation
  if (privateContacts.length > 0) {
    selectPrivateContact(privateContacts[0].dataset.privateContact);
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

  
  // Profil et personnalisation de l'espace groupe.
  const soloKey = `${storageKey}.solo`;

  function readSolo() {
    try {
      return JSON.parse(localStorage.getItem(soloKey)) || {};
    } catch (_) {
      return {};
    }
  }

  function saveSolo(patch) {
    try {
      localStorage.setItem(soloKey, JSON.stringify({
        ...readSolo(),
        ...patch
      }));
      return true;
    } catch (_) {
      return false;
    }
  }

  // Récupérer les informations du compte de démonstration
  function getInitialGroupProfile() {
    const savedProfile = readSolo().profile || {};

    let demoUser = {};

    try {
      demoUser = JSON.parse(
        sessionStorage.getItem("meteoDemoUser")
      ) || {};
    } catch (error) {
      demoUser = {};
    }

    return {
      ...savedProfile,
      name: savedProfile.name || demoUser.pseudo || "",
      handle: savedProfile.handle || demoUser.pseudo || "",
      email: savedProfile.email || demoUser.email || "",
      bio: savedProfile.bio || "",
      status: savedProfile.status || "Disponible"
    };
  }

  function renderSoloProfile(profile = getInitialGroupProfile()) {
    const name = profile.name || "Mon profil";
    const handle = profile.handle || "monpseudo";
    const initial = (profile.name || "M").trim().charAt(0).toUpperCase();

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

  renderSoloProfile(getInitialGroupProfile());


  $("#solo-profile-form").addEventListener("submit", (event) => {
    event.preventDefault();

    const profile = {
      name: $("#solo-name").value.trim(),
      handle: $("#solo-handle").value.trim().replace(/^@/, ""),
      email: $("#solo-email").value.trim(),
      bio: $("#solo-bio").value.trim(),
      status: $("#solo-status").value,
      avatar: readSolo().profile?.avatar || ""
    };

    if (saveSolo({ profile })) {
      renderSoloProfile(profile);
      $("#solo-profile-status").textContent = "Profil enregistré sur cet appareil.";
    } else {
      $("#solo-profile-status").textContent = "Enregistrement impossible sur cet appareil.";
    }
  });

  // Ouvrir directement l'éditeur du profil.
  $("#solo-edit-profile").addEventListener("click", () => {
    $("#solo-profile-editor").scrollIntoView({ behavior: "smooth", block: "start" });
    $("#solo-name").focus({ preventScroll: true });
  });

  // Photo de profil stockée localement dans cette démonstration.
  $("#solo-avatar-file").addEventListener("change", (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!/^image\/(png|jpeg|webp)$/.test(file.type) || file.size > 2 * 1024 * 1024) {
      $("#solo-profile-status").textContent = "Choisis une image PNG, JPG ou WebP de 2 Mo maximum.";
      event.target.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      const current = readSolo().profile || {};

      if (saveSolo({ profile: { ...current, avatar: String(reader.result) } })) {
        renderSoloProfile({ ...current, avatar: String(reader.result) });
        $("#solo-profile-status").textContent = "Photo de profil enregistrée sur cet appareil.";
      } else {
        $("#solo-profile-status").textContent = "Impossible d’enregistrer cette photo sur cet appareil.";
      }
    };

    reader.readAsDataURL(file);
  });

  function applySoloTheme(theme) {
    const allowed = ["nature", "lavande", "rose", "nuit"];
    const selected = allowed.includes(theme) ? theme : "nature";

    document.body.dataset.soloTheme = selected === "nature" ? "" : selected;

    document.querySelectorAll("[data-theme-choice]").forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.themeChoice === selected));
    });

    saveSolo({ theme: selected });
  }

  document.querySelectorAll("[data-theme-choice]").forEach((button) => {
    button.addEventListener("click", () => applySoloTheme(button.dataset.themeChoice));
  });

  applySoloTheme(readSolo().theme || "nature");
});