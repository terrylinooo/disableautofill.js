# disableautofill.js

![Tắt tính năng tự động điền và tự động hoàn thành](https://i.imgur.com/MvWi2Sr.png)

[![codecov](https://codecov.io/gh/terrylinooo/disableautofill.js/branch/master/graph/badge.svg)](https://codecov.io/gh/terrylinooo/disableautofill.js) [![Quality Gate Status](https://sonarcloud.io/api/project_badges/measure?project=terrylinooo_disableautofill.js&metric=alert_status)](https://sonarcloud.io/summary/overall?id=terrylinooo_disableautofill.js)

[English](../README.md) | [繁體中文](README.zh-tw.md) | [简体中文](README.zh-cn.md) | [日本語](README.ja.md) | [한국어](README.ko.md) | [Français](README.fr.md) | [Deutsch](README.de.md) | [Español](README.es.md) | [Português](README.pt.md) | [Italiano](README.it.md) | [Русский](README.ru.md) | [Türkçe](README.tr.md) | [العربية](README.ar.md) | Tiếng Việt | [Bahasa Indonesia](README.id.md)

**[Thử bản demo](https://terrylinooo.github.io/disableautofill.js/vi/#demo)** | **[Tài liệu](https://terrylinooo.github.io/disableautofill.js/vi/reference/)**

Giải pháp đơn giản nhất để tắt tính năng tự động điền và tự động hoàn thành của Google Chrome.

Phiên bản 5 có các thay đổi không tương thích ngược, xem [Nâng cấp từ 4.x](#migrating-from-4x).

## Nguyên lý hoạt động

Thư viện này thực hiện các bước sau:

* Thay mỗi `<input type="password">` được cấu hình bằng một `<input type="text">` mới. Đổi `type` của input hiện có không có tác dụng, vì Chrome vẫn nhớ rằng nó từng là input mật khẩu.
* Ẩn các ký tự của input mới bằng thuộc tính CSS `-webkit-text-security: disc`. Input chứa mật khẩu thật, nên việc gõ, dán, hoàn tác và bộ gõ đều do trình duyệt xử lý.
* Thêm thuộc tính `autocomplete="off"` vào form và các input mới.
* Đặt giá trị ngẫu nhiên cho thuộc tính `name` của các input mới để Google Chrome không ghi nhớ nội dung bạn điền. Tên thật được khôi phục trong dữ liệu gửi đi.

Các bước này chỉ diễn ra trên những trình duyệt dựa trên Chromium, chẳng hạn như Chrome, Edge và Chrome cho Android. Trên các trình duyệt khác, bao gồm Firefox, Safari và mọi trình duyệt trên iOS, các input mật khẩu gốc của trình duyệt được giữ nguyên, và hoạt động của trình quản lý mật khẩu cũng vậy. Input văn bản được che ký tự không phải ở đâu cũng an toàn: Firefox hiển thị mật khẩu đang được chọn trong menu ngữ cảnh. Callback, `init()` và `destroy()` hoạt động trên mọi trình duyệt.

Mã nguồn gồm các phần sau:

- `Main`: Đóng vai trò điểm vào, chịu trách nhiệm khởi tạo và hủy các thành phần khác.
- `PasswordField`: Thay thế input mật khẩu và đưa nó trở lại.
- `listen`: Khôi phục tên khi form được gửi và chạy callback.
- `EventAdapter`: Quản lý việc thêm và gỡ các sự kiện DOM.

## Cài đặt

#### NPM
```bash
npm install disableautofill
```

hoặc tải bản phát hành mới nhất.

## Cách dùng

```javascript
new Disableautofill(form, options);
```

- `form` Bộ chọn CSS hoặc phần tử DOM.
- `options` Các tùy chọn.

### Tùy chọn

tùy chọn | mặc định | kiểu | ghi chú 
---- | --- | --- | ---
fields | [] | array | Các bộ chọn CSS của những input mật khẩu trong form. Ví dụ: `['.newpass', '#newpass2']`. Mọi input `type="password"` khớp trong form đều được thay thế, những phần tử khác bị bỏ qua.
callback | null | function | Dùng để kiểm tra các trường của form hoặc làm việc khác tùy ý. Hàm này nhận form với tên và giá trị thật. Trả về `false` để dừng việc gửi form.
asterisk | | string | **Không còn được khuyến nghị (deprecated).** Không có tác dụng kể từ 5.0, ngoại trừ một cảnh báo trong console. Trình duyệt tự vẽ ký tự che.

### Gửi form

- Form do trình duyệt gửi, nên việc kiểm tra ràng buộc (constraint validation), `name` và `value` của nút được nhấp, cũng như `event.preventDefault()` trong các listener `submit` của bạn vẫn hoạt động như bình thường.
- Callback chạy trước các listener `submit` của bạn. Các listener này vẫn chạy khi callback trả về `false`, vì vậy hãy kiểm tra `event.defaultPrevented` nếu bạn gửi form bằng JavaScript.
- `new FormData(form)` luôn chứa tên thật. Bản thân các input, chẳng hạn như `form.password`, mang tên thật trong các listener `submit` gắn trên chính form, hoặc trong các listener ở pha nổi bọt (bubbling) gắn trên phần tử tổ tiên của form. Các listener ở pha bắt (capturing) trên `document` hoặc `window` chạy trước khi tên được khôi phục.
- `form.submit()` gửi dữ liệu thật nhưng không chạy callback. Hãy dùng `form.requestSubmit()` thay thế.

### Các phương thức công khai

#### `destroy()`

Gỡ các event listener của thư viện và đưa các input mật khẩu ban đầu trở lại, kèm theo giá trị hiện tại. Kể từ lúc đó, Chrome lại xem chúng là trường mật khẩu.

#### `init()`

Phương thức này mặc định được gọi khi bạn khởi tạo script. Bạn có thể gọi phương thức này để khởi tạo lại script sau khi gọi phương thức `destroy()`, hoặc để thay thế các input mật khẩu được thêm vào form sau đó.

<a id="limitations"></a>

### Hạn chế

**Hãy chạy script càng sớm càng tốt.** Trước thời điểm đó, trang vẫn chứa một trường mật khẩu thật. Chrome có thể đã điền sẵn tên người dùng, và việc này không được hoàn tác.

**Input mật khẩu là một phần tử khác.** Input mới tiếp nhận các thuộc tính (trừ `type`, `name`, `value` và `list`), giá trị hiện tại, trạng thái focus và vùng chọn. Nếu trước đó mã của bạn đã giữ tham chiếu đến input ban đầu, những điều sau vẫn hoạt động:

- Đọc và ghi `value` của nó.
- Thay đổi các thuộc tính của nó, chẳng hạn như `disabled`, `class` và `style`, ngoại trừ `type`, `value` và `list`.
- Các listener `focus`, `blur`, `keydown`, `keypress`, `keyup`, `input` và `change` của nó. Chúng nhận một bản sao của sự kiện.

Mọi thứ khác đều không hoạt động, chẳng hạn như `focus()`, `select()`, `setCustomValidity()` hay các listener cho `paste`. Hãy truy vấn lại phần tử sau khi khởi tạo. Các bộ chọn như `input[type=password]` không khớp với input mới. Những thuộc tính bạn thay đổi trên input mới không được `destroy()` chuyển sang input ban đầu.

**Nút "hiện mật khẩu"** không thể hoạt động bằng cách đổi `type`, vì lớp che vẫn còn. Thư viện không cung cấp nút này.

**Việc sao chép, cắt và kéo** mật khẩu ra khỏi input bị chặn, giống như với input mật khẩu gốc của trình duyệt. Menu ngữ cảnh của Chrome chỉ hiển thị các ký tự che. Trên Linux, Chrome đưa văn bản được chọn vào vùng chọn chính (primary selection, dán bằng nút chuột giữa), và với input mật khẩu gốc Chrome cũng làm như vậy.

**Trình duyệt xem mật khẩu như văn bản thông thường**, nên một số cơ chế bảo vệ của input mật khẩu gốc không còn nữa:

- Mật khẩu bị lộ trong cây trợ năng (accessibility tree). Trình đọc màn hình có thể đọc to mật khẩu, và phần mềm khác có quyền truy cập cây này có thể đọc được nó.
- Nếu máy chủ phản hồi trực tiếp yêu cầu POST của form bằng một trang, Chrome sẽ lưu dữ liệu đã gửi, bao gồm cả mật khẩu, ở dạng không mã hóa trong các tệp phiên thuộc hồ sơ của người dùng. Hãy phản hồi bằng một chuyển hướng (chẳng hạn như `303 See Other`), hoặc gửi form bằng `fetch`. Điều này cũng áp dụng cho 4.x.
- Tuyệt đối không dùng `method="get"` cho form có mật khẩu.
- Bàn phím di động và bộ gõ có thể học nội dung được gõ, như với mọi input văn bản. Điều này chưa được kiểm chứng.

**Sau `form.reset()`**, mật khẩu sẽ trống cho đến tác vụ (task) tiếp theo nếu input có giá trị mặc định. Nếu gửi form bằng `form.requestSubmit()` ngay sau đó, giá trị mặc định sẽ được gửi đi, trừ khi input là `required`: khi đó bước kiểm tra sẽ chặn việc gửi. `new FormData(form)` và `form.submit()` ngay sau đó chứa mật khẩu trống.

**Các tiện ích mở rộng** như trình quản lý mật khẩu của bên thứ ba vẫn có thể nhận ra trường này.

<a id="migrating-from-4x"></a>

## Nâng cấp từ 4.x

- Trên các trình duyệt không dựa trên Chromium, các input mật khẩu gốc của trình duyệt được giữ lại, và trình quản lý mật khẩu của chúng cũng vậy.
- Các input mật khẩu được thay bằng phần tử mới. Hãy lấy tham chiếu sau khi khởi tạo và xem phần [hạn chế](#limitations).
- Các input chứa mật khẩu thật thay vì dấu sao. Mã đọc `input.value` sẽ nhận được mật khẩu.
- Tùy chọn `asterisk` không có tác dụng. Hãy xóa nó.
- `fields` chỉ áp dụng cho các input thuộc form, và áp dụng cho tất cả input khớp với bộ chọn thay vì chỉ input đầu tiên.
- Trình duyệt tự gửi form, thay vì thư viện gọi `form.submit()`. Nếu một trong các listener `submit` của bạn gọi `preventDefault()`, form sẽ không còn được gửi nữa. Sự kiện `submit` do mã của bạn tự kích hoạt (dispatch) cũng không gửi form, hãy dùng `form.requestSubmit()`.
- Callback chạy đồng bộ và chạy trước các listener `submit` của bạn. Nếu callback ném ra lỗi, form sẽ không được gửi.
- `destroy()` không còn thay form bằng một bản sao từ trước khi khởi tạo. Form, các input khác của form, giá trị của chúng và các event listener của bạn được giữ nguyên.
- Thuộc tính `data-orig-type` và phương thức nội bộ `getState()` không còn nữa.
- Bản build CommonJS nay là `dist/disableautofill.cjs` thay vì `dist/disableautofill.cjs.js`. Điều này chỉ ảnh hưởng nếu bạn tham chiếu đến tệp bằng đường dẫn.

## Ví dụ

Giả sử bạn có một form như sau:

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

### Trong trình duyệt

#### UMD

Nhúng tệp JavaScript của gói UMD vào tài liệu HTML bằng thẻ `<script>`.

```html
<script src="./dist/disableautofill.js"></script>
```

Sau đó, khởi tạo script trong phần `<script>` kế tiếp.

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

Hoặc bạn có thể dùng ES module.


```html
<script type="module" src="./dist/disableautofill.es.js"></script>
```

Sau đó, khởi tạo script trong phần `<script>` tiếp theo. Vì module chạy bất đồng bộ, cần đợi DOM tải xong hoàn toàn rồi mới khởi tạo script. Nếu không, bạn có thể gặp lỗi *Disableautofill is undefined*.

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

Hàm `checkForm` giống như trong ví dụ UMD.

### Với bundler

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

### Tích hợp với React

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

Cách này hoạt động với React 18 và 19, kể cả `StrictMode`. React không biết đến input mới, vì vậy hãy lưu ý các quy tắc sau:

- **Không kiểm soát input mật khẩu bằng `value` và `onChange`.** `onChange` không được gọi, và lần render kế tiếp sẽ đặt input về state cũ. Hãy để input ở dạng không kiểm soát (uncontrolled), và đọc mật khẩu từ `new FormData(form)` khi gửi hoặc từ một ref (`ref.current.value`). Nếu cần mật khẩu trong lúc người dùng đang gõ, hãy lắng nghe trên form: `<form onInput={(e) => e.target.matches('.test-pass') && setPassword(e.target.value)}>`. Các prop sự kiện khác trên input mật khẩu, chẳng hạn như `onBlur`, cũng không được gọi.
- **Đặt input mật khẩu trong một phần tử bọc riêng**, như `.input-group` ở trên. Nếu không, React sẽ ném ra lỗi khi gỡ input, hoặc khi chèn một phần tử (chẳng hạn như thông báo lỗi) ngay trước nó. Hãy đặt điều kiện trên phần tử bọc: `{visible && <div><input type="password" /></div>}`.
- Các prop như `className`, `style` và `disabled` được áp dụng như bình thường.

Đây là ví dụ đơn giản với React. Bạn có thể sửa mã cho phù hợp với nhu cầu của mình.

### Tích hợp với Vue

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

Cách này hoạt động với Vue 3, bao gồm `v-model`, `:class`, `:disabled` và các sự kiện được liệt kê trong phần [hạn chế](#limitations). Không đặt `v-if` trên chính input mật khẩu, vì Vue không thể gỡ input mới. Thay vào đó, hãy đặt nó trên một phần tử bọc.

Đây là ví dụ đơn giản với Vue 3. Bạn có thể sửa mã cho phù hợp với nhu cầu của mình.

---

## Phát triển

#### `npm run dev`

Khởi động máy chủ Vite có hot reload.

![](https://i.imgur.com/OeZhi6a.png)

Trang này là điểm vào của máy chủ phát triển. Bạn có thể truy cập tại `http://localhost:9527/`.

#### `npm run lint`

Chạy lint bằng ESLint.

#### `npm run test`

Chạy kiểm thử bằng Vitest.

#### `npm run coverage`

Chạy phân tích độ bao phủ bằng Vitest. Sau khi chạy lệnh này, bạn có thể tìm thấy báo cáo độ bao phủ trong thư mục `coverage`.
```
http://localhost:9527/coverage/
```

Bạn sẽ thấy báo cáo độ bao phủ như sau:

![](https://i.imgur.com/4vQxiB0.png)

### Dùng Docker

Nếu bạn muốn dùng Docker, dưới đây là những điều cần biết.

#### Docker Compose

```bash
docker compose up -d --build
```

Máy chủ phát triển có hot reload chạy tại `http://localhost:9527/`.

| Lệnh | Mô tả |
|---|---|
| `docker compose logs -f` | Theo dõi log của máy chủ phát triển. |
| `docker compose exec app npx vitest run` | Chạy kiểm thử một lần. |
| `docker compose exec app npm run lint` | Chạy lint. |
| `docker compose exec app npm run coverage` | Chạy phân tích độ bao phủ. |
| `docker compose exec app npm run build` | Build thư viện vào `dist`. |
| `docker compose down` | Dừng và xóa container. |

Sau khi thay đổi các dependency trong `package.json`, hãy chạy `docker compose down -v` rồi `docker compose up -d --build` để cài đặt lại chúng.

#### npm script

| Lệnh | Mô tả |
|---|---|
| `npm run docker:image-build` | Build Docker image. |
| `npm run docker:image-remove` | Xóa Docker image. |
| `npm run docker:run` | Chạy Docker image. |
| `npm run docker:stop` | Dừng Docker container. |
| `npm run docker:remove` | Dừng và xóa Docker container. |
| `npm run docker:test` | Chạy kiểm thử trong Docker container.  |
| `npm run docker:lint` | Chạy lint trong Docker container.  |
| `npm run docker:coverage` | Chạy phân tích độ bao phủ trong Docker container. |

## Đóng góp

- Vui lòng tạo nhánh từ nhánh master và gửi pull request trở lại nhánh master.
- Chạy các lệnh `npm run test` và `npm run lint` trước khi gửi pull request. Hãy bảo đảm mọi kiểm thử đều đạt và không có lỗi lint.

## Giới thiệu

disableautofill.js do [Terry Lin](https://terryl.in) phát triển. Cảm ơn CoLocal đã tài trợ cho việc phát triển script này. Script được phát hành theo **giấy phép MIT**, cho phép sử dụng tự do và miễn phí.

Tác giả còn phát triển PCDIY, bộ [công cụ trực tuyến miễn phí](https://pcdiy.com) chạy ngay trong trình duyệt. Bạn có thể nén video, chuyển HEIC sang JPG, xóa nền ảnh, định dạng JSON và chạy mã Python. Tệp được xử lý ngay trên thiết bị của bạn, không cần tải lên và không cần đăng ký.

Bạn cũng có thể đọc [blog](https://terryl.in/vi/blog) của tác giả.
