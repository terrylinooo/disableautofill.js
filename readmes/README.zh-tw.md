# disableautofill.js

![停用自動填入與自動完成功能](https://i.imgur.com/MvWi2Sr.png)

[![codecov](https://codecov.io/gh/terrylinooo/disableautofill.js/branch/master/graph/badge.svg)](https://codecov.io/gh/terrylinooo/disableautofill.js) [![Quality Gate Status](https://sonarcloud.io/api/project_badges/measure?project=terrylinooo_disableautofill.js&metric=alert_status)](https://sonarcloud.io/summary/overall?id=terrylinooo_disableautofill.js)

[English](../README.md) | 繁體中文 | [简体中文](README.zh-cn.md) | [日本語](README.ja.md) | [한국어](README.ko.md) | [Français](README.fr.md) | [Deutsch](README.de.md) | [Español](README.es.md) | [Português](README.pt.md) | [Italiano](README.it.md) | [Русский](README.ru.md) | [Türkçe](README.tr.md) | [العربية](README.ar.md) | [Tiếng Việt](README.vi.md) | [Bahasa Indonesia](README.id.md)

**[試用示範](https://terrylinooo.github.io/disableautofill.js/zh-tw/#demo)** | **[文件](https://terrylinooo.github.io/disableautofill.js/zh-tw/reference/)**

停用 Google Chrome 自動填入與自動完成功能最簡單的方法。

第 5 版包含不相容的變更，請參閱[從 4.x 升級](#migrating-from-4x)。

## 運作原理

這個函式庫會執行以下步驟：

* 把每個指定的 `<input type="password">` 換成新的 `<input type="text">`。直接修改原輸入框的 `type` 沒有用，因為 Chrome 會記得它曾經是密碼輸入框。
* 用 CSS 屬性 `-webkit-text-security: disc` 隱藏新輸入框中的字元。輸入框裡存放的是真正的密碼，因此打字、貼上、復原和輸入法都由瀏覽器處理。
* 在表單和新輸入框加上 `autocomplete="off"` 屬性。
* 將新輸入框的 `name` 屬性改為隨機值，避免 Google Chrome 記住你填寫的內容。送出的資料會還原為真正的名稱。

以上步驟只會在以 Chromium 為基礎的瀏覽器中執行，例如 Chrome、Edge 和 Android 版 Chrome。在其他瀏覽器中，包括 Firefox、Safari 以及 iOS 上的所有瀏覽器，原生密碼輸入框會維持原樣，密碼管理工具的行為也不變。以文字輸入框加上遮罩的做法並非在每個瀏覽器都安全：Firefox 會在右鍵選單中顯示選取的密碼。回呼函式、`init()` 和 `destroy()` 在所有瀏覽器中都能使用。

原始碼由以下幾個部分組成：

- `Main`：程式進入點，負責初始化和銷毀其他元件。
- `PasswordField`：替換密碼輸入框，並負責換回原本的輸入框。
- `listen`：在表單送出時還原名稱，並執行回呼函式。
- `EventAdapter`：管理 DOM 事件的新增與移除。

## 安裝

#### NPM
```bash
npm install disableautofill
```

或下載最新的發行版本。

## 使用方式

```javascript
new Disableautofill(form, options);
```

- `form` CSS 選擇器或 DOM 元素。
- `options` 選項。

### 選項

選項 | 預設值 | 型別 | 說明
---- | --- | --- | ---
fields | [] | array | 表單中密碼輸入框的 CSS 選擇器，例如：`['.newpass', '#newpass2']`。表單中所有符合的 `type="password"` 輸入框都會被替換，其他元素一律忽略。
callback | null | function | 用來驗證表單欄位，或執行其他你需要的處理。它會收到表單，其中的名稱和值都是真正的資料。回傳 `false` 可以阻止送出。
asterisk | | string | **已棄用。** 自 5.0 起除了在主控台顯示警告之外，沒有任何作用。遮罩由瀏覽器繪製。

### 表單送出

- 表單由瀏覽器送出，因此約束驗證（constraint validation）、所點擊按鈕的 `name` 和 `value`，以及 `event.preventDefault()`（在你自己的 `submit` 監聽器中呼叫）都能照常運作。
- 回呼函式會在你自己的 `submit` 監聽器之前執行。即使它回傳 `false`，這些監聽器仍會執行，所以如果你用 JavaScript 送出表單資料，請檢查 `event.defaultPrevented`。
- `new FormData(form)` 一律包含真正的名稱。至於輸入框本身（例如 `form.password`），在表單本身的 `submit` 監聽器，或其上層元素的冒泡階段監聽器中，會是真正的名稱。`document` 或 `window` 上的捕獲階段監聽器則會在名稱還原之前執行。
- `form.submit()` 會送出真正的資料，但不會執行回呼函式。請改用 `form.requestSubmit()`。

### 公開方法

#### `destroy()`

移除函式庫的事件監聽器，並換回原本的密碼輸入框，同時保留目前的值。從這時起，Chrome 會再次將它們視為密碼欄位。

#### `init()`

初始化腳本時預設會呼叫這個方法。你可以在呼叫 `destroy()` 方法之後，用它重新初始化腳本，也可以用它替換後來才加入表單的密碼輸入框。

<a id="limitations"></a>

### 限制

**請盡早執行腳本。** 在執行之前，頁面上存在的是真正的密碼欄位。Chrome 可能已經填入使用者名稱，而這個結果不會被復原。

**密碼輸入框會變成另一個元素。** 新輸入框會沿用原本的屬性（`type`、`name`、`value` 和 `list` 除外）、目前的值、焦點和選取範圍。如果你的程式碼先前已取得原輸入框的參照，以下操作仍然有效：

- 讀取和寫入它的 `value`。
- 修改它的屬性，例如 `disabled`、`class` 和 `style`，但 `type`、`value` 和 `list` 除外。
- 它的 `focus`、`blur`、`keydown`、`keypress`、`keyup`、`input` 和 `change` 監聽器。它們會收到事件的副本。

除此之外都無效，例如 `focus()`、`select()`、`setCustomValidity()`，或是 `paste` 的監聽器。請在初始化之後重新取得元素。`input[type=password]` 之類的選擇器不會選到新輸入框。你在新輸入框上修改的屬性，不會在 `destroy()` 時帶回原輸入框。

**「顯示密碼」按鈕**無法靠修改 `type` 來實現，因為遮罩會一直存在。這個函式庫不提供這種按鈕。

**從輸入框複製、剪下和拖曳**密碼都會被阻擋，和原生密碼輸入框一樣。Chrome 的右鍵選單只會顯示遮罩字元。在 Linux 上，Chrome 會將選取的文字放入主要選取區（primary selection，按滑鼠中鍵貼上），原生密碼輸入框也是如此。

**瀏覽器會把密碼當成一般文字處理**，因此會失去原生密碼輸入框的部分保護：

- 密碼會暴露在無障礙樹（accessibility tree）中。螢幕報讀軟體可能會把它唸出來，其他能存取無障礙樹的軟體也能讀取它。
- 如果伺服器直接以頁面回應表單的 POST 請求，Chrome 會將送出的資料（包括密碼）以未加密的形式儲存在使用者設定檔的工作階段檔案中。請以重新導向回應（例如 `303 See Other`），或用 `fetch` 送出表單。4.x 也有這個問題。
- 絕對不要在含有密碼的表單使用 `method="get"`。
- 行動裝置鍵盤和輸入法可能會學習輸入的內容，和任何文字輸入框一樣。這一點尚未經過驗證。

**呼叫 `form.reset()` 之後**，如果輸入框有預設值，密碼在下一個 task 之前會是空的。緊接著用 `form.requestSubmit()` 送出時，會送出預設值，除非輸入框設有 `required`：這時驗證會阻止送出。緊接著執行的 `new FormData(form)` 和 `form.submit()` 則會包含空的密碼。

**擴充功能**（例如第三方密碼管理工具）仍然可能辨識出這個欄位。

<a id="migrating-from-4x"></a>

## 從 4.x 升級

- 在不以 Chromium 為基礎的瀏覽器中，會保留原生密碼輸入框，密碼管理工具也照常運作。
- 密碼輸入框會被新元素取代。請在初始化之後再取得元素參照，並查看[限制](#limitations)。
- 輸入框中存放的是真正的密碼，而不是星號。讀取 `input.value` 的程式碼會取得密碼。
- `asterisk` 選項已沒有作用，請將它移除。
- `fields` 只會套用到屬於該表單的輸入框，而且會套用到所有符合選擇器的輸入框，而不是只有第一個。
- 表單由瀏覽器自行送出，不再由函式庫呼叫 `form.submit()`。如果你的任一個 `submit` 監聽器呼叫了 `preventDefault()`，表單就不會再送出。由你的程式碼自行觸發的 `submit` 事件也不會送出表單，請使用 `form.requestSubmit()`。
- 回呼函式會同步執行，並且在你自己的 `submit` 監聽器之前執行。如果它拋出錯誤，表單就不會送出。
- `destroy()` 不再用初始化之前的副本取代表單。表單、其他輸入框、它們的值以及你的事件監聽器都不會受到影響。
- `data-orig-type` 屬性和內部的 `getState()` 方法已移除。
- CommonJS 版本的檔案現在是 `dist/disableautofill.cjs`，而不是 `dist/disableautofill.cjs.js`。只有在你以路徑引用該檔案時才會受影響。

## 範例

假設你有一個像這樣的表單：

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

### 在瀏覽器中使用

#### UMD

在 HTML 文件中用 `<script>` 標籤引入 UMD 套件的 JavaScript 檔案。

```html
<script src="./dist/disableautofill.js"></script>
```

接著，在下一個 `<script>` 區塊中初始化腳本。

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

你也可以使用 ES module。


```html
<script type="module" src="./dist/disableautofill.es.js"></script>
```

接著，在後面的 `<script>` 區塊中初始化腳本。由於模組是非同步載入的，必須等 DOM 完全載入後才能初始化腳本，否則可能會遇到 *Disableautofill is undefined* 錯誤。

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

`checkForm` 函式與 UMD 範例中的相同。

### 搭配打包工具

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

### 整合 React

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

適用於 React 18 和 19，包括 `StrictMode`。React 並不知道新輸入框的存在，因此請記住以下規則：

- **不要用 `value` 和 `onChange` 控制密碼輸入框。** `onChange` 不會被呼叫，而且下一次渲染會把輸入框重設為舊的 state。請讓它保持非受控（uncontrolled），並在送出時從 `new FormData(form)` 讀取密碼，或從 ref（`ref.current.value`）讀取。如果你需要在輸入過程中取得密碼，請在表單上監聽：`<form onInput={(e) => e.target.matches('.test-pass') && setPassword(e.target.value)}>`。密碼輸入框上的其他事件 prop（例如 `onBlur`）也不會被呼叫。
- **為密碼輸入框加上專屬的外層元素**，就像上面的 `.input-group`。否則，當 React 移除該輸入框，或在它正前方插入元素（例如錯誤訊息）時，會拋出錯誤。請把條件放在外層元素上：`{visible && <div><input type="password" /></div>}`。
- `className`、`style` 和 `disabled` 等 prop 會照常套用。

這是 React 的簡單範例，你可以依照需求修改程式碼。

### 整合 Vue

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

適用於 Vue 3，包括 `v-model`、`:class`、`:disabled` 以及[限制](#limitations)中列出的事件。不要把 `v-if` 直接加在密碼輸入框上，因為 Vue 無法移除新輸入框。請改為加在外層元素上。

這是 Vue 3 的簡單範例，你可以依照需求修改程式碼。

---

## 開發

#### `npm run dev`

啟動支援熱重載的 Vite 伺服器。

![](https://i.imgur.com/OeZhi6a.png)

這個頁面是開發伺服器的入口，網址是 `http://localhost:9527/`。

#### `npm run lint`

使用 ESLint 執行程式碼檢查。

#### `npm run test`

使用 Vitest 執行測試。

#### `npm run coverage`

使用 Vitest 執行覆蓋率分析。執行這個指令後，可以在 `coverage` 目錄中找到覆蓋率報告。
```
http://localhost:9527/coverage/
```

你會看到像這樣的覆蓋率報告：

![](https://i.imgur.com/4vQxiB0.png)

### 使用 Docker

如果你偏好使用 Docker，以下是你需要知道的資訊。

#### Docker Compose

```bash
docker compose up -d --build
```

支援熱重載的開發伺服器網址是 `http://localhost:9527/`。

| 指令 | 說明 |
|---|---|
| `docker compose logs -f` | 持續顯示開發伺服器的記錄。 |
| `docker compose exec app npx vitest run` | 執行一次測試。 |
| `docker compose exec app npm run lint` | 執行程式碼檢查。 |
| `docker compose exec app npm run coverage` | 執行覆蓋率分析。 |
| `docker compose exec app npm run build` | 將函式庫建置到 `dist`。 |
| `docker compose down` | 停止並移除容器。 |

修改 `package.json` 中的相依套件後，請先執行 `docker compose down -v`，再執行 `docker compose up -d --build` 來重新安裝。

#### npm 腳本

| 指令 | 說明 |
|---|---|
| `npm run docker:image-build` | 建置 Docker 映像檔。 |
| `npm run docker:image-remove` | 移除 Docker 映像檔。 |
| `npm run docker:run` | 執行 Docker 映像檔。 |
| `npm run docker:stop` | 停止 Docker 容器。 |
| `npm run docker:remove` | 停止並移除 Docker 容器。 |
| `npm run docker:test` | 在 Docker 容器中執行測試。 |
| `npm run docker:lint` | 在 Docker 容器中執行程式碼檢查。 |
| `npm run docker:coverage` | 在 Docker 容器中執行覆蓋率分析。 |

## 貢獻

- 請從 master 分支建立新分支，並將 pull request 送回 master 分支。
- 送出 pull request 之前，請執行 `npm run test` 和 `npm run lint` 指令，確認所有測試都通過，而且沒有任何 lint 錯誤。

## 關於

disableautofill.js 由 [Terry Lin](https://terryl.in) 開發。感謝 CoLocal 贊助這個腳本的開發。本專案以 **MIT 授權條款**釋出，可自由且開放地使用。

作者另外開發了 PCDIY，這是一套在瀏覽器裡就能使用的[免費線上工具](https://pcdiy.com/zh-tw)，可以壓縮影片、將 HEIC 轉成 JPG、圖片去背、格式化 JSON，也能線上執行 Python。檔案都在你自己的裝置上處理，不用上傳，也免註冊。

也歡迎閱讀作者的[部落格](https://terryl.in/zh-tw/blog)。
