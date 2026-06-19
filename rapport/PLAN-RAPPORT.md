# Plan détaillé — Rapport de Projet de Fin d'Études

> **Document de cadrage à valider avant rédaction.**
> Objectif : produire un rapport académique LaTeX de qualité « soutenance >18/20 ».
> Cible : **70–85 pages** (corps de texte hors annexes), ~30 figures, ~12 tableaux.

---

## 0. Informations à compléter (placeholders)

Ces éléments seront insérés dans la page de garde et les pages liminaires. Tu me les donneras plus tard ; en attendant je mets des `« à compléter »`.

| Champ | Valeur |
|---|---|
| Établissement / École | *à compléter* |
| Filière / Diplôme | *à compléter* |
| Année universitaire | *à compléter (ex. 2025–2026)* |
| Auteur (étudiant·e) | **Asmae Zouggari** |
| Encadrant pédagogique (école) | *à compléter* |
| Encadrant professionnel (entreprise) | *à compléter* |
| Entreprise d'accueil | *à compléter (section dédiée laissée vide)* |
| Période de stage | **3 mois** *(dates exactes à compléter)* |
| Langue du rapport | **Français** |
| Membres du jury | *à compléter* |
| Logos (école + entreprise) | *fichiers image à fournir → `rapport/figures/`* |

---

## 1. Charte visuelle du rapport (LaTeX)

- **Classe** : `report` (chapitres), format A4, marges 2,5 cm, interligne 1,5.
- **Police** : Latin Modern / `lmodern` (ou XeLaTeX + police pro type *Source Sans / Lato* pour titres).
- **Couleurs** : palette dérivée de l'app (bleu `#3B82F6`, violet `#8B5CF6` pour les encadrés IA).
- **Éléments pro** : page de garde stylée, en-têtes/pieds de page (`fancyhdr`), sommaire cliquable (`hyperref`), figures numérotées par chapitre, encadrés « points clés », légendes soignées, glossaire d'acronymes.
- **Packages clés** : `graphicx`, `listings` (code), `booktabs` (tableaux), `tikz`/inclusion d'images pour diagrammes, `minted` optionnel pour coloration syntaxique.

---

## 2. Structure générale (arborescence LaTeX prévue)

```
rapport/
├─ main.tex                  ← document maître (assemble tout)
├─ preamble.tex              ← packages, couleurs, styles
├─ chapters/
│  ├─ 00-pagegarde.tex
│  ├─ 00-dedicaces.tex
│  ├─ 00-remerciements.tex
│  ├─ 00-resume.tex          (FR / EN / AR)
│  ├─ 00-introduction.tex
│  ├─ 01-contexte.tex
│  ├─ 02-analyse.tex
│  ├─ 03-conception.tex
│  ├─ 04-realisation.tex
│  ├─ 05-conclusion.tex
│  └─ annexes.tex
├─ figures/                  ← diagrammes (UML, archi, Gantt)
├─ captures/                 ← captures d'écran de l'app
└─ biblio.bib                ← références
```

---

## 3. Pages liminaires (≈ 8–10 pages)

| Section | Contenu | Pages |
|---|---|---|
| **Page de garde** | Logos, titre du projet, auteur, encadrants, année, jury | 1 |
| **Dédicaces** | Texte personnel (je proposerai un modèle) | 1 |
| **Remerciements** | Encadrants, entreprise, équipe pédagogique | 1 |
| **Résumé / Abstract / ملخص** | 3 versions (FR/EN/AR) + mots-clés | 1–2 |
| **Sommaire** | Auto-généré | 1 |
| **Liste des figures / tableaux** | Auto-générées | 1–2 |
| **Liste des abréviations** | API, JWT, RBAC, GED, LLM, ORM, SPA, REST, UML, MVC… | 1 |

---

## 4. Introduction générale (≈ 2 pages)

- Mise en contexte : digitalisation de la gestion d'entreprise.
- **Problématique** : éparpillement des outils (documents, RH, tâches) → besoin d'une plateforme unifiée et intelligente.
- Objectifs du projet (3–4 objectifs mesurables).
- Apport de l'IA comme valeur ajoutée.
- Annonce du plan (les 4 chapitres).

---

## 5. CHAPITRE 1 — Contexte général du projet (≈ 10–12 pages)

**Objectif** : poser le décor (entreprise, problème, méthode, planning).

### 1.1 Présentation de l'organisme d'accueil *(← section à compléter par toi)*
- Historique, activité, organigramme, secteur, services.
- *(je laisse la structure prête avec des placeholders)*

### 1.2 Contexte et problématique
Deux dysfonctionnements concrets observés au sein de l'entreprise d'accueil structurent tout le projet :

**Axe A — La gestion documentaire « papier ».** L'entreprise accumule un volume important de
documents physiques (contrats, factures, dossiers RH, rapports). Ces documents restent de
simples papiers non numérisés : la recherche d'un document précis devient longue et pénible,
avec un risque de perte, une absence de traçabilité, aucun classement fiable et aucune
exploitation intelligente du contenu.

**Axe B — Le suivi des tâches collaboratives inter-départements.** Le travail est collaboratif :
un employé démarre une tâche, l'avance jusqu'à un certain niveau, puis doit la **transmettre** à
un autre collaborateur — souvent dans un **autre département** — pour qu'elle soit poursuivie ou
finalisée. Faute d'outil dédié, ce passage de relais se fait de façon informelle (oral, e-mail) :
le contexte et l'état d'avancement se perdent, la responsabilité de chacun n'est plus traçable,
et la direction n'a aucune vision globale de la progression réelle des tâches.

→ Énoncé synthétique de la problématique (voir développement détaillé : `PROBLEMATIQUE.md`).

### 1.3 Objectifs du projet
- Centraliser GED, tâches, RH, pilotage.
- Sécuriser via authentification multi-rôles (RBAC).
- Intégrer une couche IA (analyse documentaire, génération, assistance).
- Livrer une application **desktop** packageable.

### 1.4 Étude de l'existant
- Tableau comparatif de solutions du marché (ex. SharePoint/GED, Trello/tâches, SIRH, etc.) → forces/faiblesses → justification d'une solution unifiée et différenciante (IA + desktop).

### 1.5 Méthodologie de conduite de projet
- Choix d'une approche **agile/itérative et incrémentale**.
- Justification : livraison par phases (MVP d'abord), feedback continu.
- Présentation des **8 phases = itérations** (Setup → Auth → GED → IA → Tâches → RH → Dashboard/IA → Finition/Doc).

### 1.6 Planning prévisionnel et réel
- **Diagramme de Gantt** (figure) sur ~3 mois.

**Figures** : organigramme entreprise (à compléter), schéma problématique, Gantt.
**Tableaux** : comparatif de l'existant, planning des phases.

---

## 6. CHAPITRE 2 — Analyse et spécification des besoins (≈ 14–16 pages)

**Objectif** : formaliser ce que le système doit faire et pour qui.

### 2.1 Identification des acteurs
- 4 acteurs (rôles RBAC) : **Administrateur, Responsable RH, Manager, Employé** + acteur secondaire « Service IA ».
- Tableau acteur → responsabilités.

### 2.2 Besoins fonctionnels (par module)
Recensement structuré des 16 modules réels :
1. **Authentification & gestion des accès** (JWT, RBAC, comptes)
2. **GED** : upload, versions, catégories, tags, permissions fines, recherche, prévisualisation, téléchargement
3. **Analyse documentaire par IA** : résumé, classification, extraction de champs
4. **Génération de contenu IA** (comptes-rendus, descriptions de poste…)
5. **Tâches & Projets** : Kanban drag-and-drop, priorités, échéances, commentaires
6. **Soumissions & livrables** : remise de travail, revue, transferts de tâche
7. **Modèles de projet** (templates de tâches)
8. **RH — Employés & départements**
9. **RH — Contrats** (CDI/CDD/Stage…) + alertes d'expiration
10. **RH — Congés** (workflow validation EN_ATTENTE→APPROUVÉ/REFUSÉ)
11. **RH — Présence / pointage**
12. **Dashboards** spécifiques par rôle + **Analytics** (graphiques)
13. **Messagerie temps réel** (conversations directes/groupes, pièces jointes)
14. **Assistant IA contextuel (chatbot)** branché sur les données utilisateur
15. **Réunions & Calendrier** + rappels automatiques (cron)
16. **Notifications**, **Supervision** (rattachement d'équipe), **Bien-être**, **Rapports/Export PDF**, **Organigramme**

### 2.3 Besoins non fonctionnels
- Sécurité (hachage bcrypt, JWT, contrôle d'accès double couche).
- Performance (cache requêtes TanStack Query, indexation BDD).
- Ergonomie / UX (design system Tailwind, responsive).
- Maintenabilité (TypeScript, architecture modulaire, monorepo).
- Portabilité (application desktop Windows packageable).
- Évolutivité de l'IA (couche d'abstraction multi-fournisseurs).

### 2.4 Diagrammes de cas d'utilisation (UML)
- 1 diagramme **global**.
- Diagrammes **par acteur** (Admin, RH, Manager, Employé).
- 2–3 **descriptions textuelles** détaillées de cas d'usage clés (ex. « Analyser un document », « Demander un congé », « Affecter une tâche »).

**Figures** : 5 diagrammes de cas d'utilisation.
**Tableaux** : acteurs/rôles, matrice des permissions RBAC (rôle × fonctionnalité), tableau besoins non fonctionnels.

---

## 7. CHAPITRE 3 — Conception (≈ 18–20 pages) — *cœur académique*

**Objectif** : montrer la rigueur de conception (architecture + UML + données).

### 3.1 Architecture globale
- **Architecture 3-tiers** : Présentation (Electron+React) / Logique métier (API Express) / Données (PostgreSQL).
- Schéma d'architecture détaillé (figure).
- Justification du **monorepo** (apps/desktop, apps/web, apps/api, packages/shared).
- Style **API REST**, communication HTTP/axios.

### 3.2 Architecture de la couche IA (point différenciant)
- Patron **Strategy** : interface `AIProvider` (`analyzeDocument()`, `generate()`).
- 4 implémentations interchangeables : **Gemini, Ollama, OpenAI, Groq** — sélection par variable d'environnement `AI_PROVIDER`.
- Schéma UML de la couche IA + explication du découplage.
- Pipeline d'analyse : extraction de texte (pdf-parse) → prompt → LLM → parsing JSON → persistance `AiAnalysis`.

### 3.3 Conception détaillée (UML dynamique)
- **Diagrammes de séquence** :
  - Authentification (login → JWT → accès protégé).
  - Upload + analyse IA d'un document (asynchrone, fire-and-forget).
  - Envoi d'un message de chat temps réel + notification.
  - Échange avec le chatbot contextuel.
- **Diagrammes d'activité** :
  - Workflow de validation d'une demande de congé.
  - Cycle de vie d'une tâche dans le Kanban (TODO→IN_PROGRESS→REVIEW→DONE).

### 3.4 Conception de la base de données
- **Diagramme de classes** (modèle objet, dérivé du schéma Prisma — 32 entités, regroupées par domaine).
- **Modèle physique de données** (tables, clés, relations).
- Description des principales entités par domaine : RBAC, GED, RH, Tâches/Projets, Communication, IA.
- Choix de l'**ORM Prisma** + justification PostgreSQL.

### 3.5 Conception de la sécurité
- Schéma du flux JWT.
- Mécanisme RBAC : middleware `authGuard` + contrôle de rôle, reflété côté UI.
- Hachage bcrypt (salt rounds), variables sensibles en `.env`.

**Figures** : archi 3-tiers, archi couche IA, diagramme de classes (par domaine, 2–3 planches), MPD, 4 diagrammes de séquence, 2 diagrammes d'activité, flux JWT.
**Tableaux** : description des entités principales, mapping enum (statuts).

---

## 8. CHAPITRE 4 — Réalisation et mise en œuvre (≈ 20–24 pages) — *avec captures*

**Objectif** : prouver la réalisation concrète, illustrée.

### 4.1 Environnement et outils de développement
- **Tableau de l'environnement** : OS, Node.js, VS Code, Git/GitHub, Neon (PostgreSQL cloud), Postman.
- Gestion de version (Git, branches, GitHub).

### 4.2 Technologies utilisées (justifiées)
Tableau récapitulatif **réel** avec versions :
- Frontend : React 18.3, TypeScript 5.7, Vite 6, Tailwind CSS 4, TanStack Query 5, React Router 7, Recharts 3, dnd-kit, react-markdown, jsPDF, lucide-react.
- Desktop : Electron (+ electron-builder).
- Backend : Node.js, Express 4.21, Prisma 6.2, JWT, bcrypt 6, Multer, node-cron, Zod.
- IA : SDK `@google/genai`, SDK `openai` (Groq/OpenAI), Ollama, pdf-parse.
- Tests : Vitest, Supertest.

### 4.3 Présentation des modules réalisés (captures annotées)
Pour **chaque module clé** : 1–2 captures + description fonctionnelle + extrait de code significatif. Modules à illustrer (voir « shot list » §11) :
- Authentification (login multi-rôles).
- Tableaux de bord (les 4 variantes par rôle).
- GED + **panneau d'analyse IA**.
- Tâches : Kanban drag-and-drop.
- RH : congés (workflow), contrats, présence.
- Analytics (graphiques recharts).
- Messagerie temps réel.
- **Chatbot IA contextuel**.
- Calendrier / réunions.
- Organigramme, Supervision, Bien-être, Rapports/Export.

### 4.4 Focus sur l'implémentation de l'IA
- Extraits de code de la couche `AIProvider` et d'un provider (ex. Groq).
- Exemple réel d'analyse : document → résumé + catégorie + champs extraits (capture).
- Génération de contenu et chatbot contextuel (construction du contexte métier).

### 4.5 Sécurité implémentée
- Extrait middleware d'auth + contrôle de rôle.
- Exemple de réponse 401/403.

### 4.6 Tests et validation
- Stratégie de tests (unitaires/intégration API avec Vitest + Supertest).
- Exemple de test (auth, documents).
- Tableau de jeux d'essai (scénarios testés / résultats attendus).

### 4.7 Déploiement / packaging
- Build et **packaging .exe** (electron-builder).
- Configuration multi-environnements (`.env`).

**Figures/captures** : ~15–20 captures d'écran annotées, extraits de code, diagramme de déploiement.
**Tableaux** : environnement, technologies+versions, jeux de tests.

---

## 9. Conclusion générale et perspectives (≈ 2–3 pages)

- Bilan : objectifs atteints (récapitulatif vs §1.3).
- **Apports du stage** : techniques (full-stack TS, IA, architecture) et personnels (gestion de projet, autonomie).
- **Difficultés rencontrées** et solutions (ex. intégration IA, ESM/CJS, migrations).
- **Perspectives d'évolution** : OCR documents scannés, application mobile, notifications push temps réel (WebSocket), RAG sur la GED, multi-langue, déploiement cloud.

---

## 10. Back matter

- **Bibliographie / Webographie** (`biblio.bib`) : docs officielles React, Express, Prisma, PostgreSQL, JWT, articles sur les LLM, UML.
- **Annexes** : extraits de code complémentaires, schéma BDD complet, comptes de démonstration, guide d'installation.

---

## 11. Shot list — captures d'écran à réaliser

> À capturer en **pleine fenêtre, données de démo réalistes** (connecté avec les comptes seed). Enregistrer dans `rapport/captures/` avec les noms indiqués.

| # | Fichier | Écran | À annoter |
|---|---|---|---|
| 1 | `login.png` | Page de connexion | Champs + comptes démo |
| 2 | `dashboard-admin.png` | Dashboard Admin | KPIs, activité récente |
| 3 | `dashboard-rh.png` | Dashboard RH | Présences, congés à valider |
| 4 | `dashboard-manager.png` | Dashboard Manager | Avancement projets, charge équipe |
| 5 | `dashboard-employe.png` | Dashboard Employé | Mes tâches, solde congés |
| 6 | `ged-liste.png` | GED — liste documents | Filtres, catégories |
| 7 | `ged-analyse-ia.png` | Panneau Analyse IA | Résumé, catégorie, champs, % confiance |
| 8 | `taches-kanban.png` | Kanban | Colonnes, carte en drag |
| 9 | `tache-detail.png` | Détail tâche | Commentaires, assignation |
| 10 | `rh-conges.png` | Congés | Workflow validation |
| 11 | `rh-contrats.png` | Contrats | Alertes expiration |
| 12 | `rh-presence.png` | Présence | Pointage du jour |
| 13 | `analytics.png` | Analytics | Graphiques recharts |
| 14 | `chat.png` | Messagerie | Conversation + pièce jointe |
| 15 | `chatbot.png` | Assistant IA | Réponse contextuelle markdown |
| 16 | `calendrier.png` | Calendrier/réunions | Événement |
| 17 | `organigramme.png` | Organigramme | Hiérarchie |
| 18 | `generation-ia.png` | Génération de contenu | Résultat rendu |
| 19 | `users-admin.png` | Gestion utilisateurs | Rôles |
| 20 | `rapports-export.png` | Export PDF | Bouton + aperçu |

---

## 12. Figures techniques à générer (par mes soins, en Mermaid/PlantUML → image)

| # | Figure | Type | Chapitre |
|---|---|---|---|
| F1 | Diagramme de Gantt | Planning | 1 |
| F2 | Cas d'utilisation global | UML | 2 |
| F3–F6 | Cas d'utilisation par acteur (×4) | UML | 2 |
| F7 | Architecture 3-tiers | Schéma | 3 |
| F8 | Architecture couche IA (Strategy) | UML/Schéma | 3 |
| F9 | Pipeline d'analyse documentaire | Flux | 3 |
| F10 | Séquence — Authentification | UML | 3 |
| F11 | Séquence — Upload + analyse IA | UML | 3 |
| F12 | Séquence — Message chat + notification | UML | 3 |
| F13 | Séquence — Chatbot contextuel | UML | 3 |
| F14 | Activité — Validation congé | UML | 3 |
| F15 | Activité — Cycle de vie tâche (Kanban) | UML | 3 |
| F16–F18 | Diagramme de classes (par domaine) | UML | 3 |
| F19 | Modèle physique de données | BDD | 3 |
| F20 | Flux d'authentification JWT | Schéma | 3 |
| F21 | Diagramme de déploiement | UML | 4 |

---

## 13. Ordre de production proposé (après validation de ce plan)

1. **Squelette LaTeX** (`main.tex`, `preamble.tex`, charte visuelle) + page de garde.
2. **Figures techniques** (F1–F21) en Mermaid/PlantUML.
3. Rédaction **Chapitres 1 → 4** (je rédige le contenu réel, tu insères les captures).
4. Pages liminaires (résumés, remerciements) + conclusion + biblio + annexes.
5. Compilation PDF + relecture/mise en forme finale.

---

### Questions ouvertes pour toi (non bloquantes — on peut avancer sans)
- Résumé en **arabe** souhaité, ou seulement FR + EN ?
- Méthodologie : je pars sur **agile/itératif (cycle en V allégé / incrémental)** — OK ?
- Souhaites-tu une **section dédiée tests** approfondie, ou intégrée au chapitre 4 ?
