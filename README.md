
# 💛 La météo du cœur

## Présentation du projet

La météo du cœur est un site web consacré au bien-être émotionnel, au partage et à l'entraide.

Il permet aux utilisateurs de mieux comprendre leurs émotions, de prendre du temps pour eux et d'échanger avec d'autres personnes dans un environnement bienveillant et sans jugement.

Le site est organisé autour de trois espaces :
- **Espace Solo** : un espace personnel pour prendre soin de soi.
- **Espace Communautaire** : un espace de partage et de soutien.
- **Espace Groupe** : un espace pour créer ou rejoindre des groupes.

## Objectifs du projet

- Favoriser l'expression des émotions.
- Encourager l'entraide et le soutien.
- Proposer un espace personnel.
- Faciliter les échanges entre utilisateurs.
- Créer une expérience simple et agréable.

## Fonctionnalités

### 1. Espace Solo
- Météo intérieure.
- Journal émotionnel.
- Exercices et activités pour prendre soin de soi.
- Mentor interactif.

### 2. Espace Communautaire
- Partage de la météo du jour.
- Mur de soutien avec des messages positifs.
- Salon d'écoute.
- Salles de parole autour de différents sujets : amitié, amour, famille et études.

### 3. Espace Groupe
- Création d'un groupe.
- Possibilité de rejoindre un groupe.
- Partage des humeurs.
- Échanges entre les membres.
- Activités collectives.

## Technologies utilisées

### Front-end
- **HTML5** : structure des pages.
- **CSS3** : mise en forme et design.
- **JavaScript** : interactions et fonctionnalités.

### Base de données
- **Supabase** : gestion des comptes utilisateurs et stockage des données.
- **Supabase Auth** : authentification des utilisateurs.
- **Supabase Database** : stockage des informations du projet.

## Organisation du projet

```text
la-meteo-du-coeur/
│
├── index.html
├── inscription.html
├── connexion.html
├── choix-espace.html
├── choix-groupe.html
├── creation-groupe.html
├── rejoindre-groupe.html
├── groupe-accueil.html
├── espace-communautaire.html
├── solo.html
│
├── css/
├── js/
├── assets/
│   └── images/
│
└── espace-groupe-maquette/
```

### Rôle des dossiers
- **css/** : fichiers de mise en forme.
- **js/** : scripts JavaScript.
- **assets/** : images et ressources graphiques.
- **espace-groupe-maquette/** : fichiers de la maquette de l'espace groupe.

## Installation et lancement

### 1. Récupération du projet

Cloner le dépôt Git :

```bash
git clone URL_DU_DEPOT
```

Accéder au dossier :

```bash
cd la-meteo-du-coeur
```

### 2. Configuration de Supabase

Le projet utilise Supabase pour la gestion des données.

Pour configurer la connexion :

1. Créer un projet sur [Supabase](https://supabase.com/).
2. Récupérer l'URL du projet et la clé publique.
3. Renseigner les informations dans le fichier JavaScript de connexion prévu à cet effet.

Ne jamais publier une clé secrète `service_role`.

### 3. Lancement

Ouvrir le fichier `index.html` dans un navigateur ou utiliser un serveur local adapté au projet.

## Équipe du projet

Projet réalisé dans le cadre de la SAE en informatique.
