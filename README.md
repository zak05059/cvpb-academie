# CVPB Académie — Application de gestion des formations

Application web installable (PWA), branchée sur **CVPB Manager** (même projet Firebase `cvpb-gestion-001`).

## Ce qui vient de CVPB Manager (rien à ressaisir)
| Donnée | Collection CVPB Manager | Utilisation dans l'Académie |
|---|---|---|
| Liste des étudiants | `etudiants` | **Seul un étudiant « Actif » de cette liste peut être inscrit à l'Académie et se connecter.** S'il passe « Inactif » ou est supprimé, l'accès est coupé immédiatement. |
| Comptes du personnel | `users` (rôle + rolesSup) | Le rôle CVPB Manager donne l'espace Académie (voir tableau ci-dessous). |
| Paiements | `encaissements` | Lecture seule : T-shirt, cotisations, reste à payer de chaque étudiant. |

L'Académie écrit uniquement dans ses propres collections, toutes préfixées `aca_` : elle ne modifie jamais les données de CVPB Manager.

## Rôles
| Rôle CVPB Manager | Espace Académie |
|---|---|
| Présidence (e-mail du Président) | Président — tout |
| vicepresident | Vice-président — tout en lecture |
| secretaire | Secrétaire général — apprenants, calendrier, annonces ; pas de finances |
| formation | Responsable Formation |
| accompagnement | Responsable Suivi & Accompagnement |
| pedagogie | Formateur — appel et notes de SES formations |
| encaissement | Responsable des encaissements — situation financière, relances |
| caisse / tresorerie | Responsable de la caisse — situation financière (lecture) |
| tuteur, délégué, membre… | Pas d'accès |

## Inscrire un étudiant à l'Académie
Apprenants → **Inscrire un étudiant** → choisir l'étudiant dans la liste CVPB Manager → saisir son e-mail UVCI → cocher ses formations.
Un étudiant absent de la liste (ou « Inactif ») ne peut ni être inscrit ni se connecter : c'est vérifié par l'application **et** par les règles du serveur.

## Mise en ligne (depuis le téléphone)
1. **Règles Firestore** : Firebase → Firestore → Règles. Collez le contenu de `firestore.rules` **juste avant les deux dernières `}`** du fichier existant (ne remplacez rien), puis **Publier**. Ajoutez le même bloc à la fin de `regles-firestore.txt` de CVPB Manager pour ne pas le perdre à la prochaine mise à jour.
2. **config.js** : collez la configuration Firebase de CVPB Manager (celle de son `firebase-config.js`).
3. **GitHub** : nouveau dépôt `cvpb-academie` → téléverser tous les fichiers → Settings → Pages → main / racine.
   Le domaine `zak05059.github.io` est déjà autorisé dans Firebase (utilisé par CVPB Manager).
4. Ouvrir `https://zak05059.github.io/cvpb-academie/`, se connecter avec le compte du Président.
5. **Paramètres** : vérifier T-shirt, cotisation, premier mois (M1) et dernier mois — identiques à CVPB Manager.
6. **Formations** → créer le catalogue Académie et affecter les formateurs (comptes « pedagogie »).
7. **Apprenants** → inscrire les étudiants.

## Règles de gestion
- Assiduité = (Présences + Retards) ÷ (Présences + Retards + Absences non justifiées). Seuil d'alerte : 75 % (paramétrable).
- Moyenne par formation = moyenne pondérée des exercices ramenés sur 20.
- Paiements calculés comme CVPB Manager : l'inscription paie d'abord le T-shirt, le reste va aux cotisations ; les cotisations sont affectées au plus ancien mois non soldé ; les encaissements annulés sont ignorés.
- L'étudiant reçoit une notification pour chaque paiement enregistré dans CVPB Manager, chaque note, absence/retard, séance, sanction et annonce.

## Version 18 : design « Flow » (novembre 2026)
- Nouveaux fichiers : `academie.css` (tout le design). `nuit.css` et `nuit.js` ne servent plus : vous pouvez les supprimer du dépôt.
- Avatars : chaque utilisateur choisit le sien dans **Mon profil**. Ils sont enregistrés dans la collection `aca_profils` : ajoutez la règle `aca_profils` (déjà incluse dans `firestore.rules` et dans le fichier complet des règles de CVPB Manager).
- Visite guidée : bouton « ? » en haut de l'écran. « Voir comme… » : Mon profil, pour le Président.

## Version 27 : séances en ligne / présentiel (décembre 2026)
- Les **cours en ligne sont retirés**. `aca_lecons` et `aca_avancement` restent en lecture seule (personnel) 1 à 2 mois, puis le Président peut les supprimer. Les certificats déjà délivrés sont conservés.
- **Séances** : chaque séance est « En ligne (Meet) » ou « Présentiel » (lieu et salle). Le lien Meet est dans `aca_seances_liens` : lisible seulement par le personnel et les apprenants inscrits ; affiché à l'apprenant le jour de la séance.
- **Présences validées** : après l'appel, la séance est « À valider » ; le Président (ou un valideur désigné dans Paramètres) valide. Seules les séances validées comptent dans l'assiduité (les anciennes séances comptent comme avant).
- **Certificat** : assiduité minimale (Paramètres, **à définir** : vide = personne éligible) + moyenne minimale. Délivrance manuelle (Président, Resp. Formation, Resp. Suivi).
- Nouvelle page apprenant « Mes séances » ; accueil avec scène 3D, carrousel et photos (dossier `img/`, remplaçables).
- Règles Firestore : remplacer le fichier complet `firestore.rules`.

## Version 28
- Thème nuit par défaut pour tout le monde (nouvelle clé de mémorisation : chacun repart en nuit ; le mode clair reste disponible dans Menu).
- Nouvel accueil (scène 3D + carrousel de navigation + boutons animés) pour toutes les vues : Président, responsables, formateurs, apprenants.
- Aucun changement de données ni de règles Firebase par rapport à la v27.

## Version 29
- Photos retirées de l'application (accueil, bandeau certificat) : l'interface reste sobre et structurée. Le dossier `img/` n'est plus nécessaire.

## Version 30 · chargement plus fluide
- Données : toutes les requêtes Firebase indépendantes partent en même temps (avant : une vingtaine à la suite).
- Écran d'accueil : attente minimale ramenée de 1,7 s à 0,9 s.
- Polices : plus de blocage de l'affichage ; préchargement du code Firebase.
- Service worker : app.js et academie.css (adresses versionnées) sont servis depuis le cache, sans retéléchargement.


## Version 31 · style « jeune informaticien »
- Police des titres, chiffres et étiquettes : JetBrains Mono (Onest reste pour les textes courants).
- Accueil de tous les rôles : invite de commande (`$ bonjour_prénom`) et carrousel qui défile seul (la prise de la souris ou du doigt le met en pause).
- « Votre espace » : cartes à faire glisser au doigt.
- Bouton + de la barre du bas : carré arrondi.
- Animations coupées si l'appareil demande moins de mouvement. Aucun changement des règles Firestore.
