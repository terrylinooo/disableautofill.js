# disableautofill.js

![Désactiver le remplissage automatique et la saisie semi-automatique](https://i.imgur.com/MvWi2Sr.png)

[![codecov](https://codecov.io/gh/terrylinooo/disableautofill.js/branch/master/graph/badge.svg)](https://codecov.io/gh/terrylinooo/disableautofill.js) [![Quality Gate Status](https://sonarcloud.io/api/project_badges/measure?project=terrylinooo_disableautofill.js&metric=alert_status)](https://sonarcloud.io/summary/overall?id=terrylinooo_disableautofill.js)

[English](../README.md) | [繁體中文](README.zh-tw.md) | [简体中文](README.zh-cn.md) | [日本語](README.ja.md) | [한국어](README.ko.md) | Français | [Deutsch](README.de.md) | [Español](README.es.md) | [Português](README.pt.md) | [Italiano](README.it.md) | [Русский](README.ru.md) | [Türkçe](README.tr.md) | [العربية](README.ar.md) | [Tiếng Việt](README.vi.md) | [Bahasa Indonesia](README.id.md)

**[Essayer la démo](https://terrylinooo.github.io/disableautofill.js/fr/#demo)** | **[Documentation](https://terrylinooo.github.io/disableautofill.js/fr/reference/)**

La solution la plus simple pour désactiver le remplissage automatique et la saisie semi-automatique de Google Chrome.

La version 5 introduit des changements incompatibles, voir [Migrer depuis la version 4.x](#migrating-from-4x).

## Principe

Cette bibliothèque effectue les opérations suivantes :

* Remplacer chaque `<input type="password">` configuré par un nouveau `<input type="text">`. Changer le `type` du champ existant ne fonctionne pas, car Chrome se souvient qu'il s'agissait d'un champ de mot de passe.
* Masquer les caractères du nouveau champ avec la propriété CSS `-webkit-text-security: disc`. Le champ contient le vrai mot de passe : la saisie, le collage, l'annulation et les méthodes de saisie sont donc gérés par le navigateur.
* Ajouter un attribut `autocomplete="off"` au formulaire et aux nouveaux champs.
* Rendre aléatoire l'attribut `name` des nouveaux champs afin d'empêcher Google Chrome de mémoriser ce que vous saisissez. Les vrais noms sont rétablis dans les données envoyées.

Cela ne se produit que dans les navigateurs basés sur Chromium, comme Chrome, Edge et Chrome pour Android. Dans les autres navigateurs, dont Firefox, Safari et tous les navigateurs sur iOS, les champs de mot de passe natifs restent tels quels, tout comme le comportement de leurs gestionnaires de mots de passe. Un champ texte masqué n'est pas sûr partout : Firefox affiche le mot de passe sélectionné dans son menu contextuel. Le callback, `init()` et `destroy()` fonctionnent dans tous les navigateurs.

Le code source se compose des éléments suivants :

- `Main` : sert de point d'entrée et se charge d'initialiser et de détruire les autres composants.
- `PasswordField` : remplace un champ de mot de passe et le remet en place.
- `listen` : rétablit les noms à l'envoi du formulaire et exécute le callback.
- `EventAdapter` : gère l'ajout et la suppression des événements DOM.

## Installation

#### NPM
```bash
npm install disableautofill
```

ou téléchargez la dernière version.

## Utilisation

```javascript
new Disableautofill(form, options);
```

- `form` Sélecteur CSS ou élément DOM.
- `options` Les options.

### Options

option | valeur par défaut | type | remarque
---- | --- | --- | ---
fields | [] | array | Les sélecteurs CSS des champs de mot de passe du formulaire. Par exemple : `['.newpass', '#newpass2']`. Tous les champs `type="password"` correspondants du formulaire sont remplacés, tout le reste est ignoré.
callback | null | function | Pour valider les champs du formulaire ou effectuer tout autre traitement. Reçoit le formulaire, avec les vrais noms et les vraies valeurs. Renvoyez `false` pour bloquer l'envoi.
asterisk | | string | **Obsolète.** Sans effet depuis la version 5.0, hormis un avertissement dans la console. C'est le navigateur qui affiche le masque.

### Envoi du formulaire

- Le formulaire est envoyé par le navigateur : la validation des contraintes, les attributs `name` et `value` du bouton cliqué ainsi que `event.preventDefault()` dans vos propres écouteurs `submit` fonctionnent donc comme d'habitude.
- Le callback s'exécute avant vos propres écouteurs `submit`. Ceux-ci s'exécutent même s'il renvoie `false` : vérifiez donc `event.defaultPrevented` si vous envoyez le formulaire avec JavaScript.
- `new FormData(form)` contient toujours les vrais noms. Les champs eux-mêmes, comme `form.password`, portent leurs vrais noms dans les écouteurs `submit` placés sur le formulaire lui-même, ou dans ceux placés sur ses ancêtres en phase de bouillonnement. Les écouteurs en phase de capture sur `document` ou `window` s'exécutent avant le rétablissement des noms.
- `form.submit()` envoie les vraies données, mais n'exécute pas le callback. Utilisez plutôt `form.requestSubmit()`.

### Méthodes publiques

#### `destroy()`

Supprime les écouteurs d'événements de la bibliothèque et remet en place les champs de mot de passe d'origine, avec leurs valeurs actuelles. Dès lors, Chrome les traite à nouveau comme des champs de mot de passe.

#### `init()`

Cette méthode est appelée par défaut lorsque vous initialisez le script. Vous pouvez l'appeler pour initialiser à nouveau le script après un appel à la méthode `destroy()`, ou pour remplacer des champs de mot de passe ajoutés ultérieurement au formulaire.

<a id="limitations"></a>

### Limitations

**Exécutez le script le plus tôt possible.** Jusque-là, la page contient un vrai champ de mot de passe. Chrome a peut-être déjà rempli le nom d'utilisateur, ce qui n'est pas annulé.

**Le champ de mot de passe est un autre élément.** Le nouveau champ reprend les attributs (sauf `type`, `name`, `value` et `list`), la valeur actuelle, le focus et la sélection. Si votre code avait déjà récupéré une référence au champ d'origine, les opérations suivantes continuent de fonctionner :

- La lecture et l'écriture de sa propriété `value`.
- La modification de ses attributs, comme `disabled`, `class` et `style`, à l'exception de `type`, `value` et `list`.
- Ses écouteurs `focus`, `blur`, `keydown`, `keypress`, `keyup`, `input` et `change`. Ils reçoivent une copie de l'événement.

Tout le reste ne fonctionne pas, par exemple `focus()`, `select()`, `setCustomValidity()` ou les écouteurs de `paste`. Récupérez à nouveau l'élément après l'initialisation. Les sélecteurs comme `input[type=password]` ne correspondent pas au nouveau champ. Les attributs que vous modifiez sur le nouveau champ ne sont pas reportés par `destroy()`.

**Un bouton « Afficher le mot de passe »** ne peut pas fonctionner en changeant le `type`, car le masque reste en place. La bibliothèque n'en fournit pas.

**Copier, couper et faire glisser** le mot de passe hors du champ est bloqué, comme dans les champs de mot de passe natifs. Le menu contextuel de Chrome n'affiche que les caractères de masquage. Sous Linux, Chrome place le texte sélectionné dans la sélection primaire (collage par clic du milieu), ce qu'il fait aussi pour les champs de mot de passe natifs.

**Le navigateur traite le mot de passe comme du texte ordinaire**, si bien que certaines protections des champs de mot de passe natifs sont perdues :

- Le mot de passe est exposé dans l'arbre d'accessibilité. Les lecteurs d'écran peuvent le lire à voix haute, et d'autres logiciels ayant accès à cet arbre peuvent le lire.
- Si le serveur répond directement par une page à la requête POST du formulaire, Chrome enregistre les données envoyées, y compris le mot de passe, en clair dans les fichiers de session du profil de l'utilisateur. Répondez par une redirection (comme `303 See Other`) ou envoyez le formulaire avec `fetch`. Cela concerne aussi la version 4.x.
- N'utilisez jamais `method="get"` pour un formulaire contenant un mot de passe.
- Les claviers mobiles et les méthodes de saisie peuvent mémoriser ce qui est tapé, comme dans n'importe quel champ texte. Ce point n'a pas été vérifié.

**Après `form.reset()`**, le mot de passe est vide jusqu'à la tâche suivante si le champ a une valeur par défaut. Un envoi avec `form.requestSubmit()` juste après transmet la valeur par défaut, sauf si le champ est `required` : dans ce cas, la validation le bloque. `new FormData(form)` et `form.submit()` juste après contiennent un mot de passe vide.

**Les extensions**, comme les gestionnaires de mots de passe tiers, peuvent toujours reconnaître le champ.

<a id="migrating-from-4x"></a>

## Migrer depuis la version 4.x

- Dans les navigateurs qui ne sont pas basés sur Chromium, les champs de mot de passe natifs sont conservés, tout comme leurs gestionnaires de mots de passe.
- Les champs de mot de passe sont remplacés par de nouveaux éléments. Récupérez les références après l'initialisation et consultez les [limitations](#limitations).
- Les champs contiennent le vrai mot de passe au lieu d'astérisques. Le code qui lit `input.value` obtient le mot de passe.
- L'option `asterisk` n'a aucun effet. Supprimez-la.
- `fields` ne s'applique qu'aux champs qui appartiennent au formulaire, et à tous ceux qui correspondent à un sélecteur au lieu du premier seulement.
- C'est le navigateur qui envoie le formulaire, la bibliothèque n'appelle plus `form.submit()`. Si l'un de vos écouteurs `submit` appelle `preventDefault()`, le formulaire n'est plus envoyé. Un événement `submit` que votre code déclenche lui-même n'envoie pas non plus le formulaire, utilisez `form.requestSubmit()`.
- Le callback s'exécute de manière synchrone et avant vos propres écouteurs `submit`. S'il lève une erreur, le formulaire n'est pas envoyé.
- `destroy()` ne remplace plus le formulaire par une copie antérieure à l'initialisation. Le formulaire, ses autres champs, leurs valeurs et vos écouteurs d'événements restent intacts.
- L'attribut `data-orig-type` et la méthode interne `getState()` ont disparu.
- Le build CommonJS est désormais `dist/disableautofill.cjs` au lieu de `dist/disableautofill.cjs.js`. Cela n'a d'importance que si vous référencez le fichier par son chemin.

## Exemples

Supposons que vous ayez un formulaire comme celui-ci :

```html
<form id="testForm" method="post" action="/">
  <div class="input-group">
    <label>Username</label>
    <input type="text" name="username" />
  </div>
  <div class="input-group">
    <label>Password</label>
    <input type="password" name="password" class="test-pass" />
  </div>
  <div class="input-group">
    <label>Confirm password</label>
    <input type="password" name="confirm_password" class="test-pass2" />
  </div>
  <div class="button-section">
    <button type="submit">Submit</button>
  </div>
</form>
```

### Dans le navigateur

#### UMD

Incluez le fichier JavaScript du paquet UMD dans votre document HTML à l'aide d'une balise `<script>`.

```html
<script src="./dist/disableautofill.js"></script>
```

Initialisez ensuite le script dans la section `<script>` suivante.

```javascript
const checkForm = (form) => {
  if (
    form.password.value === '' ||
    form.confirm_password.value === ''
  ) {
    alert('Cannot leave Password field blank.');
    form.password.focus();
    return false;
  }
  if (form.username.value === '') {
    alert('Cannot leave User Id field blank.');
    form.username.focus();
    return false;
  }
  return true;
};

new Disableautofill('#testForm', {
  'fields': [
    '.test-pass',
    '.test-pass2'
  ],
  'callback': checkForm
});
```

#### Module ES

Vous pouvez aussi utiliser le module ES.


```html
<script type="module" src="./dist/disableautofill.es.js"></script>
```

Initialisez ensuite le script dans la section `<script>` suivante. Le module étant asynchrone, il est nécessaire d'attendre que le DOM soit entièrement chargé avant d'initialiser le script. Sinon, vous risquez de rencontrer une erreur *Disableautofill is undefined*.

```javascript
window.addEventListener('DOMContentLoaded', () => {
  new Disableautofill('#testForm', {
    'fields': [
      '.test-pass',
      '.test-pass2'
    ],
    'callback': checkForm
  });
});
```

La fonction `checkForm` est la même que dans l'exemple UMD.

### Avec un bundler

```javascript
import Disableautofill from 'disableautofill';

new Disableautofill('#testForm', {
  'fields': [
    '.test-pass',
    '.test-pass2'
  ],
  'callback': checkForm
});
```

### Intégration avec React

```javascript
import React, { useEffect, useRef } from 'react';
import Disableautofill from 'disableautofill';

const LoginFormComponent = () => {
  const formRef = useRef(null);
  let mainInstance = null;

  useEffect(() => {
    if (formRef.current) {
      mainInstance = new Disableautofill(formRef.current, {
        fields: ['.test-pass', '.test-pass2'],
        callback: () => true
      });
    }

    return () => {
      if (mainInstance) {
        mainInstance.destroy();
      }
    };
  }, []);

  return (
    <form ref={formRef}>
      <div className="input-group">
        <label>Username</label>
        <input type="text" name="username" />
      </div>
      <div className="input-group">
        <label>Password</label>
        <input type="password" name="password" className="test-pass" />
      </div>
      <div className="input-group">
        <label>Confirm password</label>
        <input type="password" name="confirm_password" className="test-pass2" />
      </div>
      <div className="button-section">
        <button type="submit">Submit</button>
      </div>
    </form>
  );
};

export default LoginFormComponent;
```

Cela fonctionne avec React 18 et 19, y compris en `StrictMode`. React ne connaît pas le nouveau champ, gardez donc ces règles à l'esprit :

- **Ne contrôlez pas le champ de mot de passe avec `value` et `onChange`.** `onChange` n'est pas appelé, et le rendu suivant ramène le champ à l'ancien état. Laissez-le non contrôlé et lisez le mot de passe depuis `new FormData(form)` lors de l'envoi ou depuis une ref (`ref.current.value`). Si vous avez besoin du mot de passe pendant la saisie, écoutez l'événement sur le formulaire : `<form onInput={(e) => e.target.matches('.test-pass') && setPassword(e.target.value)}>`. Les autres props d'événement du champ de mot de passe, comme `onBlur`, ne sont pas appelées non plus.
- **Donnez au champ de mot de passe son propre élément conteneur**, comme `.input-group` ci-dessus. Sinon, React lève une erreur lorsqu'il supprime le champ ou lorsqu'il insère un élément (comme un message d'erreur) juste avant celui-ci. Placez la condition sur le conteneur : `{visible && <div><input type="password" /></div>}`.
- Les props comme `className`, `style` et `disabled` sont appliquées comme d'habitude.

Ceci est un exemple simple avec React. Vous pouvez adapter le code à vos besoins.

### Intégration avec Vue

```javascript
import { onMounted, onUnmounted, ref, createApp } from 'vue';
import Disableautofill from 'disableautofill';

const App = {
  setup() {
    const formRef = ref(null);
    let mainInstance = null;

    onMounted(() => {
      if (formRef.value) {
        mainInstance = new Disableautofill(formRef.value, {
          fields: ['.test-pass', '.test-pass2'],
          callback: () => true
        });
      }
    });

    onUnmounted(() => {
      if (mainInstance) {
        mainInstance.destroy();
      }
    });

    return { formRef };
  },
  template: `
    <form ref="formRef">
      <div class="input-group">
        <label for="username">Username</label>
        <input id="username" type="text" name="username" />
      </div>
      <div class="input-group">
        <label for="password">Password</label>
        <input id="password" type="password" name="password" class="test-pass" />
      </div>
      <div class="input-group">
        <label for="confirmPassword">Confirm Password</label>
        <input id="confirmPassword" type="password" name="confirm_password" class="test-pass2" />
      </div>
      <div class="button-section">
        <button type="submit">Submit</button>
      </div>
    </form>
  `
};
```

Cela fonctionne avec Vue 3, y compris `v-model`, `:class`, `:disabled` et les événements énumérés dans les [limitations](#limitations). Ne placez pas `v-if` sur le champ de mot de passe lui-même, car Vue ne peut pas supprimer le nouveau champ. Placez-le plutôt sur un élément conteneur.

Ceci est un exemple simple avec Vue 3. Vous pouvez adapter le code à vos besoins.

---

## Développement

#### `npm run dev`

Démarre un serveur Vite avec rechargement à chaud.

![](https://i.imgur.com/OeZhi6a.png)

Cette page est le point d'entrée du serveur de développement. Elle est accessible à l'adresse `http://localhost:9527/`.

#### `npm run lint`

Exécute le linting avec ESLint.

#### `npm run test`

Exécute les tests avec Vitest.

#### `npm run coverage`

Exécute l'analyse de couverture avec Vitest. Une fois la commande exécutée, vous trouverez le rapport de couverture dans le répertoire `coverage`.
```
http://localhost:9527/coverage/
```

Le rapport de couverture se présente ainsi :

![](https://i.imgur.com/4vQxiB0.png)

### Utiliser Docker

Si vous préférez utiliser Docker, voici ce qu'il faut savoir.

#### Docker Compose

```bash
docker compose up -d --build
```

Le serveur de développement avec rechargement à chaud est disponible à l'adresse `http://localhost:9527/`.

| Commande | Description |
|---|---|
| `docker compose logs -f` | Suit les logs du serveur de développement. |
| `docker compose exec app npx vitest run` | Exécute les tests une seule fois. |
| `docker compose exec app npm run lint` | Exécute le linting. |
| `docker compose exec app npm run coverage` | Exécute l'analyse de couverture. |
| `docker compose exec app npm run build` | Génère la bibliothèque dans `dist`. |
| `docker compose down` | Arrête et supprime le conteneur. |

Après avoir modifié les dépendances dans `package.json`, exécutez `docker compose down -v` puis `docker compose up -d --build` pour les réinstaller.

#### Scripts npm

| Commande | Description |
|---|---|
| `npm run docker:image-build` | Construit l'image Docker. |
| `npm run docker:image-remove` | Supprime l'image Docker. |
| `npm run docker:run` | Exécute l'image Docker. |
| `npm run docker:stop` | Arrête le conteneur Docker. |
| `npm run docker:remove` | Arrête et supprime le conteneur Docker. |
| `npm run docker:test` | Exécute les tests dans le conteneur Docker. |
| `npm run docker:lint` | Exécute le linting dans le conteneur Docker. |
| `npm run docker:coverage` | Exécute l'analyse de couverture dans le conteneur Docker. |

## Contribuer

- Veuillez créer une branche à partir de la branche master et soumettre vos pull requests vers la branche master.
- Exécutez les commandes `npm run test` et `npm run lint` avant de soumettre votre pull request. Assurez-vous que tous les tests réussissent et qu'il n'y a aucune erreur de linting.

## À propos

disableautofill.js est développé par [Terry Lin](https://terryl.in). Merci à CoLocal d'avoir sponsorisé le développement de ce script. Il est publié sous **licence MIT**, qui en permet une utilisation libre et ouverte.

L'auteur développe aussi PCDIY, une collection d'[outils en ligne gratuits](https://pcdiy.com) qui fonctionnent dans le navigateur. Vous pouvez compresser une vidéo, convertir des fichiers HEIC en JPG, supprimer l'arrière-plan d'une image, formater du JSON et exécuter du code Python. Les fichiers sont traités sur votre appareil, sans envoi ni inscription.

Vous pouvez également lire son [blog](https://terryl.in/fr/blog).
