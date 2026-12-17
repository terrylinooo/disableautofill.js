# disableautofill.js

![자동 입력 및 자동 완성 기능 비활성화](https://i.imgur.com/MvWi2Sr.png)

[![codecov](https://codecov.io/gh/terrylinooo/disableautofill.js/branch/master/graph/badge.svg)](https://codecov.io/gh/terrylinooo/disableautofill.js) [![Quality Gate Status](https://sonarcloud.io/api/project_badges/measure?project=terrylinooo_disableautofill.js&metric=alert_status)](https://sonarcloud.io/summary/overall?id=terrylinooo_disableautofill.js)

[English](../README.md) | [繁體中文](README.zh-tw.md) | [简体中文](README.zh-cn.md) | [日本語](README.ja.md) | 한국어 | [Français](README.fr.md) | [Deutsch](README.de.md) | [Español](README.es.md) | [Português](README.pt.md) | [Italiano](README.it.md) | [Русский](README.ru.md) | [Türkçe](README.tr.md) | [العربية](README.ar.md) | [Tiếng Việt](README.vi.md) | [Bahasa Indonesia](README.id.md)

**[데모 사용해 보기](https://terrylinooo.github.io/disableautofill.js/ko/#demo)** | **[문서](https://terrylinooo.github.io/disableautofill.js/ko/reference/)**

Google Chrome의 자동 입력과 자동 완성 기능을 비활성화하는 가장 쉬운 방법입니다.

버전 5에는 호환성이 깨지는 변경 사항이 있습니다. [4.x에서 마이그레이션](#migrating-from-4x)을 참고하세요.

## 작동 원리

이 라이브러리는 다음 작업을 수행합니다.

* 지정한 각 `<input type="password">`를 새로운 `<input type="text">`로 교체합니다. 기존 입력 필드의 `type`을 변경하는 방법은 효과가 없습니다. Chrome이 해당 필드가 한때 비밀번호 입력 필드였다는 사실을 기억하기 때문입니다.
* CSS 속성 `-webkit-text-security: disc`로 새 입력 필드의 문자를 숨깁니다. 입력 필드에는 실제 비밀번호가 들어 있으므로 입력, 붙여넣기, 실행 취소, 입력기(IME)는 브라우저가 처리합니다.
* 폼과 새 입력 필드에 `autocomplete="off"` 속성을 추가합니다.
* Google Chrome이 입력한 내용을 기억하지 못하도록 새 입력 필드의 `name` 속성을 무작위 값으로 바꿉니다. 제출되는 데이터에서는 실제 이름으로 복원됩니다.

이 작업은 Chrome, Edge, Android용 Chrome 등 Chromium 기반 브라우저에서만 수행됩니다. Firefox, Safari, iOS의 모든 브라우저를 포함한 그 밖의 브라우저에서는 네이티브 비밀번호 입력 필드가 그대로 유지되며, 비밀번호 관리자의 동작도 바뀌지 않습니다. 마스킹한 텍스트 입력 필드가 모든 환경에서 안전한 것은 아닙니다. Firefox는 선택한 비밀번호를 컨텍스트 메뉴에 표시합니다. 콜백, `init()`, `destroy()`는 모든 브라우저에서 작동합니다.

소스 코드는 다음과 같이 구성됩니다.

- `Main`: 진입점 역할을 하며, 다른 구성 요소의 초기화와 제거를 담당합니다.
- `PasswordField`: 비밀번호 입력 필드를 교체하고 원래대로 되돌립니다.
- `listen`: 폼이 제출될 때 이름을 복원하고 콜백을 실행합니다.
- `EventAdapter`: DOM 이벤트의 추가와 제거를 관리합니다.

## 설치

#### NPM
```bash
npm install disableautofill
```

또는 최신 릴리스를 다운로드하세요.

## 사용법

```javascript
new Disableautofill(form, options);
```

- `form` CSS 선택자 또는 DOM 요소입니다.
- `options` 옵션입니다.

### 옵션

옵션 | 기본값 | 타입 | 설명
---- | --- | --- | ---
fields | [] | array | 폼에 있는 비밀번호 입력 필드의 CSS 선택자입니다. 예: `['.newpass', '#newpass2']`. 폼에서 선택자와 일치하는 모든 `type="password"` 입력 필드가 교체되며, 그 외의 요소는 무시됩니다.
callback | null | function | 폼 필드를 검증하거나 그 밖에 필요한 작업을 수행하는 데 사용합니다. 실제 이름과 값이 담긴 폼을 전달받습니다. `false`를 반환하면 제출이 중단됩니다.
asterisk | | string | **지원 중단됨(deprecated).** 5.0부터는 콘솔에 경고를 표시하는 것 외에 아무런 효과가 없습니다. 마스킹은 브라우저가 처리합니다.

### 제출

- 폼은 브라우저가 제출하므로 제약 조건 유효성 검사, 클릭한 버튼의 `name`과 `value`, `event.preventDefault()`(직접 등록한 `submit` 리스너에서 호출)가 평소처럼 작동합니다.
- 콜백은 직접 등록한 `submit` 리스너보다 먼저 실행됩니다. 콜백이 `false`를 반환해도 리스너는 실행되므로, JavaScript로 폼을 전송한다면 `event.defaultPrevented`를 확인하세요.
- `new FormData(form)`에는 항상 실제 이름이 포함됩니다. `form.password` 같은 입력 필드 자체는 폼에 직접 등록한 `submit` 리스너나 상위 요소의 버블링 단계 리스너에서 실제 이름을 가집니다. `document`나 `window`의 캡처 단계 리스너는 이름이 복원되기 전에 실행됩니다.
- `form.submit()`은 실제 데이터를 전송하지만 콜백을 실행하지 않습니다. 대신 `form.requestSubmit()`을 사용하세요.

### 공개 메서드

#### `destroy()`

라이브러리의 이벤트 리스너를 제거하고, 현재 값을 유지한 채 원래 비밀번호 입력 필드로 되돌립니다. 이후 Chrome은 이 필드를 다시 비밀번호 필드로 취급합니다.

#### `init()`

이 메서드는 스크립트를 초기화할 때 기본적으로 호출됩니다. `destroy()` 메서드를 호출한 뒤 스크립트를 다시 초기화하거나, 나중에 폼에 추가된 비밀번호 입력 필드를 교체할 때 호출할 수 있습니다.

<a id="limitations"></a>

### 제한 사항

**스크립트를 가능한 한 빨리 실행하세요.** 실행되기 전까지는 페이지에 실제 비밀번호 필드가 존재합니다. Chrome이 이미 사용자 이름을 채워 넣었을 수 있으며, 이는 되돌려지지 않습니다.

**비밀번호 입력 필드는 다른 요소가 됩니다.** 새 입력 필드는 속성(`type`, `name`, `value`, `list` 제외), 현재 값, 포커스, 선택 영역을 이어받습니다. 코드에서 원래 입력 필드의 참조를 미리 가져온 경우, 다음은 계속 작동합니다.

- `value` 읽기와 쓰기.
- `disabled`, `class`, `style` 등의 속성 변경. 단, `type`, `value`, `list`는 제외됩니다.
- `focus`, `blur`, `keydown`, `keypress`, `keyup`, `input`, `change` 리스너. 리스너는 이벤트의 복사본을 전달받습니다.

`focus()`, `select()`, `setCustomValidity()`, `paste` 리스너 등 그 밖의 것은 작동하지 않습니다. 초기화한 후에 요소를 다시 가져오세요. `input[type=password]` 같은 선택자는 새 입력 필드와 일치하지 않습니다. 새 입력 필드에서 변경한 속성은 `destroy()`를 호출해도 원래 입력 필드로 옮겨지지 않습니다.

**"비밀번호 표시" 버튼**은 `type`을 변경하는 방식으로는 작동하지 않습니다. 마스킹이 그대로 남기 때문입니다. 이 라이브러리는 이러한 버튼을 제공하지 않습니다.

**입력 필드에서 비밀번호를 복사하거나 잘라내거나 드래그하는 동작**은 네이티브 비밀번호 입력 필드와 마찬가지로 차단됩니다. Chrome의 컨텍스트 메뉴에는 마스킹 문자만 표시됩니다. Linux에서는 Chrome이 선택한 텍스트를 프라이머리 셀렉션(primary selection, 마우스 가운데 버튼으로 붙여넣기)에 넣는데, 이는 네이티브 비밀번호 입력 필드에서도 마찬가지입니다.

**브라우저는 비밀번호를 일반 텍스트로 취급하므로** 네이티브 비밀번호 입력 필드의 보호 기능 중 일부가 사라집니다.

- 비밀번호가 접근성 트리에 노출됩니다. 스크린 리더가 비밀번호를 소리 내어 읽을 수 있으며, 접근성 트리에 접근할 수 있는 다른 소프트웨어도 비밀번호를 읽을 수 있습니다.
- 서버가 폼의 POST 요청에 페이지로 직접 응답하면, Chrome은 비밀번호를 포함한 제출 데이터를 사용자 프로필의 세션 파일에 암호화하지 않은 상태로 저장합니다. 리디렉션(예: `303 See Other`)으로 응답하거나 `fetch`로 폼을 제출하세요. 이는 4.x에도 해당됩니다.
- 비밀번호가 있는 폼에는 절대로 `method="get"`을 사용하지 마세요.
- 다른 텍스트 입력 필드와 마찬가지로 모바일 키보드와 입력기가 입력 내용을 학습할 수 있습니다. 이 내용은 아직 검증되지 않았습니다.

**`form.reset()` 호출 후** 입력 필드에 기본값이 있으면 다음 태스크(task)까지 비밀번호가 비어 있습니다. 직후에 `form.requestSubmit()`으로 제출하면 기본값이 전송됩니다. 단, 입력 필드에 `required`가 지정되어 있으면 유효성 검사가 제출을 막습니다. 직후에 실행한 `new FormData(form)`과 `form.submit()`에는 빈 비밀번호가 포함됩니다.

**확장 프로그램**(예: 서드파티 비밀번호 관리자)은 여전히 이 필드를 인식할 수 있습니다.

<a id="migrating-from-4x"></a>

## 4.x에서 마이그레이션

- Chromium 기반이 아닌 브라우저에서는 네이티브 비밀번호 입력 필드가 유지되며, 비밀번호 관리자도 그대로 작동합니다.
- 비밀번호 입력 필드는 새 요소로 교체됩니다. 요소의 참조는 초기화한 후에 가져오고, [제한 사항](#limitations)을 확인하세요.
- 입력 필드에는 별표 대신 실제 비밀번호가 들어 있습니다. `input.value`를 읽는 코드는 비밀번호를 얻게 됩니다.
- `asterisk` 옵션은 효과가 없습니다. 제거하세요.
- `fields`는 폼에 속한 입력 필드에만 적용되며, 선택자와 일치하는 첫 번째 필드만이 아니라 일치하는 모든 필드에 적용됩니다.
- 라이브러리가 `form.submit()`을 호출하는 대신 브라우저가 직접 폼을 제출합니다. 직접 등록한 `submit` 리스너 중 하나라도 `preventDefault()`를 호출하면 이제 폼이 제출되지 않습니다. 코드에서 직접 발생시킨 `submit` 이벤트로도 폼이 제출되지 않으므로 `form.requestSubmit()`을 사용하세요.
- 콜백은 동기적으로, 직접 등록한 `submit` 리스너보다 먼저 실행됩니다. 콜백에서 오류가 발생하면 폼이 제출되지 않습니다.
- `destroy()`는 더 이상 폼을 초기화 이전의 복사본으로 교체하지 않습니다. 폼과 다른 입력 필드, 그 값, 직접 등록한 이벤트 리스너는 그대로 유지됩니다.
- `data-orig-type` 속성과 내부 메서드 `getState()`가 제거되었습니다.
- CommonJS 빌드 파일은 이제 `dist/disableautofill.cjs`입니다. 이전에는 `dist/disableautofill.cjs.js`였습니다. 파일을 경로로 참조하는 경우에만 영향이 있습니다.

## 예제

다음과 같은 폼이 있다고 가정합니다.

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

### 브라우저에서 사용하기

#### UMD

HTML 문서에서 `<script>` 태그로 UMD 패키지의 JavaScript 파일을 불러옵니다.

```html
<script src="./dist/disableautofill.js"></script>
```

이어서 다음 `<script>` 섹션에서 스크립트를 초기화합니다.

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

ES module을 사용할 수도 있습니다.


```html
<script type="module" src="./dist/disableautofill.es.js"></script>
```

그런 다음, 이어지는 `<script>` 섹션에서 스크립트를 초기화합니다. 모듈은 비동기로 로드되므로 DOM이 완전히 로드될 때까지 기다린 후 스크립트를 초기화해야 합니다. 그렇지 않으면 *Disableautofill is undefined* 오류가 발생할 수 있습니다.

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

`checkForm` 함수는 UMD 예제와 동일합니다.

### 번들러와 함께 사용하기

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

### React와 통합하기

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

`StrictMode`를 포함하여 React 18과 19에서 작동합니다. React는 새 입력 필드의 존재를 알지 못하므로 다음 규칙을 지켜 주세요.

- **비밀번호 입력 필드를 `value`와 `onChange`로 제어하지 마세요.** `onChange`는 호출되지 않으며, 다음 렌더링에서 입력 필드가 이전 state로 초기화됩니다. 비제어 상태로 두고, 비밀번호는 제출할 때 `new FormData(form)`에서 읽거나 ref(`ref.current.value`)에서 읽으세요. 입력 중에 비밀번호가 필요하면 폼에서 이벤트를 수신하세요: `<form onInput={(e) => e.target.matches('.test-pass') && setPassword(e.target.value)}>`. `onBlur` 등 비밀번호 입력 필드에 지정한 다른 이벤트 prop도 호출되지 않습니다.
- **비밀번호 입력 필드에 전용 래퍼 요소를 두세요.** 위의 `.input-group`이 그 예입니다. 그렇지 않으면 React가 입력 필드를 제거하거나 입력 필드 바로 앞에 요소(예: 오류 메시지)를 삽입할 때 오류가 발생합니다. 조건은 래퍼에 지정하세요: `{visible && <div><input type="password" /></div>}`.
- `className`, `style`, `disabled` 같은 prop은 평소처럼 적용됩니다.

이것은 React의 간단한 예제입니다. 필요에 맞게 코드를 수정해도 됩니다.

### Vue와 통합하기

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

Vue 3에서 작동하며 `v-model`, `:class`, `:disabled`와 [제한 사항](#limitations)에 나열된 이벤트도 지원합니다. 비밀번호 입력 필드 자체에는 `v-if`를 지정하지 마세요. Vue가 새 입력 필드를 제거할 수 없기 때문입니다. 대신 래퍼 요소에 지정하세요.

이것은 Vue 3의 간단한 예제입니다. 필요에 맞게 코드를 수정해도 됩니다.

---

## 개발

#### `npm run dev`

핫 리로드를 지원하는 Vite 서버를 시작합니다.

![](https://i.imgur.com/OeZhi6a.png)

이 페이지는 개발 서버의 진입점입니다. `http://localhost:9527/`에서 확인할 수 있습니다.

#### `npm run lint`

ESLint로 린트를 실행합니다.

#### `npm run test`

Vitest로 테스트를 실행합니다.

#### `npm run coverage`

Vitest로 커버리지 분석을 실행합니다. 이 명령을 실행하면 `coverage` 디렉터리에서 커버리지 보고서를 확인할 수 있습니다.
```
http://localhost:9527/coverage/
```

다음과 같은 커버리지 보고서가 표시됩니다.

![](https://i.imgur.com/4vQxiB0.png)

### Docker 사용하기

Docker를 선호한다면 다음 내용을 참고하세요.

#### Docker Compose

```bash
docker compose up -d --build
```

핫 리로드를 지원하는 개발 서버는 `http://localhost:9527/`에서 이용할 수 있습니다.

| 명령 | 설명 |
|---|---|
| `docker compose logs -f` | 개발 서버의 로그를 실시간으로 표시합니다. |
| `docker compose exec app npx vitest run` | 테스트를 한 번 실행합니다. |
| `docker compose exec app npm run lint` | 린트를 실행합니다. |
| `docker compose exec app npm run coverage` | 커버리지 분석을 실행합니다. |
| `docker compose exec app npm run build` | 라이브러리를 `dist`에 빌드합니다. |
| `docker compose down` | 컨테이너를 중지하고 제거합니다. |

`package.json`의 의존성을 변경한 후에는 `docker compose down -v`를 실행한 다음 `docker compose up -d --build`를 실행하여 의존성을 다시 설치하세요.

#### npm 스크립트

| 명령 | 설명 |
|---|---|
| `npm run docker:image-build` | Docker 이미지를 빌드합니다. |
| `npm run docker:image-remove` | Docker 이미지를 제거합니다. |
| `npm run docker:run` | Docker 이미지를 실행합니다. |
| `npm run docker:stop` | Docker 컨테이너를 중지합니다. |
| `npm run docker:remove` | Docker 컨테이너를 중지하고 제거합니다. |
| `npm run docker:test` | Docker 컨테이너에서 테스트를 실행합니다. |
| `npm run docker:lint` | Docker 컨테이너에서 린트를 실행합니다. |
| `npm run docker:coverage` | Docker 컨테이너에서 커버리지 분석을 실행합니다. |

## 기여하기

- master 브랜치에서 새 브랜치를 만들고, 풀 리퀘스트는 master 브랜치로 보내 주세요.
- 풀 리퀘스트를 보내기 전에 `npm run test`와 `npm run lint` 명령을 실행하세요. 모든 테스트가 통과하고 린트 오류가 없는지 확인하세요.

## 소개

disableautofill.js는 [Terry Lin](https://terryl.in)이 개발했습니다. 이 스크립트의 개발을 후원해 주신 CoLocal에 감사드립니다. **MIT 라이선스**로 배포되며, 자유롭고 개방적으로 사용할 수 있습니다.

제작자는 브라우저에서 바로 쓰는 [무료 온라인 도구](https://pcdiy.com/ko) 모음 PCDIY도 개발하고 있습니다. 동영상 압축, HEIC를 JPG로 변환, 이미지 배경 제거, JSON 정리, Python 온라인 실행 등을 할 수 있습니다. 파일은 사용자의 기기에서 처리되므로 업로드나 회원 가입이 필요 없습니다.

제작자의 [블로그](https://terryl.in/ko/blog)도 둘러보세요.
