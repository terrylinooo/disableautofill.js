# disableautofill.js

![Disattivare la compilazione e il completamento automatici](https://i.imgur.com/MvWi2Sr.png)

[![codecov](https://codecov.io/gh/terrylinooo/disableautofill.js/branch/master/graph/badge.svg)](https://codecov.io/gh/terrylinooo/disableautofill.js) [![Quality Gate Status](https://sonarcloud.io/api/project_badges/measure?project=terrylinooo_disableautofill.js&metric=alert_status)](https://sonarcloud.io/summary/overall?id=terrylinooo_disableautofill.js)

[English](../README.md) | [繁體中文](README.zh-tw.md) | [简体中文](README.zh-cn.md) | [日本語](README.ja.md) | [한국어](README.ko.md) | [Français](README.fr.md) | [Deutsch](README.de.md) | [Español](README.es.md) | [Português](README.pt.md) | Italiano | [Русский](README.ru.md) | [Türkçe](README.tr.md) | [العربية](README.ar.md) | [Tiếng Việt](README.vi.md) | [Bahasa Indonesia](README.id.md)

**[Prova la demo](https://terrylinooo.github.io/disableautofill.js/it/#demo)** | **[Documentazione](https://terrylinooo.github.io/disableautofill.js/it/reference/)**

La soluzione più semplice per disattivare la compilazione e il completamento automatici di Google Chrome.

La versione 5 introduce modifiche non retrocompatibili: vedi [Migrazione dalla versione 4.x](#migrating-from-4x).

## Concetti

Questa libreria esegue i seguenti passaggi:

* Sostituisce ogni `<input type="password">` configurato con un nuovo `<input type="text">`. Cambiare il `type` del campo esistente non funziona, perché Chrome ricorda che in precedenza era un campo password.
* Nasconde i caratteri del nuovo campo con la proprietà CSS `-webkit-text-security: disc`. Il campo contiene la password reale, quindi digitazione, incolla, annullamento e metodi di input sono gestiti dal browser.
* Aggiunge l'attributo `autocomplete="off"` al form e ai nuovi campi.
* Rende casuale l'attributo `name` dei nuovi campi per impedire a Google Chrome di ricordare ciò che inserisci. I nomi reali vengono ripristinati nei dati inviati.

Questo avviene solo nei browser basati su Chromium, come Chrome, Edge e Chrome per Android. Negli altri browser, inclusi Firefox, Safari e tutti i browser su iOS, i campi password nativi restano invariati, così come il comportamento dei relativi gestori di password. Un campo di testo mascherato non è sicuro ovunque: Firefox mostra la password selezionata nel menu contestuale. La callback, `init()` e `destroy()` funzionano in tutti i browser.

Il codice sorgente è composto da queste parti:

- `Main`: è il punto di ingresso, responsabile dell'inizializzazione e della distruzione degli altri componenti.
- `PasswordField`: sostituisce un campo password e lo rimette al suo posto.
- `listen`: ripristina i nomi quando il form viene inviato ed esegue la callback.
- `EventAdapter`: gestisce l'aggiunta e la rimozione degli eventi DOM.

## Installazione

#### NPM
```bash
npm install disableautofill
```

oppure scarica l'ultima release.

## Utilizzo

```javascript
new Disableautofill(form, options);
```

- `form` Selettore CSS o elemento DOM.
- `options` Le opzioni.

### Opzioni

opzione | predefinito | tipo | note
---- | --- | --- | ---
fields | [] | array | I selettori CSS dei campi password nel form. Ad esempio: `['.newpass', '#newpass2']`. Tutti i campi `type="password"` corrispondenti del form vengono sostituiti, qualsiasi altro elemento viene ignorato.
callback | null | function | Per validare i campi del form o per qualsiasi altra operazione ti serva. Riceve il form, con i nomi e i valori reali. Restituisci `false` per bloccare l'invio.
asterisk | | string | **Deprecata.** Non ha alcun effetto dalla versione 5.0, a parte un avviso nella console. La maschera è disegnata dal browser.

### Invio

- Il form viene inviato dal browser, quindi la validazione dei vincoli, il `name` e il `value` del pulsante premuto ed `event.preventDefault()` nei tuoi listener `submit` funzionano come di consueto.
- La callback viene eseguita prima dei tuoi listener `submit`. Questi vengono eseguiti anche se la callback restituisce `false`, quindi controlla `event.defaultPrevented` se invii il form con JavaScript.
- `new FormData(form)` contiene sempre i nomi reali. I campi stessi, come `form.password`, hanno i loro nomi reali nei listener `submit` sul form stesso, oppure in quelli in fase di bubbling sui suoi antenati. I listener in fase di cattura su `document` o `window` vengono eseguiti prima del ripristino dei nomi.
- `form.submit()` invia i dati reali, ma non esegue la callback. Usa invece `form.requestSubmit()`.

### Metodi pubblici

#### `destroy()`

Rimuove i listener di eventi della libreria e rimette al loro posto i campi password originali, con i valori correnti. Da quel momento Chrome li tratta di nuovo come campi password.

#### `init()`

Questo metodo viene chiamato automaticamente quando inizializzi lo script. Puoi chiamarlo per reinizializzare lo script dopo aver chiamato il metodo `destroy()`, oppure per sostituire i campi password aggiunti al form in un secondo momento.

<a id="limitations"></a>

### Limitazioni

**Esegui lo script il prima possibile.** Fino a quel momento la pagina contiene un vero campo password. Chrome potrebbe aver già compilato il nome utente, e questa operazione non viene annullata.

**Il campo password diventa un altro elemento.** Il nuovo campo eredita gli attributi (tranne `type`, `name`, `value` e `list`), il valore corrente, il focus e la selezione. Se il tuo codice aveva già ottenuto un riferimento al campo originale, continuano a funzionare:

- La lettura e la scrittura del suo `value`.
- La modifica dei suoi attributi, come `disabled`, `class` e `style`, tranne `type`, `value` e `list`.
- I suoi listener `focus`, `blur`, `keydown`, `keypress`, `keyup`, `input` e `change`. Ricevono una copia dell'evento.

Tutto il resto non funziona, ad esempio `focus()`, `select()`, `setCustomValidity()` o i listener per `paste`. Recupera di nuovo l'elemento dopo l'inizializzazione. I selettori come `input[type=password]` non corrispondono al nuovo campo. Gli attributi che modifichi sul nuovo campo non vengono riportati sull'originale da `destroy()`.

**Un pulsante "mostra password"** non può funzionare cambiando il `type`, perché la maschera rimane. La libreria non ne fornisce uno.

**Copiare, tagliare e trascinare** la password fuori dal campo sono operazioni bloccate, come nei campi password nativi. Il menu contestuale di Chrome mostra solo i caratteri della maschera. Su Linux, Chrome inserisce il testo selezionato nella selezione primaria (incolla con il tasto centrale), come fa anche per i campi password nativi.

**Il browser tratta la password come testo normale**, quindi alcune protezioni dei campi password nativi vengono perse:

- La password è esposta nell'albero di accessibilità. Gli screen reader potrebbero leggerla ad alta voce, e altri software con accesso a quell'albero possono leggerla.
- Se il server risponde alla richiesta POST del form direttamente con una pagina, Chrome salva i dati inviati, password inclusa, in chiaro nei file di sessione del profilo dell'utente. Rispondi con un reindirizzamento (come `303 See Other`) oppure invia il form con `fetch`. Questo vale anche per la versione 4.x.
- Non usare mai `method="get"` per un form con una password.
- Le tastiere dei dispositivi mobili e i metodi di input potrebbero apprendere ciò che viene digitato, come in qualsiasi campo di testo. Questo non è stato verificato.

**Dopo `form.reset()`**, la password è vuota fino al task successivo dell'event loop, se il campo ha un valore predefinito. Un invio con `form.requestSubmit()` subito dopo trasmette il valore predefinito, a meno che il campo non sia `required`: in tal caso la validazione lo blocca. `new FormData(form)` e `form.submit()` subito dopo contengono una password vuota.

**Le estensioni**, come i gestori di password di terze parti, potrebbero comunque riconoscere il campo.

<a id="migrating-from-4x"></a>

## Migrazione dalla versione 4.x

- Nei browser non basati su Chromium, i campi password nativi vengono mantenuti, così come i relativi gestori di password.
- I campi password vengono sostituiti da nuovi elementi. Recupera i riferimenti dopo l'inizializzazione e consulta le [limitazioni](#limitations).
- I campi contengono la password reale invece degli asterischi. Il codice che legge `input.value` ottiene la password.
- L'opzione `asterisk` non ha alcun effetto. Rimuovila.
- `fields` si applica solo ai campi che appartengono al form, e a tutti quelli che corrispondono a un selettore invece che solo al primo.
- È il browser stesso a inviare il form, invece della libreria tramite `form.submit()`. Se uno dei tuoi listener `submit` chiama `preventDefault()`, il form non viene più inviato. Nemmeno un evento `submit` generato direttamente dal tuo codice invia il form: usa `form.requestSubmit()`.
- La callback viene eseguita in modo sincrono e prima dei tuoi listener `submit`. Se genera un errore, il form non viene inviato.
- `destroy()` non sostituisce più il form con una copia precedente all'inizializzazione. Il form, gli altri suoi campi, i loro valori e i tuoi listener di eventi non vengono toccati.
- L'attributo `data-orig-type` e il metodo interno `getState()` non esistono più.
- La build CommonJS ora è `dist/disableautofill.cjs` invece di `dist/disableautofill.cjs.js`. Questo è rilevante solo se fai riferimento al file tramite il suo percorso.

## Esempi

Supponiamo che tu abbia un form come questo:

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

### Nel browser

#### UMD

Includi il file JavaScript del pacchetto UMD nel tuo documento HTML usando un tag `<script>`.

```html
<script src="./dist/disableautofill.js"></script>
```

Poi inizializza lo script nella sezione `<script>` successiva.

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

#### Modulo ES

In alternativa, puoi usare il modulo ES.


```html
<script type="module" src="./dist/disableautofill.es.js"></script>
```

Poi inizializza lo script nella sezione `<script>` seguente. Poiché il modulo è asincrono, è necessario attendere il caricamento completo del DOM prima di inizializzare lo script. In caso contrario, potresti riscontrare l'errore *Disableautofill is undefined*.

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

La funzione `checkForm` è la stessa dell'esempio UMD.

### Con un bundler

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

### Integrazione con React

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

Funziona con React 18 e 19, incluso `StrictMode`. React non è a conoscenza del nuovo campo, quindi tieni presenti queste regole:

- **Non controllare il campo password tramite `value` e `onChange`.** `onChange` non viene chiamato e il render successivo riporta il campo al vecchio stato. Lascialo non controllato e leggi la password da `new FormData(form)` al momento dell'invio oppure da un ref (`ref.current.value`). Se ti serve la password durante la digitazione, ascolta l'evento sul form: `<form onInput={(e) => e.target.matches('.test-pass') && setPassword(e.target.value)}>`. Nemmeno le altre prop di evento sul campo password, come `onBlur`, vengono chiamate.
- **Assegna al campo password un elemento wrapper tutto suo**, come `.input-group` qui sopra. Altrimenti React genera un errore quando rimuove il campo, o quando inserisce un elemento (come un messaggio di errore) subito prima di esso. Metti la condizione sul wrapper: `{visible && <div><input type="password" /></div>}`.
- Le prop come `className`, `style` e `disabled` vengono applicate come di consueto.

Questo è un semplice esempio con React. Puoi modificare il codice in base alle tue esigenze.

### Integrazione con Vue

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

Funziona con Vue 3, inclusi `v-model`, `:class`, `:disabled` e gli eventi elencati nelle [limitazioni](#limitations). Non mettere `v-if` direttamente sul campo password, perché Vue non può rimuovere il nuovo campo. Mettilo invece su un elemento wrapper.

Questo è un semplice esempio con Vue 3. Puoi modificare il codice in base alle tue esigenze.

---

## Sviluppo

#### `npm run dev`

Avvia un server Vite con hot reload.

![](https://i.imgur.com/OeZhi6a.png)

Questa pagina è il punto di ingresso del server di sviluppo. La trovi all'indirizzo `http://localhost:9527/`.

#### `npm run lint`

Esegue il linting con ESLint.

#### `npm run test`

Esegue i test con Vitest.

#### `npm run coverage`

Esegue l'analisi della copertura con Vitest. Dopo aver eseguito questo comando, trovi il report di copertura nella directory `coverage`.
```
http://localhost:9527/coverage/
```

Il report di copertura avrà questo aspetto:

![](https://i.imgur.com/4vQxiB0.png)

### Utilizzo di Docker

Se preferisci usare Docker, ecco cosa devi sapere.

#### Docker Compose

```bash
docker compose up -d --build
```

Il server di sviluppo con hot reload è disponibile all'indirizzo `http://localhost:9527/`.

| Comando | Descrizione |
|---|---|
| `docker compose logs -f` | Segue i log del server di sviluppo. |
| `docker compose exec app npx vitest run` | Esegue i test una sola volta. |
| `docker compose exec app npm run lint` | Esegue il linting. |
| `docker compose exec app npm run coverage` | Esegue l'analisi della copertura. |
| `docker compose exec app npm run build` | Compila la libreria in `dist`. |
| `docker compose down` | Arresta e rimuove il container. |

Dopo aver modificato le dipendenze in `package.json`, esegui `docker compose down -v` e poi `docker compose up -d --build` per reinstallarle.

#### Script npm

| Comando | Descrizione |
|---|---|
| `npm run docker:image-build` | Crea l'immagine Docker. |
| `npm run docker:image-remove` | Rimuove l'immagine Docker. |
| `npm run docker:run` | Esegue l'immagine Docker. |
| `npm run docker:stop` | Arresta il container Docker. |
| `npm run docker:remove` | Arresta e rimuove il container Docker. |
| `npm run docker:test` | Esegue i test nel container Docker. |
| `npm run docker:lint` | Esegue il linting nel container Docker. |
| `npm run docker:coverage` | Esegue l'analisi della copertura nel container Docker. |

## Contribuire

- Crea un branch a partire dal branch master e invia le tue pull request verso il branch master.
- Esegui i comandi `npm run test` e `npm run lint` prima di inviare la pull request. Assicurati che tutti i test vengano superati e che non ci siano errori di linting.

## Informazioni

disableautofill.js è sviluppato da [Terry Lin](https://terryl.in). Grazie a CoLocal per aver sponsorizzato lo sviluppo di questo script. È rilasciato con **licenza MIT**, che ne consente l'uso libero e aperto.

L'autore sviluppa anche PCDIY, una raccolta di [strumenti online gratuiti](https://pcdiy.com) che funzionano nel browser. Puoi comprimere video, convertire HEIC in JPG, rimuovere lo sfondo dalle immagini, formattare JSON ed eseguire codice Python. I file vengono elaborati sul tuo dispositivo, senza caricamenti e senza registrazione.

C'è anche un [blog](https://terryl.in/it/blog).
