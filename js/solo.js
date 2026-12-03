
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

if (openJournalButton && journalPanel) {

    openJournalButton.addEventListener("click", function() {

        // Afficher ou cacher le journal
        journalPanel.hidden = !journalPanel.hidden;

        // Changer le texte du bouton
        if (journalPanel.hidden) {
            openJournalButton.textContent = "Écrire dans mon journal";
        } else {
            openJournalButton.textContent = "Fermer mon journal";

            // Faire défiler la page jusqu'au journal
            journalPanel.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
        }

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


// ==============================
// Ouverture des exercices
// ==============================

const openExercisesButton = document.getElementById("open-exercises");
const exercisesPanel = document.getElementById("exercises-panel");

if (openExercisesButton && exercisesPanel) {
    openExercisesButton.addEventListener("click", function() {

        exercisesPanel.hidden = !exercisesPanel.hidden;

        if (exercisesPanel.hidden) {
            openExercisesButton.textContent = "Découvrir les exercices";
        } else {
            openExercisesButton.textContent = "Fermer les exercices";

            exercisesPanel.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
        }
    });
}


// ==============================
// Respiration guidée
// ==============================

const startBreathingButton = document.getElementById("start-breathing");
const stopBreathingButton = document.getElementById("stop-breathing");
const breathingArea = document.getElementById("breathing-area");
const breathingInstruction = document.getElementById("breathing-instruction");
const breathingCircle = document.getElementById("breathing-circle");
const breathingTimer = document.getElementById("breathing-timer");
const breathingCycle = document.getElementById("breathing-cycle");

let breathingInterval = null;
let breathingPhaseIndex = 0;
let breathingSeconds = 0;
let completedCycles = 0;

const breathingPhases = [
    { name: "Inspire doucement", duration: 4, className: "inhale" },
    { name: "Retiens doucement", duration: 4, className: "hold" },
    { name: "Expire lentement", duration: 6, className: "exhale" }
];

function startBreathingPhase() {
    const phase = breathingPhases[breathingPhaseIndex];

    breathingInstruction.textContent = phase.name;
    breathingCircle.className = "breathing-circle " + phase.className;

    breathingSeconds = phase.duration;
    breathingTimer.textContent = breathingSeconds;

    breathingInterval = setInterval(function() {
        breathingSeconds--;
        breathingTimer.textContent = breathingSeconds;

        if (breathingSeconds <= 0) {
            clearInterval(breathingInterval);

            breathingPhaseIndex++;

            if (breathingPhaseIndex >= breathingPhases.length) {
                breathingPhaseIndex = 0;
                completedCycles++;
                
                breathingCycle.textContent = "Cycle " + completedCycles;
                
                // Fin de l'exercice après 3 cycles
                 
                if (completedCycles >= 3) {
                    breathingInstruction.textContent = "🌷 Bravo ! Tu as pris un moment pour toi.";
                    breathingCircle.className = "breathing-circle";
                    breathingTimer.textContent = "✓";
                    breathingCycle.textContent = "3 cycles terminés";
                    
                    return;
                }
            }

            startBreathingPhase();
        }
    }, 1000);
}

startBreathingButton.addEventListener("click", function() {
    breathingArea.hidden = false;
    startBreathingButton.disabled = true;

    breathingPhaseIndex = 0;
    completedCycles = 0;
    breathingCycle.textContent = "Cycle 0";

    startBreathingPhase();
});

function stopBreathing() {
    clearInterval(breathingInterval);
    breathingInterval = null;

    breathingArea.hidden = true;
    startBreathingButton.disabled = false;

    breathingCircle.className = "breathing-circle";
    breathingInstruction.textContent = "Prêt·e à commencer ?";
    breathingTimer.textContent = "4";
    breathingCycle.textContent = "Cycle " + completedCycles;
}

stopBreathingButton.addEventListener("click", stopBreathing);
