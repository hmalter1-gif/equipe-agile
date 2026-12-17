# equipe-agile

*[English version](README.md)*

Un mode « équipe agile » pour [Claude Code](https://claude.com/claude-code). L'équipe parle ta langue : l'anglais par défaut, le français si tu le règles (réglage `Language`).

Tu tapes `/equipe-agile:equipe <projet> <demande>` : ta session devient **chef de projet**. Elle ne code pas : elle fait travailler une équipe d'agents spécialisés, chacun dans son rôle, et ne te sollicite que pour ce qui te revient vraiment (valider les epics, les décisions de produit, ce qui sort de ton réseau ou coûte de l'argent).

L'idée de départ : arrêter de superviser Claude étape par étape, devant l'écran, en attendant qu'il finisse pour lui dire quoi faire ensuite.

## L'équipe

| Rôle | Agent | Modèle | Quand |
|---|---|---|---|
| Chef de projet | ta session (`/equipe`) | Fable puis Opus | Toujours : coordonne, ne produit rien |
| Product Manager | `pm` | Opus (Fable pour le cadrage) | Toujours : vision, cap, roadmap des prochaines versions, backlog, user stories |
| Développeur | `dev` | Sonnet (Opus si l'US est délicate) | Toujours : une US à la fois, test d'abord |
| Recette | `qa` | Sonnet (Opus si un bug raté filerait jusqu'à toi) | Toujours : vérifie de l'extérieur, tient le patrimoine de non-régression |
| DevOps et release | `devops` | Sonnet | Toujours : git, intégration, décision de mise en prod, déploiement |
| Tech lead | `tech-lead` | Opus | Architecture, revues de code, choix des modèles par US |
| Directeur artistique | `art-director` | Fable | Début d'un produit avec une interface : décide de sa direction visuelle, pour qu'il ne ressemble pas au style par défaut d'une IA ; arbitre les désaccords sur l'expérience |
| Rédacteur | `writer` | Fable | Produit avec des textes lus par l'utilisateur : tient la voix et écrit chaque texte qui explique le produit, pour qu'un nouveau venu comprenne du premier coup |
| Traducteur | `translator` | Fable | Produit en plus d'une langue : adapte les textes du rédacteur dans chaque langue cible, toujours vers sa langue maternelle |
| Designer | `designer` | Fable pour créer, Sonnet pour vérifier | Produit avec une interface : tient l'expérience (règles d'interaction, maquettes, revue visuelle) |
| Automaticien | `test-automation` | Sonnet | Tests de bout en bout en boîte noire |
| Sécurité | `security` | Opus | Données personnelles, réseau, exposition : audit avant chaque mise en prod, avec droit de blocage |
| Analyste data | `data-analyst` | Sonnet | Indicateurs du produit, chiffres du projet à chaque rétro |
| Expert domaine | `domain-expert` | Sonnet | Le produit repose sur un savoir précis |
| Marketeur | `marketer` | Sonnet | Cadrages qui touchent l'expérience, et avant une sortie publique |

Les agents après le DevOps sont des spécialistes : ce ne sont pas des options, le chef de projet appelle chacun dès que le moment ou le sujet est le sien. Après chaque livraison, le cadrage se prépare avec eux : les spécialistes du sujet donnent leur avis, le PM en fait la synthèse, puis le chef de projet t'apporte une proposition argumentée.

## Les principes

- **Le coordinateur ne crée pas.** Le chef de projet distribue, vérifie et relaie ; il n'écrit ni code, ni spec, ni maquette.
- **Agile, pour de vrai.** Epics, user stories INVEST, critères Étant donné / quand / alors, Definition of Ready et Definition of Done, des versions successives, sans version finale : un cap oriente les choix, le produit s'améliore version après version.
- **Une version est un objectif, un envoi est un paquet.** Une version est une étape de la roadmap, définie par son objectif et un signe d'atteinte visible. Le PM tient une seule pile ordonnée : ce qui naît en cours de route y prend sa place, et seul ce qui casse l'usage passe en tête. Les envois aux testeurs partent aussi souvent que nécessaire, sans créer de version. Tu confirmes quand son objectif est atteint.
- **La roadmap est vivante.** Seul l'objectif en cours est fixe. Après chaque version, le PM prend du recul sur tout le projet, remanie la roadmap et propose l'objectif suivant, et vous en discutez. Aucune remarque ne sort parce qu'elle ne correspond à aucune version.
- **Une recette indépendante.** Elle ne reçoit jamais l'avis du dev, juge sur une copie propre du commit, et prouve chaque verdict.
- **Rien à refaire à la main.** La recette tient un patrimoine de tests de non-régression ; l'automaticien automatise ce qui s'y prête.
- **La preuve avant d'annoncer.** Un agent n'écrit « au vert » ou « corrigé » qu'avec le résultat de la commande sous les yeux, et le chef de projet vérifie dans git.
- **Le sponsor ne fait pas le travail du PM.** Les choix de détail et la priorisation sont tranchés par le PM ; seules les décisions de produit te remontent, écrites en entier, numérotées, avec une proposition par défaut.
- **Tout est dans des fichiers.** `.equipe/` dans chaque projet : vision, backlog, US, rapports, journal des décisions. Une coupure (limite de tokens) ne perd rien.
- **La qualité d'abord, puis l'économie.** Les modèles sont choisis par rôle et par US ; la rétro mesure si ça tient.
- **Un modèle qui s'améliore.** Chaque rétrospective peut proposer des règles communes ; les conventions sont versionnées et chaque projet migre tout seul.

Il s'adapte au type de produit : **application** (web, mobile, automatisation ; recette Android sur émulateur), **jeu Unity**, **jeu de société** (le dev devient l'auteur des règles, la recette simule des parties).

## Retour d'expérience : un coach nutrition personnel

Le projet qui sert d'exemple : un coach nutrition par photo, projet personnel de l'auteur, repris en mode équipe alors qu'un premier système existait déjà (étape de « reprise »).

En un peu plus d'un mois (fin octobre à fin novembre 2026) :
- **5 versions livrées**, de `v1.0.0` à `v3.0.0`, dont une migration des données ;
- **57 user stories** écrites, 37 terminées ;
- **70 passages de recette**, dont **20 refus** arrêtés avant la production ;
- **450 cas** dans le patrimoine de non-régression ;
- la première mise en production réussie **du premier coup** ;
- l'agent sécurité en place avant chaque mise en production.

Ce que la rétro a appris : la limite de tokens est la vraie contrainte de coût, d'où le choix des modèles par rôle et le suivi des coupures.

## Installation

Le dépôt est à la fois le plugin et sa place de marché. Dans Claude Code :

```
/plugin marketplace add hmalter1-gif/equipe-agile
/plugin install equipe-agile@equipe-agile-marketplace
```

Puis, dans un projet : `/equipe-agile:equipe <projet ou dossier> <ce que tu veux>`, ou `/equipe-agile:equipe <projet> reprendre`.

Au premier lancement, le chef de projet te pose une seule question pour remplir tes réglages (`~/.claude/equipe-agile/reglages.md`) : ton prénom, ta **langue**, ton dossier de projets, ton terminal, ta cible de déploiement, les appareils à ne jamais toucher.

**Langue.** Le réglage `Language` (mets `Français`) fixe la langue dans laquelle l'équipe te parle et écrit les fichiers `.equipe/`. Les définitions des agents et les conventions sont en anglais ; les intitulés de champs et les statuts (`Status: Ready`...) gardent leur forme anglaise pour que les outils les lisent. Un projet commencé avec la version française garde ses intitulés français.

**Compléments conseillés (à installer séparément, après les avoir lus)** :
- [`security-audit`](https://github.com/cloudflare/security-audit-skill) de Cloudflare, pour l'agent sécurité : copie le dossier `skills/security-audit` du dépôt officiel dans `~/.claude/skills/` après l'avoir lu (ou utilise l'installeur décrit dans son README, en épinglant sa version) ;
- `ui-ux-pro-max`, pour le designer : prends-le uniquement depuis son dépôt d'origine, et lis-le avant de l'installer (méfie-toi des homonymes) ;
- [Robomori](https://robomori.com) (payant) et son skill `use-robomori`, pour jouer la recette Android sur émulateur.

## Le panneau « Équipe » (optionnel)

<img src="docs/panel-in-progress.png" alt="Le panneau, onglet En cours" width="49%"> <img src="docs/panel-roadmap.png" alt="Le panneau, onglet Roadmap" width="49%">

Un deuxième plugin, `equipe-tableau`, affiche l'avancement à côté de la conversation, **sans appeler le modèle** (aucun token) :
- **En cours** : la version en cours, son objectif, son signe d'atteinte et ses envois, les agents au travail, les user stories par statut, et ce qui t'attend (questions encore ouvertes, tests à faire toi-même), en langage simple.
- **Roadmap** : les versions livrées, en cours et à venir, chacune avec ses fonctionnalités (✓ fait, ⚙ en développement, ○ à faire).

Il lit `.equipe/tableau.json`, que le chef de projet tient à jour. Ses libellés suivent le réglage `Language` (anglais ou français). Ce qu'il lit, et seulement en local : les fichiers `.equipe/` du projet, les tags git, ton fichier de réglages et l'historique de la conversation en cours (pour retrouver le projet du fil). **Il n'envoie rien nulle part, et n'écrit que dans un seul fichier : `.equipe/app-feedback.md`, quand tu ajoutes un retour depuis le panneau.**

**Retours des utilisateurs** : pendant que l'équipe construit la version suivante, colle dans le fil du chef de projet ce que toi et tes testeurs remarquez sur les versions déjà livrées, un message par sujet, avec une capture si tu en as une. Le chef de projet l'ajoute à `.equipe/app-feedback.md`, répond « noté » et reprend : rien ne se lance. Au cadrage suivant, le `pm` analyse la boîte, propose une place pour chaque retour, et vous décidez ensemble. Rien n'est urgent, sauf si tu le dis. Le panneau montre les retours en attente, ce que chacun est devenu, et un message aux testeurs à copier à chaque livraison. On ouvre le panneau avec le bouton « ▣ Panneau équipe » au-dessus de la zone de saisie, ou avec `/roadmap`.

```
/plugin install equipe-tableau@equipe-agile-marketplace
```

Testé sur l'app de bureau de Claude Code. Un plugin installé tourne sur une copie : après une mise à jour (`claude plugin update equipe-tableau@equipe-agile-marketplace`), redémarre la session.

## Coût

Ce mode consomme beaucoup de tokens : plusieurs agents, des recettes, des revues. Il est fait pour des projets où tu veux un résultat solide sans rester devant l'écran, pas pour une correction rapide. La rétrospective suit les coupures dues à la limite de tokens et propose comment consommer moins.

## Sécurité d'usage

- Les règles des agents (pas de `push --force`, accord avant toute exposition sur Internet, attaques bornées, pas de suppression de données) sont des **instructions, pas des contrôles techniques**. Un agent qui dérive, ou qui lit une page web piégée, n'a pas d'autre filet que tes permissions.
- Ne lance pas `/equipe` en mode de permissions contourné. Garde une confirmation sur `git push`, `ssh`, `gh repo` et tes commandes de déploiement (règles « ask » dans ton `settings.json`).
- Le plugin installe quelques garde-fous automatiques (hooks de Claude Code, Python 3 requis, aucun token dépensé) : dans un projet `/equipe`, ils refusent un changement de branche dans le dossier principal du projet, un agent de production tant que la dernière version livrée n'a pas sa rétro ou pour une US d'une version à venir, et empêchent le chef de projet de rendre la main tant que le tableau ne suit pas le backlog ou que la rétro manque. Au cadrage, ils refusent le PM avant l'avis des spécialistes, et empêchent le chef de projet de présenter un cadrage sans avis ni synthèse du PM. Ils refusent aussi une fois de relancer un agent qui a déjà consommé plus de 2 M de jetons équivalents, et listent les émulateurs et les commandes du projet encore ouverts au retour d'un agent.
- Pour désactiver tout déploiement automatique, laisse la cible de déploiement à « aucune » dans tes réglages.
- L'agent sécurité n'attaque que ce que tu possèdes : par défaut `localhost` ou une préproduction jetable, et toute autre cible exige ta confirmation écrite que tu en es propriétaire ou autorisé.

## Retours et support

Le partage est là pour faire progresser la méthode : tes retours sont les bienvenus. Ouvre une issue pour une question, un bug, une idée de règle ou un retour d'expérience sur ton propre projet. J'y réponds et j'aide à la prise en main si besoin.

## Crédits et licence

Licence MIT (voir `LICENSE`). Les méthodes « test d'abord », « débogage méthodique » et « vérifier avant d'annoncer » des agents sont adaptées de [obra/superpowers](https://github.com/obra/superpowers) (licence MIT, Jesse Vincent).
