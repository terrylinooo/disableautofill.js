# disableautofill.js

![自動入力とオートコンプリート機能を無効化](https://i.imgur.com/MvWi2Sr.png)

[![codecov](https://codecov.io/gh/terrylinooo/disableautofill.js/branch/master/graph/badge.svg)](https://codecov.io/gh/terrylinooo/disableautofill.js) [![Quality Gate Status](https://sonarcloud.io/api/project_badges/measure?project=terrylinooo_disableautofill.js&metric=alert_status)](https://sonarcloud.io/summary/overall?id=terrylinooo_disableautofill.js)

[English](../README.md) | [繁體中文](README.zh-tw.md) | [简体中文](README.zh-cn.md) | 日本語 | [한국어](README.ko.md) | [Français](README.fr.md) | [Deutsch](README.de.md) | [Español](README.es.md) | [Português](README.pt.md) | [Italiano](README.it.md) | [Русский](README.ru.md) | [Türkçe](README.tr.md) | [العربية](README.ar.md) | [Tiếng Việt](README.vi.md) | [Bahasa Indonesia](README.id.md)

**[デモを試す](https://terrylinooo.github.io/disableautofill.js/ja/#demo)** | **[ドキュメント](https://terrylinooo.github.io/disableautofill.js/ja/reference/)**

Google Chrome の自動入力とオートコンプリート機能を無効にする、最も簡単な方法です。

バージョン 5 には破壊的変更が含まれます。[4.x からの移行](#migrating-from-4x)を参照してください。

## 仕組み

このライブラリは次の処理を行います。

* 指定された各 `<input type="password">` を、新しい `<input type="text">` に置き換えます。既存の入力欄の `type` を変更しても効果はありません。Chrome は、それがかつてパスワード入力欄だったことを記憶しているためです。
* CSS プロパティ `-webkit-text-security: disc` で、新しい入力欄の文字を隠します。入力欄には実際のパスワードが入っているため、文字入力、貼り付け、元に戻す操作、IME の処理はブラウザーが行います。
* フォームと新しい入力欄に `autocomplete="off"` 属性を追加します。
* 入力内容を Google Chrome に記憶されないように、新しい入力欄の `name` 属性をランダムな値にします。送信されるデータでは本来の名前に戻ります。

これらの処理は、Chrome、Edge、Android 版 Chrome など、Chromium ベースのブラウザーでのみ行われます。Firefox、Safari、iOS 上のすべてのブラウザーを含むその他のブラウザーでは、ネイティブのパスワード入力欄はそのまま残り、パスワードマネージャーの動作も変わりません。マスクしたテキスト入力欄は、どの環境でも安全というわけではありません。Firefox では、選択したパスワードがコンテキストメニューに表示されます。コールバック、`init()`、`destroy()` はすべてのブラウザーで動作します。

ソースコードは次の要素で構成されています。

- `Main`: エントリーポイントとして、他のコンポーネントの初期化と破棄を担当します。
- `PasswordField`: パスワード入力欄を置き換え、元に戻します。
- `listen`: フォームの送信時に名前を元に戻し、コールバックを実行します。
- `EventAdapter`: DOM イベントの追加と削除を管理します。

## インストール

#### NPM
```bash
npm install disableautofill
```

または、最新のリリースをダウンロードしてください。

## 使い方

```javascript
new Disableautofill(form, options);
```

- `form` CSS セレクターまたは DOM 要素。
- `options` オプション。

### オプション

オプション | デフォルト | 型 | 説明
---- | --- | --- | ---
fields | [] | array | フォーム内のパスワード入力欄の CSS セレクター。例: `['.newpass', '#newpass2']`。フォーム内で一致するすべての `type="password"` 入力欄が置き換えられ、それ以外は無視されます。
callback | null | function | フォームの項目の検証など、任意の処理を行うための関数です。本来の名前と値を持つフォームを受け取ります。`false` を返すと送信を中止します。
asterisk | | string | **非推奨。** 5.0 以降は、コンソールに警告が出ることを除いて効果がありません。マスクはブラウザーが描画します。

### 送信

- フォームはブラウザーが送信するため、制約検証、クリックしたボタンの `name` と `value`、`event.preventDefault()`（独自の `submit` リスナー内での呼び出し）は通常どおり機能します。
- コールバックは、独自の `submit` リスナーより先に実行されます。コールバックが `false` を返してもリスナーは実行されるため、JavaScript でフォームを送信する場合は `event.defaultPrevented` を確認してください。
- `new FormData(form)` には常に本来の名前が含まれます。`form.password` などの入力欄自体が本来の名前を持つのは、フォーム自体の `submit` リスナー内、または祖先要素のバブリングフェーズのリスナー内です。`document` や `window` のキャプチャーフェーズのリスナーは、名前が元に戻る前に実行されます。
- `form.submit()` は実際のデータを送信しますが、コールバックは実行しません。代わりに `form.requestSubmit()` を使用してください。

### 公開メソッド

#### `destroy()`

ライブラリのイベントリスナーを削除し、現在の値を保ったまま元のパスワード入力欄に戻します。それ以降、Chrome はこれらを再びパスワード欄として扱います。

#### `init()`

このメソッドは、スクリプトの初期化時にデフォルトで呼び出されます。`destroy()` メソッドを呼び出した後にスクリプトを再初期化する場合や、後からフォームに追加されたパスワード入力欄を置き換える場合にも呼び出せます。

<a id="limitations"></a>

### 制限事項

**スクリプトはできるだけ早く実行してください。** 実行されるまで、ページには本物のパスワード欄が存在します。Chrome がすでにユーザー名を入力している場合があり、その入力は取り消されません。

**パスワード入力欄は別の要素になります。** 新しい入力欄は、属性（`type`、`name`、`value`、`list` を除く）、現在の値、フォーカス、選択範囲を引き継ぎます。元の入力欄への参照をコードで事前に取得していた場合、次の操作は引き続き機能します。

- `value` の読み取りと書き込み。
- `disabled`、`class`、`style` などの属性の変更。ただし、`type`、`value`、`list` を除きます。
- `focus`、`blur`、`keydown`、`keypress`、`keyup`、`input`、`change` のリスナー。リスナーはイベントのコピーを受け取ります。

`focus()`、`select()`、`setCustomValidity()`、`paste` のリスナーなど、それ以外は機能しません。初期化後に要素を取得し直してください。`input[type=password]` のようなセレクターは、新しい入力欄に一致しません。新しい入力欄で変更した属性は、`destroy()` を呼び出しても元の入力欄に引き継がれません。

**「パスワードを表示」ボタン**は、`type` を変更する方法では機能しません。マスクが残るためです。このライブラリには、そのようなボタンは用意されていません。

**入力欄からのコピー、切り取り、ドラッグ**によるパスワードの取り出しは、ネイティブのパスワード入力欄と同様にブロックされます。Chrome のコンテキストメニューにはマスク文字だけが表示されます。Linux では、Chrome は選択したテキストをプライマリセレクション（中クリックで貼り付け）に入れますが、これはネイティブのパスワード入力欄でも同じです。

**ブラウザーはパスワードを通常のテキストとして扱う**ため、ネイティブのパスワード入力欄が持つ保護の一部が失われます。

- パスワードはアクセシビリティツリーに公開されます。スクリーンリーダーが読み上げる可能性があり、アクセシビリティツリーにアクセスできる他のソフトウェアもパスワードを読み取れます。
- フォームの POST リクエストに対してサーバーがページを直接返すと、Chrome はパスワードを含む送信データを、ユーザープロファイルのセッションファイルに暗号化せずに保存します。リダイレクト（`303 See Other` など）で応答するか、`fetch` でフォームを送信してください。これは 4.x にも当てはまります。
- パスワードを含むフォームには、絶対に `method="get"` を使用しないでください。
- 他のテキスト入力欄と同様に、モバイルキーボードや IME が入力内容を学習する可能性があります。この点は未検証です。

**`form.reset()` の実行後**、入力欄にデフォルト値がある場合、次のタスクまでパスワードは空になります。直後に `form.requestSubmit()` で送信すると、デフォルト値が送信されます。ただし、入力欄が `required` の場合は、検証によって送信が中止されます。直後の `new FormData(form)` と `form.submit()` では、パスワードは空になります。

**拡張機能**（サードパーティー製のパスワードマネージャーなど）は、引き続きこの欄を認識する可能性があります。

<a id="migrating-from-4x"></a>

## 4.x からの移行

- Chromium ベースではないブラウザーでは、ネイティブのパスワード入力欄が維持され、パスワードマネージャーもそのまま機能します。
- パスワード入力欄は新しい要素に置き換えられます。要素への参照は初期化後に取得し、[制限事項](#limitations)を確認してください。
- 入力欄には、アスタリスクではなく実際のパスワードが入ります。`input.value` を読み取るコードはパスワードを取得します。
- `asterisk` オプションは効果がありません。削除してください。
- `fields` はフォームに属する入力欄にのみ適用されます。また、セレクターに一致する最初の入力欄だけでなく、一致するすべての入力欄に適用されます。
- ライブラリが `form.submit()` を呼び出すのではなく、ブラウザー自体がフォームを送信します。独自の `submit` リスナーのいずれかが `preventDefault()` を呼び出すと、フォームは送信されなくなりました。コードで独自にディスパッチした `submit` イベントでもフォームは送信されないため、`form.requestSubmit()` を使用してください。
- コールバックは同期的に、独自の `submit` リスナーより先に実行されます。コールバックがエラーをスローした場合、フォームは送信されません。
- `destroy()` は、フォームを初期化前のコピーに置き換えなくなりました。フォーム、その他の入力欄、それらの値、独自のイベントリスナーには影響しません。
- `data-orig-type` 属性と内部の `getState()` メソッドは削除されました。
- CommonJS ビルドは `dist/disableautofill.cjs` になりました。以前は `dist/disableautofill.cjs.js` でした。影響があるのは、ファイルをパスで参照している場合だけです。

## 例

次のようなフォームがあるとします。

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

### ブラウザーで使用する

#### UMD

HTML ドキュメントで `<script>` タグを使い、UMD パッケージの JavaScript ファイルを読み込みます。

```html
<script src="./dist/disableautofill.js"></script>
```

続いて、次の `<script>` セクションでスクリプトを初期化します。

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

ES module を使用することもできます。


```html
<script type="module" src="./dist/disableautofill.es.js"></script>
```

続いて、後続の `<script>` セクションでスクリプトを初期化します。モジュールは非同期で読み込まれるため、DOM が完全に読み込まれるのを待ってからスクリプトを初期化する必要があります。そうしないと、*Disableautofill is undefined* エラーが発生する可能性があります。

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

`checkForm` 関数は UMD の例と同じです。

### バンドラーで使用する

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

### React との統合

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

`StrictMode` を含め、React 18 と 19 で動作します。React は新しい入力欄の存在を認識しないため、次のルールに注意してください。

- **パスワード入力欄を `value` と `onChange` で制御しないでください。** `onChange` は呼び出されず、次のレンダリングで入力欄が古い state にリセットされます。非制御のままにし、パスワードは送信時に `new FormData(form)` から読み取るか、ref（`ref.current.value`）から読み取ってください。入力中にパスワードが必要な場合は、フォームでイベントを監視します: `<form onInput={(e) => e.target.matches('.test-pass') && setPassword(e.target.value)}>`。`onBlur` など、パスワード入力欄に指定したその他のイベント props も呼び出されません。
- **パスワード入力欄には専用のラッパー要素を用意してください。** 上記の `.input-group` がその例です。ラッパーがないと、React が入力欄を削除するとき、または入力欄の直前に要素（エラーメッセージなど）を挿入するときにエラーをスローします。条件はラッパーに指定してください: `{visible && <div><input type="password" /></div>}`。
- `className`、`style`、`disabled` などの props は通常どおり適用されます。

これは React の簡単な例です。必要に応じてコードを変更してください。

### Vue との統合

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

Vue 3 で動作し、`v-model`、`:class`、`:disabled`、および[制限事項](#limitations)に記載されているイベントにも対応しています。パスワード入力欄自体に `v-if` を指定しないでください。Vue は新しい入力欄を削除できないためです。代わりにラッパー要素に指定してください。

これは Vue 3 の簡単な例です。必要に応じてコードを変更してください。

---

## 開発

#### `npm run dev`

ホットリロードに対応した Vite サーバーを起動します。

![](https://i.imgur.com/OeZhi6a.png)

このページは開発サーバーのエントリーポイントです。`http://localhost:9527/` で確認できます。

#### `npm run lint`

ESLint による lint を実行します。

#### `npm run test`

Vitest でテストを実行します。

#### `npm run coverage`

Vitest でカバレッジ分析を実行します。このコマンドを実行すると、`coverage` ディレクトリにカバレッジレポートが生成されます。
```
http://localhost:9527/coverage/
```

次のようなカバレッジレポートが表示されます。

![](https://i.imgur.com/4vQxiB0.png)

### Docker を使用する

Docker を使用したい場合は、以下を参照してください。

#### Docker Compose

```bash
docker compose up -d --build
```

ホットリロードに対応した開発サーバーは `http://localhost:9527/` で利用できます。

| コマンド | 説明 |
|---|---|
| `docker compose logs -f` | 開発サーバーのログを継続的に表示します。 |
| `docker compose exec app npx vitest run` | テストを 1 回実行します。 |
| `docker compose exec app npm run lint` | lint を実行します。 |
| `docker compose exec app npm run coverage` | カバレッジ分析を実行します。 |
| `docker compose exec app npm run build` | ライブラリを `dist` にビルドします。 |
| `docker compose down` | コンテナを停止して削除します。 |

`package.json` の依存関係を変更した後は、`docker compose down -v` を実行し、続いて `docker compose up -d --build` を実行して依存関係を再インストールしてください。

#### npm スクリプト

| コマンド | 説明 |
|---|---|
| `npm run docker:image-build` | Docker イメージをビルドします。 |
| `npm run docker:image-remove` | Docker イメージを削除します。 |
| `npm run docker:run` | Docker イメージを実行します。 |
| `npm run docker:stop` | Docker コンテナを停止します。 |
| `npm run docker:remove` | Docker コンテナを停止して削除します。 |
| `npm run docker:test` | Docker コンテナ内でテストを実行します。 |
| `npm run docker:lint` | Docker コンテナ内で lint を実行します。 |
| `npm run docker:coverage` | Docker コンテナ内でカバレッジ分析を実行します。 |

## コントリビューション

- master ブランチから新しいブランチを作成し、プルリクエストは master ブランチ宛てに送ってください。
- プルリクエストを送る前に、`npm run test` と `npm run lint` コマンドを実行してください。すべてのテストが成功し、lint エラーがないことを確認してください。

## このプロジェクトについて

disableautofill.js は [Terry Lin](https://terryl.in) が開発しています。このスクリプトの開発を支援してくださった CoLocal に感謝します。**MIT ライセンス**で公開されており、自由かつオープンに利用できます。

作者は、ブラウザだけで使える[無料オンラインツール](https://pcdiy.com/ja)集 PCDIY も開発しています。動画の圧縮、HEIC から JPG への変換、画像の背景透過、JSON の整形、Python のオンライン実行などができます。ファイルは手元の端末で処理されるため、アップロードも登録も不要です。

[ブログ](https://terryl.in/ja/blog)もあわせてご覧ください。
