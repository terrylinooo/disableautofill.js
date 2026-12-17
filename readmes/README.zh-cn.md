# disableautofill.js

![禁用自动填充和自动完成功能](https://i.imgur.com/MvWi2Sr.png)

[![codecov](https://codecov.io/gh/terrylinooo/disableautofill.js/branch/master/graph/badge.svg)](https://codecov.io/gh/terrylinooo/disableautofill.js) [![Quality Gate Status](https://sonarcloud.io/api/project_badges/measure?project=terrylinooo_disableautofill.js&metric=alert_status)](https://sonarcloud.io/summary/overall?id=terrylinooo_disableautofill.js)

[English](../README.md) | [繁體中文](README.zh-tw.md) | 简体中文 | [日本語](README.ja.md) | [한국어](README.ko.md) | [Français](README.fr.md) | [Deutsch](README.de.md) | [Español](README.es.md) | [Português](README.pt.md) | [Italiano](README.it.md) | [Русский](README.ru.md) | [Türkçe](README.tr.md) | [العربية](README.ar.md) | [Tiếng Việt](README.vi.md) | [Bahasa Indonesia](README.id.md)

**[试用演示](https://terrylinooo.github.io/disableautofill.js/zh-cn/#demo)** | **[文档](https://terrylinooo.github.io/disableautofill.js/zh-cn/reference/)**

禁用 Google Chrome 自动填充和自动完成功能的最简单方案。

版本 5 包含不兼容的变更，请参阅[从 4.x 迁移](#migrating-from-4x)。

## 工作原理

这个库会执行以下步骤：

* 将每个指定的 `<input type="password">` 替换为新的 `<input type="text">`。直接修改原输入框的 `type` 不起作用，因为 Chrome 会记住它曾经是密码输入框。
* 使用 CSS 属性 `-webkit-text-security: disc` 隐藏新输入框中的字符。输入框中保存的是真实密码，因此键入、粘贴、撤销和输入法都由浏览器处理。
* 为表单和新输入框添加 `autocomplete="off"` 属性。
* 将新输入框的 `name` 属性改为随机值，防止 Google Chrome 记住你填写的内容。提交的数据会恢复为真实的名称。

以上步骤只在基于 Chromium 的浏览器中执行，例如 Chrome、Edge 和 Android 版 Chrome。在其他浏览器中，包括 Firefox、Safari 以及 iOS 上的所有浏览器，原生密码输入框保持原样，密码管理器的行为也不变。带掩码的文本输入框并非在所有浏览器中都安全：Firefox 会在右键菜单中显示选中的密码。回调函数、`init()` 和 `destroy()` 在所有浏览器中都可用。

源代码由以下几部分组成：

- `Main`：程序入口，负责初始化和销毁其他组件。
- `PasswordField`：替换密码输入框，并负责将其还原。
- `listen`：在表单提交时恢复名称，并执行回调函数。
- `EventAdapter`：管理 DOM 事件的添加和移除。

## 安装

#### NPM
```bash
npm install disableautofill
```

或者下载最新的发布版本。

## 用法

```javascript
new Disableautofill(form, options);
```

- `form` CSS 选择器或 DOM 元素。
- `options` 选项。

### 选项

选项 | 默认值 | 类型 | 说明
---- | --- | --- | ---
fields | [] | array | 表单中密码输入框的 CSS 选择器，例如：`['.newpass', '#newpass2']`。表单中所有匹配的 `type="password"` 输入框都会被替换，其他元素一律忽略。
callback | null | function | 用于校验表单字段，或执行你需要的其他处理。它会接收到表单，其中的名称和值都是真实的。返回 `false` 可阻止提交。
asterisk | | string | **已弃用。** 自 5.0 起，除了在控制台输出警告外，不再有任何作用。掩码由浏览器绘制。

### 表单提交

- 表单由浏览器提交，因此约束校验（constraint validation）、所点击按钮的 `name` 和 `value`，以及 `event.preventDefault()`（在你自己的 `submit` 监听器中调用）都能照常工作。
- 回调函数会在你自己的 `submit` 监听器之前执行。即使它返回 `false`，这些监听器仍会执行，因此如果你用 JavaScript 发送表单数据，请检查 `event.defaultPrevented`。
- `new FormData(form)` 始终包含真实的名称。至于输入框本身（例如 `form.password`），在表单自身的 `submit` 监听器，或其祖先元素的冒泡阶段监听器中，使用的是真实的名称。`document` 或 `window` 上的捕获阶段监听器则会在名称恢复之前执行。
- `form.submit()` 会发送真实的数据，但不会执行回调函数。请改用 `form.requestSubmit()`。

### 公共方法

#### `destroy()`

移除该库的事件监听器，并换回原来的密码输入框，同时保留当前的值。从此时起，Chrome 会重新将它们视为密码字段。

#### `init()`

初始化脚本时默认会调用此方法。你可以在调用 `destroy()` 方法之后，用它重新初始化脚本，也可以用它替换后来添加到表单中的密码输入框。

<a id="limitations"></a>

### 限制

**请尽早运行脚本。** 在此之前，页面中存在的是真正的密码字段。Chrome 可能已经填入了用户名，而这一结果不会被撤销。

**密码输入框会变成另一个元素。** 新输入框会继承原有的属性（`type`、`name`、`value` 和 `list` 除外）、当前的值、焦点和选区。如果你的代码此前已经获取了原输入框的引用，以下操作仍然有效：

- 读取和写入它的 `value`。
- 修改它的属性，例如 `disabled`、`class` 和 `style`，但 `type`、`value` 和 `list` 除外。
- 它的 `focus`、`blur`、`keydown`、`keypress`、`keyup`、`input` 和 `change` 监听器。它们会收到事件的副本。

除此之外的操作都无效，例如 `focus()`、`select()`、`setCustomValidity()`，或 `paste` 的监听器。请在初始化之后重新获取元素。`input[type=password]` 之类的选择器不会匹配新输入框。你在新输入框上修改的属性，不会在 `destroy()` 时带回原输入框。

**“显示密码”按钮**无法通过修改 `type` 来实现，因为掩码会一直存在。这个库不提供此类按钮。

**从输入框中复制、剪切和拖动**密码都会被阻止，与原生密码输入框一致。Chrome 的右键菜单只会显示掩码字符。在 Linux 上，Chrome 会将选中的文本放入主选区（primary selection，通过鼠标中键粘贴），原生密码输入框也是如此。

**浏览器会将密码视为普通文本**，因此会失去原生密码输入框的部分保护：

- 密码会暴露在无障碍树（accessibility tree）中。屏幕阅读器可能会将其朗读出来，其他能够访问无障碍树的软件也可以读取它。
- 如果服务器直接以页面响应表单的 POST 请求，Chrome 会将提交的数据（包括密码）以未加密的形式存储在用户配置文件的会话文件中。请以重定向响应（例如 `303 See Other`），或使用 `fetch` 提交表单。4.x 也存在此问题。
- 切勿在包含密码的表单中使用 `method="get"`。
- 移动端键盘和输入法可能会学习所输入的内容，与任何文本输入框一样。这一点尚未经过验证。

**调用 `form.reset()` 之后**，如果输入框有默认值，密码在下一个任务（task）之前会是空的。紧接着使用 `form.requestSubmit()` 提交时，会发送默认值，除非输入框设置了 `required`：此时校验会阻止提交。紧接着执行的 `new FormData(form)` 和 `form.submit()` 则会包含空密码。

**扩展程序**（例如第三方密码管理器）仍有可能识别出该字段。

<a id="migrating-from-4x"></a>

## 从 4.x 迁移

- 在非 Chromium 内核的浏览器中，会保留原生密码输入框，密码管理器也照常工作。
- 密码输入框会被新元素替换。请在初始化之后再获取元素引用，并查看[限制](#limitations)。
- 输入框中保存的是真实密码，而不是星号。读取 `input.value` 的代码会得到密码。
- `asterisk` 选项已不起作用，请将其删除。
- `fields` 只作用于属于该表单的输入框，并且会作用于所有匹配选择器的输入框，而不是仅第一个。
- 表单由浏览器自行提交，不再由库调用 `form.submit()`。如果你的任意一个 `submit` 监听器调用了 `preventDefault()`，表单将不再提交。由你的代码自行派发的 `submit` 事件也不会提交表单，请使用 `form.requestSubmit()`。
- 回调函数会同步执行，并且先于你自己的 `submit` 监听器。如果它抛出错误，表单就不会提交。
- `destroy()` 不再用初始化之前的副本替换表单。表单、其他输入框、它们的值以及你的事件监听器都不受影响。
- `data-orig-type` 属性和内部的 `getState()` 方法已移除。
- CommonJS 构建文件现在是 `dist/disableautofill.cjs`，而不是 `dist/disableautofill.cjs.js`。只有当你通过路径引用该文件时才会受影响。

## 示例

假设你有一个这样的表单：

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

### 在浏览器中使用

#### UMD

在 HTML 文档中使用 `<script>` 标签引入 UMD 包的 JavaScript 文件。

```html
<script src="./dist/disableautofill.js"></script>
```

然后，在下一个 `<script>` 部分中初始化脚本。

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

然后，在后面的 `<script>` 部分中初始化脚本。由于模块是异步加载的，必须等待 DOM 完全加载后再初始化脚本，否则可能会遇到 *Disableautofill is undefined* 错误。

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

`checkForm` 函数与 UMD 示例中的相同。

### 配合打包工具使用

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

### 与 React 集成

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

适用于 React 18 和 19，包括 `StrictMode`。React 并不知道新输入框的存在，因此请牢记以下规则：

- **不要通过 `value` 和 `onChange` 控制密码输入框。** `onChange` 不会被调用，并且下一次渲染会将输入框重置为旧的 state。请让它保持非受控（uncontrolled），并在提交时从 `new FormData(form)` 读取密码，或从 ref（`ref.current.value`）读取。如果你需要在输入过程中获取密码，请在表单上监听：`<form onInput={(e) => e.target.matches('.test-pass') && setPassword(e.target.value)}>`。密码输入框上的其他事件 prop（例如 `onBlur`）也不会被调用。
- **为密码输入框提供一个专属的包裹元素**，就像上面的 `.input-group`。否则，当 React 移除该输入框，或在它正前方插入元素（例如错误消息）时，会抛出错误。请将条件放在包裹元素上：`{visible && <div><input type="password" /></div>}`。
- `className`、`style` 和 `disabled` 等 prop 会照常生效。

这是 React 的简单示例，你可以根据需要修改代码。

### 与 Vue 集成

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

适用于 Vue 3，包括 `v-model`、`:class`、`:disabled` 以及[限制](#limitations)中列出的事件。不要将 `v-if` 直接用在密码输入框上，因为 Vue 无法移除新输入框。请改为用在包裹元素上。

这是 Vue 3 的简单示例，你可以根据需要修改代码。

---

## 开发

#### `npm run dev`

启动支持热重载的 Vite 服务器。

![](https://i.imgur.com/OeZhi6a.png)

此页面是开发服务器的入口，访问地址为 `http://localhost:9527/`。

#### `npm run lint`

使用 ESLint 执行代码检查。

#### `npm run test`

使用 Vitest 运行测试。

#### `npm run coverage`

使用 Vitest 运行覆盖率分析。运行此命令后，可以在 `coverage` 目录中找到覆盖率报告。
```
http://localhost:9527/coverage/
```

你会看到类似这样的覆盖率报告：

![](https://i.imgur.com/4vQxiB0.png)

### 使用 Docker

如果你更喜欢使用 Docker，以下是你需要了解的内容。

#### Docker Compose

```bash
docker compose up -d --build
```

支持热重载的开发服务器地址为 `http://localhost:9527/`。

| 命令 | 说明 |
|---|---|
| `docker compose logs -f` | 持续输出开发服务器的日志。 |
| `docker compose exec app npx vitest run` | 运行一次测试。 |
| `docker compose exec app npm run lint` | 执行代码检查。 |
| `docker compose exec app npm run coverage` | 运行覆盖率分析。 |
| `docker compose exec app npm run build` | 将库构建到 `dist`。 |
| `docker compose down` | 停止并移除容器。 |

修改 `package.json` 中的依赖后，请先运行 `docker compose down -v`，再运行 `docker compose up -d --build` 以重新安装依赖。

#### npm 脚本

| 命令 | 说明 |
|---|---|
| `npm run docker:image-build` | 构建 Docker 镜像。 |
| `npm run docker:image-remove` | 移除 Docker 镜像。 |
| `npm run docker:run` | 运行 Docker 镜像。 |
| `npm run docker:stop` | 停止 Docker 容器。 |
| `npm run docker:remove` | 停止并移除 Docker 容器。 |
| `npm run docker:test` | 在 Docker 容器中运行测试。 |
| `npm run docker:lint` | 在 Docker 容器中执行代码检查。 |
| `npm run docker:coverage` | 在 Docker 容器中运行覆盖率分析。 |

## 贡献

- 请从 master 分支创建新分支，并将 pull request 提交回 master 分支。
- 提交 pull request 之前，请运行 `npm run test` 和 `npm run lint` 命令，确保所有测试通过，并且没有任何 lint 错误。

## 关于

disableautofill.js 由 [Terry Lin](https://terryl.in) 开发。感谢 CoLocal 赞助此脚本的开发。本项目基于 **MIT 许可证**发布，可自由、开放地使用。

作者还开发了 PCDIY，这是一套在浏览器中即可使用的[免费在线工具](https://pcdiy.com)，可以压缩视频、将 HEIC 转换为 JPG、去除图片背景、格式化 JSON，也能在线运行 Python。文件都在你自己的设备上处理，无需上传，也无需注册。

也欢迎阅读作者的[博客](https://terryl.in/zh-cn/blog)。
