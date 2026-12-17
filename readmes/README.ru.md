# disableautofill.js

![Отключение автозаполнения и автодополнения](https://i.imgur.com/MvWi2Sr.png)

[![codecov](https://codecov.io/gh/terrylinooo/disableautofill.js/branch/master/graph/badge.svg)](https://codecov.io/gh/terrylinooo/disableautofill.js) [![Quality Gate Status](https://sonarcloud.io/api/project_badges/measure?project=terrylinooo_disableautofill.js&metric=alert_status)](https://sonarcloud.io/summary/overall?id=terrylinooo_disableautofill.js)

[English](../README.md) | [繁體中文](README.zh-tw.md) | [简体中文](README.zh-cn.md) | [日本語](README.ja.md) | [한국어](README.ko.md) | [Français](README.fr.md) | [Deutsch](README.de.md) | [Español](README.es.md) | [Português](README.pt.md) | [Italiano](README.it.md) | Русский | [Türkçe](README.tr.md) | [العربية](README.ar.md) | [Tiếng Việt](README.vi.md) | [Bahasa Indonesia](README.id.md)

**[Открыть демо](https://terrylinooo.github.io/disableautofill.js/ru/#demo)** | **[Документация](https://terrylinooo.github.io/disableautofill.js/ru/reference/)**

Самый простой способ отключить автозаполнение и автодополнение в Google Chrome.

Версия 5 содержит несовместимые изменения, см. [Переход с версии 4.x](#migrating-from-4x).

## Принцип работы

Библиотека выполняет следующие действия:

* Заменяет каждое указанное в настройках поле `<input type="password">` новым полем `<input type="text">`. Менять `type` у существующего поля бесполезно: Chrome помнит, что раньше оно было полем пароля.
* Скрывает символы в новом поле с помощью CSS-свойства `-webkit-text-security: disc`. В поле хранится настоящий пароль, поэтому ввод, вставку, отмену действий и работу методов ввода обеспечивает сам браузер.
* Добавляет атрибут `autocomplete="off"` форме и новым полям.
* Задаёт новым полям случайное значение атрибута `name`, чтобы Google Chrome не запоминал введённые данные. В отправляемых данных восстанавливаются настоящие имена.

Всё это происходит только в браузерах на основе Chromium, таких как Chrome, Edge и Chrome для Android. В остальных браузерах, включая Firefox, Safari и все браузеры на iOS, нативные поля пароля остаются без изменений, как и поведение менеджеров паролей. Текстовое поле с маской безопасно не везде: Firefox показывает выделенный пароль в контекстном меню. Колбэк, `init()` и `destroy()` работают во всех браузерах.

Исходный код состоит из следующих частей:

- `Main`: точка входа, отвечает за инициализацию и уничтожение остальных компонентов.
- `PasswordField`: заменяет поле пароля и возвращает его на место.
- `listen`: восстанавливает имена при отправке формы и вызывает колбэк.
- `EventAdapter`: управляет добавлением и удалением событий DOM.

## Установка

#### NPM
```bash
npm install disableautofill
```

или скачайте последний релиз.

## Использование

```javascript
new Disableautofill(form, options);
```

- `form` CSS-селектор или элемент DOM.
- `options` Параметры.

### Параметры

параметр | по умолчанию | тип | примечание
---- | --- | --- | ---
fields | [] | array | CSS-селекторы полей пароля в форме. Например: `['.newpass', '#newpass2']`. Заменяются все подходящие поля формы с `type="password"`, всё остальное игнорируется.
callback | null | function | Для проверки полей формы или любых других ваших действий. Получает форму с настоящими именами и значениями. Верните `false`, чтобы остановить отправку.
asterisk | | string | **Устарел.** Начиная с версии 5.0 ни на что не влияет, только выводит предупреждение в консоль. Маску отображает браузер.

### Отправка формы

- Форму отправляет браузер, поэтому встроенная проверка ограничений, `name` и `value` нажатой кнопки, а также `event.preventDefault()` в ваших собственных обработчиках `submit` работают как обычно.
- Колбэк выполняется раньше ваших собственных обработчиков `submit`. Они сработают, даже если он вернёт `false`, поэтому проверяйте `event.defaultPrevented`, если отправляете форму с помощью JavaScript.
- `new FormData(form)` всегда содержит настоящие имена. У самих полей, например `form.password`, настоящие имена доступны в обработчиках `submit` на самой форме или в обработчиках на её предках, срабатывающих на фазе всплытия. Обработчики фазы перехвата на `document` или `window` выполняются до восстановления имён.
- `form.submit()` отправляет настоящие данные, но не вызывает колбэк. Используйте вместо него `form.requestSubmit()`.

### Публичные методы

#### `destroy()`

Удаляет обработчики событий библиотеки и возвращает исходные поля пароля с их текущими значениями. После этого Chrome снова считает их полями пароля.

#### `init()`

Этот метод вызывается по умолчанию при инициализации скрипта. Его можно вызвать, чтобы повторно инициализировать скрипт после метода `destroy()` или заменить поля пароля, добавленные в форму позже.

<a id="limitations"></a>

### Ограничения

**Запускайте скрипт как можно раньше.** До этого момента на странице находится настоящее поле пароля. Chrome мог уже подставить имя пользователя, и это не отменяется.

**Поле пароля становится другим элементом.** Новое поле перенимает атрибуты (кроме `type`, `name`, `value` и `list`), текущее значение, фокус и выделение. Если ваш код получил ссылку на исходное поле раньше, продолжает работать следующее:

- Чтение и запись его `value`.
- Изменение его атрибутов, таких как `disabled`, `class` и `style`, кроме `type`, `value` и `list`.
- Его обработчики `focus`, `blur`, `keydown`, `keypress`, `keyup`, `input` и `change`. Они получают копию события.

Всё остальное не работает, например `focus()`, `select()`, `setCustomValidity()` или обработчики `paste`. После инициализации найдите элемент заново. Селекторы вида `input[type=password]` не соответствуют новому полю. Атрибуты, изменённые вами у нового поля, `destroy()` не переносит на исходное.

**Кнопку «Показать пароль»** нельзя реализовать сменой `type`, потому что маска остаётся. Библиотека такую кнопку не предоставляет.

**Копирование, вырезание и перетаскивание** пароля из поля заблокированы, как и в нативных полях пароля. В контекстном меню Chrome видны только символы маски. В Linux Chrome помещает выделенный текст в первичное выделение (вставка средней кнопкой мыши), но так он поступает и с нативными полями пароля.

**Браузер считает пароль обычным текстом**, поэтому часть защиты нативных полей пароля теряется:

- Пароль доступен в дереве специальных возможностей. Программы экранного доступа могут озвучить его, а другие программы с доступом к этому дереву могут его прочитать.
- Если сервер отвечает на POST-запрос формы непосредственно страницей, Chrome сохраняет отправленные данные, включая пароль, в незашифрованном виде в файлах сеанса профиля пользователя. Отвечайте перенаправлением (например, `303 See Other`) или отправляйте форму через `fetch`. Это относится и к версии 4.x.
- Никогда не используйте `method="get"` для формы с паролем.
- Мобильные клавиатуры и методы ввода могут запоминать набранное, как и в любом текстовом поле. Это не проверялось.

**После `form.reset()`** пароль остаётся пустым до следующей задачи цикла событий, если у поля есть значение по умолчанию. Если сразу после этого отправить форму через `form.requestSubmit()`, уйдёт значение по умолчанию, кроме случая, когда поле помечено как `required`: тогда отправку остановит проверка. `new FormData(form)` и `form.submit()` сразу после сброса содержат пустой пароль.

**Расширения**, например сторонние менеджеры паролей, всё равно могут распознать поле.

<a id="migrating-from-4x"></a>

## Переход с версии 4.x

- В браузерах не на основе Chromium сохраняются нативные поля пароля, а вместе с ними и менеджеры паролей.
- Поля пароля заменяются новыми элементами. Получайте ссылки на них после инициализации и ознакомьтесь с [ограничениями](#limitations).
- Поля содержат настоящий пароль, а не звёздочки. Код, который читает `input.value`, получает пароль.
- Параметр `asterisk` ни на что не влияет. Удалите его.
- `fields` применяется только к полям, принадлежащим форме, причём ко всем, которые соответствуют селектору, а не только к первому.
- Форму отправляет сам браузер, а не библиотека вызовом `form.submit()`. Если один из ваших обработчиков `submit` вызывает `preventDefault()`, форма больше не отправляется. Событие `submit`, которое ваш код генерирует самостоятельно, тоже не отправляет форму, используйте `form.requestSubmit()`.
- Колбэк выполняется синхронно и раньше ваших собственных обработчиков `submit`. Если он выбрасывает ошибку, форма не отправляется.
- `destroy()` больше не заменяет форму копией, сделанной до инициализации. Сама форма, остальные её поля, их значения и ваши обработчики событий остаются нетронутыми.
- Атрибут `data-orig-type` и внутренний метод `getState()` удалены.
- Сборка CommonJS теперь находится в `dist/disableautofill.cjs`, а не в `dist/disableautofill.cjs.js`. Это важно, только если вы обращаетесь к файлу по его пути.

## Примеры

Допустим, у вас есть такая форма:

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

### В браузере

#### UMD

Подключите JavaScript-файл пакета UMD к HTML-документу с помощью тега `<script>`.

```html
<script src="./dist/disableautofill.js"></script>
```

Затем инициализируйте скрипт в следующем блоке `<script>`.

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

#### ES-модуль

Также можно использовать ES-модуль.


```html
<script type="module" src="./dist/disableautofill.es.js"></script>
```

Затем инициализируйте скрипт в следующем блоке `<script>`. Поскольку модуль загружается асинхронно, перед инициализацией скрипта необходимо дождаться полной загрузки DOM. Иначе может возникнуть ошибка *Disableautofill is undefined*.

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

Функция `checkForm` такая же, как в примере с UMD.

### Со сборщиком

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

### Интеграция с React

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

Это работает с React 18 и 19, в том числе со `StrictMode`. React не знает о новом поле, поэтому соблюдайте следующие правила:

- **Не управляйте полем пароля через `value` и `onChange`.** `onChange` не вызывается, а следующий рендер возвращает поле в старое состояние. Оставьте поле неуправляемым и читайте пароль из `new FormData(form)` при отправке или через ref (`ref.current.value`). Если пароль нужен во время ввода, слушайте событие на форме: `<form onInput={(e) => e.target.matches('.test-pass') && setPassword(e.target.value)}>`. Другие пропсы событий поля пароля, например `onBlur`, тоже не вызываются.
- **Поместите поле пароля в отдельный элемент-обёртку**, как `.input-group` выше. Иначе React выбросит ошибку при удалении поля или при вставке элемента (например, сообщения об ошибке) непосредственно перед ним. Условие указывайте на обёртке: `{visible && <div><input type="password" /></div>}`.
- Такие пропсы, как `className`, `style` и `disabled`, применяются как обычно.

Это простой пример для React. Вы можете изменить код под свои задачи.

### Интеграция с Vue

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

Это работает с Vue 3, включая `v-model`, `:class`, `:disabled` и события, перечисленные в [ограничениях](#limitations). Не указывайте `v-if` на самом поле пароля, потому что Vue не сможет удалить новое поле. Укажите его на элементе-обёртке.

Это простой пример для Vue 3. Вы можете изменить код под свои задачи.

---

## Разработка

#### `npm run dev`

Запускает сервер Vite с горячей перезагрузкой.

![](https://i.imgur.com/OeZhi6a.png)

Эта страница служит точкой входа сервера разработки. Она доступна по адресу `http://localhost:9527/`.

#### `npm run lint`

Запускает проверку кода с помощью ESLint.

#### `npm run test`

Запускает тесты с помощью Vitest.

#### `npm run coverage`

Запускает анализ покрытия с помощью Vitest. После выполнения этой команды отчёт о покрытии появится в каталоге `coverage`.
```
http://localhost:9527/coverage/
```

Отчёт о покрытии выглядит так:

![](https://i.imgur.com/4vQxiB0.png)

### Использование Docker

Если вы предпочитаете Docker, вот что нужно знать.

#### Docker Compose

```bash
docker compose up -d --build
```

Сервер разработки с горячей перезагрузкой доступен по адресу `http://localhost:9527/`.

| Команда | Описание |
|---|---|
| `docker compose logs -f` | Выводит логи сервера разработки в реальном времени. |
| `docker compose exec app npx vitest run` | Однократно запускает тесты. |
| `docker compose exec app npm run lint` | Запускает линтер. |
| `docker compose exec app npm run coverage` | Запускает анализ покрытия. |
| `docker compose exec app npm run build` | Собирает библиотеку в `dist`. |
| `docker compose down` | Останавливает и удаляет контейнер. |

После изменения зависимостей в `package.json` выполните `docker compose down -v`, а затем `docker compose up -d --build`, чтобы переустановить их.

#### npm-скрипты

| Команда | Описание |
|---|---|
| `npm run docker:image-build` | Собирает образ Docker. |
| `npm run docker:image-remove` | Удаляет образ Docker. |
| `npm run docker:run` | Запускает образ Docker. |
| `npm run docker:stop` | Останавливает контейнер Docker. |
| `npm run docker:remove` | Останавливает и удаляет контейнер Docker. |
| `npm run docker:test` | Запускает тесты в контейнере Docker. |
| `npm run docker:lint` | Запускает линтер в контейнере Docker. |
| `npm run docker:coverage` | Запускает анализ покрытия в контейнере Docker. |

## Участие в разработке

- Создайте ветку от ветки master и отправляйте пул-реквесты обратно в ветку master.
- Перед отправкой пул-реквеста выполните команды `npm run test` и `npm run lint`. Убедитесь, что все тесты проходят и линтер не выдаёт ошибок.

## О проекте

disableautofill.js разрабатывает [Terry Lin](https://terryl.in). Спасибо CoLocal за спонсорскую поддержку разработки этого скрипта. Он распространяется по **лицензии MIT**, допускающей свободное и открытое использование.

Автор также разрабатывает PCDIY, набор [бесплатных онлайн-инструментов](https://pcdiy.com), которые работают в браузере. С их помощью можно сжать видео, конвертировать HEIC в JPG, удалить фон изображения, отформатировать JSON и запустить код на Python. Файлы обрабатываются на вашем устройстве, без загрузки на сервер и без регистрации.

Есть также [блог](https://terryl.in/ru/blog).
