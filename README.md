# disableautofill.js

![Disable auto-fill, auto-complete functions](https://i.imgur.com/MvWi2Sr.png)

[![codecov](https://codecov.io/gh/terrylinooo/disableautofill.js/branch/master/graph/badge.svg)](https://codecov.io/gh/terrylinooo/disableautofill.js) [![Quality Gate Status](https://sonarcloud.io/api/project_badges/measure?project=terrylinooo_disableautofill.js&metric=alert_status)](https://sonarcloud.io/summary/overall?id=terrylinooo_disableautofill.js)

English | [繁體中文](readmes/README.zh-tw.md) | [简体中文](readmes/README.zh-cn.md) | [日本語](readmes/README.ja.md) | [한국어](readmes/README.ko.md) | [Français](readmes/README.fr.md) | [Deutsch](readmes/README.de.md) | [Español](readmes/README.es.md) | [Português](readmes/README.pt.md) | [Italiano](readmes/README.it.md) | [Русский](readmes/README.ru.md) | [Türkçe](readmes/README.tr.md) | [العربية](readmes/README.ar.md) | [Tiếng Việt](readmes/README.vi.md) | [Bahasa Indonesia](readmes/README.id.md)

**[Try the demo](https://terrylinooo.github.io/disableautofill.js/#demo)** | **[Docs](https://terrylinooo.github.io/disableautofill.js/reference/)**

The easiest solution for disabling Google Chrome auto-fill, auto-complete functions.

Version 5 is a breaking release, see [Migrating from 4.x](#migrating-from-4x).

## Concepts

This library does the following steps:

* Replace each configured `<input type="password">` with a new `<input type="text">`. Changing the `type` of the existing input doesn't work, because Chrome remembers that it was once a password input.
* Hide the characters of the new input with the CSS property `-webkit-text-security: disc`. The input holds the real password, so typing, pasting, undo and input methods are handled by the browser.
* Add an attribute `autocomplete="off"` on the form and the new inputs.
* Randomize the attribute `name` of the new inputs in order to prevent Google Chrome from remembering what you fill. The real names are restored for the submitted data.

This only happens in browsers based on Chromium, such as Chrome, Edge and Chrome for Android. In other browsers, including Firefox, Safari and every browser on iOS, the native password inputs stay as they are, and so does the behavior of their password managers. A masked text input isn't safe everywhere: Firefox shows the selected password in its context menu. The callback, `init()` and `destroy()` work in all browsers.

The source code consists of these parts:

- `Main`: Acts as the entry point, responsible for initializing and destroying the other components.
- `PasswordField`: Replaces a password input, and puts it back.
- `listen`: Restores the names when the form is submitted, and runs the callback.
- `EventAdapter`: Manages the addition and removal of DOM events.

## Install

#### NPM
```bash
npm install disableautofill
```

or download the latest release.

## Usage

```javascript
new Disableautofill(form, options);
```

- `form` CSS selector or DOM element.
- `options` The options.

### Options

option | default | type | note 
---- | --- | --- | ---
fields | [] | array | The CSS selectors of the password inputs in the form. For example: `['.newpass', '#newpass2']`. All matching `type="password"` inputs of the form are replaced, anything else is ignored.
callback | null | function | To validate form fields or something you can do. It receives the form, with the real names and values. Return `false` to stop the submission.
asterisk | | string | **Deprecated.** It has no effect since 5.0, except for a warning in the console. The browser draws the mask.

### Submission

- The form is submitted by the browser, so constraint validation, the `name` and `value` of the clicked button, and `event.preventDefault()` in your own `submit` listeners work as usual.
- The callback runs before your own `submit` listeners. They still run if it returns `false`, so check `event.defaultPrevented` if you send the form with JavaScript.
- `new FormData(form)` always contains the real names. The inputs themselves, such as `form.password`, have their real names in `submit` listeners on the form itself, or in bubbling ones on its ancestors. Capturing listeners on `document` or `window` run before the names are restored.
- `form.submit()` sends the real data, but doesn't run the callback. Use `form.requestSubmit()` instead.

### Public Methods

#### `destroy()`

Removes the event listeners of the library and puts the original password inputs back, with their current values. From then on, Chrome treats them as password fields again.

#### `init()`

This method is called by default when you initialize the script. You can call this method to re-initialize the script after calling the `destroy()` method, or to replace password inputs that were added to the form later.

<a id="limitations"></a>

### Limitations

**Run the script as early as possible.** Until then, the page contains a real password field. Chrome may already have filled in the username, which isn't undone.

**The password input is another element.** The new input takes over the attributes (except `type`, `name`, `value` and `list`), the current value, the focus and the selection. If your code got hold of the original input before, this keeps working:

- Reading and writing its `value`.
- Changing its attributes, such as `disabled`, `class` and `style`, except for `type`, `value` and `list`.
- Its `focus`, `blur`, `keydown`, `keypress`, `keyup`, `input` and `change` listeners. They receive a copy of the event.

Anything else doesn't, such as `focus()`, `select()`, `setCustomValidity()`, or listeners for `paste`. Look the element up again after the initialization. Selectors like `input[type=password]` don't match the new input. Attributes that you change on the new input aren't carried over by `destroy()`.

**A "show password" button** can't work by changing the `type`, because the mask stays. The library doesn't provide one.

**Copying, cutting and dragging** the password out of the input is blocked, as in native password inputs. The context menu of Chrome only shows the mask characters. On Linux, Chrome puts selected text into the primary selection (middle-click paste), which it does for native password inputs too.

**The browser treats the password as ordinary text**, so some protections of native password inputs are lost:

- The password is exposed in the accessibility tree. Screen readers may read it aloud, and other software with access to that tree can read it.
- If the server answers the POST request of the form directly with a page, Chrome stores the submitted data, including the password, unencrypted in the session files of the user's profile. Answer with a redirect (such as `303 See Other`), or submit the form with `fetch`. This also applies to 4.x.
- Never use `method="get"` for a form with a password.
- Mobile keyboards and input methods may learn what is typed, as in any text input. This hasn't been verified.

**After `form.reset()`**, the password is empty until the next task, if the input has a default value. A submission with `form.requestSubmit()` right after it sends the default value, unless the input is `required`: then the validation stops it. `new FormData(form)` and `form.submit()` right after it contain an empty password.

**Extensions** such as third-party password managers may still recognize the field.

<a id="migrating-from-4x"></a>

## Migrating from 4.x

- In browsers that aren't based on Chromium, the native password inputs are kept, and so are their password managers.
- The password inputs are replaced by new elements. Look up references after the initialization, and check the [limitations](#limitations).
- The inputs contain the real password instead of asterisks. Code that reads `input.value` gets the password.
- The `asterisk` option has no effect. Remove it.
- `fields` only applies to inputs that belong to the form, and to all of them that match a selector instead of the first one.
- The browser submits the form itself, instead of the library calling `form.submit()`. If one of your `submit` listeners calls `preventDefault()`, the form is no longer submitted. A `submit` event that your code dispatches by itself doesn't submit the form either, use `form.requestSubmit()`.
- The callback runs synchronously and before your own `submit` listeners. If it throws an error, the form isn't submitted.
- `destroy()` no longer replaces the form with a copy from before the initialization. The form, its other inputs, their values and your event listeners are left alone.
- The attribute `data-orig-type` and the internal `getState()` method are gone.
- The CommonJS build is now `dist/disableautofill.cjs` instead of `dist/disableautofill.cjs.js`. This only matters if you refer to the file by its path.

## Examples

Assume that you have a form like this:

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

### In the Browser

#### UMD

Include the UMD package's JavaScript file in your HTML document using a `<script>` tag.

```html
<script src="./dist/disableautofill.js"></script>
```

And then, initialize the script in the next `<script>` section.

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

#### ES module

Or, you can use ES module.


```html
<script type="module" src="./dist/disableautofill.es.js"></script>
```

Then, initialize the script in the subsequent `<script>` section. Since the module is asynchronous, it's necessary to wait for the DOM to fully load before initializing the script. If you don't, you might encounter a *Disableautofill is undefined* error.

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

The `checkForm` function is the same as in the UMD example.

### With a Bundler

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

### Integrate with React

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

This works with React 18 and 19, including `StrictMode`. React doesn't know about the new input, so keep these rules in mind:

- **Don't control the password input by `value` and `onChange`.** `onChange` isn't called, and the next render resets the input to the old state. Leave it uncontrolled, and read the password from `new FormData(form)` when submitting or from a ref (`ref.current.value`). If you need the password while typing, listen on the form: `<form onInput={(e) => e.target.matches('.test-pass') && setPassword(e.target.value)}>`. Other event props on the password input, such as `onBlur`, aren't called either.
- **Give the password input a wrapper element of its own**, like `.input-group` above. Otherwise, React throws an error when it removes the input, or when it inserts an element (such as an error message) right before it. Put the condition on the wrapper: `{visible && <div><input type="password" /></div>}`.
- Props such as `className`, `style` and `disabled` are applied as usual.

This is the simple example of React. You may modify the code to fit your needs.

### Integrate with Vue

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

This works with Vue 3, including `v-model`, `:class`, `:disabled` and the events listed in the [limitations](#limitations). Don't put `v-if` on the password input itself, because Vue can't remove the new input. Put it on a wrapper element instead.

This is the simple example of Vue 3. You may modify the code to fit your needs.

---

## Development

#### `npm run dev`

Starts a Vite server with hot reload.

![](https://i.imgur.com/OeZhi6a.png)

This page is the entry point of the development server. You can find it at `http://localhost:9527/`.

#### `npm run lint`

Executes linting by ESLint.

#### `npm run test`

Runs tests by Vitest.

#### `npm run coverage`

Runs coverage analysis by Vitest. Once you run this command, you can find the coverage report in the `coverage` directory.
```
http://localhost:9527/coverage/
```

You will see the coverage report like this:

![](https://i.imgur.com/4vQxiB0.png)

### Using Docker

If Docker is your preferred choice, here's what you need to know.

#### Docker Compose

```bash
docker compose up -d --build
```

The development server with hot reload is available at `http://localhost:9527/`.

| Command | Description |
|---|---|
| `docker compose logs -f` | Follows the development server logs. |
| `docker compose exec app npx vitest run` | Runs tests once. |
| `docker compose exec app npm run lint` | Executes linting. |
| `docker compose exec app npm run coverage` | Runs coverage analysis. |
| `docker compose exec app npm run build` | Builds the library into `dist`. |
| `docker compose down` | Stops and removes the container. |

After changing the dependencies in `package.json`, run `docker compose down -v` and then `docker compose up -d --build` to reinstall them.

#### npm scripts

| Command | Description |
|---|---|
| `npm run docker:image-build` | Builds the Docker image. |
| `npm run docker:image-remove` | Removes the Docker image. |
| `npm run docker:run` | Runs the Docker image. |
| `npm run docker:stop` | Stops the Docker container. |
| `npm run docker:remove` | Stops and removes the Docker container. |
| `npm run docker:test` | Runs tests in the Docker container.  |
| `npm run docker:lint` | Executes linting in the Docker container.  |
| `npm run docker:coverage` | Runs coverage analysis in the Docker container. |

## Contributing

- Please create a branch off of the master branch and submit your pull requests back to the master branch.
- Run the commands `npm run test` and `npm run lint` before submitting your pull request. Ensure that all tests pass and there are no linting errors.

## About

disableautofill.js is developed by [Terry Lin](https://terryl.in). Thanks to CoLocal for sponsoring the development of this script. It is released under the **MIT license**, allowing for free and open use.

The author also builds PCDIY, a collection of [free online tools](https://pcdiy.com/en) that run in the browser. You can compress video, convert HEIC to JPG, remove image backgrounds, format JSON and run Python code. Files are processed on your own device, with no uploads and no sign-up.

There is also a [blog](https://terryl.in/en/blog).
