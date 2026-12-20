# Habitudes+

[![Live Demo](https://img.shields.io/badge/Live-Demo-success?style=for-the-badge)](https://0day77.github.io/Habitudes-Plus/)

**Application web de suivi d'habitudes, de visualisation statistique et de gamification côté client.**

![React](https://img.shields.io/badge/React-19.3.1-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8.4.4-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.3.5-06B6D4?logo=tailwindcss&logoColor=white)
![Zustand](https://img.shields.io/badge/Zustand-5.1.0-443E38)
![Recharts](https://img.shields.io/badge/Recharts-3.11.3-22B5BF)
![Framer Motion](https://img.shields.io/badge/Framer_Motion-15.0.3-0055FF?logo=framer&logoColor=white)
![date-fns](https://img.shields.io/badge/date--fns-4.4.0-770C56)
![Lucide React](https://img.shields.io/badge/Lucide_React-0.546.0-F56565)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-F7DF1E?logo=javascript&logoColor=black)

---

## 1. Table des matières

- [2. Introduction](#2-introduction)
- [3. Architecture technique du projet](#3-architecture-technique-du-projet)
  - [3.1 Vue d'ensemble et diagramme](#31-vue-densemble-et-diagramme)
  - [3.2 Organisation des couches logicielles](#32-organisation-des-couches-logicielles)
  - [3.3 Flux de données unidirectionnel](#33-flux-de-données-unidirectionnel)
  - [3.4 Arborescence du projet](#34-arborescence-du-projet)
- [4. Prérequis et technologies utilisées](#4-prérequis-et-technologies-utilisées)
- [5. Installation et lancement](#5-installation-et-lancement)
  - [5.1 Prérequis système](#51-prérequis-système)
  - [5.2 Installation des dépendances](#52-installation-des-dépendances)
  - [5.3 Commandes disponibles](#53-commandes-disponibles)
- [6. Présentation des fonctionnalités](#6-présentation-des-fonctionnalités)
  - [6.1 Tableau de bord](#61-tableau-de-bord)
  - [6.2 Gestion des habitudes](#62-gestion-des-habitudes)
  - [6.3 Gestion des catégories](#63-gestion-des-catégories)
  - [6.4 Calendrier et historique des habitudes](#64-calendrier-et-historique-des-habitudes)
  - [6.5 Statistiques et comparaisons](#65-statistiques-et-comparaisons)
  - [6.6 Gamification et succès](#66-gamification-et-succès)
  - [6.7 Paramètres et sauvegarde](#67-paramètres-et-sauvegarde)
- [7. Captures d'écran de l'application](#7-captures-décran-de-lapplication)
- [8. Explication technique et extraits de code](#8-explication-technique-et-extraits-de-code)
  - [8.1 Stockage dédupliqué dans Zustand](#81-stockage-dédupliqué-dans-zustand)
  - [8.2 Validation et annulation des points XP](#82-validation-et-annulation-des-points-xp)
  - [8.3 Calcul dynamique des niveaux et des XP](#83-calcul-dynamique-des-niveaux-et-des-xp)
  - [8.4 Calcul des séries respectant les jours programmés](#84-calcul-des-séries-respectant-les-jours-programmés)
  - [8.5 Validation et normalisation des sauvegardes JSON](#85-validation-et-normalisation-des-sauvegardes-json)
  - [8.6 Hook réutilisable de gestion de la touche Échap](#86-hook-réutilisable-de-gestion-de-la-touche-échap)
  - [8.7 Optimisation du rendu avec `memo` et `useMemo`](#87-optimisation-du-rendu-avec-memo-et-usememo)
- [9. Gestion des données](#9-gestion-des-données)
  - [9.1 Structure de l'état global persisté](#91-structure-de-létat-global-persisté)
  - [9.2 Persistance locale et migration de schéma](#92-persistance-locale-et-migration-de-schéma)
  - [9.3 Export, import et réinitialisation](#93-export-import-et-réinitialisation)
- [10. Tests et vérifications](#10-tests-et-vérifications)
- [11. Limites et améliorations possibles](#11-limites-et-améliorations-possibles)
- [12. Conclusion](#12-conclusion)
- [Auteur](#auteur)

---

## 2. Introduction

**Habitudes+** est une application web monopage (*Single Page Application*, c'est-à-dire une interface unique qui change de vue sans recharger toute la page) conçue pour aider un utilisateur à construire, suivre et analyser ses routines quotidiennes sans serveur distant ni création de compte.

Construire une habitude durable pose trois problèmes courants : le manque de visibilité sur sa régularité réelle, la difficulté d'organiser ses objectifs selon des fréquences variables (tous les jours ou certains jours de la semaine), et la baisse de motivation lorsque les progrès ne sont pas matérialisés. Habitudes+ répond à ces trois enjeux en combinant :

- un **tableau de bord quotidien** clair, sans données fictives au premier lancement ;
- une **source unique de vérité** (store Zustand persisté dans `localStorage`) alimentant de façon cohérente le tableau de bord, le calendrier et les statistiques ;
- une **analyse temporelle fiable** basée sur les dates locales (taux journalier, rythme sur 7 jours, calendrier mensuel, carte d'activité sur 22 semaines, comparaison sur 6 mois) ;
- un **système de gamification mesuré** (XP proportionnels à l'objectif, progression de niveau dynamique, séries respectant les jours programmés et badges débloquables automatiquement) ;
- des **outils de maîtrise des données** (export/import JSON validé et réinitialisation sécurisée).

---

## 3. Architecture technique du projet

### 3.1 Vue d'ensemble et diagramme

L'application repose sur une architecture **exécutée côté client** découpée en modules ES6 indépendants. Aucun backend ni base de données distante n'est requis : la logique métier est isolée dans des fonctions pures, l'état global est centralisé dans Zustand et l'interface est rendue de manière réactive par React 19.

![Architecture technique de Habitudes+](docs/architecture-technique.png)

*Lecture du schéma : les blocs `Habitudes`, `Catégories` et `Gamification` représentent des modules fonctionnels accessibles via des modales et panneaux intégrés au Tableau de bord, aux Statistiques et aux Paramètres (la barre latérale comporte 4 onglets principaux : Tableau, Calendrier, Statistiques et Paramètres).*

### 3.2 Organisation des couches logicielles

| Couche | Emplacement | Responsabilité principale |
| :--- | :--- | :--- |
| **Point d'entrée & styles** | `index.html`, `src/main.jsx`, `src/App.jsx`, `src/index.css` | Chargement de l'application, thèmes clair/sombre par variables CSS et configuration Tailwind CSS v4. |
| **Mise en page (Layout)** | `src/components/layout/` | Barre latérale responsive, navigation principale, jauge de niveau XP et bascule de thème. |
| **Composants fonctionnels (Vues & Modales)** | `src/components/{dashboard,habits,categories,calendar,statistics,gamification,settings,common}/` | Interfaces spécialisées découpées par domaine métier, modales accessibles et graphiques Recharts. |
| **Hooks personnalisés** | `src/hooks/` | Encapsulation de comportements transverses (fermeture des modales via la touche `Escape`). |
| **État global & persistance** | `src/store/useHabitStore.js` | Store Zustand unique avec actions métier, système de notifications, migration de schéma et stockage dédupliqué. |
| **Utilitaires & calculs métier** | `src/utils/` | Fonctions pures pour les dates locales, séries, statistiques, gamification, traduction (`en`/`fr`) et sauvegardes JSON. |
| **Référentiels statiques** | `src/data/habitOptions.js` | Catégories initiales, unités d'objectifs, palette de couleurs, liste d'icônes et libellés de fréquence. |

### 3.3 Flux de données unidirectionnel

1. L'utilisateur interagit avec un composant React (ex. : validation d'une habitude, ajout d'une catégorie, changement de semaine, export JSON).
2. Le composant invoque une action du store Zustand (`useHabitStore`).
3. L'action normalise les données entrantes, appelle les utilitaires purs (`dateUtils`, `gamificationUtils`, `backupUtils`) et produit un nouvel état immuable.
4. Le middleware `persist` sérialise uniquement le sous-ensemble persistant (`partialize`) via `createDeduplicatedStorage`, en évitant toute écriture inutile dans `localStorage` lors de changements purement visuels (ouverture de menu, changement d'onglet, toast).
5. Les composants abonnés par sélecteurs ciblés se recalculent automatiquement à partir de la même source de vérité, garantissant la cohérence entre le Tableau de bord, le Calendrier, les Statistiques et les Paramètres.

### 3.4 Arborescence du projet

```text
habitudes-plus/
├── .gitignore
├── bun.lock
├── index.html
├── metadata.json
├── package.json
├── README.md
├── tsconfig.json
├── vite.config.ts
├── docs/
│   ├── architecture-technique.png
│   └── screenshots/
│       ├── dashboard.png
│       ├── habits.png
│       ├── categories.png
│       ├── calendar.png
│       ├── statistics.png
│       ├── gamification.png
│       └── settings.png
├── public/
│   ├── favicon.svg
│   └── site.webmanifest
└── src/
    ├── App.jsx
    ├── main.jsx
    ├── index.css
    ├── components/
    │   ├── calendar/
    │   │   ├── CalendarView.jsx
    │   │   ├── DayHistoryPanel.jsx
    │   │   ├── HabitHeatmap.jsx
    │   │   └── MonthlyCalendar.jsx
    │   ├── categories/
    │   │   ├── CategoriesManagerModal.jsx
    │   │   ├── CategoryFormModal.jsx
    │   │   ├── CategoryListPanel.jsx
    │   │   └── DeleteCategoryDialog.jsx
    │   ├── common/
    │   │   ├── ProgressRing.jsx
    │   │   └── StatTile.jsx
    │   ├── dashboard/
    │   │   ├── CategoryFilterBar.jsx
    │   │   ├── DailySummaryPanel.jsx
    │   │   ├── DashboardView.jsx
    │   │   ├── EmptyHabitsState.jsx
    │   │   ├── HabitCard.jsx
    │   │   ├── HabitSnapshotCard.jsx
    │   │   └── WeeklyMiniChart.jsx
    │   ├── gamification/
    │   │   ├── AchievementsSection.jsx
    │   │   └── NotificationStack.jsx
    │   ├── habits/
    │   │   ├── DeleteHabitDialog.jsx
    │   │   ├── HabitFormModal.jsx
    │   │   └── HabitIcon.jsx
    │   ├── layout/
    │   │   ├── AppLayout.jsx
    │   │   └── Sidebar.jsx
    │   ├── settings/
    │   │   └── SettingsView.jsx
    │   └── statistics/
    │       ├── HabitComparisonPanel.jsx
    │       ├── MonthlyComparisonChart.jsx
    │       ├── StatisticsOverview.jsx
    │       ├── StatisticsView.jsx
    │       └── WeeklyProgressChart.jsx
    ├── data/
    │   └── habitOptions.js
    ├── hooks/
    │   └── useEscapeKey.js
    ├── store/
    │   └── useHabitStore.js
    └── utils/
        ├── backupUtils.js
        ├── calendarUtils.js
        ├── dateUtils.js
        ├── gamificationUtils.js
        ├── habitMetrics.js
        ├── i18n.js
        └── statisticsUtils.js
```

> *Note sur les dossiers et fichiers de verrouillage :* `node_modules/` et `dist/` sont générés localement et **exclus du suivi Git** via `.gitignore`. Le fichier `bun.lock` est présent dans l'environnement vérifié ; selon le gestionnaire utilisé localement, `package-lock.json` peut également être généré par `npm install`.

---

## 4. Prérequis et technologies utilisées

Le tableau ci-dessous liste exclusivement les dépendances déclarées dans `package.json`, accompagnées de la version réellement installée dans `node_modules` :

| Technologie | Déclarée (`package.json`) | Installée | Rôle dans Habitudes+ |
| :--- | :--- | :--- | :--- |
| **React / React DOM** | `^19.0.1` | `19.3.1` | Construction de l'interface par composants fonctionnels et hooks. |
| **Vite** | `^8.3.0` | `8.4.4` | Serveur de développement rapide et compilation de production (`dist/`). |
| **@vitejs/plugin-react** | `^6.1.1` | `6.3.1` | Intégration de React et transformation JSX sous Vite. |
| **Tailwind CSS** | `^4.3.3` | `4.3.5` | Mise en forme utilitaire combinée à des variables CSS (thèmes clair/sombre). |
| **@tailwindcss/vite** | `^4.3.3` | `4.3.5` | Intégration native de Tailwind CSS v4 dans Vite. |
| **Zustand** | `^5.1.0` | `5.1.0` | État global centralisé et persistance dans `localStorage` via `persist`. |
| **Recharts** | `^3.11.3` | `3.11.3` | Graphiques interactifs (rythme 7 jours, progrès hebdomadaire, 6 derniers mois). |
| **Framer Motion** | `^15.0.3` | `15.0.3` | Transitions entre vues, apparition des cartes et animations de modales. |
| **date-fns** | `^4.4.0` | `4.4.0` | Calculs fiables sur les dates locales (intervalles, semaines, mois, écarts). |
| **Lucide React** | `^0.546.0` | `0.546.0` | Icônes vectorielles pour la navigation, les habitudes et les catégories. |
| **TypeScript** *(dev)* | `^7.0.2` | `7.1.2` | Vérification statique via `tsc --noEmit` (`npm run lint`). |
| **esbuild** *(dev)* | `^0.25.0` | `0.25.12` | Outil de transpilation rapide utilisé dans le build. |
| **@types/node** *(dev)* | `^22.14.0` | `22.20.8` | Déclarations de types pour l'environnement Node.js / Vite. |
| **@types/react / react-dom** *(dev)* | `^19.3.0` | `19.3.4` / `19.3.0` | Déclarations de types React pour l'analyse statique. |

Les polices d'affichage **Bricolage Grotesque** et **Plus Jakarta Sans** sont chargées depuis Google Fonts dans `index.html`.

---

## 5. Installation et lancement

### 5.1 Prérequis système

- **Node.js** (version LTS recommandée, compatible avec Vite 8)
- **npm** ou **Bun** (`bun.lock` est présent dans l'environnement vérifié ; exécuter `npm install` génère un fichier `package-lock.json` en local si vous utilisez npm)

### 5.2 Installation des dépendances

```bash
git clone https://github.com/0day77/Habitudes-Plus.git
cd habitudes-plus
npm install
# ou avec Bun :
bun install
```

### 5.3 Commandes disponibles

Toutes les commandes correspondent exactement aux scripts définis dans `package.json` :

| Commande | Script exécuté | Description |
| :--- | :--- | :--- |
| `npm run dev` | `vite --port=3000 --host=0.0.0.0` | Lance le serveur de développement accessible sur `http://localhost:3000`. |
| `npm run build` | `vite build` | Compile l'application optimisée pour la production dans le dossier `dist/`. |
| `npm run preview` | `vite preview` | Prévisualise localement le build de production généré dans `dist/`. |
| `npm run lint` | `tsc --noEmit` | Exécute la vérification TypeScript sans émettre de fichiers. |
| `npm run clean` | `rm -rf dist` | Supprime le dossier de build `dist/`. |

---

## 6. Présentation des fonctionnalités

### 6.1 Tableau de bord

- Démarrage propre à vide pour les nouveaux utilisateurs (`EmptyHabitsState`), sans données de démonstration ni statistiques fictives.
- Filtrage dynamique des habitudes par **Aujourd'hui** (`Today`), **Toutes** (`All`), par catégorie personnalisée ou **Non catégorisée**.
- Validation ou annulation en un clic avec mise à jour immédiate de l'anneau de progression quotidien, des séries et des XP gagnés.
- Panneau latéral regroupant le résumé du jour (`DailySummaryPanel`), le mini-graphique de rythme sur 7 jours (`WeeklyMiniChart`) et l'aperçu détaillé de l'habitude sélectionnée (`HabitSnapshotCard`) sur les 28 derniers jours.

### 6.2 Gestion des habitudes

- Formulaire complet (`HabitFormModal`) incluant : nom obligatoire, description optionnelle, catégorie, objectif quotidien numérique, unité (`minutes`, `pages`, `liters`, `repetitions`), fréquence (`daily` ou sélection de jours précis de la semaine), couleur et icône optionnelles.
- Prévisualisation en direct de la récompense XP attribuée par validation.
- Modification et suppression d'une habitude avec boîte de dialogue de confirmation (`DeleteHabitDialog`).
- Protection contre les doublons de validation pour une même date et interdiction d'enregistrer des validations dans le futur.

### 6.3 Gestion des catégories

- Cinq catégories par défaut (`Fitness`, `Learning`, `Wellness`, `Focus`, `Mindfulness`) modifiables et supprimables.
- Ajout d'une nouvelle catégorie avec nom, couleur et icône, accompagné d'une validation empêchant les noms vides, les doublons (insensible à la casse) et les noms réservés (`today`, `all`, `uncategorized`).
- Le renommage ou la personnalisation d'une catégorie se propage automatiquement à toutes les habitudes associées ainsi qu'au filtre actif.
- Suppression sécurisée (`DeleteCategoryDialog`) : les habitudes rattachées ne sont **pas supprimées** et peuvent être réaffectées à une autre catégorie ou placées dans `Uncategorized`.
- Accessible depuis la modale du tableau de bord (`CategoriesManagerModal`) ainsi que depuis la page Paramètres (`CategoryListPanel`).

### 6.4 Calendrier et historique des habitudes

- Vue mensuelle complète (`MonthlyCalendar`) avec navigation mois précédent / mois suivant, mise en évidence du jour courant et coloration selon le niveau de complétion.
- Respect du premier jour de semaine choisi dans les paramètres (lundi ou dimanche).
- Panneau d'historique journalier (`DayHistoryPanel`) affichant le taux de réussite du jour sélectionné, les habitudes terminées ou manquées et permettant de modifier l'état d'une journée passée.
- Carte d'activité (`HabitHeatmap`) sur les 22 dernières semaines permettant d'inspecter globalement ou individuellement l'historique d'une habitude.

### 6.5 Statistiques et comparaisons

- Indicateurs globaux (`StatisticsOverview`) : nombre total d'habitudes, total des validations, taux de régularité historique, série actuelle et meilleure série.
- Graphique **Progrès hebdomadaire** (`WeeklyProgressChart`) avec Recharts et navigation entre les semaines.
- Graphique **Progrès mensuel** (`MonthlyComparisonChart`) comparant les 6 derniers mois, en tenant compte des mois à zéro validation lorsqu'une habitude était programmée.
- Panneau de **Comparaison des habitudes** (`HabitComparisonPanel`) filtrable par catégorie et mettant en valeur l'habitude la plus régulière.

### 6.6 Gamification et succès

- Attribution d'XP calculée dynamiquement selon l'objectif et l'unité (`calculateHabitXp` : entre 15 et 60 XP par validation).
- Déduplication des récompenses par clé `habitId:YYYY-MM-DD`, et retrait exact des XP si une validation est annulée.
- Progression de niveau dynamique débutant au **Niveau 1** (`100 + (niveau - 1) × 50` XP requis par palier), affichée en permanence dans la barre latérale.
- Sept badges automatiques (`AchievementsSection`) : `First Habit`, `First Step`, `3-Day Streak`, `7-Day Streak`, `30-Day Streak`, `Consistency Master` (90 % de régularité globale) et `Habit Collector` (5 habitudes actives).
- Pile de notifications (`NotificationStack`) pour les gains/retraits d'XP, passages de niveau, badges débloqués et opérations de sauvegarde.

### 6.7 Paramètres et sauvegarde

- Thème **Sombre / Clair** persisté et appliqué à l'ensemble des vues via variables CSS.
- Choix de la langue (**English / Français**).
- Premier jour de semaine (**Lundi / Dimanche**), répercuté dans le calendrier, la heatmap et les graphiques hebdomadaires.
- Activation / désactivation des notifications automatiques de gamification.
- Choix de la vue calendrier par défaut (**Mensuel / Activité**).
- Gestion des données : **Export JSON**, **Import JSON** validé et normalisé, et **Réinitialisation complète** avec confirmation préalable.

---

## 7. Captures d'écran de l'application

Les captures ci-dessous ont été réalisées directement sur l'application en cours d'exécution (`http://127.0.0.1:3000`, résolution `1440×900`) avec un jeu de données d'exemple chargé temporairement dans le `localStorage` du navigateur pour illustrer les différents écrans en situation réelle.

### Tableau de bord (`docs/screenshots/dashboard.png`)
![Tableau de bord de Habitudes+](docs/screenshots/dashboard.png)
*Vue principale regroupant la barre latérale avec niveau XP et badges, les filtres par catégorie, les cartes d'habitudes du jour, l'anneau de complétion, le rythme hebdomadaire et l'aperçu détaillé de l'habitude sélectionnée.*

### Création et gestion d'une habitude (`docs/screenshots/habits.png`)
![Formulaire de création d'une habitude](docs/screenshots/habits.png)
*Modale de création permettant de définir le nom, la description, la catégorie, l'objectif quotidien, l'unité, la fréquence, la couleur et l'icône, avec aperçu en direct des XP gagnés par validation.*

### Gestion des catégories (`docs/screenshots/categories.png`)
![Modale de gestion des catégories](docs/screenshots/categories.png)
*Interface dédiée à l'ajout, l'édition et la suppression sécurisée des catégories avec compteur d'habitudes associées.*

### Calendrier et historique journalier (`docs/screenshots/calendar.png`)
![Calendrier mensuel et historique des habitudes](docs/screenshots/calendar.png)
*Vue mensuelle colorée par taux de réussite, panneau latéral détaillant les habitudes terminées ou manquées pour la date sélectionnée et amorce de la carte d'activité sur 22 semaines.*

### Statistiques hebdomadaires et mensuelles (`docs/screenshots/statistics.png`)
![Page de statistiques](docs/screenshots/statistics.png)
*Synthèse de la régularité globale accompagnée des graphiques Recharts comparant les jours de la semaine et les 6 derniers mois.*

### Gamification, comparaison et succès (`docs/screenshots/gamification.png`)
![Comparaison des habitudes et section Succès](docs/screenshots/gamification.png)
*Classement des habitudes les plus régulières et grille des 7 succès débloquables automatiquement avec suivi de progression vers chaque badge.*

### Paramètres, préférences et données (`docs/screenshots/settings.png`)
![Page de paramètres](docs/screenshots/settings.png)
*Configuration de l'apparence, de la langue, du début de semaine, des notifications et de la vue calendrier par défaut, complétée par l'export/import JSON, la réinitialisation et la gestion des catégories.*

---

## 8. Explication technique et extraits de code

Tous les extraits présentés ci-dessous proviennent directement des fichiers sources du projet.

### 8.1 Stockage dédupliqué dans Zustand

**Fichier :** `src/store/useHabitStore.js` (lignes 29–59)

```js
function createDeduplicatedStorage() {
  const lastWritten = new Map();
  return {
    getItem: (name) => {
      try {
        return window.localStorage.getItem(name);
      } catch {
        return null;
      }
    },
    setItem: (name, value) => {
      if (lastWritten.get(name) === value) {
        return;
      }
      try {
        window.localStorage.setItem(name, value);
        lastWritten.set(name, value);
      } catch {
        return;
      }
    },
    removeItem: (name) => {
      lastWritten.delete(name);
      try {
        window.localStorage.removeItem(name);
      } catch {
        return;
      }
    },
  };
}
```

**Explication :** ce wrapper autour de `localStorage` mémorise la dernière chaîne sérialisée écrite pour chaque clé. Associé à `partialize`, il empêche toute écriture disque redondante lorsque seuls des états éphémères (page active, ouverture du menu mobile, file de notifications) changent.

### 8.2 Validation et annulation des points XP

**Fichier :** `src/store/useHabitStore.js` (lignes 309–329, indentation ramenée à gauche pour lisibilité)

```js
if (dateSet.has(dateKey)) {
  dateSet.delete(dateKey);
  const removedXp = Number(nextRewards[rewardKey]) || 0;
  delete nextRewards[rewardKey];
  if (removedXp > 0) {
    nextNotifications.push(
      createNotification('undo', `-${removedXp} XP`, targetHabit.title)
    );
  }
} else {
  dateSet.add(dateKey);
  if (!(rewardKey in nextRewards)) {
    const earnedXp =
      targetHabit.xp ||
      calculateHabitXp(targetHabit.goalValue, targetHabit.goalUnit);
    nextRewards[rewardKey] = earnedXp;
    nextNotifications.push(
      createNotification('xp', `+${earnedXp} XP`, targetHabit.title)
    );
  }
}
```

**Explication :** chaque validation est indexée par une clé unique `rewardKey` (`habitId:YYYY-MM-DD`). Cela empêche qu'une même journée soit récompensée deux fois et garantit que l'annulation retire exactement le montant d'XP initialement attribué, même si l'objectif de l'habitude a changé entre-temps.

### 8.3 Calcul dynamique des niveaux et des XP

**Fichier :** `src/utils/gamificationUtils.js` (lignes 47–74)

```js
export function getXpRequiredForLevel(level) {
  const safeLevel = Math.max(1, Math.floor(level));
  return 100 + (safeLevel - 1) * 50;
}

export function getLevelProgress(totalXp = 0) {
  const safeXp = Math.max(0, Math.round(totalXp));
  let level = 1;
  let remaining = safeXp;
  let required = getXpRequiredForLevel(level);

  while (remaining >= required) {
    remaining -= required;
    level += 1;
    required = getXpRequiredForLevel(level);
  }

  const progressPct = Math.round((remaining / required) * 100);

  return {
    totalXp: safeXp,
    level,
    xpIntoLevel: remaining,
    xpForNext: required,
    xpRemaining: required - remaining,
    progressPct,
  };
}
```

**Explication :** le niveau n'est jamais stocké en dur dans `localStorage` ; il est recalculé de manière déterministe à partir du total d'XP. Le palier 1 nécessite 100 XP, puis chaque niveau suivant augmente le seuil de 50 XP (150, 200, 250, etc.).

### 8.4 Calcul des séries respectant les jours programmés

**Fichier :** `src/utils/habitMetrics.js` (lignes 53–71, indentation ramenée à gauche pour lisibilité)

```js
let scanned = 0;
while (scanned <= 3650) {
  const key = toDateKey(cursor);
  if (habit && !isHabitScheduledOnDate(habit, cursor)) {
    if (completedSet.has(key)) {
      streak += 1;
    }
    cursor = subDays(cursor, 1);
    scanned += 1;
    continue;
  }
  if (completedSet.has(key)) {
    streak += 1;
    cursor = subDays(cursor, 1);
    scanned += 1;
  } else {
    break;
  }
}
```

**Explication :** lorsqu'une habitude est programmée uniquement certains jours de la semaine (par exemple lundi, mercredi et vendredi), les jours non programmés sont ignorés lors du parcours rétroactif afin de ne pas casser injustement la série en cours. La borne `scanned <= 3650` garantit par ailleurs l'absence de boucle infinie.

### 8.5 Validation et normalisation des sauvegardes JSON

**Fichier :** `src/utils/backupUtils.js` (lignes 67–86)

```js
export function validateAndNormalizeBackup(rawInput) {
  let parsed = rawInput;
  if (typeof rawInput === 'string') {
    try {
      parsed = JSON.parse(rawInput);
    } catch {
      return { ok: false, error: 'File is not valid JSON.' };
    }
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { ok: false, error: 'Backup format must be a JSON object.' };
  }

  if (!Array.isArray(parsed.habits) || !Array.isArray(parsed.categories)) {
    return {
      ok: false,
      error: 'Backup is missing required habits or categories lists.',
    };
  }
```

**Explication :** avant toute restauration d'une sauvegarde importée par l'utilisateur, le module vérifie que le fichier est un objet JSON valide contenant bien les listes `habits` et `categories`. Dans la suite de la fonction, les identifiants dupliqués, dates invalides ou futures, unités inconnues, récompenses XP (`reconcileXpRewards`) et badges (`VALID_BADGE_IDS`) sont assainis avant de remplacer l'état courant.

### 8.6 Hook réutilisable de gestion de la touche Échap

**Fichier :** `src/hooks/useEscapeKey.js` (lignes 1–16)

```js
import { useEffect } from 'react';

export function useEscapeKey(isActive, onEscape) {
  useEffect(() => {
    if (!isActive) {
      return undefined;
    }
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onEscape();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isActive, onEscape]);
}
```

**Explication :** ce hook factorise l'abonnement/désabonnement à l'événement clavier `keydown` et est réutilisé dans l'ensemble des modales et boîtes de confirmation (`HabitFormModal`, `DeleteHabitDialog`, `CategoryFormModal`, `DeleteCategoryDialog`, `CategoriesManagerModal`), évitant la duplication de logique et les fuites d'écouteurs d'événements.

### 8.7 Optimisation du rendu avec `memo` et `useMemo`

**Fichier :** `src/components/dashboard/HabitCard.jsx` (lignes 9–24)

```jsx
export const HabitCard = memo(function HabitCard({
  habit,
  categoryObj,
  isCompleted,
  isSelected,
  onToggle,
  onInspect,
  onEdit,
  onDelete,
}) {
  const streak = useMemo(
    () => getHabitCurrentStreak(habit.completedDates, habit),
    [habit]
  );
  const frequencyText = formatFrequencyLabel(habit.frequency, habit.selectedDays);
  const habitXp = habit.xp || calculateHabitXp(habit.goalValue, habit.goalUnit);
```

**Explication :** en enveloppant `HabitCard` dans `React.memo` et en mémoïsant le calcul de série avec `useMemo`, seules les cartes dont les propriétés évoluent sont recalculées lors des interactions sur le tableau de bord.

---

## 9. Gestion des données

### 9.1 Structure de l'état global persisté

Le store Zustand `useHabitStore` sérialise ses données sous la clé `localStorage` **`habitudes-plus-store`** (version de schéma **`5`**). Seuls les champs persistants sélectionnés par `partialize` sont écrits :

- `habits` : liste des habitudes (id, titre, description, catégorie, objectif, unité, fréquence, `selectedDays`, couleur, icône, `xp`, `createdAt`, `completedDates`).
- `categories` : liste des catégories personnalisées ou par défaut (id, nom, couleur, icône).
- `xpRewards` : dictionnaire associant chaque clé `habitId:YYYY-MM-DD` aux XP effectivement gagnés.
- `totalXp` : somme recalculée et réconciliée des récompenses présentes dans `xpRewards`.
- `unlockedAchievements` : tableau des badges débloqués (`{ id, unlockedAt }`).
- `theme` : thème actif (`'dark'` ou `'light'`).
- `preferences` : réglages utilisateur (`language`, `weekStartsOn`, `notificationsEnabled`, `defaultCalendarView`).
- `selectedHabitId` : identifiant de l'habitude affichée dans le panneau d'aperçu.

Les états purement d'interface (`activePage`, `selectedCategory`, `notifications`, `sidebarOpen`) ne sont pas persistés.

### 9.2 Persistance locale et migration de schéma

La fonction `migrate(persistedState, version)` assure la compatibilité ascendante lors de l'évolution de la structure :

- pour les états absents ou antérieurs à la version `2`, l'état est réinitialisé proprement avec le thème conservé ;
- pour les versions ultérieures, les catégories manquantes sont enrichies (couleur/icône par défaut), chaque habitude reçoit sa valeur `xp`, les récompenses XP sont réconciliées via `reconcileXpRewards`, `selectedHabitId` est corrigé s'il référence une habitude supprimée, les préférences sont normalisées et tout succès atteint est ajouté à `unlockedAchievements`.

### 9.3 Export, import et réinitialisation

- **Export (`downloadBackupJson`)** : génère un fichier téléchargeable `habitudes-plus-backup-YYYY-MM-DD.json` contenant les métadonnées (`app: 'Habitudes+'`, `schemaVersion: 1`, `exportedAt`) ainsi que l'ensemble des données utilisateur.
- **Import (`validateAndNormalizeBackup` + `importBackupData`)** : lit le fichier JSON sélectionné, valide sa structure, assainit chaque champ puis restaure l'état global avec notification de confirmation.
- **Réinitialisation (`resetApplicationData`)** : protégée par une boîte de dialogue de confirmation, elle efface les habitudes, l'historique, les XP, les badges et les notifications, puis rétablit les catégories et préférences par défaut.

---

## 10. Tests et vérifications

Pour rester rigoureux, les vérifications effectuées sont distinguées selon leur nature réelle :

| Type de vérification | Commande / Méthode | Résultat constaté |
| :--- | :--- | :--- |
| **Vérification du build de production** | `npm run build` (`vite build` v8.4.4) | **Réussi** : `3055` modules transformés, dossier `dist/` généré en `1.34s` (`dist/index.html` : `1.42 kB`, CSS : `35.63 kB`, JS : `1 229.03 kB`). Avertissement Vite signalant un bundle JS principal supérieur à `500 kB`. |
| **Vérification statique des types** | `npm run lint` (`tsc --noEmit`) | **Réussi** : code de sortie `0`, aucune erreur signalée. *(Ne remplace pas un linter de style comme ESLint.)* |
| **Vérification visuelle en navigateur** | Navigation réelle via Playwright (Chromium headless, `1440×900`) sur `http://127.0.0.1:3000` *(réalisée lors de la campagne de captures)* | **Réussi** : rendu de l'état initial vide puis peuplé, navigation sur les vues principales et capture des 7 images réelles dans `docs/screenshots/`. |
| **Vérification ponctuelle par script Node.js** | Lecture directe de `src/utils/i18n.js` | **Réussi** : les dictionnaires `en` et `fr` contiennent exactement `82` clés identiques et dans le même ordre. |
| **Tests unitaires / E2E automatisés** | — | **Non implémentés** : aucun framework de test (Vitest, Jest, Cypress) n'est installé ni configuré dans `package.json`. |

---

## 11. Limites et améliorations possibles

- **Stockage local (`localStorage`)** : les données ne sont pas synchronisées automatiquement entre plusieurs appareils ou navigateurs et peuvent être perdues si le stockage local est effacé sans export JSON préalable.
- **Internationalisation partielle sur certains libellés et dates** : lorsque le français est activé, les titres principaux et la navigation sont traduits, mais certains libellés secondaires (ex. cartes d'aperçu, descriptions de badges, texte des modales) ainsi que les noms de jours et de mois générés par `date-fns` `format()` restent affichés en anglais car aucune locale `fr` n'est encore passée à `format()`.
- **Notifications limitées à l'interface** : les alertes fonctionnent uniquement sous forme de bannières intégrées (`NotificationStack`) pendant l'utilisation de l'application ; aucun rappel système ou push hors onglet n'est implémenté.
- **Taille du bundle JavaScript principal** : le fichier JS compilé en un seul chunk dépasse 500 Ko ; la mise en place d'un découpage dynamique (`lazy` / `Suspense`) pour les vues secondaires et Recharts améliorerait le temps de chargement initial.
- **Décalage ponctuel du compteur de badges** : si une sauvegarde externe est chargée avec une série déjà atteinte mais absente de `unlockedAchievements`, la barre latérale (`Sidebar.jsx`, qui lit le tableau persisté) peut afficher un nombre légèrement inférieur à la section Succès (`AchievementsSection.jsx`, qui recalcule les conditions dynamiquement). Par exemple, sur les captures générées avec un jeu de données injecté directement, la barre latérale affiche `5/7 badges` tandis que la section Succès affiche `6 sur 7 débloqués`.
- **Absence de suite de tests intégrée au dépôt** : l'ajout de **Vitest** (pour les utilitaires purs `dateUtils`, `habitMetrics`, `statisticsUtils`, `gamificationUtils`, `backupUtils`) et de tests E2E versionnés renforcerait la fiabilité lors d'évolutions futures.
- **Support PWA hors ligne** : un manifeste web (`site.webmanifest`) et un favicon vectoriel sont présents, mais aucun Service Worker n'est configuré pour permettre l'installation complète hors connexion.
- **Synchronisation cloud optionnelle** : l'ajout futur d'une authentification et d'un backend (API REST ou base de données distante) permettrait la sauvegarde automatique et l'accès multi-appareils.

---

## 12. Conclusion

**Habitudes+** propose une base logicielle modulaire, cohérente et fonctionnelle pour un usage local de suivi quotidien d'habitudes. En s'appuyant sur React 19, Zustand, Recharts, `date-fns` et Tailwind CSS v4, le projet maintient une source unique de données entre les vues, une persistance locale maîtrisée et des calculs cohérents de séries, de régularité et de progression XP.

Son architecture claire en couches facilite autant la compréhension académique du fonctionnement interne que l'ajout d'évolutions futures telles que la localisation complète avec `date-fns/locale`, les tests automatisés intégrés ou la synchronisation multi-appareils.

---

## Auteur

**Abdelhakim BOUTAKA**

Étudiant en Développement Digital – Full Stack.

Projet réalisé dans le cadre de mon apprentissage et de ma pratique du développement web.
