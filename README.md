# trial-app

Une toute petite app Expo pour les essais réels du contrôle de l'app publiée. Elle a deux écrans, aucun compte, aucun secret, et rien d'un vrai projet. Ce repo publie ce que la factory contrôle : une **mise à jour**, ou le **fichier de l'app**. Il pose ensuite le reçu de chaque téléphone sur le commit.

**Rien ne se publie tant que le repo est privé** : tous les jobs de `Publish` sont alors sautés, même lancés à la main.

## Avant la première publication

Trois gestes, dans cet ordre, pour une personne qui administre le repo :

1. Le rendre public : _Settings → General → Change visibility_. Le code, l'historique et les journaux d'Actions deviennent lisibles par tous.
2. Allumer GitHub Pages : _Settings → Pages → Source : GitHub Actions_.
3. Lancer `Publish` à la main sur `main` (voir ci-dessous), et attendre le reçu.

## Changer l'app

Un ticket d'essai change une ligne de `src/content.ts` : le nom de la version, la phrase d'accueil ou la couleur. Les parcours Maestro ne vérifient pas ces textes, donc un changement ne les casse pas.

L'accueil montre la version et la **publication**, par exemple `Publication 12.1` : le numéro du run de la CI, puis celui de sa tentative. C'est ce qui permet de lire, sur une capture, quelle publication tourne. L'écran des détails montre l'identifiant de la mise à jour.

Si vous changez la partie native (version d'Expo, paquet natif, `app.config.ts`), changez aussi `runtimeVersion` dans `app.config.ts`.

## Publier une version

_Actions → Publish → Run workflow_, sur `main`, ou :

```sh
gh workflow run publish.yml -R millions-with-ia/trial-app -f ios=update -f android=update
```

| Valeur, pour chaque téléphone | Ce que le reçu dit                                                              |
| ----------------------------- | ------------------------------------------------------------------------------- |
| `update`                      | `update <identifiant> runtime <version>`                                        |
| `file`                        | `build sha256 <empreinte>` : le fichier construit avec `updates.enabled: false` |
| `file-with-updates`           | La même chose, pour le fichier où `expo-updates` est allumé                     |
| `none`                        | Aucun reçu                                                                      |
| `failure`                     | `failure`, sans rien publier pour ce téléphone                                  |

- `content=previous` publie les écrans du commit d'avant : l'app contredit alors le ticket qui vient d'être fusionné.
- **Chaque fusion dans `main` publie aussi.** Les variables du repo `PUBLISH_IOS`, `PUBLISH_ANDROID` et `PUBLISH_CONTENT` (_Settings → Secrets and variables → Actions → Variables_) prennent les mêmes valeurs, et décident de ce que fait la prochaine fusion. Sans elles : `update`, `update`, `current`.
- Dès qu'un téléphone est en `update`, les mises à jour **des deux** sont publiées, car le site est remplacé en entier. Seul le reçu suit la valeur choisie.
- Pour un fichier, les deux constructions sont publiées dans une même release. Leurs `BINARY` et `ADDRESS` sont dans le résumé du run.

## Les valeurs de chaque essai

Les essais sont ceux du guide « Essayer le contrôle de l'app publiée » de la factory.

### Essais 1 à 5 : les mises à jour

|           | iPhone                                                           | Android                                                              |
| --------- | ---------------------------------------------------------------- | -------------------------------------------------------------------- |
| `SERVER`  | `https://millions-with-ia.github.io/trial-app/ios/manifest.json` | `https://millions-with-ia.github.io/trial-app/android/manifest.json` |
| `CHANNEL` | `preprod`                                                        | `preprod`                                                            |
| `HOSTS`   | `millions-with-ia.github.io`                                     | `millions-with-ia.github.io`                                         |
| `FLOWS`   | `.maestro`                                                       | `.maestro`                                                           |
| `REPO`    | `millions-with-ia/trial-app`                                     | `millions-with-ia/trial-app`                                         |

**`SERVER` change avec le téléphone** : remplacez-le avant de passer à l'autre, dans tous les essais. Il n'y a pas de `--profile`, ni de compte de test.

```sh
SERVER=https://millions-with-ia.github.io/trial-app/ios/manifest.json   # or …/android/manifest.json
CHANNEL=preprod
HOSTS=millions-with-ia.github.io
FLOWS=.maestro
REPO=millions-with-ia/trial-app
COMMIT=$(git -C ~/trial-app rev-parse HEAD)
```

- **Essai 1.** Publiez avec `ios=update` et `android=update`. Le canal n'a pas d'effet sur ce serveur, qui ne lit aucun en-tête.
- **Essai 2.** `trial ios ~/trial-host --hosts assets.example.com` convient tel quel.
- **Essais 3 et 4, un seul parcours.** `--only home.yaml`.
- **Essai 3, une autre mise à jour pendant les parcours.** Ajoutez `--only wait-for-update.yaml`. Ce parcours relance l'app pendant une quinzaine de minutes, jusqu'à voir une autre publication. Quand le journal du script dit « The app opened the published update », lancez `Publish` avec `ios=update`. Attendu : `unchecked`, avec `changed`. Ce parcours ne joue que si on le nomme.
- **Essai 5.** Ce serveur ne donne aucune clé. L'essai dit donc « nothing to look for », et **ne prouve rien sur une clé** : il faut un autre serveur pour cela.

### Essai 6 : le fichier de l'app

|                     | iPhone                                            | Android                                           |
| ------------------- | ------------------------------------------------- | ------------------------------------------------- |
| `BINARY`, `ADDRESS` | Dans le reçu, ou dans le résumé du run            | Dans le reçu, ou dans le résumé du run            |
| `HOSTS`             | `github.com,release-assets.githubusercontent.com` | `github.com,release-assets.githubusercontent.com` |
| `FLOWS`, `REPO`     | Comme ci-dessus                                   | Comme ci-dessus                                   |
| `ID`                | `com.example.trialapp`                            | `com.example.trialapp`                            |

Publiez avec `ios=file` et `android=file`. L'adresse est sur `github.com`, qui redirige vers l'autre hôte ; si GitHub en change, le contrôle dit `binaryHost`, et cette commande donne le nouveau :

```sh
curl -sSIL "$ADDRESS" | grep -i '^location' | cut -d/ -f3
```

- `…-updates-off` : attendu `"updates": "off"`, et pas la ligne « The app may open a more recent update than this file ».
- `…-updates-on` : attendu cette ligne, et pas de champ `updates`.
- **Le fichier d'un téléphone** (`.ipa`) n'est pas construit ici : il demande une signature d'Apple.

### Essai 7 : un projet dans la factory

Le réglage d'un projet n'a **qu'un serveur de mises à jour pour les deux téléphones**, et ce site a une adresse par téléphone. Donc :

- **en mise à jour, un seul téléphone à la fois** : changez le serveur du réglage pour passer à l'autre ;
- **les deux ensemble, si l'un des deux publie un fichier** : par exemple l'iPhone en mise à jour (`PUBLISH_IOS=update`) et Android en fichier (`PUBLISH_ANDROID=file`), ou les deux en fichier.

```yaml
deliveredApp:
  server: https://millions-with-ia.github.io/trial-app/ios/manifest.json
  ios:
    enabled: true
    channel: preprod
  android:
    enabled: true
    binary: true
```

Hôtes à autoriser : `millions-with-ia.github.io`, `github.com` et `release-assets.githubusercontent.com`.

| Étape                        | Ce qu'il faut régler avant la fusion                                            |
| ---------------------------- | ------------------------------------------------------------------------------- |
| 1. Vert                      | Rien. Ticket : « Sur iPhone, l'accueil dit “Bonjour à tous.” »                  |
| 2. Rouge                     | `PUBLISH_CONTENT=previous` : la version publiée n'a pas le changement du ticket |
| 3. Sans reçu, puis `failure` | `PUBLISH_IOS=none`, puis `PUBLISH_IOS=failure`                                  |
| 4 à 6                        | Rien                                                                            |

Effacez ces variables après chaque étape.

## Pourquoi `expo-updates` est corrigé ici

Un hébergement statique ne permet pas de choisir les en-têtes de ses réponses. Or `expo-updates` refuse un manifeste servi sans l'en-tête `expo-protocol-version`, sur les deux téléphones. GitHub Pages seul ne suffit donc pas.

`patches/` change une ligne par téléphone : sans cet en-tête, l'app suppose la version 1 du protocole. `npm ci` applique ce correctif, y compris quand le Mac de la factory recompile l'app. Tout le reste d'`expo-updates` est d'origine : le choix de la mise à jour, le téléchargement, la vérification des empreintes, la base.

Ce que cela change pour les essais : **l'app d'essai n'a pas tout à fait l'`expo-updates` d'un vrai projet**, et son serveur ne choisit rien selon le téléphone. Pour s'en passer, il faut un hébergeur qui pose des en-têtes, donc un compte ailleurs.

## Travailler sur l'app

Il faut Node 24. Pour construire : Xcode et CocoaPods, ou Java 21 et le SDK d'Android.

```sh
npm ci
npm run typecheck && npm run lint && npm test
npm run export && node scripts/update-site.mts build dist site && node scripts/update-site.mts check site
scripts/build-ios-file.sh off out/app.tar.gz      # or on
scripts/build-android-file.sh off out/app.apk     # signed with a key made here, then thrown away
```

Pour essayer une mise à jour sans rien publier, mettez `UPDATES_ORIGIN=http://localhost:4610/trial-app` devant la construction et devant les commandes du site, puis lancez `node scripts/serve-like-pages.mts site 4610`, qui répond comme GitHub Pages.
