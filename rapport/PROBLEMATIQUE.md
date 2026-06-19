# Problématique développée

> Texte de référence (français) destiné à l'**Introduction générale** et au **Chapitre 1**.
> Auteur : **Asmae Zouggari** — Stage de fin d'études (durée : 3 mois).

---

## Contexte

À l'ère de la transformation numérique, la performance d'une organisation repose de plus en
plus sur sa capacité à maîtriser deux ressources stratégiques : **l'information** qu'elle produit
et **la circulation du travail** entre ses collaborateurs. Or, de nombreuses entreprises continuent
de fonctionner avec des pratiques traditionnelles — documents papier, suivi informel des tâches —
qui freinent leur efficacité et fragilisent la traçabilité de leurs activités.

C'est précisément ce constat qui a motivé le présent projet de fin d'études, réalisé au cours d'un
stage de trois mois au sein de l'entreprise d'accueil. Deux difficultés majeures, observées
directement sur le terrain, sont à l'origine du besoin exprimé.

---

## Première difficulté : une gestion documentaire entièrement « papier »

L'entreprise produit et reçoit quotidiennement un grand nombre de documents : contrats de travail,
factures fournisseurs, dossiers du personnel, rapports d'activité, courriers administratifs. Dans
la situation actuelle, ces documents existent essentiellement sous **forme papier**, classés dans
des dossiers physiques.

Cette organisation engendre plusieurs problèmes concrets :

- **Recherche lente et pénible** : retrouver un document précis suppose de parcourir manuellement
  des classeurs, ce qui consomme un temps considérable et perturbe le travail quotidien.
- **Risque de perte et de détérioration** : un document papier égaré, abîmé ou mal classé est
  difficilement récupérable, sans aucune copie de sécurité.
- **Absence de traçabilité** : il est impossible de savoir précisément qui a consulté, modifié ou
  ajouté un document, ni de disposer d'un historique fiable des versions.
- **Aucune valorisation du contenu** : l'information contenue dans ces documents reste « dormante ».
  Aucun classement automatique, aucun résumé, aucune extraction des données clés (montant d'une
  facture, date d'un contrat, etc.) n'est possible.
- **Accès restreint** : la consultation exige une présence physique ; le partage entre services
  est lent et peu sécurisé.

En résumé, l'absence d'un système de **gestion électronique des documents (GED)** prive
l'entreprise d'une information rapidement accessible, sécurisée et exploitable.

---

## Seconde difficulté : un suivi des tâches collaboratives non structuré

Le second problème concerne l'**organisation du travail collaboratif**. Dans le fonctionnement
observé, une tâche n'est presque jamais réalisée par une seule personne du début à la fin. Un
employé **démarre** une tâche, la fait progresser jusqu'à un certain stade, puis doit la
**transmettre** à un autre collaborateur — fréquemment rattaché à **un autre département** — pour
qu'elle soit poursuivie, complétée ou validée.

Ce passage de relais s'effectue aujourd'hui de manière **informelle** : verbalement, par e-mail ou
par message, sans outil dédié. Il en résulte de nombreux dysfonctionnements :

- **Perte de contexte lors du transfert** : le collaborateur qui reprend la tâche ne dispose pas
  d'un état clair de ce qui a déjà été fait, ni des consignes associées.
- **Absence de traçabilité des responsabilités** : on ne sait plus avec certitude qui a réalisé
  quelle partie, ni à quel moment la tâche a changé de main.
- **Cloisonnement entre départements** : les transferts inter-services ne sont encadrés par aucun
  processus, ce qui crée des retards, des oublis et des goulots d'étranglement.
- **Manque de visibilité globale** : la hiérarchie (managers, direction) n'a aucune vue d'ensemble
  sur l'avancement réel des tâches et sur la charge de chaque collaborateur.
- **Validation non formalisée** : il n'existe pas de mécanisme clair de soumission, de revue et
  d'approbation du travail livré.

L'entreprise a donc besoin d'un système capable de **structurer le cycle de vie d'une tâche**, de
**formaliser son transfert** d'un collaborateur à un autre — y compris entre départements — et
d'assurer un **suivi transparent** de l'avancement et des responsabilités.

---

## Problématique

Ces deux constats peuvent être réunis dans une problématique centrale :

> **Comment concevoir et réaliser une plateforme unifiée, sécurisée et intelligente qui permette,
> d'une part, de dématérialiser et d'exploiter efficacement les documents de l'entreprise, et,
> d'autre part, de structurer le travail collaboratif en assurant la traçabilité du transfert des
> tâches entre collaborateurs et entre départements ?**

Cette problématique soulève plusieurs questions sous-jacentes :

1. Comment **centraliser et numériser** les documents tout en rendant leur recherche immédiate et
   en exploitant automatiquement leur contenu (classement, résumé, extraction de données) ?
2. Comment **modéliser et suivre le cycle de vie d'une tâche** (de sa création à sa clôture) en
   intégrant un mécanisme fiable de **transfert** et de **revue** entre acteurs ?
3. Comment garantir, à travers une **gestion fine des rôles et des droits**, que chaque acteur
   (administrateur, RH, manager, employé) n'accède qu'aux fonctionnalités et informations qui le
   concernent ?
4. Comment apporter une **valeur ajoutée par l'intelligence artificielle** sans dépendre d'un
   fournisseur unique ni d'une connexion permanente ?

---

## Réponse apportée par le projet

Pour répondre à cette problématique, le projet propose une **application desktop de gestion
d'entreprise** centralisant l'ensemble des activités, articulée autour de réponses ciblées :

| Problème identifié | Réponse apportée par l'application |
|---|---|
| Documents papier difficiles à rechercher | Module **GED** : numérisation, classement par catégories/tags, recherche instantanée, versions, permissions |
| Contenu documentaire non exploité | **Analyse documentaire par IA** : résumé automatique, classification, extraction des champs clés |
| Transfert de tâches informel et non tracé | Module **Tâches** avec **transfert de tâche** (`TaskTransfer`), assignation inter-départements, commentaires |
| Travail livré non formalisé | **Soumissions et revues** : remise du travail, validation/approbation, suivi de progression |
| Manque de visibilité sur l'avancement | **Kanban** + **tableaux de bord** et **analytics** par rôle |
| Accès non maîtrisé | **Authentification JWT + RBAC** à 4 rôles (Administrateur, RH, Manager, Employé) |
| Dépendance à un service IA externe | **Couche d'abstraction IA** multi-fournisseurs (Gemini, Ollama local, OpenAI, Groq) |

Ainsi, la solution développée ne se limite pas à informatiser l'existant : elle **réorganise et
fiabilise** les deux processus défaillants — la gestion documentaire et la circulation des
tâches — tout en y ajoutant une dimension d'**intelligence artificielle** qui constitue la
principale valeur différenciante du projet.
