<p align="center">
  <img src="talos.svg" width="56" alt="">
</p>
<h1 align="center">Talos</h1>
<p align="center">Une interface pour T3 Code, en graphite et cuivre.<br>Retrouve les questions qui t’attendent et les réponses que tu n’as pas encore lues.</p>

<p align="center">
  <strong><a href="https://github.com/Kaysuto/talos/releases/download/v0.1.18-talos.1/Talos-0.1.18.zip">Télécharger pour Mac et Windows</a></strong>
  · <a href="#installation-avec-un-agent">Copier le prompt</a>
  · <a href="#sur-ton-téléphone">Sur téléphone</a>
</p>

![Talos en français avec les fils du projet Studio, deux questions en attente, deux réponses à relire et le panneau Contexte](interface/talos.png)

<p align="center"><sub>Capture du client en français avec un projet fictif. Interface indépendante pour T3 Code 0.1.18.</sub></p>

## Quel fil ouvrir en premier ?

« Quelle photo veux-tu en couverture ? » passe dans **À toi**. « Les icônes sont prêtes. » va dans **À relire**. Même si la question est encore non lue, elle compte une seule fois.

| Vue | Ce que tu y retrouves |
| --- | --- |
| **Projets** | Tes conversations par projet. La flèche à côté du titre déplie les sous-fils. |
| **À toi** | Les approbations, les demandes de T3 Code et les questions repérées dans la dernière réponse. Une question reste visible après ouverture du fil. |
| **À relire** | Les autres réponses terminées que T3 Code marque comme non lues. Elles quittent la liste dès que tu les as lues. |

Talos reconnaît les questions et certaines demandes en français et en anglais. La détection se fait sur ton ordinateur, sans appel à un autre modèle. Elle peut manquer une formulation indirecte.

À droite, **Contexte** affiche la machine, la branche, les modifications et les fils liés. Utilise les curseurs en haut du panneau pour choisir les rubriques, puis déplace-les par leur poignée. Dans **Ouvrir un outil**, appuie sur la lettre indiquée ou utilise les flèches et **Entrée**.

## Installation avec un agent

Copie ce bloc dans ton agent IA sur le Mac ou le PC qui affiche la fenêtre de T3 Code, même si tes projets tournent sur une machine distante.

```text
Prépare Talos pour T3 Code sur cet ordinateur.
Utilise uniquement le dépôt https://github.com/Kaysuto/talos

Vérifie que la version installée de T3 Code est 0.1.18.
Si elle diffère ou si tu ne peux pas la vérifier, arrête-toi et préviens-moi.

Télécharge Talos-0.1.18.zip et Talos-0.1.18.zip.sha256 depuis
https://github.com/Kaysuto/talos/releases/tag/v0.1.18-talos.1
Compare le SHA-256 du ZIP à l’empreinte publiée avant de l’extraire.
Si la vérification échoue, arrête-toi.

Décompresse l’archive dans un dossier permanent de mon profil utilisateur.
Conserve toute installation existante et ne change ni mes réglages
ni mes environnements T3 Code. Vérifie que le dossier contient index.html et assets/.

Donne-moi le chemin absolu du dossier qui contient directement index.html.
Guide-moi dans le menu de T3 Code pour l’activer et explique-moi comment
revenir à l’interface intégrée. Je validerai moi-même la demande de confiance.
```

## Installation manuelle

1. Vérifie la version dans **À propos de T3 Code**. Cette archive cible **0.1.18**.
2. Télécharge [Talos-0.1.18.zip][zip] et son [empreinte SHA-256][sha]. Vérifie l’archive, puis décompresse-la dans un dossier que tu vas conserver. Pour une mise à jour, garde l’ancienne version à côté.
3. Enregistre ton brouillon et mets T3 Code au premier plan. Sur **Mac**, ouvre le menu **Présentation** dans la barre tout en haut de l’écran. Sous **Windows**, appuie sur **Alt** pour afficher le menu.
4. Choisis **Utiliser une interface personnalisée…** (en anglais, **View → Use Custom Frontend…**). Sélectionne le dossier qui contient directement `index.html` et `assets/`.

> [!IMPORTANT]
> Une interface personnalisée peut lire tes conversations et exécuter des commandes avec les droits de T3 Code. Choisis **Faire confiance et utiliser** uniquement si tu fais confiance à la source.

Après le rechargement, le casque Talos apparaît en haut à gauche. Pour retrouver le rendu de la capture, choisis le mode sombre avec le thème par défaut ou Talos. Pour le français, ouvre **Settings → General → Language → Français**.

**Pour revenir à T3 Code**, choisis **Présentation → Rétablir l’interface intégrée** ou **View → Restore Bundled Frontend** avant de déplacer le dossier. Après une mise à jour de l’application, vérifie la compatibilité de l’interface.

<details>
<summary>Vérifier le ZIP sur Mac ou Windows</summary>

Place les deux fichiers téléchargés dans le même dossier et ouvre un terminal à cet endroit.

Sur macOS, la commande doit afficher `Talos-0.1.18.zip: OK`.

```sh
shasum -a 256 -c Talos-0.1.18.zip.sha256
```

Sur Windows, ouvre PowerShell. Le résultat doit être `True`.

```powershell
$attendu = (Get-Content -LiteralPath .\Talos-0.1.18.zip.sha256 -Raw).Split(' ')[0]
(Get-FileHash -LiteralPath .\Talos-0.1.18.zip -Algorithm SHA256).Hash -eq $attendu
```

</details>

<details>
<summary>J’utilise uniquement un environnement distant sur mon Mac</summary>

L’archive contient le casque, le ciel cuivré et la police Inter. Tu peux conserver `"localEnvironmentEnabled": false`. T3 Code mémorise le dossier choisi sur cet ordinateur. Répète l’installation sur chaque poste où tu veux utiliser Talos.

Le menu **Présentation** se trouve dans la barre de menus de macOS quand T3 Code est actif. Les réglages d’apparence servent à importer les couleurs.

</details>

## Sur ton téléphone

Sur iOS et Android, copie [le thème mobile](https://raw.githubusercontent.com/Kaysuto/talos/main/talos-mobile.json) dans **Settings → Appearance → Add theme → Paste JSON**. Si tu as déjà téléchargé le fichier, choisis **Choose file**. Active ensuite le mode sombre et sélectionne **Talos**.

L’application mobile reprend la palette. Les trois vues, le panneau Contexte et le ciel cuivré font partie de l’interface de bureau.

<details>
<summary>Garder l’interface habituelle sur ordinateur et changer les couleurs</summary>

Copie [talos.json](https://raw.githubusercontent.com/Kaysuto/talos/main/talos.json) dans **Settings → Appearance → Add theme → Theme JSON**. Valide avec **Add theme**, puis sélectionne **Talos** en mode sombre. Tu obtiens le fond graphite, les arrondis et la police Inter.

Pour ajouter le ciel cuivré avec le thème seul, place [talos.json](talos.json) et [talos.webp](talos.webp) côte à côte dans le dossier des thèmes d’un environnement local ou du [service T3 Code](https://github.com/pingdotgg/t3code/blob/v0.1.18/docs/user/background-service.md) sur le même ordinateur. Choisis ensuite le thème fourni par cet environnement.

| Système | Dossier par défaut |
| --- | --- |
| macOS et Linux | `~/.t3/userdata/themes/` |
| Windows | `%USERPROFILE%\.t3\userdata\themes` |

</details>

## Compiler depuis les sources

Installe Git, Node.js 24.22 et Corepack, puis lance cette commande à la racine du dépôt.

```sh
node construire.mjs
```

Le [script](construire.mjs) vérifie la [révision de T3 Code][base], applique [les changements de Talos](interface/talos.patch) et compile le client dans `Talos-0.1.18/`. Si ce dossier existe déjà, déplace-le avant de relancer la commande. Sélectionne le résultat dans le menu **Présentation** de T3 Code.

[Maquette originale](apercu.png) · [Maquette HTML à télécharger](Talos.html) · [Guide des interfaces personnalisées][guide]

---

Talos reprend le client [T3 Code][base] sous [licence MIT](interface/LICENSE-T3.txt). L’archive inclut les licences des dépendances.

Projet indépendant, sans affiliation avec T3 Tools, Inc.

[zip]: https://github.com/Kaysuto/talos/releases/download/v0.1.18-talos.1/Talos-0.1.18.zip
[sha]: https://github.com/Kaysuto/talos/releases/download/v0.1.18-talos.1/Talos-0.1.18.zip.sha256
[base]: https://github.com/pingdotgg/t3code/tree/54edf6af83e72fefa86c2977afdd762b9075101c
[guide]: https://github.com/pingdotgg/t3code/blob/v0.1.18/docs/user/custom-frontends.md
