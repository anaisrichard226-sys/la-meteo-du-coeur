/* =====================================
   CONNEXION ET SAUVEGARDE SUPABASE
===================================== */

const client = window.supabaseClient;
let soloUser = null;

let entries = [];
let emotionEntries = [];
let cnvEntries = [];
let regulationEntries = [];
let breathingEntries = [];
let helpEntries = [];
let digitalEntries = [];
let ethicsEntries = [];
let confidentialityEntries = [];
let soloProfile = null;
let mentorHistory = [];

const soloReady = (async function () {
    if (!client) {
        window.location.replace("connexion.html");
        throw new Error("Connexion Supabase indisponible.");
    }

    const { data, error } = await client.auth.getUser();

    if (error || !data.user) {
        window.location.replace("connexion.html");
        throw new Error("Utilisateur non connecté.");
    }

    soloUser = data.user;
})();

async function loadSoloData(type, legacyKey, defaultValue = []) {
    await soloReady;

    const { data, error } = await client
        .from("solo_data")
        .select("content")
        .eq("user_id", soloUser.id)
        .eq("data_type", type)
        .maybeSingle();

    if (error) throw error;

    if (data) return data.content;

    let oldData = defaultValue;

    if (legacyKey) {
        const saved = localStorage.getItem(legacyKey);

        if (saved !== null) {
            try {
                oldData = JSON.parse(saved);
            } catch (error) {
                console.error("Erreur de lecture des anciennes données :", error);
            }

            await saveSoloData(type, oldData);
        }
    }

    return oldData;
}

async function saveSoloData(type, content) {
    await soloReady;

    const { error } = await client
        .from("solo_data")
        .upsert({
            user_id: soloUser.id,
            data_type: type,
            content: content,
            updated_at: new Date().toISOString()
        }, {
            onConflict: "user_id,data_type"
        });

    if (error) throw error;
}

function showSaveError(error, feedback) {
    console.error("Erreur de sauvegarde :", error);

    if (feedback) {
        feedback.textContent =
            "Une erreur est survenue pendant la sauvegarde. Réessaie.";
    }
}

function createTextElement(tag, text, className = "") {
    const element = document.createElement(tag);
    element.textContent = text;

    if (className) element.className = className;

    return element;
}

function createDeleteButton(callback) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = "🗑️ Supprimer";
    button.classList.add("delete-emotion-entry");
    button.addEventListener("click", callback);

    return button;
}


async function deleteSavedEntry(
    list,
    index,
    type,
    renderFunction,
    feedback,
    message
) {
    if (!confirm(message)) return;

    const removedEntry = list.splice(index, 1)[0];

    try {
        await saveSoloData(type, list);
        renderFunction();
    } catch (error) {
        list.splice(index, 0, removedEntry);
        renderFunction();
        showSaveError(error, feedback);
    }
}


/* =====================================
   MÉTÉO DU JOUR
===================================== */

const moodButtons = document.querySelectorAll(".mood-options button");
const moodMessage = document.createElement("p");
const moodOptions = document.querySelector(".mood-options");

moodMessage.id = "mood-message";

if (moodOptions) moodOptions.after(moodMessage);

moodButtons.forEach(function (button) {
    button.addEventListener("click", function () {
        moodButtons.forEach(function (otherButton) {
            otherButton.classList.remove("selected");
            otherButton.setAttribute("aria-pressed", "false");
        });

        button.classList.add("selected");
        button.setAttribute("aria-pressed", "true");

        const span = button.querySelector("span");
        const mood = span ? span.textContent : button.textContent;

        moodMessage.textContent = "Ta météo du jour : " + mood + " 🌷";
    });
});

/* =====================================
   ÉLÉMENTS DE NAVIGATION
===================================== */

const soloDashboard = document.getElementById("solo-dashboard");
const exercisesPanel = document.getElementById("exercises-panel");

const soloMainViews = [
    "solo-dashboard",
    "solo-community-view",
    "solo-profile-view",
    "solo-mentor-view",
    "exercises-panel",
    "journal-panel",
    "emotion-wheel-panel",
    "cnv-panel",
    "regulation-panel",
    "breathing-panel",
    "help-panel",
    "digital-support-panel",
    "ethics-panel",
    "confidentiality-panel"
].map(id => document.getElementById(id)).filter(Boolean);

const soloNavButtons = {
    home: document.getElementById("solo-nav-home"),
    community: document.getElementById("solo-nav-community"),
    profile: document.getElementById("solo-nav-profile")
};

function showSoloView(viewId, activeNav = null) {
    soloMainViews.forEach(function (view) {
        view.hidden = view.id !== viewId;
    });

    Object.values(soloNavButtons).forEach(function (button) {
        if (button) {
            button.classList.remove("active");
            button.removeAttribute("aria-current");
        }
    });

    if (activeNav && soloNavButtons[activeNav]) {
        soloNavButtons[activeNav].classList.add("active");
        soloNavButtons[activeNav].setAttribute("aria-current", "page");
    }

    const currentView = document.getElementById(viewId);

    if (currentView) {
        currentView.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    }
}

if (soloNavButtons.home) {
    soloNavButtons.home.addEventListener("click", () => {
        showSoloView("solo-dashboard", "home");
    });
}

if (soloNavButtons.community) {
    soloNavButtons.community.addEventListener("click", () => {
        showSoloView("solo-community-view", "community");
    });
}

if (soloNavButtons.profile) {
    soloNavButtons.profile.addEventListener("click", () => {
        showSoloView("solo-profile-view", "profile");
    });
}

const openMentorButton = document.getElementById("open-mentor");

if (openMentorButton) {
    openMentorButton.addEventListener("click", () => {
        showSoloView("solo-mentor-view");
    });
}

/* =====================================
   NAVIGATION ENTRE LES RUBRIQUES
===================================== */

function setupPanelNavigation(openId, panelId, backId, returnId) {
    const openButton = document.getElementById(openId);
    const panel = document.getElementById(panelId);
    const backButton = document.getElementById(backId);
    const returnPanel = document.getElementById(returnId);

    if (openButton && panel && returnPanel) {
        openButton.addEventListener("click", function () {
            returnPanel.hidden = true;
            panel.hidden = false;

            panel.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
        });
    }

    if (backButton && panel && returnPanel) {
        backButton.addEventListener("click", function () {
            panel.hidden = true;
            returnPanel.hidden = false;

            returnPanel.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
        });
    }
}

setupPanelNavigation(
    "open-journal", "journal-panel",
    "back-to-dashboard", "solo-dashboard"
);

setupPanelNavigation(
    "open-exercises", "exercises-panel",
    "back-from-exercises", "solo-dashboard"
);

setupPanelNavigation(
    "open-emotion-wheel", "emotion-wheel-panel",
    "back-to-exercises", "exercises-panel"
);

setupPanelNavigation(
    "open-cnv", "cnv-panel",
    "back-to-exercises-from-cnv", "exercises-panel"
);

setupPanelNavigation(
    "open-regulation", "regulation-panel",
    "back-to-exercises-from-regulation", "exercises-panel"
);

setupPanelNavigation(
    "open-breathing", "breathing-panel",
    "back-to-exercises-from-breathing", "exercises-panel"
);

setupPanelNavigation(
    "open-help", "help-panel",
    "back-to-exercises-from-help", "exercises-panel"
);

setupPanelNavigation(
    "open-digital-support", "digital-support-panel",
    "back-to-exercises-from-digital", "exercises-panel"
);

setupPanelNavigation(
    "open-ethics", "ethics-panel",
    "back-to-exercises-from-ethics", "exercises-panel"
);

setupPanelNavigation(
    "open-confidentiality", "confidentiality-panel",
    "back-to-exercises-from-confidentiality", "exercises-panel"
);

/* =====================================
   MENU PROFIL
===================================== */

const profileToggle = document.getElementById("profile-toggle");
const profileDropdown = document.getElementById("profile-dropdown");

if (profileToggle && profileDropdown) {
    profileToggle.addEventListener("click", function () {
        const isHidden = profileDropdown.hidden;

        profileDropdown.hidden = !isHidden;
        profileToggle.setAttribute("aria-expanded", String(isHidden));
    });
}

/* =====================================
   JOURNAL ÉMOTIONNEL
===================================== */

const journalForm = document.getElementById("journal-form");
const journalEntry = document.getElementById("journal-entry");
const journalEntries = document.getElementById("journal-entries");
const journalFeedback = document.getElementById("journal-feedback");


function displayEntries() {
    if (!journalEntries) return;

    journalEntries.textContent = "";

    if (entries.length === 0) {
        journalEntries.textContent = "Tu n'as pas encore écrit d'entrée.";
        return;
    }

    entries.forEach(function (entry) {
        const card = document.createElement("article");
        card.classList.add("journal-entry-card");

        card.appendChild(createTextElement(
            "h4",
            entry.date + " — " + entry.mood
        ));

        card.appendChild(createTextElement("p", entry.text));

        card.appendChild(createDeleteButton(async function () {
    if (!confirm("Veux-tu vraiment supprimer cette entrée ?")) return;

    const index = entries.indexOf(entry);
    if (index === -1) return;

    entries.splice(index, 1);

    try {
        await saveSoloData("journal", entries);
        displayEntries();
    } catch (error) {
        showSaveError(error, journalFeedback);
    }
}));

        journalEntries.appendChild(card);
    });
}

if (journalForm) {
    journalForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const text = journalEntry.value.trim();

        if (!text) return;

        const selectedMood = document.querySelector(
            ".mood-options button.selected"
        );

        const selectedSpan = selectedMood
            ? selectedMood.querySelector("span")
            : null;

        const mood = selectedSpan
            ? selectedSpan.textContent
            : "Humeur non précisée";

        const newEntry = {
            date: new Date().toLocaleDateString("fr-FR"),
            mood: mood,
            text: text
        };

        entries.unshift(newEntry);

        try {
            await saveSoloData("journal", entries);

            journalEntry.value = "";

            if (journalFeedback) {
                journalFeedback.textContent =
                    "Ton entrée a bien été enregistrée ! 🌷";
            }

            displayEntries();
        } catch (error) {
            entries.shift();
            showSaveError(error, journalFeedback);
        }
    });
}

/* =====================================
   ROUE DES ÉMOTIONS
===================================== */

const primaryEmotionButtons = document.querySelectorAll("[data-emotion]");
const secondaryEmotionButtons = document.querySelectorAll(
    "[data-secondary-emotion]"
);
const noSecondaryEmotionButton = document.getElementById(
    "no-secondary-emotion"
);

const emotionIntensity = document.getElementById("emotion-intensity");
const intensityValue = document.getElementById("intensity-value");

primaryEmotionButtons.forEach(function (button) {
    button.addEventListener("click", function () {
        primaryEmotionButtons.forEach(function (otherButton) {
            otherButton.classList.remove("selected");
            otherButton.setAttribute("aria-pressed", "false");
        });

        button.classList.add("selected");
        button.setAttribute("aria-pressed", "true");
    });
});

secondaryEmotionButtons.forEach(function (button) {
    button.addEventListener("click", function () {
        secondaryEmotionButtons.forEach(function (otherButton) {
            otherButton.classList.remove("selected");
            otherButton.setAttribute("aria-pressed", "false");
        });

        button.classList.add("selected");
        button.setAttribute("aria-pressed", "true");

        if (noSecondaryEmotionButton) {
            noSecondaryEmotionButton.classList.remove("selected");
        }
    });
});

if (noSecondaryEmotionButton) {
    noSecondaryEmotionButton.addEventListener("click", function () {
        secondaryEmotionButtons.forEach(function (button) {
            button.classList.remove("selected");
            button.setAttribute("aria-pressed", "false");
        });

        noSecondaryEmotionButton.classList.add("selected");
    });
}

if (emotionIntensity && intensityValue) {
    emotionIntensity.addEventListener("input", function () {
        intensityValue.textContent = emotionIntensity.value;
    });
}

const saveEmotionButton = document.getElementById("save-emotion-entry");
const emotionSituation = document.getElementById("emotion-situation");
const emotionFeedback = document.getElementById("emotion-feedback");
const emotionEntryCount = document.getElementById("emotion-entry-count");
const emotionEntriesList = document.getElementById("emotion-entries-list");


function updateEmotionEntryCount() {
    if (!emotionEntryCount) return;

    emotionEntryCount.textContent =
        emotionEntries.length +
        (emotionEntries.length > 1
            ? " situations enregistrées"
            : " situation enregistrée");
}

function displayEmotionEntries() {
    if (!emotionEntriesList) return;

    emotionEntriesList.textContent = "";

    if (emotionEntries.length === 0) {
        emotionEntriesList.appendChild(createTextElement(
            "p",
            "Tu n'as pas encore enregistré de situation.",
            "empty-emotion-history"
        ));
        return;
    }

    emotionEntries.forEach(function (entry, index) {
        const card = document.createElement("article");
        card.classList.add("emotion-entry-card");

        card.appendChild(createTextElement(
            "p", entry.date, "emotion-entry-date"
        ));

        card.appendChild(createTextElement("h3", entry.primaryEmotion));
        card.appendChild(createTextElement(
            "p", "Émotion secondaire : " + entry.secondaryEmotion
        ));
        card.appendChild(createTextElement(
            "p", "Intensité : " + entry.intensity + "/5"
        ));
        card.appendChild(createTextElement("p", entry.situation));

        card.appendChild(createDeleteButton(function () {
    deleteSavedEntry(
        emotionEntries,
        index,
        "emotions",
        function () {
            updateEmotionEntryCount();
            displayEmotionEntries();
        },
        emotionFeedback,
        "Veux-tu vraiment supprimer cette situation ?"
    );
}));
        emotionEntriesList.appendChild(card);
    });
}

if (saveEmotionButton) {
    saveEmotionButton.addEventListener("click", async function () {
        const primaryEmotion = document.querySelector(
            "[data-emotion].selected"
        );

        const secondaryEmotion = document.querySelector(
            "[data-secondary-emotion].selected"
        );

        const situation = emotionSituation
            ? emotionSituation.value.trim()
            : "";

        if (!primaryEmotion) {
            if (emotionFeedback) {
                emotionFeedback.textContent =
                    "Choisis d'abord ton émotion principale.";
            }
            return;
        }

        if (!situation) {
            if (emotionFeedback) {
                emotionFeedback.textContent =
                    "Décris la situation dans laquelle tu as ressenti cette émotion.";
            }
            return;
        }

        const newEntry = {
            date: new Date().toLocaleDateString("fr-FR"),
            primaryEmotion: primaryEmotion.dataset.emotion,
            secondaryEmotion: secondaryEmotion
                ? secondaryEmotion.dataset.secondaryEmotion
                : noSecondaryEmotionButton &&
                    noSecondaryEmotionButton.classList.contains("selected")
                    ? "Aucune"
                    : "Non précisée",
            intensity: emotionIntensity ? emotionIntensity.value : "3",
            situation: situation
        };

        emotionEntries.unshift(newEntry);

        try {
            await saveSoloData("emotions", emotionEntries);

            if (emotionFeedback) {
                emotionFeedback.textContent =
                    "Ta situation a bien été enregistrée ! 🌷";
            }

            if (emotionSituation) emotionSituation.value = "";

            updateEmotionEntryCount();
            displayEmotionEntries();
        } catch (error) {
            emotionEntries.shift();
            showSaveError(error, emotionFeedback);
        }
    });
}

/* =====================================
   Q2 : COMMUNICATION NON VIOLENTE
===================================== */

const cnvObservation = document.getElementById("cnv-observation");
const cnvFeeling = document.getElementById("cnv-feeling");
const cnvNeed = document.getElementById("cnv-need");
const cnvRequest = document.getElementById("cnv-request");

const saveCnvButton = document.getElementById("save-cnv-entry");
const cnvFeedback = document.getElementById("cnv-feedback");
const cnvEntriesList = document.getElementById("cnv-entries-list");


function displayCnvEntries() {
    if (!cnvEntriesList) return;

    cnvEntriesList.textContent = "";

    if (cnvEntries.length === 0) {
        cnvEntriesList.appendChild(createTextElement(
            "p", "Aucun exercice enregistré pour le moment."
        ));
        return;
    }

    cnvEntries.forEach(function (entry, index) {
        const card = document.createElement("article");
        card.classList.add("emotion-entry-card");

        card.appendChild(createTextElement(
            "p", entry.date, "emotion-entry-date"
        ));
        card.appendChild(createTextElement(
            "p", "Observation : " + entry.observation
        ));
        card.appendChild(createTextElement(
            "p", "Sentiment : " + entry.feeling
        ));
        card.appendChild(createTextElement(
            "p", "Besoin : " + entry.need
        ));
        card.appendChild(createTextElement(
            "p", "Demande : " + entry.request
        ));

        card.appendChild(createDeleteButton(function () {
    deleteSavedEntry(
        cnvEntries,
        index,
        "cnv",
        displayCnvEntries,
        cnvFeedback,
        "Veux-tu vraiment supprimer cet exercice ?"
    );
}));

        cnvEntriesList.appendChild(card);
    });
}

if (saveCnvButton) {
    saveCnvButton.addEventListener("click", async function () {
        const observation = cnvObservation.value.trim();
        const feeling = cnvFeeling.value.trim();
        const need = cnvNeed.value.trim();
        const request = cnvRequest.value.trim();

        if (!observation || !feeling || !need || !request) {
            cnvFeedback.textContent =
                "Merci de compléter les quatre étapes avant d'enregistrer.";
            return;
        }

        const newEntry = {
            date: new Date().toLocaleDateString("fr-FR"),
            observation,
            feeling,
            need,
            request
        };

        cnvEntries.unshift(newEntry);

        try {
            await saveSoloData("cnv", cnvEntries);

            cnvFeedback.textContent =
                "Ton exercice a bien été enregistré !";

            cnvObservation.value = "";
            cnvFeeling.value = "";
            cnvNeed.value = "";
            cnvRequest.value = "";

            displayCnvEntries();
        } catch (error) {
            cnvEntries.shift();
            showSaveError(error, cnvFeedback);
        }
    });
}

/* =====================================
   Q3 : RÉGULATION ÉMOTIONNELLE
===================================== */

const regulationOptions = document.querySelectorAll(".regulation-option");

regulationOptions.forEach(function (option) {
    option.addEventListener("click", function () {
        regulationOptions.forEach(function (otherOption) {
            otherOption.classList.remove("selected");
        });

        option.classList.add("selected");
    });
});

const regulationSituation = document.getElementById("regulation-situation");
const regulationEmotion = document.getElementById("regulation-emotion");
const regulationReason = document.getElementById("regulation-reason");

const saveRegulationButton = document.getElementById("save-regulation-entry");
const regulationFeedback = document.getElementById("regulation-feedback");
const regulationEntriesList = document.getElementById("regulation-entries-list");


function displayRegulationEntries() {
    if (!regulationEntriesList) return;

    regulationEntriesList.textContent = "";

    if (regulationEntries.length === 0) {
        regulationEntriesList.appendChild(createTextElement(
            "p", "Aucun exercice enregistré pour le moment."
        ));
        return;
    }

    regulationEntries.forEach(function (entry, index) {
        const card = document.createElement("article");
        card.classList.add("emotion-entry-card");

        card.appendChild(createTextElement(
            "p", entry.date, "emotion-entry-date"
        ));
        card.appendChild(createTextElement(
            "p", "Situation : " + entry.situation
        ));
        card.appendChild(createTextElement(
            "p", "Émotion : " + entry.emotion
        ));
        card.appendChild(createTextElement(
            "p", "Stratégie choisie : " + entry.strategy
        ));
        card.appendChild(createTextElement(
            "p", "Pourquoi : " + entry.reason
        ));

        card.appendChild(createDeleteButton(function () {
    deleteSavedEntry(
        regulationEntries,
        index,
        "regulation",
        displayRegulationEntries,
        regulationFeedback,
        "Veux-tu vraiment supprimer cet exercice ?"
    );
}));

        regulationEntriesList.appendChild(card);
    });
}

if (saveRegulationButton) {
    saveRegulationButton.addEventListener("click", async function () {
        const situation = regulationSituation.value.trim();
        const emotion = regulationEmotion.value.trim();
        const reason = regulationReason.value.trim();

        const selectedOption = document.querySelector(
            ".regulation-option.selected"
        );

        if (!situation || !emotion || !selectedOption || !reason) {
            regulationFeedback.textContent =
                "Merci de compléter toutes les étapes avant d'enregistrer.";
            return;
        }

        const newEntry = {
            date: new Date().toLocaleDateString("fr-FR"),
            situation,
            emotion,
            strategy: selectedOption.dataset.strategy,
            reason
        };

        regulationEntries.unshift(newEntry);

        try {
            await saveSoloData("regulation", regulationEntries);

            regulationFeedback.textContent =
                "Ton exercice a bien été enregistré !";

            regulationSituation.value = "";
            regulationEmotion.value = "";
            regulationReason.value = "";
            selectedOption.classList.remove("selected");

            displayRegulationEntries();
        } catch (error) {
            regulationEntries.shift();
            showSaveError(error, regulationFeedback);
        }
    });
}

/* =====================================
   Q4 : RESPIRATION
===================================== */

const breathingIntensityBefore = document.getElementById(
    "breathing-intensity-before"
);
const breathingBeforeValue = document.getElementById(
    "breathing-before-value"
);
const breathingIntensityAfter = document.getElementById(
    "breathing-intensity-after"
);
const breathingAfterValue = document.getElementById(
    "breathing-after-value"
);

if (breathingIntensityBefore && breathingBeforeValue) {
    breathingIntensityBefore.addEventListener("input", function () {
        breathingBeforeValue.textContent = this.value + " / 5";
    });
}

if (breathingIntensityAfter && breathingAfterValue) {
    breathingIntensityAfter.addEventListener("input", function () {
        breathingAfterValue.textContent = this.value + " / 5";
    });
}

const breathingEmotionBefore = document.getElementById(
    "breathing-emotion-before"
);
const breathingEmotionAfter = document.getElementById(
    "breathing-emotion-after"
);
const breathingComment = document.getElementById("breathing-comment");

const saveBreathingButton = document.getElementById("save-breathing-entry");
const breathingFeedback = document.getElementById("breathing-feedback");
const breathingEntriesList = document.getElementById("breathing-entries-list");


function displayBreathingEntries() {
    if (!breathingEntriesList) return;

    breathingEntriesList.textContent = "";

    if (breathingEntries.length === 0) {
        breathingEntriesList.appendChild(createTextElement(
            "p", "Aucun exercice enregistré pour le moment."
        ));
        return;
    }

    breathingEntries.forEach(function (entry, index) {
        const card = document.createElement("article");
        card.classList.add("emotion-entry-card");

        card.appendChild(createTextElement(
            "p", entry.date, "emotion-entry-date"
        ));
        card.appendChild(createTextElement(
            "p",
            "Avant : " + entry.emotionBefore +
            " (intensité : " + entry.intensityBefore + "/5)"
        ));
        card.appendChild(createTextElement(
            "p",
            "Après : " + entry.emotionAfter +
            " (intensité : " + entry.intensityAfter + "/5)"
        ));
        card.appendChild(createTextElement(
            "p", "Mon ressenti : " + entry.comment
        ));

        card.appendChild(createDeleteButton(function () {
    deleteSavedEntry(
        breathingEntries,
        index,
        "breathing",
        displayBreathingEntries,
        breathingFeedback,
        "Veux-tu vraiment supprimer cet exercice ?"
    );
}));

        breathingEntriesList.appendChild(card);
    });
}

if (saveBreathingButton) {
    saveBreathingButton.addEventListener("click", async function () {
        const emotionBefore = breathingEmotionBefore.value.trim();
        const emotionAfter = breathingEmotionAfter.value.trim();
        const comment = breathingComment.value.trim();

        if (!emotionBefore || !emotionAfter || !comment) {
            breathingFeedback.textContent =
                "Merci de compléter toutes les étapes avant d'enregistrer.";
            return;
        }

        const newEntry = {
            date: new Date().toLocaleDateString("fr-FR"),
            emotionBefore,
            intensityBefore: breathingIntensityBefore
                ? breathingIntensityBefore.value : "3",
            emotionAfter,
            intensityAfter: breathingIntensityAfter
                ? breathingIntensityAfter.value : "3",
            comment
        };

        breathingEntries.unshift(newEntry);

        try {
            await saveSoloData("breathing", breathingEntries);

            breathingFeedback.textContent =
                "Ton exercice a bien été enregistré !";

            breathingEmotionBefore.value = "";
            breathingEmotionAfter.value = "";
            breathingComment.value = "";

            if (breathingIntensityBefore) {
                breathingIntensityBefore.value = 3;
            }
            if (breathingBeforeValue) {
                breathingBeforeValue.textContent = "3 / 5";
            }
            if (breathingIntensityAfter) {
                breathingIntensityAfter.value = 3;
            }
            if (breathingAfterValue) {
                breathingAfterValue.textContent = "3 / 5";
            }

            displayBreathingEntries();
        } catch (error) {
            breathingEntries.shift();
            showSaveError(error, breathingFeedback);
        }
    });
}

/* =====================================
   Q7 : DEMANDER DE L'AIDE
===================================== */

const helpDifficulty = document.getElementById("help-difficulty");
const helpNeed = document.getElementById("help-need");
const helpRequest = document.getElementById("help-request");

const saveHelpButton = document.getElementById("save-help-entry");
const helpFeedback = document.getElementById("help-feedback");
const helpEntriesList = document.getElementById("help-entries-list");


function displayHelpEntries() {
    if (!helpEntriesList) return;

    helpEntriesList.textContent = "";

    if (helpEntries.length === 0) {
        helpEntriesList.appendChild(createTextElement(
            "p", "Aucun exercice enregistré pour le moment."
        ));
        return;
    }

    helpEntries.forEach(function (entry, index) {
        const card = document.createElement("article");
        card.classList.add("emotion-entry-card");

        card.appendChild(createTextElement(
            "p", entry.date, "emotion-entry-date"
        ));
        card.appendChild(createTextElement(
            "p", "Difficulté : " + entry.difficulty
        ));
        card.appendChild(createTextElement(
            "p", "Besoin : " + entry.need
        ));
        card.appendChild(createTextElement(
            "p", "Personnes de confiance : " + entry.people.join(", ")
        ));
        card.appendChild(createTextElement(
            "p", "Demande formulée : " + entry.request
        ));

        card.appendChild(createDeleteButton(function () {
    deleteSavedEntry(
        helpEntries,
        index,
        "help",
        displayHelpEntries,
        helpFeedback,
        "Veux-tu vraiment supprimer cet exercice ?"
    );
}));

        helpEntriesList.appendChild(card);
    });
}

if (saveHelpButton) {
    saveHelpButton.addEventListener("click", async function () {
        const difficulty = helpDifficulty.value.trim();
        const need = helpNeed.value.trim();
        const request = helpRequest.value.trim();

        const selectedPeople = document.querySelectorAll(
            'input[name="help-person"]:checked'
        );

        const people = Array.from(selectedPeople).map(
            checkbox => checkbox.value
        );

        if (!difficulty || !need || people.length === 0 || !request) {
            helpFeedback.textContent =
                "Merci de compléter toutes les étapes avant d'enregistrer.";
            return;
        }

        const newEntry = {
            date: new Date().toLocaleDateString("fr-FR"),
            difficulty,
            need,
            people,
            request
        };

        helpEntries.unshift(newEntry);

        try {
            await saveSoloData("help", helpEntries);

            helpFeedback.textContent =
                "Ton exercice a bien été enregistré !";

            helpDifficulty.value = "";
            helpNeed.value = "";
            helpRequest.value = "";

            document.querySelectorAll(
                'input[name="help-person"]'
            ).forEach(checkbox => {
                checkbox.checked = false;
            });

            displayHelpEntries();
        } catch (error) {
            helpEntries.shift();
            showSaveError(error, helpFeedback);
        }
    });
}

/* =====================================
   Q8 : ACCOMPAGNEMENT NUMÉRIQUE
===================================== */

const saveDigitalEntryButton = document.getElementById("save-digital-entry");
const digitalFeedback = document.getElementById("digital-feedback");
const digitalEntriesList = document.getElementById("digital-entries-list");

const digitalFields = [
    document.getElementById("digital-answer-1"),
    document.getElementById("digital-human-1"),
    document.getElementById("digital-answer-2"),
    document.getElementById("digital-human-2"),
    document.getElementById("digital-answer-3"),
    document.getElementById("digital-human-3")
];


function displayDigitalEntries() {
    if (!digitalEntriesList) return;

    digitalEntriesList.textContent = "";

    if (digitalEntries.length === 0) {
        digitalEntriesList.appendChild(createTextElement(
            "p", "Aucun exercice enregistré pour le moment."
        ));
        return;
    }

    digitalEntries.forEach(function (entry, index) {
        const card = document.createElement("article");
        card.classList.add("emotion-entry-card");

        card.appendChild(createTextElement(
            "p", entry.date, "emotion-entry-date"
        ));

        entry.answers.forEach(function (answer, answerIndex) {
            card.appendChild(createTextElement(
                "h4", "Réponse " + (answerIndex + 1)
            ));
            card.appendChild(createTextElement("p", answer.digital));
            card.appendChild(createTextElement(
                "p", "Aide humaine : " + answer.human
            ));
        });

        card.appendChild(createDeleteButton(function () {
    deleteSavedEntry(
        digitalEntries,
        index,
        "digital",
        displayDigitalEntries,
        digitalFeedback,
        "Veux-tu vraiment supprimer cet exercice ?"
    );
}));

        digitalEntriesList.appendChild(card);
    });
}

if (saveDigitalEntryButton) {
    saveDigitalEntryButton.addEventListener("click", async function () {
        const values = digitalFields.map(function (field) {
            return field ? field.value.trim() : "";
        });

        if (values.some(value => value === "")) {
            digitalFeedback.textContent =
                "Merci de répondre aux six champs avant d'enregistrer.";
            return;
        }

        const newEntry = {
            date: new Date().toLocaleString("fr-FR"),
            answers: [
                { digital: values[0], human: values[1] },
                { digital: values[2], human: values[3] },
                { digital: values[4], human: values[5] }
            ]
        };

        digitalEntries.unshift(newEntry);

        try {
            await saveSoloData("digital", digitalEntries);

            digitalFields.forEach(field => {
                if (field) field.value = "";
            });

            digitalFeedback.textContent =
                "Tes réponses ont bien été enregistrées.";

            displayDigitalEntries();
        } catch (error) {
            digitalEntries.shift();
            showSaveError(error, digitalFeedback);
        }
    });
}

/* =====================================
   Q9 : DILEMME ÉTHIQUE
===================================== */

const saveEthicsButton = document.getElementById("save-ethics-entry");
const ethicsFeedback = document.getElementById("ethics-feedback");
const ethicsEntriesList = document.getElementById("ethics-entries-list");

const ethicsDilemma = document.getElementById("ethics-dilemma");
const ethicsViewpoints = document.getElementById("ethics-viewpoints");
const ethicsConsequences = document.getElementById("ethics-consequences");
const ethicsDecision = document.getElementById("ethics-decision");


function displayEthicsEntries() {
    if (!ethicsEntriesList) return;

    ethicsEntriesList.textContent = "";

    if (ethicsEntries.length === 0) {
        ethicsEntriesList.appendChild(createTextElement(
            "p", "Aucun exercice enregistré pour le moment."
        ));
        return;
    }

    ethicsEntries.forEach(function (entry, index) {
        const card = document.createElement("article");
        card.className = "emotion-entry-card";

        card.appendChild(createTextElement(
            "p", entry.date, "emotion-entry-date"
        ));

        const sections = [
            ["Le dilemme éthique", entry.dilemma],
            ["Les différents points de vue", entry.viewpoints],
            ["Les conséquences possibles", entry.consequences],
            ["Ma décision", entry.decision]
        ];

        sections.forEach(function (section) {
            card.appendChild(createTextElement("h3", section[0]));
            card.appendChild(createTextElement("p", section[1]));
        });

        card.appendChild(createDeleteButton(function () {
    deleteSavedEntry(
        ethicsEntries,
        index,
        "ethics",
        displayEthicsEntries,
        ethicsFeedback,
        "Veux-tu vraiment supprimer cet exercice ?"
    );
}));

        ethicsEntriesList.appendChild(card);
    });
}

if (saveEthicsButton) {
    saveEthicsButton.addEventListener("click", async function () {
        const dilemma = ethicsDilemma.value.trim();
        const viewpoints = ethicsViewpoints.value.trim();
        const consequences = ethicsConsequences.value.trim();
        const decision = ethicsDecision.value.trim();

        if (!dilemma || !viewpoints || !consequences || !decision) {
            ethicsFeedback.textContent =
                "Merci de compléter toutes les réponses avant d'enregistrer.";
            return;
        }

        const newEntry = {
            date: new Date().toLocaleString("fr-FR"),
            dilemma,
            viewpoints,
            consequences,
            decision
        };

        ethicsEntries.unshift(newEntry);

        try {
            await saveSoloData("ethics", ethicsEntries);

            ethicsDilemma.value = "";
            ethicsViewpoints.value = "";
            ethicsConsequences.value = "";
            ethicsDecision.value = "";

            ethicsFeedback.textContent =
                "Ton exercice a bien été enregistré.";

            displayEthicsEntries();
        } catch (error) {
            ethicsEntries.shift();
            showSaveError(error, ethicsFeedback);
        }
    });
}

/* =====================================
   Q10 : CONFIDENTIALITÉ
===================================== */

const saveConfidentialityButton = document.getElementById(
    "save-confidentiality-entry"
);
const confidentialityFeedback = document.getElementById(
    "confidentiality-feedback"
);
const confidentialityEntriesList = document.getElementById(
    "confidentiality-entries-list"
);

const confidentialityAnswer1 = document.getElementById(
    "confidentiality-answer-1"
);
const confidentialityAnswer2 = document.getElementById(
    "confidentiality-answer-2"
);
const confidentialityAnswer3 = document.getElementById(
    "confidentiality-answer-3"
);
const confidentialityPrinciples = document.getElementById(
    "confidentiality-principles"
);


function displayConfidentialityEntries() {
    if (!confidentialityEntriesList) return;

    confidentialityEntriesList.textContent = "";

    if (confidentialityEntries.length === 0) {
        confidentialityEntriesList.appendChild(createTextElement(
            "p", "Aucun exercice enregistré pour le moment."
        ));
        return;
    }

    confidentialityEntries.forEach(function (entry, index) {
        const card = document.createElement("article");
        card.className = "emotion-entry-card";

        card.appendChild(createTextElement(
            "p", entry.date, "emotion-entry-date"
        ));

        const sections = [
            ["Situation 1 : une confidence partagée", entry.answer1],
            ["Situation 2 : une photo de groupe", entry.answer2],
            ["Situation 3 : des informations personnelles", entry.answer3],
            ["Les principes à respecter", entry.principles]
        ];

        sections.forEach(function (section) {
            card.appendChild(createTextElement("h3", section[0]));
            card.appendChild(createTextElement("p", section[1]));
        });

        card.appendChild(createDeleteButton(function () {
    deleteSavedEntry(
        confidentialityEntries,
        index,
        "confidentiality",
        displayConfidentialityEntries,
        confidentialityFeedback,
        "Veux-tu vraiment supprimer cet exercice ?"
    );
}));

        confidentialityEntriesList.appendChild(card);
    });
}

if (saveConfidentialityButton) {
    saveConfidentialityButton.addEventListener("click", async function () {
        const answer1 = confidentialityAnswer1.value.trim();
        const answer2 = confidentialityAnswer2.value.trim();
        const answer3 = confidentialityAnswer3.value.trim();
        const principles = confidentialityPrinciples.value.trim();

        if (!answer1 || !answer2 || !answer3 || !principles) {
            confidentialityFeedback.textContent =
                "Merci de compléter toutes les réponses avant d'enregistrer.";
            return;
        }

        const newEntry = {
            date: new Date().toLocaleString("fr-FR"),
            answer1,
            answer2,
            answer3,
            principles
        };

        confidentialityEntries.unshift(newEntry);

        try {
            await saveSoloData("confidentiality", confidentialityEntries);

            confidentialityAnswer1.value = "";
            confidentialityAnswer2.value = "";
            confidentialityAnswer3.value = "";
            confidentialityPrinciples.value = "";

            confidentialityFeedback.textContent =
                "Ton exercice a bien été enregistré.";

            displayConfidentialityEntries();
        } catch (error) {
            confidentialityEntries.shift();
            showSaveError(error, confidentialityFeedback);
        }
    });
}

/* =====================================
   RESPIRATION GUIDÉE
===================================== */

const startGuidedBreathing = document.getElementById(
    "start-guided-breathing"
);
const stopGuidedBreathing = document.getElementById(
    "stop-guided-breathing"
);

const guidedBreathingArea = document.getElementById(
    "guided-breathing-area"
);
const guidedBreathingInstruction = document.getElementById(
    "guided-breathing-instruction"
);
const guidedBreathingCircle = document.getElementById(
    "guided-breathing-circle"
);
const guidedBreathingTimer = document.getElementById(
    "guided-breathing-timer"
);
const guidedBreathingCycle = document.getElementById(
    "guided-breathing-cycle"
);
const guidedBreathingFeedback = document.getElementById(
    "guided-breathing-feedback"
);

let guidedBreathingInterval = null;
let guidedBreathingPhaseIndex = 0;
let guidedBreathingSeconds = 0;
let guidedBreathingCompletedCycles = 0;

const guidedBreathingPhases = [
    { name: "Inspire doucement", duration: 4, className: "inhale" },
    { name: "Retiens doucement (si confortable)", duration: 4, className: "hold" },
    { name: "Expire lentement", duration: 6, className: "exhale" }
];

function startGuidedBreathingPhase() {
    if (
        !guidedBreathingInstruction ||
        !guidedBreathingCircle ||
        !guidedBreathingTimer ||
        !guidedBreathingCycle
    ) return;

    const phase = guidedBreathingPhases[guidedBreathingPhaseIndex];

    guidedBreathingInstruction.textContent = phase.name;
    guidedBreathingCircle.className =
        "guided-breathing-circle " + phase.className;

    guidedBreathingSeconds = phase.duration;
    guidedBreathingTimer.textContent = guidedBreathingSeconds;

    guidedBreathingInterval = setInterval(function () {
        guidedBreathingSeconds--;
        guidedBreathingTimer.textContent = guidedBreathingSeconds;

        if (guidedBreathingSeconds <= 0) {
            clearInterval(guidedBreathingInterval);

            guidedBreathingPhaseIndex++;

            if (guidedBreathingPhaseIndex >= guidedBreathingPhases.length) {
                guidedBreathingPhaseIndex = 0;
                guidedBreathingCompletedCycles++;

                guidedBreathingCycle.textContent =
                    "Cycle " + guidedBreathingCompletedCycles;

                if (guidedBreathingCompletedCycles >= 3) {
                    guidedBreathingInstruction.textContent =
                        "🌷 Bravo ! Tu as pris un moment pour toi.";

                    guidedBreathingCircle.className =
                        "guided-breathing-circle";

                    guidedBreathingTimer.textContent = "✓";
                    guidedBreathingCycle.textContent = "3 cycles terminés";

                    if (guidedBreathingFeedback) {
                        guidedBreathingFeedback.textContent =
                            "Tu peux maintenant passer à l'étape suivante.";
                    }

                    if (startGuidedBreathing) {
                        startGuidedBreathing.disabled = false;
                    }

                    return;
                }
            }

            startGuidedBreathingPhase();
        }
    }, 1000);
}

if (startGuidedBreathing && stopGuidedBreathing && guidedBreathingArea) {
    startGuidedBreathing.addEventListener("click", function () {
        clearInterval(guidedBreathingInterval);

        guidedBreathingArea.hidden = false;
        startGuidedBreathing.disabled = true;

        if (guidedBreathingFeedback) {
            guidedBreathingFeedback.textContent = "";
        }

        guidedBreathingPhaseIndex = 0;
        guidedBreathingCompletedCycles = 0;

        if (guidedBreathingCycle) {
            guidedBreathingCycle.textContent = "Cycle 0";
        }

        startGuidedBreathingPhase();
    });

    stopGuidedBreathing.addEventListener("click", function () {
        clearInterval(guidedBreathingInterval);
        guidedBreathingInterval = null;

        guidedBreathingArea.hidden = true;
        startGuidedBreathing.disabled = false;

        if (guidedBreathingCircle) {
            guidedBreathingCircle.className = "guided-breathing-circle";
        }
        if (guidedBreathingInstruction) {
            guidedBreathingInstruction.textContent = "Prêt·e à commencer ?";
        }
        if (guidedBreathingTimer) {
            guidedBreathingTimer.textContent = "4";
        }
        if (guidedBreathingCycle) {
            guidedBreathingCycle.textContent = "Cycle 0";
        }
        if (guidedBreathingFeedback) {
            guidedBreathingFeedback.textContent = "Exercice arrêté.";
        }
    });
}

/* =====================================
   PROFIL PERSONNEL
===================================== */

const soloProfileForm = document.getElementById("solo-profile-form");
const editSoloProfileButton = document.getElementById("edit-solo-profile");
const cancelProfileEditButton = document.getElementById("cancel-profile-edit");

const profilePseudonym = document.getElementById("profile-pseudonym");
const profileDescription = document.getElementById("profile-description");
const profileStatusDisplay = document.getElementById("profile-status-display");

const pseudonymInput = document.getElementById("solo-pseudonym-input");
const descriptionInput = document.getElementById("solo-description-input");
const statusInput = document.getElementById("solo-status-input");
const profileFeedback = document.getElementById("profile-feedback");


function loadSoloProfile(profile) {
    if (!profile) return;

    if (profilePseudonym) {
        profilePseudonym.textContent =
            profile.pseudonym || "Mon pseudonyme";
    }

    if (profileDescription) {
        profileDescription.textContent =
            profile.description ||
            "Un petit espace à moi, pour avancer à mon rythme.";
    }

    if (profileStatusDisplay) {
        profileStatusDisplay.textContent =
            profile.status || "Mon espace personnel";
    }
}

function openProfileEditor() {
    const savedProfile = soloProfile || {};

    if (pseudonymInput) {
        pseudonymInput.value = savedProfile.pseudonym || "";
    }

    if (descriptionInput) {
        descriptionInput.value = savedProfile.description || "";
    }

    if (statusInput) {
        statusInput.value = savedProfile.status || "";
    }

    if (soloProfileForm) soloProfileForm.hidden = false;
    if (editSoloProfileButton) editSoloProfileButton.hidden = true;
    if (profileFeedback) profileFeedback.textContent = "";
}

if (editSoloProfileButton && soloProfileForm) {
    editSoloProfileButton.addEventListener("click", openProfileEditor);
}

if (cancelProfileEditButton && soloProfileForm && editSoloProfileButton) {
    cancelProfileEditButton.addEventListener("click", function () {
        soloProfileForm.hidden = true;
        editSoloProfileButton.hidden = false;

        if (profileFeedback) profileFeedback.textContent = "";
    });
}

if (soloProfileForm) {
    soloProfileForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const profile = {
            pseudonym: pseudonymInput.value.trim() || "Mon pseudonyme",
            description: descriptionInput.value.trim() ||
                "Un petit espace à moi, pour avancer à mon rythme.",
            status: statusInput.value.trim() || "Mon espace personnel"
        };

        const previousProfile = soloProfile;
        soloProfile = profile;

        try {
            await saveSoloData("profile", profile);

            loadSoloProfile(profile);

            soloProfileForm.hidden = true;
            if (editSoloProfileButton) {
                editSoloProfileButton.hidden = false;
            }

            if (profileFeedback) {
                profileFeedback.textContent =
                    "Ton profil a bien été mis à jour.";
            }
        } catch (error) {
            soloProfile = previousProfile;
            showSaveError(error, profileFeedback);
        }
    });
}

/* =====================================
   MENTOR DE DÉMONSTRATION
===================================== */

let mentorSaveQueue = Promise.resolve();

function setupSoloDemoMentor() {
    const form = document.getElementById("solo-mentor-form");
    const input = document.getElementById("solo-mentor-input");
    const conversation = document.getElementById("solo-mentor-conversation");
    const status = document.getElementById("solo-mentor-status");

    if (!form || !input || !conversation || !status) return;

    function addMessage(content, user = false, persist = true) {
        const bubble = document.createElement("div");

        bubble.className =
            "solo-mentor-message" + (user ? " user" : "");

        bubble.textContent = content;
        conversation.appendChild(bubble);
        conversation.scrollTop = conversation.scrollHeight;

        if (persist) {
            mentorHistory.push({
                content,
                user,
                date: Date.now()
            });

            mentorHistory = mentorHistory.slice(-60);

            mentorSaveQueue = mentorSaveQueue
    .then(() => saveSoloData("mentor", mentorHistory))
    .catch(function (error) {
        console.error("Erreur de sauvegarde du mentor :", error);
    });
        }
    }

    conversation.textContent = "";

    mentorHistory.forEach(function (item) {
        addMessage(item.content, Boolean(item.user), false);
    });

    const rules = [
        {
            words: [
                "triste", "tristesse", "émotion", "ressens",
                "ressentir", "colère", "peur", "stress", "inquiet"
            ],
            reply: "Pour commencer, essaie de nommer l’émotion qui se rapproche le plus de ce que tu ressens. À quel moment apparaît-elle ? Quelle intensité lui donnerais-tu de 1 à 5 ? Tu n’as pas besoin de trouver tout de suite une explication."
        },
        {
            words: [
                "respir", "calme", "angoisse", "pression", "recentrer"
            ],
            reply: "Si tu en as envie, pose les pieds au sol, relâche les épaules et respire doucement à ton rythme, sans forcer. Observe ensuite trois choses que tu vois autour de toi. Arrête si cela devient inconfortable."
        },
        {
            words: ["aide", "parler", "confiance", "demander"],
            reply: "Tu peux préparer une phrase simple : « J’aimerais te parler de quelque chose qui me préoccupe. Est-ce que tu aurais un moment pour m’écouter ? » Choisis une personne adulte de confiance et un moment où tu te sens suffisamment à l’aise."
        },
        {
            words: [
                "secret", "confidential", "vie privée", "donnée", "personnel"
            ],
            reply: "Évite de partager des informations qui permettent de t’identifier. Cet assistant est une simulation et ne remplace pas un adulte de confiance ou un professionnel. Pour une situation importante, parle à une personne qui peut réellement t’accompagner."
        },
        {
            words: ["conseil", "solution", "décision", "choisir"],
            reply: "On peut examiner la situation sans se précipiter : qu’est-ce qui s’est passé, qu’est-ce qui compte pour toi et quelles options respectent tes limites ? Tu peux aussi demander l’avis d’une personne de confiance."
        },
        {
            words: ["fatigu", "dépass", "trop"],
            reply: "Tu as le droit de faire une pause et de ne pas tout résoudre maintenant. Essaie d’identifier une seule petite chose qui pourrait rendre les prochaines minutes plus faciles, puis envisage d’en parler à quelqu’un de confiance."
        }
    ];

    function getReply(message) {
        const normalized = message.toLocaleLowerCase("fr");

        const match = rules.find(function (rule) {
            return rule.words.some(word => normalized.includes(word));
        });

        return match
            ? match.reply
            : "Je ne suis pas sûr d’avoir compris. Tu peux préciser ce que tu souhaites explorer : une émotion, une situation, un moyen de te recentrer ou une façon de demander de l’aide ?";
    }

    document.querySelectorAll("[data-solo-standalone-prompt]").forEach(
        function (button) {
            button.addEventListener("click", function () {
                input.value = button.dataset.soloStandalonePrompt || "";
                input.focus();
            });
        }
    );

    form.addEventListener("submit", function (event) {
        event.preventDefault();

        const message = input.value.trim();
        if (!message) return;

        addMessage(message, true);
        input.value = "";

        window.setTimeout(function () {
            addMessage(getReply(message));
        }, 250);

        status.textContent =
            "Assistant de démonstration : réponses préparées par le programme, sans IA réelle.";
    });
}

/* =====================================
   DÉCONNEXION
===================================== */

const logoutButton = document.getElementById("solo-logout");

if (logoutButton) {
    logoutButton.addEventListener("click", async function () {
        const { error } = await client.auth.signOut();

        if (error) {
            alert("Erreur lors de la déconnexion : " + error.message);
            return;
        }

        window.location.replace("connexion.html");
    });
}

/* =====================================
   CHARGEMENT INITIAL DE TOUTES LES DONNÉES
===================================== */


async function initializeSoloData() {
    try {
        await soloReady;

        // Une seule requête pour récupérer toutes les données
        const { data, error } = await client
            .from("solo_data")
            .select("data_type, content")
            .eq("user_id", soloUser.id);

        if (error) throw error;

        const stored = Object.fromEntries(
            (data || []).map(row => [row.data_type, row.content])
        );

        // Données à récupérer et anciennes clés localStorage
        const specifications = [
            ["journal", "soloJournal", []],
            ["emotions", "soloEmotionEntries", []],
            ["cnv", "cnvEntries", []],
            ["regulation", "regulationEntries", []],
            ["breathing", "breathingEntries", []],
            ["help", "helpEntries", []],
            ["digital", "digitalEntries", []],
            ["ethics", "ethicsEntries", []],
            ["confidentiality", "confidentialityEntries", []],
            ["profile", "soloProfile", null],
            ["mentor", "meteoDuCoeur.soloAssistant.v1", []]
        ];

        const migrations = [];

        for (const [type, legacyKey, defaultValue] of specifications) {
            if (Object.prototype.hasOwnProperty.call(stored, type)) {
                continue;
            }

            const oldData = localStorage.getItem(legacyKey);

            if (oldData !== null) {
                try {
                    stored[type] = JSON.parse(oldData);
                } catch (error) {
                    console.error("Anciennes données illisibles :", legacyKey, error);
                    stored[type] = defaultValue;
                }

                migrations.push(
                    saveSoloData(type, stored[type])
                );
            } else {
                stored[type] = defaultValue;
            }
        }

        // Sauvegarder les anciennes données récupérées
        await Promise.all(migrations);

        // Remplir les variables utilisées par les exercices
        entries = stored.journal;
        emotionEntries = stored.emotions;
        cnvEntries = stored.cnv;
        regulationEntries = stored.regulation;
        breathingEntries = stored.breathing;
        helpEntries = stored.help;
        digitalEntries = stored.digital;
        ethicsEntries = stored.ethics;
        confidentialityEntries = stored.confidentiality;
        soloProfile = stored.profile;
        mentorHistory = stored.mentor;

        // Afficher les données
        displayEntries();
        updateEmotionEntryCount();
        displayEmotionEntries();
        displayCnvEntries();
        displayRegulationEntries();
        displayBreathingEntries();
        displayHelpEntries();
        displayDigitalEntries();
        displayEthicsEntries();
        displayConfidentialityEntries();

        loadSoloProfile(soloProfile);

        // Initialiser le mentor avec son historique
        setupSoloDemoMentor();

    } catch (error) {
        console.error("Erreur de chargement :", error);
        alert("Impossible de charger tes données. Vérifie ta connexion et réessaie.");
    } finally {
        document.body.style.visibility = "visible";
    }
}

initializeSoloData();