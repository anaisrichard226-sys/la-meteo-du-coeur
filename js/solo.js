
// Récupérer tous les boutons de météo
const moodButtons = document.querySelectorAll(".mood-options button");

// Créer un message pour confirmer le choix
const moodMessage = document.createElement("p");
moodMessage.id = "mood-message";

// Ajouter le message sous les boutons
const moodOptions = document.querySelector(".mood-options");

if (moodOptions) {
    moodOptions.after(moodMessage);
}

// Réagir au clic sur chaque bouton
moodButtons.forEach(function(button) {

    button.addEventListener("click", function() {

        // Retirer la sélection précédente
        moodButtons.forEach(function(otherButton) {
            otherButton.classList.remove("selected");
            otherButton.setAttribute("aria-pressed", "false");
        });

        // Sélectionner le bouton cliqué
        button.classList.add("selected");
        button.setAttribute("aria-pressed", "true");

        // Afficher le choix de l'utilisateur
        const mood = button.querySelector("span").textContent;

        moodMessage.textContent = "Ta météo du jour : " + mood + " 🌷";
    });

});


// Ouvrir le journal émotionnel

const openJournalButton = document.getElementById("open-journal");
const journalPanel = document.getElementById("journal-panel");
const soloDashboard = document.getElementById("solo-dashboard");
const backToDashboardButton = document.getElementById("back-to-dashboard");

// Ouvrir le journal émotionnel

if (openJournalButton && journalPanel && soloDashboard) {

    openJournalButton.addEventListener("click", function() {

        soloDashboard.hidden = true;
        journalPanel.hidden = false;

        journalPanel.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

    });

}

// Revenir au tableau de bord

if (backToDashboardButton && journalPanel && soloDashboard) {

    backToDashboardButton.addEventListener("click", function() {

        journalPanel.hidden = true;
        soloDashboard.hidden = false;

        soloDashboard.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

    });

}

/* ==============================
   ENREGISTREMENT DU JOURNAL
================================= */

const journalForm = document.getElementById("journal-form");
const journalEntry = document.getElementById("journal-entry");
const journalEntries = document.getElementById("journal-entries");
const journalFeedback = document.getElementById("journal-feedback");

// Récupérer les anciennes entrées
let entries = JSON.parse(localStorage.getItem("soloJournal")) || [];

// Afficher les entrées enregistrées
function displayEntries() {

    journalEntries.textContent = "";

    if (entries.length === 0) {
        journalEntries.textContent = "Tu n'as pas encore écrit d'entrée.";
        return;
    }

    entries.forEach(function(entry) {

        const card = document.createElement("article");
        card.classList.add("journal-entry-card");

        const date = document.createElement("h4");
        date.textContent = entry.date + " — " + entry.mood;

        const content = document.createElement("p");
        content.textContent = entry.text;

        card.appendChild(date);
        card.appendChild(content);
        
        // Bouton pour supprimer une entrée
        const deleteButton = document.createElement("button");
        deleteButton.textContent = "🗑️ Supprimer";
        deleteButton.classList.add("delete-entry");
        
        deleteButton.addEventListener("click", function() {
            
            const confirmation = confirm("Veux-tu vraiment supprimer cette entrée ?");
            if (confirmation) {
                entries.splice(entries.indexOf(entry), 1);
                localStorage.setItem("soloJournal", JSON.stringify(entries));
                displayEntries();
            }

        });
        
        card.appendChild(deleteButton);
        journalEntries.appendChild(card);

    });
}

// Enregistrer une nouvelle entrée
journalForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const text = journalEntry.value.trim();

    if (text === "") {
        return;
    }

    // Récupérer l'humeur sélectionnée
    const selectedMood = document.querySelector(".mood-options button.selected");

    const mood = selectedMood
        ? selectedMood.querySelector("span").textContent
        : "Humeur non précisée";

    // Créer une nouvelle entrée
    const newEntry = {
        date: new Date().toLocaleDateString("fr-FR"),
        mood: mood,
        text: text
    };

    // Ajouter et sauvegarder
    entries.unshift(newEntry);

    localStorage.setItem("soloJournal", JSON.stringify(entries));
    
    // Vider le formulaire
    journalEntry.value = "";
    
    // Afficher le message de confirmation 
    journalFeedback.textContent = "Ton entrée a bien été enregistrée ! 🌷";
    
    // Actualiser l'historique
    displayEntries();

});

// Afficher les anciennes entrées au chargement
displayEntries();


/* ==============================
   MENU MON PROFIL
================================= */

const profileToggle = document.getElementById("profile-toggle");
const profileDropdown = document.getElementById("profile-dropdown");

if (profileToggle && profileDropdown) {

    profileToggle.addEventListener("click", function () {

        const isHidden = profileDropdown.hidden;

        profileDropdown.hidden = !isHidden;

        profileToggle.setAttribute("aria-expanded", String(isHidden));

    });

}


// Ouvrir l'écran des exercices
const openExercisesButton = document.getElementById("open-exercises");
const exercisesPanel = document.getElementById("exercises-panel");
const backFromExercisesButton = document.getElementById("back-from-exercises");

if (openExercisesButton && exercisesPanel && soloDashboard) {
    openExercisesButton.addEventListener("click", function() {
        soloDashboard.hidden = true;
        exercisesPanel.hidden = false;

        exercisesPanel.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    });
}

// Retour au tableau de bord
if (backFromExercisesButton && exercisesPanel && soloDashboard) {
    backFromExercisesButton.addEventListener("click", function() {
        exercisesPanel.hidden = true;
        soloDashboard.hidden = false;

        soloDashboard.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    });
}

// Ouvrir l'exercice de la roue des émotions
const openEmotionWheelButton = document.getElementById("open-emotion-wheel");
const emotionWheelPanel = document.getElementById("emotion-wheel-panel");
const backToExercisesButton = document.getElementById("back-to-exercises");

if (openEmotionWheelButton && exercisesPanel && emotionWheelPanel) {
    openEmotionWheelButton.addEventListener("click", function() {
        exercisesPanel.hidden = true;
        emotionWheelPanel.hidden = false;

        emotionWheelPanel.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    });
}

// Retour à la liste des exercices
if (backToExercisesButton && exercisesPanel && emotionWheelPanel) {
    backToExercisesButton.addEventListener("click", function() {
        emotionWheelPanel.hidden = true;
        exercisesPanel.hidden = false;

        exercisesPanel.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    });
}


// Sélection de l'émotion principale
const primaryEmotionButtons = document.querySelectorAll(
    "[data-emotion]"
);

primaryEmotionButtons.forEach(function(button) {
    button.addEventListener("click", function() {
        primaryEmotionButtons.forEach(function(otherButton) {
            otherButton.classList.remove("selected");
            otherButton.setAttribute("aria-pressed", "false");
        });

        button.classList.add("selected");
        button.setAttribute("aria-pressed", "true");
    });
});

// Sélection de l'émotion secondaire
const secondaryEmotionButtons = document.querySelectorAll(
    "[data-secondary-emotion]"
);

const noSecondaryEmotionButton = document.getElementById(
    "no-secondary-emotion"
);

secondaryEmotionButtons.forEach(function(button) {
    button.addEventListener("click", function() {
        secondaryEmotionButtons.forEach(function(otherButton) {
            otherButton.classList.remove("selected");
            otherButton.setAttribute("aria-pressed", "false");
        });

        button.classList.add("selected");
        button.setAttribute("aria-pressed", "true");

        noSecondaryEmotionButton.classList.remove("selected");
    });
});

// Aucune émotion secondaire
if (noSecondaryEmotionButton) {
    noSecondaryEmotionButton.addEventListener("click", function() {
        secondaryEmotionButtons.forEach(function(button) {
            button.classList.remove("selected");
            button.setAttribute("aria-pressed", "false");
        });

        noSecondaryEmotionButton.classList.add("selected");
    });
}

// Modifier l'intensité
const emotionIntensity = document.getElementById("emotion-intensity");
const intensityValue = document.getElementById("intensity-value");

if (emotionIntensity && intensityValue) {
    emotionIntensity.addEventListener("input", function() {
        intensityValue.textContent = emotionIntensity.value;
    });
}




/* ==============================
   ENREGISTREMENT DES ÉMOTIONS
================================= */

const saveEmotionButton = document.getElementById("save-emotion-entry");
const emotionSituation = document.getElementById("emotion-situation");
const emotionFeedback = document.getElementById("emotion-feedback");
const emotionEntryCount = document.getElementById("emotion-entry-count");

const emotionEntriesList = document.getElementById("emotion-entries-list");

// Récupérer les anciennes situations
let emotionEntries = JSON.parse(
    localStorage.getItem("soloEmotionEntries") || "[]"
);

// Mettre à jour le compteur
function updateEmotionEntryCount() {
    if (emotionEntryCount) {
        emotionEntryCount.textContent =
            emotionEntries.length +
            (emotionEntries.length > 1
                ? " situations enregistrées"
                : " situation enregistrée");
    }
}

// Afficher l'historique
function displayEmotionEntries() {
    if (!emotionEntriesList) return;

    emotionEntriesList.textContent = "";

    if (emotionEntries.length === 0) {
        const emptyMessage = document.createElement("p");
        emptyMessage.classList.add("empty-emotion-history");
        emptyMessage.textContent =
            "Tu n'as pas encore enregistré de situation.";

        emotionEntriesList.appendChild(emptyMessage);
        return;
    }

    emotionEntries.forEach(function(entry, index) {
        const card = document.createElement("article");
        card.classList.add("emotion-entry-card");

        const date = document.createElement("p");
        date.classList.add("emotion-entry-date");
        date.textContent = entry.date;

        const title = document.createElement("h3");
        title.textContent = entry.primaryEmotion;

        const secondary = document.createElement("p");
        secondary.textContent =
            "Émotion secondaire : " + entry.secondaryEmotion;

        const intensity = document.createElement("p");
        intensity.textContent =
            "Intensité : " + entry.intensity + "/5";

        const situation = document.createElement("p");
        situation.textContent = entry.situation;

        // Bouton de suppression
        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.textContent = "🗑️ Supprimer";
        deleteButton.classList.add("delete-emotion-entry");

        deleteButton.addEventListener("click", function() {
            if (confirm("Veux-tu vraiment supprimer cette situation ?")) {
                emotionEntries.splice(index, 1);

                localStorage.setItem(
                    "soloEmotionEntries",
                    JSON.stringify(emotionEntries)
                );

                updateEmotionEntryCount();
                displayEmotionEntries();
            }
        });

        card.appendChild(date);
        card.appendChild(title);
        card.appendChild(secondary);
        card.appendChild(intensity);
        card.appendChild(situation);
        card.appendChild(deleteButton);

        emotionEntriesList.appendChild(card);
    });
}

// Enregistrer une nouvelle situation
if (saveEmotionButton) {
    saveEmotionButton.addEventListener("click", function() {

        const primaryEmotion = document.querySelector(
            "[data-emotion].selected"
        );

        const secondaryEmotion = document.querySelector(
            "[data-secondary-emotion].selected"
        );

        const noSecondaryEmotion = document.getElementById(
            "no-secondary-emotion"
        );

        const situation = emotionSituation.value.trim();

        if (!primaryEmotion) {
            emotionFeedback.textContent =
                "Choisis d'abord ton émotion principale.";
            return;
        }

        if (!situation) {
            emotionFeedback.textContent =
                "Décris la situation dans laquelle tu as ressenti cette émotion.";
            return;
        }

        // Créer la nouvelle entrée
        const newEntry = {
            date: new Date().toLocaleDateString("fr-FR"),
            primaryEmotion: primaryEmotion.dataset.emotion,
            secondaryEmotion: secondaryEmotion
                ? secondaryEmotion.dataset.secondaryEmotion
                : noSecondaryEmotion.classList.contains("selected")
                    ? "Aucune"
                    : "Non précisée",
            intensity: emotionIntensity.value,
            situation: situation
        };

        // Ajouter et sauvegarder
        emotionEntries.unshift(newEntry);

        localStorage.setItem(
            "soloEmotionEntries",
            JSON.stringify(emotionEntries)
        );

        // Message de confirmation
        emotionFeedback.textContent =
            "Ta situation a bien été enregistrée ! 🌷";

        // Vider le champ de texte
        emotionSituation.value = "";

        // Actualiser immédiatement le compteur et l'historique
        updateEmotionEntryCount();
        displayEmotionEntries();
    });
}

// Afficher les anciennes situations au chargement de la page
updateEmotionEntryCount();
displayEmotionEntries();



// Navigation vers l'exercice de communication non violente
const openCnvButton = document.getElementById("open-cnv");
const cnvPanel = document.getElementById("cnv-panel");
const backToExercisesFromCnv = document.getElementById("back-to-exercises-from-cnv");

if (openCnvButton && cnvPanel && exercisesPanel) {
    openCnvButton.addEventListener("click", function () {
        exercisesPanel.hidden = true;
        cnvPanel.hidden = false;
        cnvPanel.scrollIntoView({ behavior: "smooth", block: "start" });
    });
}

if (backToExercisesFromCnv && cnvPanel && exercisesPanel) {
    backToExercisesFromCnv.addEventListener("click", function () {
        cnvPanel.hidden = true;
        exercisesPanel.hidden = false;
        exercisesPanel.scrollIntoView({ behavior: "smooth", block: "start" });
    });
}



// =====================================
// EXERCICE Q2 : COMMUNICATION NON VIOLENTE
// =====================================

const cnvObservation = document.getElementById("cnv-observation");
const cnvFeeling = document.getElementById("cnv-feeling");
const cnvNeed = document.getElementById("cnv-need");
const cnvRequest = document.getElementById("cnv-request");

const saveCnvButton = document.getElementById("save-cnv-entry");
const cnvFeedback = document.getElementById("cnv-feedback");
const cnvEntriesList = document.getElementById("cnv-entries-list");

// Récupérer les exercices déjà enregistrés
let cnvEntries = JSON.parse(localStorage.getItem("cnvEntries")) || [];

// Afficher l'historique
function displayCnvEntries() {
    cnvEntriesList.innerHTML = "";

    if (cnvEntries.length === 0) {
        cnvEntriesList.innerHTML =
            "<p>Aucun exercice enregistré pour le moment.</p>";
        return;
    }

    cnvEntries.forEach(function (entry, index) {
        const card = document.createElement("article");
        card.classList.add("emotion-entry-card");

        const date = document.createElement("p");
        date.classList.add("emotion-entry-date");
        date.textContent = entry.date;

        const observation = document.createElement("p");
        observation.textContent = "Observation : " + entry.observation;

        const feeling = document.createElement("p");
        feeling.textContent = "Sentiment : " + entry.feeling;

        const need = document.createElement("p");
        need.textContent = "Besoin : " + entry.need;

        const request = document.createElement("p");
        request.textContent = "Demande : " + entry.request;

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.classList.add("delete-emotion-entry");
        deleteButton.textContent = "Supprimer";

        deleteButton.addEventListener("click", function () {
            cnvEntries.splice(index, 1);
            localStorage.setItem("cnvEntries", JSON.stringify(cnvEntries));
            displayCnvEntries();
        });

        card.append(date, observation, feeling, need, request, deleteButton);
        cnvEntriesList.appendChild(card);
    });
}

// Enregistrer un exercice
if (saveCnvButton) {
    saveCnvButton.addEventListener("click", function () {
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
            observation: observation,
            feeling: feeling,
            need: need,
            request: request
        };

        cnvEntries.unshift(newEntry);

        localStorage.setItem("cnvEntries", JSON.stringify(cnvEntries));

        cnvFeedback.textContent = "Ton exercice a bien été enregistré !";

        cnvObservation.value = "";
        cnvFeeling.value = "";
        cnvNeed.value = "";
        cnvRequest.value = "";

        displayCnvEntries();
    });
}

// Afficher les exercices enregistrés au chargement
displayCnvEntries();


// =====================================
// NAVIGATION VERS L'EXERCICE Q3
// =====================================

const openRegulationButton = document.getElementById("open-regulation");
const regulationPanel = document.getElementById("regulation-panel");
const backToExercisesFromRegulation = document.getElementById("back-to-exercises-from-regulation");

if (openRegulationButton && regulationPanel && exercisesPanel) {
    openRegulationButton.addEventListener("click", function () {
        exercisesPanel.hidden = true;
        regulationPanel.hidden = false;
        regulationPanel.scrollIntoView({ behavior: "smooth", block: "start" });
    });
}

if (backToExercisesFromRegulation && regulationPanel && exercisesPanel) {
    backToExercisesFromRegulation.addEventListener("click", function () {
        regulationPanel.hidden = true;
        exercisesPanel.hidden = false;
        exercisesPanel.scrollIntoView({ behavior: "smooth", block: "start" });
    });
}

// =====================================
// Q3 : SÉLECTION D'UNE STRATÉGIE
// =====================================

const regulationOptions = document.querySelectorAll(".regulation-option");

regulationOptions.forEach(function (option) {
    option.addEventListener("click", function () {

        // Retirer la sélection des autres stratégies
        regulationOptions.forEach(function (otherOption) {
            otherOption.classList.remove("selected");
        });

        // Sélectionner la stratégie choisie
        option.classList.add("selected");
    });
});

// =====================================
// Q3 : ENREGISTREMENT DES EXERCICES
// =====================================

const regulationSituation = document.getElementById("regulation-situation");
const regulationEmotion = document.getElementById("regulation-emotion");
const regulationReason = document.getElementById("regulation-reason");

const saveRegulationButton = document.getElementById("save-regulation-entry");
const regulationFeedback = document.getElementById("regulation-feedback");
const regulationEntriesList = document.getElementById("regulation-entries-list");

// Récupérer les exercices enregistrés
let regulationEntries =
    JSON.parse(localStorage.getItem("regulationEntries")) || [];

// Afficher l'historique
function displayRegulationEntries() {
    regulationEntriesList.innerHTML = "";

    if (regulationEntries.length === 0) {
        regulationEntriesList.innerHTML =
            "<p>Aucun exercice enregistré pour le moment.</p>";
        return;
    }

    regulationEntries.forEach(function (entry, index) {
        const card = document.createElement("article");
        card.classList.add("emotion-entry-card");

        const date = document.createElement("p");
        date.classList.add("emotion-entry-date");
        date.textContent = entry.date;

        const situation = document.createElement("p");
        situation.textContent = "Situation : " + entry.situation;

        const emotion = document.createElement("p");
        emotion.textContent = "Émotion : " + entry.emotion;

        const strategy = document.createElement("p");
        strategy.textContent = "Stratégie choisie : " + entry.strategy;

        const reason = document.createElement("p");
        reason.textContent = "Pourquoi : " + entry.reason;

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.classList.add("delete-emotion-entry");
        deleteButton.textContent = "Supprimer";

        deleteButton.addEventListener("click", function () {
            regulationEntries.splice(index, 1);
            localStorage.setItem(
                "regulationEntries",
                JSON.stringify(regulationEntries)
            );
            displayRegulationEntries();
        });

        card.append(date, situation, emotion, strategy, reason, deleteButton);
        regulationEntriesList.appendChild(card);
    });
}

// Enregistrer un exercice
if (saveRegulationButton) {
    saveRegulationButton.addEventListener("click", function () {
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
            situation: situation,
            emotion: emotion,
            strategy: selectedOption.dataset.strategy,
            reason: reason
        };

        regulationEntries.unshift(newEntry);

        localStorage.setItem(
            "regulationEntries",
            JSON.stringify(regulationEntries)
        );

        regulationFeedback.textContent =
            "Ton exercice a bien été enregistré !";

        regulationSituation.value = "";
        regulationEmotion.value = "";
        regulationReason.value = "";

        selectedOption.classList.remove("selected");

        displayRegulationEntries();
    });
}

// Afficher les exercices enregistrés au chargement
displayRegulationEntries();

// =====================================
// NAVIGATION VERS L'EXERCICE Q4
// =====================================

const openBreathingButton = document.getElementById("open-breathing");
const breathingPanel = document.getElementById("breathing-panel");
const backToExercisesFromBreathing = document.getElementById("back-to-exercises-from-breathing");

if (openBreathingButton && breathingPanel && exercisesPanel) {
    openBreathingButton.addEventListener("click", function () {
        exercisesPanel.hidden = true;
        breathingPanel.hidden = false;
        breathingPanel.scrollIntoView({ behavior: "smooth", block: "start" });
    });
}

if (backToExercisesFromBreathing && breathingPanel && exercisesPanel) {
    backToExercisesFromBreathing.addEventListener("click", function () {
        breathingPanel.hidden = true;
        exercisesPanel.hidden = false;
        exercisesPanel.scrollIntoView({ behavior: "smooth", block: "start" });
    });
}

// =====================================
// Q4 : INTERACTION DES CURSEURS
// =====================================

const breathingIntensityBefore = document.getElementById("breathing-intensity-before");
const breathingBeforeValue = document.getElementById("breathing-before-value");

const breathingIntensityAfter = document.getElementById("breathing-intensity-after");
const breathingAfterValue = document.getElementById("breathing-after-value");

// Mettre à jour l'intensité avant l'activité
breathingIntensityBefore.addEventListener("input", function () {
    breathingBeforeValue.textContent = this.value + " / 5";
});

// Mettre à jour l'intensité après l'activité
breathingIntensityAfter.addEventListener("input", function () {
    breathingAfterValue.textContent = this.value + " / 5";
});


// =====================================
// Q4 : ENREGISTREMENT DES EXERCICES
// =====================================

const breathingEmotionBefore = document.getElementById("breathing-emotion-before");
const breathingEmotionAfter = document.getElementById("breathing-emotion-after");
const breathingComment = document.getElementById("breathing-comment");

const saveBreathingButton = document.getElementById("save-breathing-entry");
const breathingFeedback = document.getElementById("breathing-feedback");
const breathingEntriesList = document.getElementById("breathing-entries-list");

// Récupérer les exercices enregistrés
let breathingEntries =
    JSON.parse(localStorage.getItem("breathingEntries")) || [];

// Afficher l'historique
function displayBreathingEntries() {
    breathingEntriesList.innerHTML = "";

    if (breathingEntries.length === 0) {
        breathingEntriesList.innerHTML =
            "<p>Aucun exercice enregistré pour le moment.</p>";
        return;
    }

    breathingEntries.forEach(function (entry, index) {
        const card = document.createElement("article");
        card.classList.add("emotion-entry-card");

        const date = document.createElement("p");
        date.classList.add("emotion-entry-date");
        date.textContent = entry.date;

        const emotionBefore = document.createElement("p");
        emotionBefore.textContent =
            "Avant : " + entry.emotionBefore +
            " (intensité : " + entry.intensityBefore + "/5)";

        const emotionAfter = document.createElement("p");
        emotionAfter.textContent =
            "Après : " + entry.emotionAfter +
            " (intensité : " + entry.intensityAfter + "/5)";

        const comment = document.createElement("p");
        comment.textContent = "Mon ressenti : " + entry.comment;

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.classList.add("delete-emotion-entry");
        deleteButton.textContent = "Supprimer";

        deleteButton.addEventListener("click", function () {
            breathingEntries.splice(index, 1);

            localStorage.setItem(
                "breathingEntries",
                JSON.stringify(breathingEntries)
            );

            displayBreathingEntries();
        });

        card.append(date, emotionBefore, emotionAfter, comment, deleteButton);
        breathingEntriesList.appendChild(card);
    });
}

// Enregistrer un exercice
if (saveBreathingButton) {
    saveBreathingButton.addEventListener("click", function () {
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
            emotionBefore: emotionBefore,
            intensityBefore: breathingIntensityBefore.value,
            emotionAfter: emotionAfter,
            intensityAfter: breathingIntensityAfter.value,
            comment: comment
        };

        breathingEntries.unshift(newEntry);

        localStorage.setItem(
            "breathingEntries",
            JSON.stringify(breathingEntries)
        );

        breathingFeedback.textContent =
            "Ton exercice a bien été enregistré !";

        breathingEmotionBefore.value = "";
        breathingEmotionAfter.value = "";
        breathingComment.value = "";

        breathingIntensityBefore.value = 3;
        breathingBeforeValue.textContent = "3 / 5";

        breathingIntensityAfter.value = 3;
        breathingAfterValue.textContent = "3 / 5";

        displayBreathingEntries();
    });
}

// Afficher les exercices enregistrés au chargement
displayBreathingEntries();


// =====================================
// NAVIGATION VERS L'EXERCICE Q7
// =====================================

const openHelpButton = document.getElementById("open-help");
const helpPanel = document.getElementById("help-panel");
const backToExercisesFromHelp = document.getElementById("back-to-exercises-from-help");

if (openHelpButton && helpPanel && exercisesPanel) {
    openHelpButton.addEventListener("click", function () {
        exercisesPanel.hidden = true;
        helpPanel.hidden = false;
        helpPanel.scrollIntoView({ behavior: "smooth", block: "start" });
    });
}

if (backToExercisesFromHelp && helpPanel && exercisesPanel) {
    backToExercisesFromHelp.addEventListener("click", function () {
        helpPanel.hidden = true;
        exercisesPanel.hidden = false;
        exercisesPanel.scrollIntoView({ behavior: "smooth", block: "start" });
    });
}

// =====================================
// Q7 : ENREGISTREMENT DES EXERCICES
// =====================================

const helpDifficulty = document.getElementById("help-difficulty");
const helpNeed = document.getElementById("help-need");
const helpRequest = document.getElementById("help-request");

const saveHelpButton = document.getElementById("save-help-entry");
const helpFeedback = document.getElementById("help-feedback");
const helpEntriesList = document.getElementById("help-entries-list");

// Récupérer les exercices enregistrés
let helpEntries = JSON.parse(localStorage.getItem("helpEntries")) || [];

// Afficher l'historique
function displayHelpEntries() {
    helpEntriesList.innerHTML = "";

    if (helpEntries.length === 0) {
        helpEntriesList.innerHTML =
            "<p>Aucun exercice enregistré pour le moment.</p>";
        return;
    }

    helpEntries.forEach(function (entry, index) {
        const card = document.createElement("article");
        card.classList.add("emotion-entry-card");

        const date = document.createElement("p");
        date.classList.add("emotion-entry-date");
        date.textContent = entry.date;

        const difficulty = document.createElement("p");
        difficulty.textContent = "Difficulté : " + entry.difficulty;

        const need = document.createElement("p");
        need.textContent = "Besoin : " + entry.need;

        const people = document.createElement("p");
        people.textContent = "Personnes de confiance : " + entry.people.join(", ");

        const request = document.createElement("p");
        request.textContent = "Demande formulée : " + entry.request;

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.classList.add("delete-emotion-entry");
        deleteButton.textContent = "Supprimer";

        deleteButton.addEventListener("click", function () {
            helpEntries.splice(index, 1);

            localStorage.setItem("helpEntries", JSON.stringify(helpEntries));

            displayHelpEntries();
        });

        card.append(date, difficulty, need, people, request, deleteButton);
        helpEntriesList.appendChild(card);
    });
}

// Enregistrer un exercice
if (saveHelpButton) {
    saveHelpButton.addEventListener("click", function () {
        const difficulty = helpDifficulty.value.trim();
        const need = helpNeed.value.trim();
        const request = helpRequest.value.trim();

        const selectedPeople = document.querySelectorAll(
            'input[name="help-person"]:checked'
        );

        const people = Array.from(selectedPeople).map(function (checkbox) {
            return checkbox.value;
        });

        if (!difficulty || !need || people.length === 0 || !request) {
            helpFeedback.textContent =
                "Merci de compléter toutes les étapes avant d'enregistrer.";
            return;
        }

        const newEntry = {
            date: new Date().toLocaleDateString("fr-FR"),
            difficulty: difficulty,
            need: need,
            people: people,
            request: request
        };

        helpEntries.unshift(newEntry);

        localStorage.setItem("helpEntries", JSON.stringify(helpEntries));

        helpFeedback.textContent =
            "Ton exercice a bien été enregistré !";

        helpDifficulty.value = "";
        helpNeed.value = "";
        helpRequest.value = "";

        document.querySelectorAll('input[name="help-person"]').forEach(function (checkbox) {
            checkbox.checked = false;
        });

        displayHelpEntries();
    });
}

// Afficher les exercices enregistrés au chargement
displayHelpEntries();


// =====================================
// NAVIGATION VERS L'EXERCICE Q8
// =====================================

const openDigitalSupportButton = document.getElementById("open-digital-support");
const digitalSupportPanel = document.getElementById("digital-support-panel");
const backToExercisesFromDigital = document.getElementById("back-to-exercises-from-digital");

if (openDigitalSupportButton && digitalSupportPanel && exercisesPanel) {
    openDigitalSupportButton.addEventListener("click", function () {
        exercisesPanel.hidden = true;
        digitalSupportPanel.hidden = false;
        digitalSupportPanel.scrollIntoView({ behavior: "smooth", block: "start" });
    });
}

if (backToExercisesFromDigital && digitalSupportPanel && exercisesPanel) {
    backToExercisesFromDigital.addEventListener("click", function () {
        digitalSupportPanel.hidden = true;
        exercisesPanel.hidden = false;
        exercisesPanel.scrollIntoView({ behavior: "smooth", block: "start" });
    });
}

// =====================================
// SAUVEGARDE DE L'EXERCICE Q8
// =====================================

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

let digitalEntries = JSON.parse(localStorage.getItem("digitalEntries")) || [];

function displayDigitalEntries() {
    digitalEntriesList.innerHTML = "";

    digitalEntries.forEach(function (entry, index) {
        const card = document.createElement("div");
        card.classList.add("emotion-entry-card");

        const date = document.createElement("p");
        date.classList.add("emotion-entry-date");
        date.textContent = entry.date;

        card.appendChild(date);

        entry.answers.forEach(function (answer, answerIndex) {
            const question = document.createElement("h4");
            question.textContent = "Réponse " + (answerIndex + 1);

            const answerText = document.createElement("p");
            answerText.textContent = answer.digital;

            const humanText = document.createElement("p");
            humanText.textContent = "Aide humaine : " + answer.human;

            card.appendChild(question);
            card.appendChild(answerText);
            card.appendChild(humanText);
        });

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.textContent = "Supprimer";
        deleteButton.classList.add("delete-emotion-entry");

        deleteButton.addEventListener("click", function () {
            digitalEntries.splice(index, 1);
            localStorage.setItem("digitalEntries", JSON.stringify(digitalEntries));
            displayDigitalEntries();
        });

        card.appendChild(deleteButton);
        digitalEntriesList.appendChild(card);
    });
}

if (saveDigitalEntryButton && digitalFeedback && digitalEntriesList) {
    saveDigitalEntryButton.addEventListener("click", function () {
        const values = digitalFields.map(function (field) {
            return field.value.trim();
        });

        if (values.some(function (value) {
            return value === "";
        })) {
            digitalFeedback.textContent = "Merci de répondre aux six champs avant d'enregistrer.";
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

        digitalEntries.push(newEntry);
        localStorage.setItem("digitalEntries", JSON.stringify(digitalEntries));

        digitalFields.forEach(function (field) {
            field.value = "";
        });

        digitalFeedback.textContent = "Tes réponses ont bien été enregistrées.";
        displayDigitalEntries();
    });
}

displayDigitalEntries();


// Navigation de l'exercice Q9 : dilemme éthique
const openEthicsButton = document.getElementById("open-ethics");
const ethicsPanel = document.getElementById("ethics-panel");
const backToExercisesFromEthics = document.getElementById("back-to-exercises-from-ethics");

if (openEthicsButton && ethicsPanel && exercisesPanel) {
    openEthicsButton.addEventListener("click", function () {
        exercisesPanel.hidden = true;
        ethicsPanel.hidden = false;
        ethicsPanel.scrollIntoView({ behavior: "smooth", block: "start" });
    });
}

if (backToExercisesFromEthics && ethicsPanel && exercisesPanel) {
    backToExercisesFromEthics.addEventListener("click", function () {
        ethicsPanel.hidden = true;
        exercisesPanel.hidden = false;
        exercisesPanel.scrollIntoView({ behavior: "smooth", block: "start" });
    });
}

// Exercice Q9 : enregistrer et afficher les dilemmes éthiques
const saveEthicsButton = document.getElementById("save-ethics-entry");
const ethicsFeedback = document.getElementById("ethics-feedback");
const ethicsEntriesList = document.getElementById("ethics-entries-list");

function displayEthicsEntries() {
    const entries = JSON.parse(localStorage.getItem("ethicsEntries")) || [];

    ethicsEntriesList.innerHTML = "";

    if (entries.length === 0) {
        ethicsEntriesList.innerHTML = "<p>Aucun exercice enregistré pour le moment.</p>";
        return;
    }

    entries.forEach(function (entry, index) {
        const card = document.createElement("article");
        card.className = "emotion-entry-card";

        const date = document.createElement("p");
        date.className = "emotion-entry-date";
        date.textContent = entry.date;

        const sections = [
            ["Le dilemme éthique", entry.dilemma],
            ["Les différents points de vue", entry.viewpoints],
            ["Les conséquences possibles", entry.consequences],
            ["Ma décision", entry.decision]
        ];

        card.appendChild(date);

        sections.forEach(function (section) {
            const heading = document.createElement("h3");
            heading.textContent = section[0];

            const paragraph = document.createElement("p");
            paragraph.textContent = section[1];

            card.appendChild(heading);
            card.appendChild(paragraph);
        });

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.className = "delete-emotion-entry";
        deleteButton.textContent = "Supprimer";

        deleteButton.addEventListener("click", function () {
            const updatedEntries = JSON.parse(localStorage.getItem("ethicsEntries")) || [];
            updatedEntries.splice(index, 1);
            localStorage.setItem("ethicsEntries", JSON.stringify(updatedEntries));
            displayEthicsEntries();
        });

        card.appendChild(deleteButton);
        ethicsEntriesList.appendChild(card);
    });
}

if (saveEthicsButton && ethicsFeedback && ethicsEntriesList) {
    saveEthicsButton.addEventListener("click", function () {
        const dilemma = document.getElementById("ethics-dilemma").value.trim();
        const viewpoints = document.getElementById("ethics-viewpoints").value.trim();
        const consequences = document.getElementById("ethics-consequences").value.trim();
        const decision = document.getElementById("ethics-decision").value.trim();

        if (!dilemma || !viewpoints || !consequences || !decision) {
            ethicsFeedback.textContent = "Merci de compléter toutes les réponses avant d'enregistrer.";
            return;
        }

        const entries = JSON.parse(localStorage.getItem("ethicsEntries")) || [];

        const newEntry = {
            date: new Date().toLocaleString("fr-FR"),
            dilemma: dilemma,
            viewpoints: viewpoints,
            consequences: consequences,
            decision: decision
        };

        entries.push(newEntry);
        localStorage.setItem("ethicsEntries", JSON.stringify(entries));

        document.getElementById("ethics-dilemma").value = "";
        document.getElementById("ethics-viewpoints").value = "";
        document.getElementById("ethics-consequences").value = "";
        document.getElementById("ethics-decision").value = "";

        ethicsFeedback.textContent = "Ton exercice a bien été enregistré.";
        displayEthicsEntries();
    });
}

displayEthicsEntries();


// Navigation de l'exercice Q10 : confidentialité et consentement
const openConfidentialityButton = document.getElementById("open-confidentiality");
const confidentialityPanel = document.getElementById("confidentiality-panel");
const backToExercisesFromConfidentiality = document.getElementById("back-to-exercises-from-confidentiality");

if (openConfidentialityButton && confidentialityPanel && exercisesPanel) {
    openConfidentialityButton.addEventListener("click", function () {
        exercisesPanel.hidden = true;
        confidentialityPanel.hidden = false;
        confidentialityPanel.scrollIntoView({ behavior: "smooth", block: "start" });
    });
}

if (backToExercisesFromConfidentiality && confidentialityPanel && exercisesPanel) {
    backToExercisesFromConfidentiality.addEventListener("click", function () {
        confidentialityPanel.hidden = true;
        exercisesPanel.hidden = false;
        exercisesPanel.scrollIntoView({ behavior: "smooth", block: "start" });
    });
}

// Exercice Q10 : enregistrer et afficher les réponses
const saveConfidentialityButton = document.getElementById("save-confidentiality-entry");
const confidentialityFeedback = document.getElementById("confidentiality-feedback");
const confidentialityEntriesList = document.getElementById("confidentiality-entries-list");

function displayConfidentialityEntries() {
    const entries = JSON.parse(localStorage.getItem("confidentialityEntries")) || [];

    confidentialityEntriesList.innerHTML = "";

    if (entries.length === 0) {
        confidentialityEntriesList.innerHTML = "<p>Aucun exercice enregistré pour le moment.</p>";
        return;
    }

    entries.forEach(function (entry, index) {
        const card = document.createElement("article");
        card.className = "emotion-entry-card";

        const date = document.createElement("p");
        date.className = "emotion-entry-date";
        date.textContent = entry.date;
        card.appendChild(date);

        const sections = [
            ["Situation 1 : une confidence partagée", entry.answer1],
            ["Situation 2 : une photo de groupe", entry.answer2],
            ["Situation 3 : des informations personnelles", entry.answer3],
            ["Les principes à respecter", entry.principles]
        ];

        sections.forEach(function (section) {
            const heading = document.createElement("h3");
            heading.textContent = section[0];

            const paragraph = document.createElement("p");
            paragraph.textContent = section[1];

            card.appendChild(heading);
            card.appendChild(paragraph);
        });

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.className = "delete-emotion-entry";
        deleteButton.textContent = "Supprimer";

        deleteButton.addEventListener("click", function () {
            const updatedEntries = JSON.parse(localStorage.getItem("confidentialityEntries")) || [];
            updatedEntries.splice(index, 1);
            localStorage.setItem("confidentialityEntries", JSON.stringify(updatedEntries));
            displayConfidentialityEntries();
        });

        card.appendChild(deleteButton);
        confidentialityEntriesList.appendChild(card);
    });
}

if (saveConfidentialityButton && confidentialityFeedback && confidentialityEntriesList) {
    saveConfidentialityButton.addEventListener("click", function () {
        const answer1 = document.getElementById("confidentiality-answer-1").value.trim();
        const answer2 = document.getElementById("confidentiality-answer-2").value.trim();
        const answer3 = document.getElementById("confidentiality-answer-3").value.trim();
        const principles = document.getElementById("confidentiality-principles").value.trim();

        if (!answer1 || !answer2 || !answer3 || !principles) {
            confidentialityFeedback.textContent = "Merci de compléter toutes les réponses avant d'enregistrer.";
            return;
        }

        const entries = JSON.parse(localStorage.getItem("confidentialityEntries")) || [];

        const newEntry = {
            date: new Date().toLocaleString("fr-FR"),
            answer1: answer1,
            answer2: answer2,
            answer3: answer3,
            principles: principles
        };

        entries.push(newEntry);
        localStorage.setItem("confidentialityEntries", JSON.stringify(entries));

        document.getElementById("confidentiality-answer-1").value = "";
        document.getElementById("confidentiality-answer-2").value = "";
        document.getElementById("confidentiality-answer-3").value = "";
        document.getElementById("confidentiality-principles").value = "";

        confidentialityFeedback.textContent = "Ton exercice a bien été enregistré.";
        displayConfidentialityEntries();
    });
}

displayConfidentialityEntries();


// =====================================
// RESPIRATION GUIDÉE - EXERCICE Q4
// =====================================

const startGuidedBreathing = document.getElementById("start-guided-breathing");
const stopGuidedBreathing = document.getElementById("stop-guided-breathing");

const guidedBreathingArea = document.getElementById("guided-breathing-area");
const guidedBreathingInstruction = document.getElementById("guided-breathing-instruction");
const guidedBreathingCircle = document.getElementById("guided-breathing-circle");
const guidedBreathingTimer = document.getElementById("guided-breathing-timer");
const guidedBreathingCycle = document.getElementById("guided-breathing-cycle");
const guidedBreathingFeedback = document.getElementById("guided-breathing-feedback");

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
    const phase = guidedBreathingPhases[guidedBreathingPhaseIndex];

    guidedBreathingInstruction.textContent = phase.name;
    guidedBreathingCircle.className = "guided-breathing-circle " + phase.className;

    guidedBreathingSeconds = phase.duration;
    guidedBreathingTimer.textContent = guidedBreathingSeconds;

    guidedBreathingInterval = setInterval(function() {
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

                    guidedBreathingCircle.className = "guided-breathing-circle";
                    guidedBreathingTimer.textContent = "✓";
                    guidedBreathingCycle.textContent = "3 cycles terminés";

                    guidedBreathingFeedback.textContent =
                        "Tu peux maintenant passer à l'étape suivante.";

                    startGuidedBreathing.disabled = false;
                    return;
                }
            }

            startGuidedBreathingPhase();
        }
    }, 1000);
}

if (startGuidedBreathing && stopGuidedBreathing && guidedBreathingArea) {

    startGuidedBreathing.addEventListener("click", function() {

        guidedBreathingArea.hidden = false;
        startGuidedBreathing.disabled = true;
        guidedBreathingFeedback.textContent = "";

        guidedBreathingPhaseIndex = 0;
        guidedBreathingCompletedCycles = 0;
        guidedBreathingCycle.textContent = "Cycle 0";

        startGuidedBreathingPhase();
    });

    stopGuidedBreathing.addEventListener("click", function() {

        clearInterval(guidedBreathingInterval);
        guidedBreathingInterval = null;

        guidedBreathingArea.hidden = true;
        startGuidedBreathing.disabled = false;

        guidedBreathingCircle.className = "guided-breathing-circle";
        guidedBreathingInstruction.textContent = "Prêt·e à commencer ?";
        guidedBreathingTimer.textContent = "4";
        guidedBreathingCycle.textContent = "Cycle 0";
        guidedBreathingFeedback.textContent = "Exercice arrêté.";
    });
}


/* =====================================
   NAVIGATION PRINCIPALE DE L'ESPACE SOLO
===================================== */

const soloMainViews = [
    document.getElementById("solo-dashboard"),
    document.getElementById("solo-community-view"),
    document.getElementById("solo-profile-view"),
    document.getElementById("solo-mentor-view"),
    document.getElementById("exercises-panel"),
    document.getElementById("journal-panel"),
    document.getElementById("emotion-wheel-panel"),
    document.getElementById("cnv-panel"),
    document.getElementById("regulation-panel"),
    document.getElementById("breathing-panel"),
    document.getElementById("help-panel"),
    document.getElementById("digital-support-panel"),
    document.getElementById("ethics-panel"),
    document.getElementById("confidentiality-panel")
].filter(Boolean);

const soloNavButtons = {
    home: document.getElementById("solo-nav-home"),
    community: document.getElementById("solo-nav-community"),
    profile: document.getElementById("solo-nav-profile")
};

function showSoloView(viewId, activeNav) {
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
        currentView.scrollIntoView({ behavior: "smooth", block: "start" });
    }
}

if (soloNavButtons.home) {
    soloNavButtons.home.addEventListener("click", function () {
        showSoloView("solo-dashboard", "home");
    });
}

if (soloNavButtons.community) {
    soloNavButtons.community.addEventListener("click", function () {
        showSoloView("solo-community-view", "community");
    });
}

if (soloNavButtons.profile) {
    soloNavButtons.profile.addEventListener("click", function () {
        showSoloView("solo-profile-view", "profile");
    });
}


// La carte Mentor IA ouvre sa rubrique dédiée
const openMentorButton = document.getElementById("open-mentor");

if (openMentorButton) {
    openMentorButton.addEventListener("click", function () {
        showSoloView("solo-mentor-view", null);
    });
}


/* =====================================
   PROFIL SOLO : MODIFICATION LOCALE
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

function loadSoloProfile() {
    const savedProfile = JSON.parse(localStorage.getItem("soloProfile") || "null");

    if (!savedProfile) return;

    profilePseudonym.textContent = savedProfile.pseudonym || "Mon pseudonyme";
    profileDescription.textContent = savedProfile.description || "Un petit espace à moi, pour avancer à mon rythme.";
    profileStatusDisplay.textContent = savedProfile.status || "Mon espace personnel";
}

function openProfileEditor() {
    const savedProfile = JSON.parse(localStorage.getItem("soloProfile") || "null") || {};

    pseudonymInput.value = savedProfile.pseudonym || (
        profilePseudonym.textContent === "Mon pseudonyme" ? "" : profilePseudonym.textContent
    );

    descriptionInput.value = savedProfile.description || (
        profileDescription.textContent.startsWith("Un petit espace") ? "" : profileDescription.textContent
    );

    statusInput.value = savedProfile.status || (
        profileStatusDisplay.textContent === "Mon espace personnel" ? "" : profileStatusDisplay.textContent
    );

    soloProfileForm.hidden = false;
    editSoloProfileButton.hidden = true;
    profileFeedback.textContent = "";
}

if (editSoloProfileButton && soloProfileForm) {
    editSoloProfileButton.addEventListener("click", openProfileEditor);
}

if (cancelProfileEditButton && soloProfileForm && editSoloProfileButton) {
    cancelProfileEditButton.addEventListener("click", function () {
        soloProfileForm.hidden = true;
        editSoloProfileButton.hidden = false;
        profileFeedback.textContent = "";
    });
}

if (soloProfileForm) {
    soloProfileForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const profile = {
            pseudonym: pseudonymInput.value.trim() || "Mon pseudonyme",
            description: descriptionInput.value.trim() || "Un petit espace à moi, pour avancer à mon rythme.",
            status: statusInput.value.trim() || "Mon espace personnel"
        };

        localStorage.setItem("soloProfile", JSON.stringify(profile));

        profilePseudonym.textContent = profile.pseudonym;
        profileDescription.textContent = profile.description;
        profileStatusDisplay.textContent = profile.status;

        soloProfileForm.hidden = true;
        editSoloProfileButton.hidden = false;
        profileFeedback.textContent = "Ton profil a bien été mis à jour.";
    });
}

loadSoloProfile();

// Mentor personnel de démonstration : réponses locales, sans API.
(function setupSoloDemoMentor() {
    const form = document.getElementById("solo-mentor-form");
    const input = document.getElementById("solo-mentor-input");
    const conversation = document.getElementById("solo-mentor-conversation");
    const status = document.getElementById("solo-mentor-status");
    if (!form || !input || !conversation || !status) return;

    const historyKey = "meteoDuCoeur.soloAssistant.v1";
    const loadHistory = () => {
        try {
            const history = JSON.parse(localStorage.getItem(historyKey) || "[]");
            return Array.isArray(history) ? history : [];
        } catch (_) { return []; }
    };
    const saveMessage = (content, user) => {
        const history = loadHistory();
        history.push({ content, user, date: Date.now() });
        try { localStorage.setItem(historyKey, JSON.stringify(history.slice(-60))); } catch (_) {}
    };
    const addMessage = (content, user = false, persist = true) => {
        const bubble = document.createElement("div");
        bubble.className = "solo-mentor-message" + (user ? " user" : "");
        bubble.textContent = content;
        conversation.appendChild(bubble);
        conversation.scrollTop = conversation.scrollHeight;
        if (persist) saveMessage(content, user);
    };
    const history = loadHistory();
    if (history.length) {
        conversation.textContent = "";
        history.forEach(item => addMessage(item.content, Boolean(item.user), false));
    }

    const rules = [
        { words: ["triste", "tristesse", "émotion", "ressens", "ressentir", "colère", "peur", "stress", "inquiet"], reply: "Pour commencer, essaie de nommer l’émotion qui se rapproche le plus de ce que tu ressens. À quel moment apparaît-elle ? Quelle intensité lui donnerais-tu de 1 à 5 ? Tu n’as pas besoin de trouver tout de suite une explication." },
        { words: ["respir", "calme", "angoisse", "pression", "recentrer"], reply: "Si tu en as envie, pose les pieds au sol, relâche les épaules et respire doucement à ton rythme, sans forcer. Observe ensuite trois choses que tu vois autour de toi. Arrête si cela devient inconfortable." },
        { words: ["aide", "parler", "confiance", "demander"], reply: "Tu peux préparer une phrase simple : « J’aimerais te parler de quelque chose qui me préoccupe. Est-ce que tu aurais un moment pour m’écouter ? » Choisis une personne adulte de confiance et un moment où tu te sens suffisamment à l’aise." },
        { words: ["secret", "confidential", "vie privée", "donnée", "personnel"], reply: "Évite de partager des informations qui permettent de t’identifier. Cet assistant est une simulation et ne remplace pas un adulte de confiance ou un professionnel. Pour une situation importante, parle à une personne qui peut réellement t’accompagner." },
        { words: ["conseil", "solution", "décision", "choisir"], reply: "On peut examiner la situation sans se précipiter : qu’est-ce qui s’est passé, qu’est-ce qui compte pour toi et quelles options respectent tes limites ? Tu peux aussi demander l’avis d’une personne de confiance." },
        { words: ["fatigu", "dépass", "trop"], reply: "Tu as le droit de faire une pause et de ne pas tout résoudre maintenant. Essaie d’identifier une seule petite chose qui pourrait rendre les prochaines minutes plus faciles, puis envisage d’en parler à quelqu’un de confiance." }
    ];
    const getReply = message => {
        const normalized = message.toLocaleLowerCase("fr");
        const match = rules.find(rule => rule.words.some(word => normalized.includes(word)));
        return match ? match.reply : "Je ne suis pas sûr d’avoir compris. Tu peux préciser ce que tu souhaites explorer : une émotion, une situation, un moyen de te recentrer ou une façon de demander de l’aide ?";
    };

    document.querySelectorAll("[data-solo-standalone-prompt]").forEach(button => {
        button.addEventListener("click", () => {
            input.value = button.dataset.soloStandalonePrompt || "";
            input.focus();
        });
    });
    form.addEventListener("submit", event => {
        event.preventDefault();
        const message = input.value.trim();
        if (!message) return;
        addMessage(message, true);
        input.value = "";
        window.setTimeout(() => addMessage(getReply(message)), 250);
        status.textContent = "Assistant de démonstration : réponses préparées par le programme, sans IA réelle.";
    });
})();
