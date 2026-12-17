# disableautofill.js

![Desactivar el relleno automático y el autocompletado](https://i.imgur.com/MvWi2Sr.png)

[![codecov](https://codecov.io/gh/terrylinooo/disableautofill.js/branch/master/graph/badge.svg)](https://codecov.io/gh/terrylinooo/disableautofill.js) [![Quality Gate Status](https://sonarcloud.io/api/project_badges/measure?project=terrylinooo_disableautofill.js&metric=alert_status)](https://sonarcloud.io/summary/overall?id=terrylinooo_disableautofill.js)

[English](../README.md) | [繁體中文](README.zh-tw.md) | [简体中文](README.zh-cn.md) | [日本語](README.ja.md) | [한국어](README.ko.md) | [Français](README.fr.md) | [Deutsch](README.de.md) | Español | [Português](README.pt.md) | [Italiano](README.it.md) | [Русский](README.ru.md) | [Türkçe](README.tr.md) | [العربية](README.ar.md) | [Tiếng Việt](README.vi.md) | [Bahasa Indonesia](README.id.md)

**[Probar la demo](https://terrylinooo.github.io/disableautofill.js/es/#demo)** | **[Documentación](https://terrylinooo.github.io/disableautofill.js/es/reference/)**

La solución más sencilla para desactivar el relleno automático y el autocompletado de Google Chrome.

La versión 5 introduce cambios incompatibles; consulte [Migrar desde 4.x](#migrating-from-4x).

## Funcionamiento

Esta biblioteca realiza los siguientes pasos:

* Sustituir cada `<input type="password">` configurado por un nuevo `<input type="text">`. Cambiar el `type` del campo existente no funciona, porque Chrome recuerda que en su momento fue un campo de contraseña.
* Ocultar los caracteres del nuevo campo con la propiedad CSS `-webkit-text-security: disc`. El campo contiene la contraseña real, por lo que el navegador se encarga de la escritura, el pegado, la función de deshacer y los métodos de entrada.
* Añadir un atributo `autocomplete="off"` al formulario y a los nuevos campos.
* Asignar un valor aleatorio al atributo `name` de los nuevos campos para evitar que Google Chrome recuerde lo que se introduce. Los nombres reales se restauran en los datos enviados.

Esto solo ocurre en navegadores basados en Chromium, como Chrome, Edge y Chrome para Android. En los demás navegadores, incluidos Firefox, Safari y todos los navegadores de iOS, los campos de contraseña nativos se quedan como están, al igual que el comportamiento de sus gestores de contraseñas. Un campo de texto enmascarado no es seguro en todas partes: Firefox muestra la contraseña seleccionada en su menú contextual. El callback, `init()` y `destroy()` funcionan en todos los navegadores.

El código fuente consta de estas partes:

- `Main`: Actúa como punto de entrada y se encarga de inicializar y destruir los demás componentes.
- `PasswordField`: Sustituye un campo de contraseña y lo vuelve a colocar en su sitio.
- `listen`: Restaura los nombres cuando se envía el formulario y ejecuta el callback.
- `EventAdapter`: Gestiona la adición y eliminación de eventos del DOM.

## Instalación

#### NPM
```bash
npm install disableautofill
```

o descargue la última versión.

## Uso

```javascript
new Disableautofill(form, options);
```

- `form` Selector CSS o elemento del DOM.
- `options` Las opciones.

### Opciones

opción | valor predeterminado | tipo | nota
---- | --- | --- | ---
fields | [] | array | Los selectores CSS de los campos de contraseña del formulario. Por ejemplo: `['.newpass', '#newpass2']`. Se sustituyen todos los campos `type="password"` del formulario que coincidan; todo lo demás se ignora.
callback | null | function | Para validar los campos del formulario o realizar cualquier otra acción. Recibe el formulario, con los nombres y valores reales. Devuelva `false` para detener el envío.
asterisk | | string | **Obsoleta.** No tiene efecto desde la versión 5.0, salvo una advertencia en la consola. El navegador se encarga de dibujar la máscara.

### Envío del formulario

- El navegador es quien envía el formulario, por lo que la validación de restricciones, el `name` y el `value` del botón pulsado y `event.preventDefault()` en sus propios listeners de `submit` funcionan como siempre.
- El callback se ejecuta antes que sus propios listeners de `submit`. Estos se ejecutan aunque devuelva `false`, así que compruebe `event.defaultPrevented` si envía el formulario con JavaScript.
- `new FormData(form)` siempre contiene los nombres reales. Los propios campos, como `form.password`, tienen sus nombres reales en los listeners de `submit` del formulario mismo, o en los de sus ancestros en fase de propagación (bubbling). Los listeners en fase de captura de `document` o `window` se ejecutan antes de que se restauren los nombres.
- `form.submit()` envía los datos reales, pero no ejecuta el callback. Utilice `form.requestSubmit()` en su lugar.

### Métodos públicos

#### `destroy()`

Elimina los listeners de eventos de la biblioteca y vuelve a colocar los campos de contraseña originales, con sus valores actuales. A partir de ese momento, Chrome los trata de nuevo como campos de contraseña.

#### `init()`

Este método se llama de forma predeterminada al inicializar el script. Puede llamarlo para reinicializar el script después de llamar al método `destroy()`, o para sustituir campos de contraseña que se hayan añadido al formulario más tarde.

<a id="limitations"></a>

### Limitaciones

**Ejecute el script lo antes posible.** Hasta entonces, la página contiene un campo de contraseña real. Es posible que Chrome ya haya rellenado el nombre de usuario, y eso no se deshace.

**El campo de contraseña es otro elemento.** El nuevo campo adopta los atributos (excepto `type`, `name`, `value` y `list`), el valor actual, el foco y la selección. Si su código ya había obtenido una referencia al campo original, lo siguiente sigue funcionando:

- Leer y escribir su `value`.
- Cambiar sus atributos, como `disabled`, `class` y `style`, excepto `type`, `value` y `list`.
- Sus listeners de `focus`, `blur`, `keydown`, `keypress`, `keyup`, `input` y `change`. Reciben una copia del evento.

Lo demás no funciona, por ejemplo `focus()`, `select()`, `setCustomValidity()` o los listeners de `paste`. Vuelva a obtener el elemento después de la inicialización. Los selectores como `input[type=password]` no coinciden con el nuevo campo. Los atributos que cambie en el nuevo campo no se trasladan al llamar a `destroy()`.

**Un botón de «mostrar contraseña»** no puede funcionar cambiando el `type`, porque la máscara se mantiene. La biblioteca no proporciona ninguno.

**Copiar, cortar y arrastrar** la contraseña fuera del campo está bloqueado, como en los campos de contraseña nativos. El menú contextual de Chrome solo muestra los caracteres de la máscara. En Linux, Chrome coloca el texto seleccionado en la selección primaria (pegado con el botón central), algo que también hace con los campos de contraseña nativos.

**El navegador trata la contraseña como texto normal**, por lo que se pierden algunas protecciones de los campos de contraseña nativos:

- La contraseña queda expuesta en el árbol de accesibilidad. Los lectores de pantalla pueden leerla en voz alta, y otros programas con acceso a ese árbol pueden leerla.
- Si el servidor responde a la petición POST del formulario directamente con una página, Chrome guarda los datos enviados, incluida la contraseña, sin cifrar en los archivos de sesión del perfil del usuario. Responda con una redirección (como `303 See Other`) o envíe el formulario con `fetch`. Esto también se aplica a 4.x.
- No utilice nunca `method="get"` en un formulario con contraseña.
- Los teclados móviles y los métodos de entrada pueden aprender lo que se escribe, como en cualquier campo de texto. Esto no se ha verificado.

**Después de `form.reset()`**, la contraseña está vacía hasta la siguiente tarea si el campo tiene un valor predeterminado. Un envío con `form.requestSubmit()` justo después transmite el valor predeterminado, a menos que el campo sea `required`: en ese caso, la validación lo detiene. `new FormData(form)` y `form.submit()` justo después contienen una contraseña vacía.

**Las extensiones**, como los gestores de contraseñas de terceros, pueden seguir reconociendo el campo.

<a id="migrating-from-4x"></a>

## Migrar desde 4.x

- En los navegadores que no están basados en Chromium se conservan los campos de contraseña nativos, y también sus gestores de contraseñas.
- Los campos de contraseña se sustituyen por elementos nuevos. Obtenga las referencias después de la inicialización y consulte las [limitaciones](#limitations).
- Los campos contienen la contraseña real en lugar de asteriscos. El código que lee `input.value` obtiene la contraseña.
- La opción `asterisk` no tiene efecto. Elimínela.
- `fields` solo se aplica a los campos que pertenecen al formulario, y a todos los que coincidan con un selector en lugar de solo al primero.
- El propio navegador envía el formulario, en lugar de que la biblioteca llame a `form.submit()`. Si uno de sus listeners de `submit` llama a `preventDefault()`, el formulario ya no se envía. Un evento `submit` que su código lance por su cuenta tampoco envía el formulario; utilice `form.requestSubmit()`.
- El callback se ejecuta de forma síncrona y antes que sus propios listeners de `submit`. Si lanza un error, el formulario no se envía.
- `destroy()` ya no sustituye el formulario por una copia anterior a la inicialización. El formulario, sus demás campos, los valores de estos y sus listeners de eventos no se tocan.
- El atributo `data-orig-type` y el método interno `getState()` han desaparecido.
- La compilación CommonJS es ahora `dist/disableautofill.cjs` en lugar de `dist/disableautofill.cjs.js`. Esto solo importa si hace referencia al archivo por su ruta.

## Ejemplos

Supongamos que tiene un formulario como este:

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

### En el navegador

#### UMD

Incluya el archivo JavaScript del paquete UMD en su documento HTML mediante una etiqueta `<script>`.

```html
<script src="./dist/disableautofill.js"></script>
```

A continuación, inicialice el script en la siguiente sección `<script>`.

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

#### Módulo ES

También puede utilizar el módulo ES.


```html
<script type="module" src="./dist/disableautofill.es.js"></script>
```

Después, inicialice el script en la sección `<script>` siguiente. Como el módulo es asíncrono, es necesario esperar a que el DOM se cargue por completo antes de inicializar el script. De lo contrario, podría encontrarse con un error *Disableautofill is undefined*.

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

La función `checkForm` es la misma que en el ejemplo de UMD.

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

### Integración con React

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

Esto funciona con React 18 y 19, incluido `StrictMode`. React no sabe que existe el nuevo campo, así que tenga en cuenta estas reglas:

- **No controle el campo de contraseña con `value` y `onChange`.** `onChange` no se llama, y el siguiente renderizado devuelve el campo al estado anterior. Déjelo como no controlado y lea la contraseña de `new FormData(form)` al enviar el formulario o desde una ref (`ref.current.value`). Si necesita la contraseña mientras se escribe, escuche el evento en el formulario: `<form onInput={(e) => e.target.matches('.test-pass') && setPassword(e.target.value)}>`. Las demás props de eventos del campo de contraseña, como `onBlur`, tampoco se llaman.
- **Ponga el campo de contraseña dentro de su propio elemento contenedor**, como `.input-group` en el ejemplo anterior. De lo contrario, React lanza un error cuando elimina el campo o cuando inserta un elemento (como un mensaje de error) justo antes de él. Ponga la condición en el contenedor: `{visible && <div><input type="password" /></div>}`.
- Las props como `className`, `style` y `disabled` se aplican como siempre.

Este es un ejemplo sencillo con React. Puede modificar el código para adaptarlo a sus necesidades.

### Integración con Vue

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

Esto funciona con Vue 3, incluidos `v-model`, `:class`, `:disabled` y los eventos enumerados en las [limitaciones](#limitations). No ponga `v-if` en el propio campo de contraseña, porque Vue no puede eliminar el nuevo campo. Póngalo en un elemento contenedor.

Este es un ejemplo sencillo con Vue 3. Puede modificar el código para adaptarlo a sus necesidades.

---

## Desarrollo

#### `npm run dev`

Inicia un servidor Vite con recarga en caliente.

![](https://i.imgur.com/OeZhi6a.png)

Esta página es el punto de entrada del servidor de desarrollo. Puede encontrarla en `http://localhost:9527/`.

#### `npm run lint`

Ejecuta el linting con ESLint.

#### `npm run test`

Ejecuta las pruebas con Vitest.

#### `npm run coverage`

Ejecuta el análisis de cobertura con Vitest. Una vez ejecutado este comando, encontrará el informe de cobertura en el directorio `coverage`.
```
http://localhost:9527/coverage/
```

Verá un informe de cobertura como este:

![](https://i.imgur.com/4vQxiB0.png)

### Uso con Docker

Si prefiere utilizar Docker, esto es lo que necesita saber.

#### Docker Compose

```bash
docker compose up -d --build
```

El servidor de desarrollo con recarga en caliente está disponible en `http://localhost:9527/`.

| Comando | Descripción |
|---|---|
| `docker compose logs -f` | Sigue los registros del servidor de desarrollo. |
| `docker compose exec app npx vitest run` | Ejecuta las pruebas una vez. |
| `docker compose exec app npm run lint` | Ejecuta el linting. |
| `docker compose exec app npm run coverage` | Ejecuta el análisis de cobertura. |
| `docker compose exec app npm run build` | Compila la biblioteca en `dist`. |
| `docker compose down` | Detiene y elimina el contenedor. |

Después de cambiar las dependencias en `package.json`, ejecute `docker compose down -v` y luego `docker compose up -d --build` para reinstalarlas.

#### Scripts de npm

| Comando | Descripción |
|---|---|
| `npm run docker:image-build` | Construye la imagen de Docker. |
| `npm run docker:image-remove` | Elimina la imagen de Docker. |
| `npm run docker:run` | Ejecuta la imagen de Docker. |
| `npm run docker:stop` | Detiene el contenedor de Docker. |
| `npm run docker:remove` | Detiene y elimina el contenedor de Docker. |
| `npm run docker:test` | Ejecuta las pruebas en el contenedor de Docker. |
| `npm run docker:lint` | Ejecuta el linting en el contenedor de Docker. |
| `npm run docker:coverage` | Ejecuta el análisis de cobertura en el contenedor de Docker. |

## Contribuir

- Cree una rama a partir de la rama master y envíe sus pull requests a la rama master.
- Ejecute los comandos `npm run test` y `npm run lint` antes de enviar su pull request. Asegúrese de que todas las pruebas se superen y de que no haya errores de linting.

## Acerca de

disableautofill.js está desarrollado por [Terry Lin](https://terryl.in). Gracias a CoLocal por patrocinar el desarrollo de este script. Se publica bajo la **licencia MIT**, que permite su uso libre y abierto.

El autor también desarrolla PCDIY, una colección de [herramientas en línea gratuitas](https://pcdiy.com) que funcionan en el navegador. Puede comprimir vídeos, convertir HEIC a JPG, quitar el fondo de una imagen, formatear JSON y ejecutar código Python. Los archivos se procesan en su propio dispositivo, sin subirlos y sin registro.

También puede leer su [blog](https://terryl.in/es/blog).
