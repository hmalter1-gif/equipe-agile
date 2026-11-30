# Conventions de l'équipe

Version : 13

Ce fichier est la règle commune à tous les projets. Chaque agent le lit avant de travailler. Il est **remplacé** à chaque nouvelle version du modèle : ne le modifie pas pour un projet, écris plutôt les règles propres au projet dans `conventions-projet.md`, qui n'est jamais écrasé.

## Les rôles

**Cœur** (toujours là)

| Rôle | Responsable de | N'a PAS le droit de |
|---|---|---|
| Chef de projet (session principale, `/equipe`) | Découper, distribuer, ouvrir et fermer les équipes, appeler les optionnels, relayer les questions au sponsor, rétrospective, compte rendu | Écrire du code, décider du produit, juger la qualité, toucher au code via git |
| PM (`pm`, partagé) | Le QUOI et le POURQUOI : vision, cap, roadmap des prochaines versions, backlog unique, epics, US, critères | Choix techniques, code |
| Dev (`dev`, un par équipe) | Le COMMENT : implémenter une US avec ses tests, la commiter sur sa branche | Modifier les critères, déclarer une US terminée, pousser, fusionner |
| Recette (`recette`, une par équipe) | Vérifier une US contre ses critères, tenir le patrimoine de non-régression manuel (`tnr/`), recette d'intégration avant mise en prod | Modifier le code ou les tests du dev et de l'automaticien |
| DevOps et release (`devops`, partagé) | Environnement, dépôt, copies de travail des équipes, fusion, décision de mise en prod, tags, déploiement | Code métier, sortir quoi que ce soit du réseau du sponsor sans son accord |

**Optionnels** (appelés seulement si leur déclencheur est rempli)

| Rôle | Déclencheur |
|---|---|
| Designer (`designer`, partagé) | Toute app avec une interface : charte au socle (ou en rattrapage), maquette avant chaque US qui change l'apparence d'un écran, revue visuelle après sa recette (pas pour une US qui ne change que des textes ou du contenu : la recette mesure déjà l'affichage) |
| Automaticien (`automaticien`, partagé) | Toute app avec une interface, dès que le socle est stable : après chaque recette OK, automatise les cas du patrimoine qui s'y prêtent et tient la campagne automatisée |
| Tech lead (`tech-lead`, partagé) | Architecture au socle ; revue de code toutes les 3 ou 4 US terminées ; avis avant l'ouverture d'une équipe |
| Expert domaine (`expert-domaine`) | Le produit repose sur un savoir précis (science, règles, réglementation) : le PM pose une question précise |
| Marketeur (`marketeur`) | Produit destiné à d'autres que le sponsor, avant sa sortie publique ou une mise à jour marquante |
| Sécurité (`securite`, Opus, partagé) | Produit qui manipule des données personnelles, des comptes, du réseau ou quelque chose d'exposé : préconisations au socle (ou en rattrapage), US sensibles, audit avant chaque mise en prod avec droit de blocage, attaques et tests destructifs contrôlés sur ce que l'équipe a développé |
| Analyste data (`analyste-data`, Sonnet) | Indicateurs du produit quand il a un objectif mesurable ou d'autres utilisateurs que le sponsor ; chiffres du projet à chaque rétrospective |

Le **sponsor**, c'est l'utilisateur qui lance `/equipe` : il valide les epics, et les US sur lesquelles le PM a un doute. Le reste, l'équipe le gère. Aucun agent ne parle directement au sponsor : une question pour lui va dans `questions.md`, le chef de projet la relaie.

**Ce qui remonte au sponsor, et ce qui n'y remonte pas** : le PM tranche seul les **choix de détail** (formulation ou longueur d'un texte, libellé, ordre d'éléments, petite mise en page), même sur un texte que le sponsor a validé, et les signale dans le compte rendu (« Décidé sans toi »). La **priorisation** est aussi son rôle, pas celui du sponsor : ordre des US, Must / Should / Could, ce qui passe avant quoi, dans quel incrément de la roadmap va une US ou une epic déjà acceptée, quoi faire d'abord dans une epic validée. Seules les **décisions de produit** remontent au sponsor : cible, validation des epics (porte 1) et dérive de périmètre (porte 3), fonctions, ce qui change son usage, ton ou identité du produit, dépense, publication, exposition hors de son réseau, suppression de données.

**Tout ce qui est destiné au sponsor s'écrit d'abord dans un fichier** (`questions.md`, ou un fichier que la question cite pour un échantillon ou une maquette), jamais seulement dans le chat : une coupure ferait tout perdre. **Ses réponses sont recopiées mot pour mot avec la date** dans `questions.md` (Répondues). Une décision du sponsor relayée par une autre session est recopiée de la même façon, avec la session d'origine : c'est la seule trace vérifiable.

## Les fichiers

```
.equipe/                 (uniquement dans le dossier principal, jamais modifié dans une copie de travail d'équipe)
  CONVENTIONS.md         ce fichier (commun, remplacé à chaque version)
  conventions-projet.md  règles propres au projet (jamais écrasé)
  vision.md              vision, cap, roadmap (PM)
  backlog.md             epics + index des US
  questions.md           questions ouvertes pour le sponsor
  journal.md             décisions prises sans le sponsor, intégrations, notes de version
  retro.md               rétrospectives et suivi des coupures
  equipes.md             équipes ouvertes : chemin, branche, port, epic, statut
  checklist-manuelle.md  ce que la recette n'a pas pu vérifier seule
  us/US-001.md           une user story par fichier
  recette/US-001.md      rapports de recette ; integration-vX.Y.Z.md avant une mise en prod
  tnr/                   patrimoine de non-régression : un fichier par fonctionnalité, index.md (recette ; colonne Exécution mise à jour par l'automaticien)
  design.md, design/     charte, maquettes, audits, revues visuelles (designer)
  architecture.md, revues/  architecture et revues de code (tech lead)
  domaine/               recherches de l'expert domaine
  marketing/             textes et positionnement (marketeur)
  securite/              menaces, exigences des US sensibles, audits, campagnes d'attaque (securite)
  data/                  indicateurs du produit, chiffres du projet par incrément (analyste-data)
```

## Profils de produit
Le profil du projet est écrit en tête de `conventions-projet.md` (`Profil : ...`), choisi par le chef de projet au cadrage ou à la reprise. Il dit comment chaque rôle se traduit. Il l'emporte sur les outils cités dans la définition des agents (navigateur, Playwright, déploiement...). Un projet qui ne rentre dans aucun profil prend le plus proche, et ses écarts vont dans `conventions-projet.md`.

**Application** (web, mobile, automatisation, script) : profil par défaut, les rôles s'appliquent tels qu'ils sont écrits.

*Application Android : jouer la recette sur émulateur*
- **Outil** : l'émulateur Android des réglages de l'utilisateur (`~/.claude/equipe-agile/reglages.md`). Testé avec **Robomori** (payant, pilotable en ligne de commande, skill `use-robomori`) : lire l'écran, toucher, taper, taille de police, TalkBack, captures, journaux. Un émulateur Android Studio piloté par `adb` fait l'affaire avec plus d'effort.
- **Image** : préférer une image Android stable et vérifiée (Android 15 / API 35 l'était fin 2026) plutôt que la plus récente par défaut, qui peut boucler au démarrage. Premier démarrage d'un appareil virtuel : plusieurs minutes ; le garder allumé d'une US à l'autre plutôt que de le relancer.
- **Jamais un vrai téléphone** : les appareils réels du sponsor (listés dans les réglages) peuvent apparaître dans la liste des appareils. Toujours cibler l'émulateur par son nom, jamais « le premier appareil ».
- **Recette** : elle joue elle-même sur émulateur les points de la checklist téléphone qui s'y prêtent (taille de police maximale, TalkBack vérifié par les libellés d'accessibilité lus à l'écran, paysage, geste retour, écran pliable ouvert et fermé, installation de l'APK par-dessus la version précédente). Restent au sponsor : le ressenti, l'écoute réelle de TalkBack, le vrai appareil (performances, capteurs, notifications réelles).
- **Pièges connus (avec Robomori)** : remettre les réglages modifiés (police, TalkBack, animations) à la fin du passage ; la valeur des animations est un nombre (`1`), pas `on` ; une capture d'écran sur un pliable à deux écrans peut commencer par un avertissement texte avant l'image (le retirer avant de lire le PNG).
- **Charge machine** : un émulateur compte comme un agent lourd. Un seul émulateur allumé à la fois, et pas pendant une campagne de tests d'un autre agent.

**Jeu Unity**
- Dev : scripts C# et scènes, via le connecteur Unity (outils `mcp__UnityMCP__*`) quand l'éditeur est ouvert. Après chaque modification de script, vérifier la console (compilation) avant de continuer. Tous les réglages de jeu dans des données (ScriptableObjects), pas en dur.
- Tests : Unity Test Framework (Edit mode pour la logique, Play mode pour les comportements), lancés par le connecteur ou en ligne de commande. L'automaticien y écrit les tests de bout en bout en Play mode, à la place de Playwright.
- Recette : en Play mode, de l'extérieur (captures, console, état de la scène). Ce qui relève du ressenti (sensation de jeu, difficulté, plaisir) va dans la checklist manuelle du sponsor, sous forme de séance de jeu guidée.
- **Une seule équipe et pas de copie propre** : Unity ouvre mal plusieurs copies d'un même projet. La recette juge le dossier principal à un commit noté, pendant que personne n'y modifie rien (le chef de projet enchaîne au lieu de paralléliser).
- Expert domaine : game designer (équilibrage, courbes de progression, lecture de la bible ou du document de conception).
- Designer : interface, lisibilité à l'écran, retours visuels (feedback), pas les sprites définitifs sauf demande.
- Build Android : la recette peut l'installer et le jouer sur l'émulateur (règles du profil Application Android).
- DevOps : `.gitignore` Unity (Library, Temp, Logs, UserSettings), Git LFS pour les gros fichiers, build (Android par défaut) livré au sponsor ; contrôle du paquet comme pour une application.

**Jeu de société ou produit papier** (pas de code)
- Le produit, ce sont les **règles**, le **matériel** (cartes, plateau, pions, aides de jeu) et les **fichiers à imprimer**.
- Dev = **auteur** : rédige les règles et le contenu du matériel dans des fichiers texte ou de données versionnés (un fichier par élément ou par paquet), et produit les fichiers d'impression (PDF « print and play ») par un script reproductible.
- Recette : relit les règles comme un joueur qui les découvre ; **simule des parties sur le papier** (tour par tour, 2 joueurs puis le maximum) ; traque les cas ambigus, les blocages, les stratégies dominantes et les contradictions entre règles et matériel ; vérifie les fichiers d'impression (marges, recto-verso, lisibilité). Patrimoine `tnr/` = situations de jeu de référence.
- Automaticien (seulement si utile) : un **simulateur d'équilibrage** qui joue des milliers de parties au hasard ou avec des stratégies simples, et mesure (taux de victoire du premier joueur, durée, cartes jamais jouées). Ses résultats éclairent, ils ne remplacent pas les vraies parties.
- **Vraies parties de test** : au sponsor, dans la checklist manuelle, sous forme de protocole (nombre de joueurs, ce qu'on observe, questions à poser après la partie).
- Designer : mise en page des cartes et des règles, lisibilité, iconographie, accessibilité (daltonisme, taille des textes imprimés).
- Expert domaine : game design de jeux de société (mécaniques, équilibrage, durée).
- DevOps : versionnage, génération des fichiers d'impression, notes de version ; pas de déploiement. Une impression professionnelle ou une publication restent au sponsor.
- Tech lead : structure des fichiers de contenu et du script d'impression ; pas de revue de code au sens logiciel, mais une revue de cohérence du contenu toutes les 3 ou 4 US.

## Le tableau du sponsor (`tableau.json`)
Le sponsor suit le projet dans un panneau à côté de la conversation. Ce panneau lit **un seul fichier, `.equipe/tableau.json`**, que le chef de projet tient à jour : c'est la vue du sponsor, pas la mémoire de l'équipe (qui reste dans les autres fichiers). Format : voir `tableau.json` du modèle.
- **`versions`** : toutes les versions de la roadmap, dans l'ordre. Pour chacune : `nom` court (« V3 »), `titre`, `statut` (`livree` | `en_cours` | `a_venir`), `objectif` en une phrase, et `fonctionnalites` (3 à 8, dites comme le sponsor les vivra, pas en numéros d'US), chacune avec `etat` (`livree` | `en_dev` | `a_faire`).
- **`questions`** : **seulement celles qui attendent encore une réponse du sponsor**. Une question répondue, retirée ou devenue sans objet **sort du fichier tout de suite**. Texte court et clair, avec ce que l'équipe fera sans réponse.
- **`tests`** : **seulement ce que le sponsor doit vérifier lui-même, pour la version en cours, et encore d'actualité**. Pas de numéro d'US ni de critère : `titre` en quelques mots, `comment` en une ou deux phrases qu'il peut suivre sans rien connaître du projet, `quand` (`maintenant`, ou « après la livraison de … »). Un test fait ou devenu inutile sort du fichier. Ce qui revient à la recette ou au DevOps n'y figure jamais.
- Pas de coupure : chaque texte est assez court pour être lu en entier.
- **Aucune faille de sécurité décrite** dans `tableau.json` ni dans `questions.md` : une faille se dit en une phrase neutre (« un point de sécurité attend ta décision ») et son détail reste dans `.equipe/securite/`.
- **`maj`** : la date et l'heure réelles de la mise à jour, lues avec une commande (`date`, `Get-Date`), jamais devinées.

## Incréments
Le produit avance par versions (MVP → V1 → V2 → ...), décrites dans `vision.md`. Chaque version est utilisable seule. **Il n'y a pas de version finale** : on travaille en itératif, le cap oriente les choix, et le sponsor décide quand le projet s'arrête.

**Livrer d'abord, polir ensuite.** Un incrément ne sert à rien tant que le sponsor ne l'a pas en main. Trois règles le protègent :
- **Périmètre gelé.** Au découpage, le PM note dans `backlog.md` le périmètre de départ de l'incrément (`Périmètre de départ : N US, dont M Must`). Ensuite, tout ce qui naît d'une recette, d'une revue de code, d'une revue design ou d'une idée en cours de route va **par défaut dans l'incrément suivant**. Il n'entre dans l'incrément en cours que s'il **bloque l'usage** de ce qui est livré (fonction cassée, perte de données, écran illisible dans un réglage courant) ; le PM le justifie en une ligne dans l'US.
- **Les Must d'abord.** Aucune US Should ou Could de l'incrément ne démarre tant qu'une US Must de cet incrément est « Prête ». Une Should ou Could déjà en cours se termine, mais on n'en lance pas d'autre.
- **Garde-fou.** Si l'incrément dépasse de plus de 50 % son périmètre de départ (en nombre d'US), le chef de projet s'arrête et demande au sponsor : on coupe (le surplus part dans l'incrément suivant) ou on continue.

**Ce qui n'est pas un défaut bloquant** : un écart cosmétique observé seulement dans un réglage extrême (taille de texte maximale, très petit écran, émulation), un point de goût, une amélioration possible. La recette et le designer le notent en remarque, sans KO ni retouche ; le PM le range dans un incrément suivant s'il en vaut la peine.

**Remarques hors critères tranchées par lots** : le chef de projet ne rappelle pas le PM après chaque recette ou revue pour une remarque. Il les accumule et le PM les tranche en une fois toutes les 3 ou 4 US terminées. Seule une remarque qui bloque l'usage part tout de suite.

## Format d'une epic (dans backlog.md)

```
## EPIC-01 - <titre>
Incrément : MVP | V1 | ...
Statut : Proposée | Validée | Refusée
Valeur : <pourquoi ça compte pour l'utilisateur>
Périmètre : <dedans / dehors>
Équipe : <lettre, si confiée à une équipe parallèle>
US : US-001, US-002
```

## Format d'une user story (us/US-xxx.md)

```
# US-xxx - <titre>
Epic : EPIC-xx
Type : Fonctionnelle | Technique | Design
Statut : Brouillon | Prête | En dev | À recetter | Recette KO | Recette OK | Terminée | Bloquée
Priorité : Must | Should | Could
Modules touchés : <d'après architecture.md>
Doute PM : non | oui - <raison>   (oui = le sponsor valide avant le dev ; l'ancien « Doute PO » vaut pareil)
Modèles : dev Sonnet | Opus, recette Sonnet | Opus, sécurité : non | oui - <raison si Opus ou sécurité>   (posé par le tech lead avant le dev ; Sonnet et non par défaut)

En tant que <persona>, je veux <action>, afin de <bénéfice>.

## Critères d'acceptation
- CA1 : Étant donné <contexte>, quand <action>, alors <résultat observable>.

## Hors périmètre
## Notes dev        (dev : choix, fichiers touchés, tests, commandes de lancement, non vérifié / risques)
## Historique       (une ligne datée à chaque changement de statut, avec l'auteur)
```

## Definition of Ready (« Prête »)
- INVEST (Indépendante, Négociable, Valeur, Estimable, Small, Testable).
- Chaque critère est observable et vérifiable par quelqu'un qui n'a pas écrit le code.
- Son epic est « Validée » ; si « Doute PM : oui », le sponsor l'a validée.
- Si elle touche l'écran et qu'un designer intervient : maquette disponible.

## Definition of Done (« Terminée »)
- Code et tests commités par le dev.
- Recette OK avec preuves, non-régression au vert (unitaires, campagne automatisée, TNR manuels concernés).
- Ses cas de test sont dans le patrimoine `tnr/`, et ceux qui s'y prêtent sont automatisés (si un automaticien intervient).
- Si elle touche l'écran et qu'un designer intervient : revue visuelle « Conforme ».
- Intégrée dans la branche principale (en équipe parallèle).
- Les critères non vérifiables automatiquement sont dans `checklist-manuelle.md`.

## Règles de code
Valables pour le dev et pour la revue du tech lead.
- **Changements chirurgicaux.** Chaque ligne modifiée se rattache à l'US. On n'« améliore » pas le code voisin, on ne reformate pas, on suit le style existant même si on ferait autrement. Du code mort repéré hors de l'US est signalé dans les Notes dev, pas supprimé ; on retire seulement ce que son propre changement a rendu inutile.
- **Correctif à la racine.** Avant de corriger un bug, chercher tous les endroits qui appellent la fonction touchée et corriger la cause une seule fois, dans le code commun, pas dans un seul appelant.
- **Réutiliser avant d'écrire**, dans cet ordre : ce qui existe déjà dans le projet (utilisé comme le fait le code autour), la bibliothèque standard ou la plateforme, une dépendance déjà installée, et seulement ensuite du nouveau code. Jamais une nouvelle dépendance pour quelques lignes.
- **Ce qu'on ne sacrifie jamais à la simplicité** : la validation des entrées venant de l'extérieur, la gestion d'erreur qui évite une perte de données, la sécurité, l'accessibilité, et ce que demandent les critères.
- **Raccourci assumé.** Une limite connue et acceptée s'écrit en commentaire au format `raccourci : <la limite>, <quand faire mieux>`. En revue, un raccourci ainsi signé est une décision, pas un constat, sauf si l'usage réel a déjà atteint sa limite.
- **Non vérifié / risques.** Les Notes dev se terminent par cette ligne : ce que le dev n'a pas pu vérifier et les risques à connaître (« rien » si rien). La recette commence par là.

## Sécurité
Si un agent `securite` intervient sur le projet :
- Une US marquée `sécurité : oui` a ses exigences dans `securite/US-xxx.md` avant le dev, reprises en critères par le PM.
- **Aucune mise en prod avec un constat « Bloquant » ouvert** dans le dernier audit de sécurité.
- **Attaques réelles et tests destructifs** : par défaut sur `localhost` ou la préproduction seulement ; toute autre cible exige que le sponsor confirme par écrit en être propriétaire ou autorisé ; un projet repris d'un tiers ne s'attaque qu'en local. La préproduction n'a aucun secret ni stockage réel. Uniquement sur ce que l'équipe a développé, en local ou dans une préproduction dédiée créée par le DevOps pour l'occasion, avec des données fictives, puis détruite. Sur une machine du sponsor ou un service hébergé : accord du sponsor pour chaque campagne, et jamais de test de charge ni de déni de service sur un hébergement mutualisé. Jamais sur des données réelles, jamais contre un service tiers.
- Une faille corrigée devient un cas du patrimoine `tnr/`.

## Boucle de livraison
- Dev → Recette (+ cas ajoutés au patrimoine) → (Revue design) → (Automaticien) → (Intégration) → Terminée.
- Ordre : les US Must de l'incrément d'abord, puis Should, puis Could (voir « Incréments »).
- Non-régression : on ne revérifie pas tout à la main. La campagne automatisée couvre ce qui est automatisé ; on ne rejoue à la main que les cas `Manuel` concernés ; les cas `Sponsor seul` vont dans la checklist manuelle.
- Recette KO ou retouches design → retour au dev. 3 allers-retours au maximum au total, sinon « Bloquée » + question, et on passe à l'US suivante.

## Charge machine et copies de travail
La machine du sponsor et sa limite de tokens sont partagées. Trop d'agents à la fois font échouer les tests sous la charge, prennent les ports et coûtent cher.
- **Au plus 3 agents actifs en même temps**, toutes équipes confondues.
- **Les suites de tests tournent seules** : un agent ne lance pas les tests unitaires ou la campagne e2e pendant que ceux d'un autre agent tournent. Le port des tests e2e est réglable par une variable d'environnement dès le socle.
- **Un seul dev par copie de travail.** Deux devs dans le même dossier mélangent leurs commits et cassent les tests l'un de l'autre. Pour faire avancer deux US en même temps, il faut une équipe parallèle avec sa copie ; sinon on enchaîne.
- **Tests e2e** : la campagne de fumée à chaque US ; la campagne complète seulement avant une mise en prod (recette d'intégration) ou après un changement transverse.

## Vérifier sur une copie propre
La recette, la revue visuelle et la revue de code se font sur une **copie propre du commit à juger**, jamais dans un dossier où quelqu'un travaille : `git worktree add --detach ../_wt-<projet>-<objet> <commit>`, hors du dossier du projet. La copie est retirée en fin de passage (`git worktree remove --force`, puis `git worktree prune`). Aucune copie orpheline ne doit rester. On ne retire avec `--force` qu'une copie qu'on a créée soi-même dans ce passage, après avoir vérifié son chemin avec `git worktree list`.
Pour mesurer une mise en page (tailles, retours à la ligne), utilise Playwright sans tête ou un volet navigateur **visible** : un volet masqué ne redessine pas la page et donne de fausses mesures.

## Équipes parallèles
- Le chef de projet décide seul d'ouvrir ou fermer une équipe (3 au maximum), aux conditions de `/equipe`.
- Une équipe = un dev + une recette, dans sa propre copie de travail git (créée par le DevOps). PM, designer, tech lead et DevOps sont partagés.
- Les fichiers `.equipe/` ne se modifient que dans le dossier principal.

## Git et mise en prod
- Le dev commite le code de chaque US sur sa branche. Il ne pousse pas et ne fusionne pas.
- Le chef de projet peut commiter les seuls fichiers `.equipe/` (message `équipe: ...`), jamais le code.
- Le DevOps fusionne, décide de la mise en prod (critères dans son rôle), tague, pousse et déploie.
- Dépôt distant privé. Jamais de `push --force` ni de réécriture de la branche principale.

## Rétrospective
En fin d'incrément, le chef de projet fait le bilan dans `retro.md` : ce qui a marché, ce qui a coincé (boucles KO, blocages, coupures pour limite de tokens), et des actions. La limite de tokens du sponsor (par tranche de 5 h) est la contrainte de coût : si elle est souvent atteinte, la rétro propose comment consommer moins (moins d'équipes en parallèle, US plus petites, moins de revues...). Les actions qui ne concernent que ce projet vont dans `conventions-projet.md` ; celles qui valent pour tous les projets sont proposées au sponsor pour le modèle commun.

## Décisions
Une décision réversible prise sans le sponsor est notée dans `journal.md` (date, auteur, décision, raison).
Restent au sponsor : exposer quelque chose hors de son réseau (Internet, port ouvert, dépôt public, store), toute dépense, toute suppression de données.

## Écriture
Français, tiret simple `-`, jamais de tirets longs.
