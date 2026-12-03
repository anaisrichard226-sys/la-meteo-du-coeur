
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
