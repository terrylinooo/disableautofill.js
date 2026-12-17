# disableautofill.js

![Automatisches Ausfüllen und Autovervollständigung deaktivieren](https://i.imgur.com/MvWi2Sr.png)

[![codecov](https://codecov.io/gh/terrylinooo/disableautofill.js/branch/master/graph/badge.svg)](https://codecov.io/gh/terrylinooo/disableautofill.js) [![Quality Gate Status](https://sonarcloud.io/api/project_badges/measure?project=terrylinooo_disableautofill.js&metric=alert_status)](https://sonarcloud.io/summary/overall?id=terrylinooo_disableautofill.js)

[English](../README.md) | [繁體中文](README.zh-tw.md) | [简体中文](README.zh-cn.md) | [日本語](README.ja.md) | [한국어](README.ko.md) | [Français](README.fr.md) | Deutsch | [Español](README.es.md) | [Português](README.pt.md) | [Italiano](README.it.md) | [Русский](README.ru.md) | [Türkçe](README.tr.md) | [العربية](README.ar.md) | [Tiếng Việt](README.vi.md) | [Bahasa Indonesia](README.id.md)

**[Demo testen](https://terrylinooo.github.io/disableautofill.js/de/#demo)** | **[Doku](https://terrylinooo.github.io/disableautofill.js/de/reference/)**

Die einfachste Lösung, um das automatische Ausfüllen und die Autovervollständigung von Google Chrome zu deaktivieren.

Version 5 enthält Breaking Changes, siehe [Migration von 4.x](#migrating-from-4x).

## Funktionsweise

Diese Bibliothek führt die folgenden Schritte aus:

* Jedes konfigurierte `<input type="password">` durch ein neues `<input type="text">` ersetzen. Den `type` des vorhandenen Felds zu ändern, funktioniert nicht, weil Chrome sich merkt, dass es einmal ein Passwortfeld war.
* Die Zeichen des neuen Felds mit der CSS-Eigenschaft `-webkit-text-security: disc` verbergen. Das Feld enthält das echte Passwort, sodass sich der Browser um Tippen, Einfügen, Rückgängigmachen und Eingabemethoden kümmert.
* Das Attribut `autocomplete="off"` zum Formular und zu den neuen Feldern hinzufügen.
* Das Attribut `name` der neuen Felder zufällig wählen, damit Google Chrome sich Ihre Eingaben nicht merkt. In den gesendeten Daten werden die echten Namen wiederhergestellt.

Das geschieht nur in Chromium-basierten Browsern wie Chrome, Edge und Chrome für Android. In anderen Browsern, darunter Firefox, Safari und alle Browser unter iOS, bleiben die nativen Passwortfelder unverändert, ebenso das Verhalten der jeweiligen Passwortmanager. Ein maskiertes Textfeld ist nicht überall sicher: Firefox zeigt das markierte Passwort im Kontextmenü an. Der Callback, `init()` und `destroy()` funktionieren in allen Browsern.

Der Quellcode besteht aus diesen Teilen:

- `Main`: Dient als Einstiegspunkt und ist für das Initialisieren und Entfernen der anderen Komponenten zuständig.
- `PasswordField`: Ersetzt ein Passwortfeld und setzt es wieder ein.
- `listen`: Stellt beim Absenden des Formulars die Namen wieder her und führt den Callback aus.
- `EventAdapter`: Verwaltet das Hinzufügen und Entfernen von DOM-Events.

## Installation

#### NPM
```bash
npm install disableautofill
```

oder laden Sie das neueste Release herunter.

## Verwendung

```javascript
new Disableautofill(form, options);
```

- `form` CSS-Selektor oder DOM-Element.
- `options` Die Optionen.

### Optionen

Option | Standardwert | Typ | Hinweis
---- | --- | --- | ---
fields | [] | array | Die CSS-Selektoren der Passwortfelder im Formular. Zum Beispiel: `['.newpass', '#newpass2']`. Alle passenden Felder des Formulars mit `type="password"` werden ersetzt, alles andere wird ignoriert.
callback | null | function | Zum Validieren von Formularfeldern oder für andere eigene Aktionen. Erhält das Formular mit den echten Namen und Werten. Geben Sie `false` zurück, um das Absenden zu verhindern.
asterisk | | string | **Veraltet.** Hat seit 5.0 keine Wirkung mehr, abgesehen von einer Warnung in der Konsole. Die Maskierung übernimmt der Browser.

### Absenden des Formulars

- Das Formular wird vom Browser abgesendet. Daher funktionieren die Constraint-Validierung, `name` und `value` des angeklickten Buttons sowie `event.preventDefault()` in Ihren eigenen `submit`-Listenern wie gewohnt.
- Der Callback läuft vor Ihren eigenen `submit`-Listenern. Diese werden auch dann ausgeführt, wenn er `false` zurückgibt. Prüfen Sie daher `event.defaultPrevented`, wenn Sie das Formular mit JavaScript senden.
- `new FormData(form)` enthält immer die echten Namen. Die Felder selbst, etwa `form.password`, haben ihre echten Namen in `submit`-Listenern am Formular selbst oder in Bubbling-Listenern an übergeordneten Elementen. Capturing-Listener an `document` oder `window` laufen, bevor die Namen wiederhergestellt werden.
- `form.submit()` sendet die echten Daten, führt aber den Callback nicht aus. Verwenden Sie stattdessen `form.requestSubmit()`.

### Öffentliche Methoden

#### `destroy()`

Entfernt die Event-Listener der Bibliothek und setzt die ursprünglichen Passwortfelder mit ihren aktuellen Werten wieder ein. Ab diesem Zeitpunkt behandelt Chrome sie wieder als Passwortfelder.

#### `init()`

Diese Methode wird standardmäßig aufgerufen, wenn Sie das Skript initialisieren. Sie können sie aufrufen, um das Skript nach einem Aufruf von `destroy()` erneut zu initialisieren oder um Passwortfelder zu ersetzen, die dem Formular später hinzugefügt wurden.

<a id="limitations"></a>

### Einschränkungen

**Führen Sie das Skript so früh wie möglich aus.** Bis dahin enthält die Seite ein echtes Passwortfeld. Möglicherweise hat Chrome den Benutzernamen bereits ausgefüllt, was nicht rückgängig gemacht wird.

**Das Passwortfeld ist ein anderes Element.** Das neue Feld übernimmt die Attribute (außer `type`, `name`, `value` und `list`), den aktuellen Wert, den Fokus und die Auswahl. Falls sich Ihr Code schon vorher eine Referenz auf das ursprüngliche Feld geholt hat, funktioniert Folgendes weiterhin:

- Das Lesen und Schreiben von `value`.
- Das Ändern seiner Attribute, etwa `disabled`, `class` und `style`, mit Ausnahme von `type`, `value` und `list`.
- Seine Listener für `focus`, `blur`, `keydown`, `keypress`, `keyup`, `input` und `change`. Sie erhalten eine Kopie des Events.

Alles andere funktioniert nicht, etwa `focus()`, `select()`, `setCustomValidity()` oder Listener für `paste`. Rufen Sie das Element nach der Initialisierung erneut ab. Selektoren wie `input[type=password]` treffen auf das neue Feld nicht zu. Attribute, die Sie am neuen Feld ändern, werden von `destroy()` nicht übernommen.

**Ein Button „Passwort anzeigen“** kann nicht über eine Änderung von `type` funktionieren, weil die Maskierung bestehen bleibt. Die Bibliothek stellt keinen bereit.

**Kopieren, Ausschneiden und Herausziehen** des Passworts aus dem Feld ist blockiert, wie bei nativen Passwortfeldern. Das Kontextmenü von Chrome zeigt nur die Maskierungszeichen. Unter Linux legt Chrome markierten Text in der primären Auswahl ab (Einfügen per Mittelklick), was es auch bei nativen Passwortfeldern tut.

**Der Browser behandelt das Passwort wie gewöhnlichen Text**, sodass einige Schutzmechanismen nativer Passwortfelder verloren gehen:

- Das Passwort ist im Accessibility-Tree offengelegt. Screenreader lesen es möglicherweise laut vor, und andere Software mit Zugriff auf diesen Baum kann es auslesen.
- Wenn der Server die POST-Anfrage des Formulars direkt mit einer Seite beantwortet, speichert Chrome die gesendeten Daten einschließlich des Passworts unverschlüsselt in den Sitzungsdateien des Benutzerprofils. Antworten Sie mit einer Weiterleitung (etwa `303 See Other`) oder senden Sie das Formular mit `fetch`. Das gilt auch für 4.x.
- Verwenden Sie niemals `method="get"` für ein Formular mit einem Passwort.
- Mobile Tastaturen und Eingabemethoden lernen möglicherweise aus dem, was eingegeben wird, wie bei jedem Textfeld. Das wurde nicht überprüft.

**Nach `form.reset()`** ist das Passwort bis zum nächsten Task leer, wenn das Feld einen Standardwert hat. Ein Absenden mit `form.requestSubmit()` unmittelbar danach überträgt den Standardwert, es sei denn, das Feld ist `required`: Dann verhindert die Validierung das Absenden. `new FormData(form)` und `form.submit()` enthalten unmittelbar danach ein leeres Passwort.

**Erweiterungen** wie Passwortmanager von Drittanbietern erkennen das Feld möglicherweise trotzdem.

<a id="migrating-from-4x"></a>

## Migration von 4.x

- In Browsern, die nicht auf Chromium basieren, bleiben die nativen Passwortfelder und damit auch deren Passwortmanager erhalten.
- Die Passwortfelder werden durch neue Elemente ersetzt. Holen Sie sich Referenzen erst nach der Initialisierung und beachten Sie die [Einschränkungen](#limitations).
- Die Felder enthalten das echte Passwort statt Sternchen. Code, der `input.value` liest, erhält das Passwort.
- Die Option `asterisk` hat keine Wirkung. Entfernen Sie sie.
- `fields` gilt nur für Felder, die zum Formular gehören, und zwar für alle, auf die ein Selektor zutrifft, statt nur für das erste.
- Der Browser sendet das Formular selbst ab, statt dass die Bibliothek `form.submit()` aufruft. Wenn einer Ihrer `submit`-Listener `preventDefault()` aufruft, wird das Formular nicht mehr abgesendet. Auch ein `submit`-Event, das Ihr Code selbst auslöst, sendet das Formular nicht ab. Verwenden Sie `form.requestSubmit()`.
- Der Callback läuft synchron und vor Ihren eigenen `submit`-Listenern. Wenn er einen Fehler wirft, wird das Formular nicht abgesendet.
- `destroy()` ersetzt das Formular nicht mehr durch eine Kopie aus der Zeit vor der Initialisierung. Das Formular, seine übrigen Felder, deren Werte und Ihre Event-Listener bleiben unangetastet.
- Das Attribut `data-orig-type` und die interne Methode `getState()` gibt es nicht mehr.
- Der CommonJS-Build ist jetzt `dist/disableautofill.cjs` statt `dist/disableautofill.cjs.js`. Das ist nur relevant, wenn Sie die Datei über ihren Pfad referenzieren.

## Beispiele

Angenommen, Sie haben ein Formular wie dieses:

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

### Im Browser

#### UMD

Binden Sie die JavaScript-Datei des UMD-Pakets mit einem `<script>`-Tag in Ihr HTML-Dokument ein.

```html
<script src="./dist/disableautofill.js"></script>
```

Initialisieren Sie das Skript anschließend im nächsten `<script>`-Abschnitt.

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

#### ES-Modul

Alternativ können Sie das ES-Modul verwenden.


```html
<script type="module" src="./dist/disableautofill.es.js"></script>
```

Initialisieren Sie das Skript dann im darauffolgenden `<script>`-Abschnitt. Da das Modul asynchron ist, müssen Sie warten, bis das DOM vollständig geladen ist, bevor Sie das Skript initialisieren. Andernfalls kann der Fehler *Disableautofill is undefined* auftreten.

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

Die Funktion `checkForm` ist dieselbe wie im UMD-Beispiel.

### Mit einem Bundler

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

### Integration in React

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

Das funktioniert mit React 18 und 19, auch im `StrictMode`. React weiß nichts von dem neuen Feld, beachten Sie daher diese Regeln:

- **Steuern Sie das Passwortfeld nicht über `value` und `onChange`.** `onChange` wird nicht aufgerufen, und das nächste Rendern setzt das Feld auf den alten State zurück. Lassen Sie es unkontrolliert (uncontrolled) und lesen Sie das Passwort beim Absenden aus `new FormData(form)` oder über eine Ref (`ref.current.value`). Wenn Sie das Passwort während der Eingabe benötigen, lauschen Sie am Formular: `<form onInput={(e) => e.target.matches('.test-pass') && setPassword(e.target.value)}>`. Andere Event-Props am Passwortfeld, etwa `onBlur`, werden ebenfalls nicht aufgerufen.
- **Geben Sie dem Passwortfeld ein eigenes Wrapper-Element**, wie `.input-group` oben. Andernfalls wirft React einen Fehler, wenn es das Feld entfernt oder wenn es ein Element (etwa eine Fehlermeldung) direkt davor einfügt. Setzen Sie die Bedingung auf den Wrapper: `{visible && <div><input type="password" /></div>}`.
- Props wie `className`, `style` und `disabled` werden wie gewohnt angewendet.

Dies ist ein einfaches Beispiel für React. Sie können den Code an Ihre Anforderungen anpassen.

### Integration in Vue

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

Das funktioniert mit Vue 3, einschließlich `v-model`, `:class`, `:disabled` und der in den [Einschränkungen](#limitations) aufgeführten Events. Setzen Sie `v-if` nicht auf das Passwortfeld selbst, da Vue das neue Feld nicht entfernen kann. Setzen Sie es stattdessen auf ein Wrapper-Element.

Dies ist ein einfaches Beispiel für Vue 3. Sie können den Code an Ihre Anforderungen anpassen.

---

## Entwicklung

#### `npm run dev`

Startet einen Vite-Server mit Hot Reload.

![](https://i.imgur.com/OeZhi6a.png)

Diese Seite ist der Einstiegspunkt des Entwicklungsservers. Sie finden sie unter `http://localhost:9527/`.

#### `npm run lint`

Führt das Linting mit ESLint aus.

#### `npm run test`

Führt die Tests mit Vitest aus.

#### `npm run coverage`

Führt die Coverage-Analyse mit Vitest aus. Nach dem Ausführen dieses Befehls finden Sie den Coverage-Bericht im Verzeichnis `coverage`.
```
http://localhost:9527/coverage/
```

Der Coverage-Bericht sieht so aus:

![](https://i.imgur.com/4vQxiB0.png)

### Docker verwenden

Wenn Sie lieber mit Docker arbeiten, finden Sie hier alles Nötige.

#### Docker Compose

```bash
docker compose up -d --build
```

Der Entwicklungsserver mit Hot Reload ist unter `http://localhost:9527/` erreichbar.

| Befehl | Beschreibung |
|---|---|
| `docker compose logs -f` | Zeigt die Logs des Entwicklungsservers fortlaufend an. |
| `docker compose exec app npx vitest run` | Führt die Tests einmal aus. |
| `docker compose exec app npm run lint` | Führt das Linting aus. |
| `docker compose exec app npm run coverage` | Führt die Coverage-Analyse aus. |
| `docker compose exec app npm run build` | Baut die Bibliothek nach `dist`. |
| `docker compose down` | Stoppt und entfernt den Container. |

Führen Sie nach Änderungen an den Abhängigkeiten in `package.json` zuerst `docker compose down -v` und dann `docker compose up -d --build` aus, um sie neu zu installieren.

#### npm-Skripte

| Befehl | Beschreibung |
|---|---|
| `npm run docker:image-build` | Baut das Docker-Image. |
| `npm run docker:image-remove` | Entfernt das Docker-Image. |
| `npm run docker:run` | Führt das Docker-Image aus. |
| `npm run docker:stop` | Stoppt den Docker-Container. |
| `npm run docker:remove` | Stoppt und entfernt den Docker-Container. |
| `npm run docker:test` | Führt die Tests im Docker-Container aus. |
| `npm run docker:lint` | Führt das Linting im Docker-Container aus. |
| `npm run docker:coverage` | Führt die Coverage-Analyse im Docker-Container aus. |

## Mitwirken

- Bitte erstellen Sie einen Branch auf Basis des Branches master und reichen Sie Ihre Pull Requests gegen den Branch master ein.
- Führen Sie die Befehle `npm run test` und `npm run lint` aus, bevor Sie Ihren Pull Request einreichen. Stellen Sie sicher, dass alle Tests erfolgreich sind und keine Linting-Fehler vorliegen.

## Über das Projekt

disableautofill.js wird von [Terry Lin](https://terryl.in) entwickelt. Vielen Dank an CoLocal für das Sponsoring der Entwicklung dieses Skripts. Es ist unter der **MIT-Lizenz** veröffentlicht, die eine freie und offene Nutzung erlaubt.

Der Autor entwickelt auch PCDIY, eine Sammlung [kostenloser Online-Tools](https://pcdiy.com), die im Browser laufen. Damit können Sie Videos komprimieren, HEIC in JPG umwandeln, Bildhintergründe entfernen, JSON formatieren und Python-Code ausführen. Die Dateien werden auf Ihrem eigenen Gerät verarbeitet, ohne Upload und ohne Registrierung.

Außerdem gibt es einen [Blog](https://terryl.in/de/blog).
