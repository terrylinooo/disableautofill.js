# disableautofill.js

![تعطيل ميزتي الملء التلقائي والإكمال التلقائي](https://i.imgur.com/MvWi2Sr.png)

[![codecov](https://codecov.io/gh/terrylinooo/disableautofill.js/branch/master/graph/badge.svg)](https://codecov.io/gh/terrylinooo/disableautofill.js) [![Quality Gate Status](https://sonarcloud.io/api/project_badges/measure?project=terrylinooo_disableautofill.js&metric=alert_status)](https://sonarcloud.io/summary/overall?id=terrylinooo_disableautofill.js)

[English](../README.md) | [繁體中文](README.zh-tw.md) | [简体中文](README.zh-cn.md) | [日本語](README.ja.md) | [한국어](README.ko.md) | [Français](README.fr.md) | [Deutsch](README.de.md) | [Español](README.es.md) | [Português](README.pt.md) | [Italiano](README.it.md) | [Русский](README.ru.md) | [Türkçe](README.tr.md) | العربية | [Tiếng Việt](README.vi.md) | [Bahasa Indonesia](README.id.md)

**[جرّب العرض](https://terrylinooo.github.io/disableautofill.js/ar/#demo)** | **[التوثيق](https://terrylinooo.github.io/disableautofill.js/ar/reference/)**

الحل الأسهل لتعطيل ميزتي الملء التلقائي والإكمال التلقائي في Google Chrome.

يتضمن الإصدار 5 تغييرات غير متوافقة مع الإصدارات السابقة، راجع [الترقية من 4.x](#migrating-from-4x).

## آلية العمل

تنفّذ هذه المكتبة الخطوات التالية:

* استبدال كل عنصر `<input type="password">` محدد في الإعدادات بعنصر `<input type="text">` جديد. لا يفيد تغيير `type` للحقل الموجود، لأن Chrome يتذكر أنه كان حقل كلمة مرور.
* إخفاء أحرف الحقل الجديد بخاصية CSS التالية: `-webkit-text-security: disc`. يحتوي الحقل على كلمة المرور الحقيقية، ولذلك يتولى المتصفح التعامل مع الكتابة واللصق والتراجع وأساليب الإدخال.
* إضافة السمة `autocomplete="off"` إلى النموذج والحقول الجديدة.
* تعيين قيم عشوائية للسمة `name` في الحقول الجديدة لمنع Google Chrome من تذكر ما تُدخله. وتُستعاد الأسماء الحقيقية في البيانات المرسلة.

لا يحدث ذلك إلا في المتصفحات المبنية على Chromium، مثل Chrome وEdge وChrome لنظام Android. أما في المتصفحات الأخرى، بما فيها Firefox وSafari وجميع المتصفحات على iOS، فتبقى حقول كلمات المرور المدمجة في المتصفح كما هي، وكذلك سلوك مديري كلمات المرور فيها. حقل النص المقنَّع ليس آمنًا في كل مكان: إذ يعرض Firefox كلمة المرور المحددة في قائمة السياق. تعمل دالة رد النداء (callback) و`init()` و`destroy()` في جميع المتصفحات.

يتكون الكود المصدري من الأجزاء التالية:

- المكوّن `Main`: نقطة الدخول، ويتولى تهيئة المكونات الأخرى وإزالتها.
- المكوّن `PasswordField`: يستبدل حقل كلمة المرور، ثم يعيده إلى مكانه.
- المكوّن `listen`: يستعيد الأسماء عند إرسال النموذج، ويشغّل دالة رد النداء.
- المكوّن `EventAdapter`: يدير إضافة أحداث DOM وإزالتها.

## التثبيت

#### NPM
```bash
npm install disableautofill
```

أو نزّل أحدث إصدار.

## الاستخدام

```javascript
new Disableautofill(form, options);
```

- المعامل `form`: محدِّد CSS أو عنصر DOM.
- المعامل `options`: الخيارات.

### الخيارات

الخيار | القيمة الافتراضية | النوع | ملاحظات 
---- | --- | --- | ---
fields | [] | array | محدِّدات CSS لحقول كلمات المرور في النموذج. مثال: `['.newpass', '#newpass2']`. تُستبدل جميع حقول `type="password"` المطابقة في النموذج، ويُتجاهل كل ما عداها.
callback | null | function | للتحقق من صحة حقول النموذج أو تنفيذ أي إجراء آخر تريده. تتلقى الدالة النموذج بالأسماء والقيم الحقيقية. أعِد `false` لإيقاف الإرسال.
asterisk | | string | **مهمَل (deprecated).** ليس له أي تأثير منذ الإصدار 5.0، باستثناء تحذير في وحدة التحكم. المتصفح هو الذي يرسم القناع.

### إرسال النموذج

- يتولى المتصفح إرسال النموذج، ولذلك يعمل كل من التحقق من القيود (constraint validation) وقيمتي `name` و`value` للزر الذي نُقر عليه و`event.preventDefault()` في مستمعي `submit` الخاصين بك كالمعتاد.
- تعمل دالة رد النداء قبل مستمعي `submit` الخاصين بك. ويعمل هؤلاء المستمعون حتى إذا أعادت الدالة `false`، لذا تحقق من `event.defaultPrevented` إذا كنت ترسل النموذج باستخدام JavaScript.
- يحتوي `new FormData(form)` دائمًا على الأسماء الحقيقية. أما الحقول نفسها، مثل `form.password`، فتحمل أسماءها الحقيقية في مستمعي `submit` على النموذج نفسه، أو في مستمعي مرحلة الصعود (bubbling) على العناصر الأعلى منه. ويعمل مستمعو مرحلة الالتقاط (capturing) على `document` أو `window` قبل استعادة الأسماء.
- يرسل `form.submit()` البيانات الحقيقية، لكنه لا يشغّل دالة رد النداء. استخدم `form.requestSubmit()` بدلًا منه.

### الدوال العامة

#### `destroy()`

تزيل مستمعي الأحداث الخاصين بالمكتبة وتعيد حقول كلمات المرور الأصلية إلى أماكنها بقيمها الحالية. ومنذ ذلك الحين، يعاملها Chrome مجددًا على أنها حقول كلمات مرور.

#### `init()`

تُستدعى هذه الدالة افتراضيًا عند تهيئة السكربت. ويمكنك استدعاؤها لإعادة تهيئة السكربت بعد استدعاء الدالة `destroy()`، أو لاستبدال حقول كلمات المرور التي أُضيفت إلى النموذج لاحقًا.

<a id="limitations"></a>

### القيود

**شغّل السكربت في أبكر وقت ممكن.** فحتى ذلك الحين، تحتوي الصفحة على حقل كلمة مرور حقيقي. وقد يكون Chrome ملأ اسم المستخدم بالفعل، ولا تتراجع المكتبة عن ذلك.

**حقل كلمة المرور عنصر آخر.** يأخذ الحقل الجديد السمات (باستثناء `type` و`name` و`value` و`list`) والقيمة الحالية والتركيز والتحديد. إذا كان الكود لديك قد حصل على مرجع للحقل الأصلي قبل ذلك، فسيستمر عمل ما يلي:

- قراءة قيمة `value` وكتابتها.
- تغيير سماته، مثل `disabled` و`class` و`style`، باستثناء `type` و`value` و`list`.
- مستمعو الأحداث `focus` و`blur` و`keydown` و`keypress` و`keyup` و`input` و`change` المسجَّلون عليه. وتصلهم نسخة من الحدث.

لا يعمل أي شيء آخر، مثل `focus()` أو `select()` أو `setCustomValidity()` أو مستمعي الحدث `paste`. ابحث عن العنصر مجددًا بعد التهيئة. ولا تطابق المحدِّدات مثل `input[type=password]` الحقل الجديد. كما أن السمات التي تغيّرها على الحقل الجديد لا تنقلها `destroy()` إلى الحقل الأصلي.

**زر «إظهار كلمة المرور»** لا يمكن أن يعمل بتغيير `type`، لأن القناع يبقى. ولا توفر المكتبة زرًا كهذا.

**النسخ والقص والسحب** لإخراج كلمة المرور من الحقل عمليات محظورة، كما في حقول كلمات المرور المدمجة في المتصفح. ولا تعرض قائمة السياق في Chrome إلا أحرف القناع. وعلى Linux، يضع Chrome النص المحدد في التحديد الأساسي (primary selection، أي اللصق بزر الفأرة الأوسط)، وهو ما يفعله مع الحقول المدمجة أيضًا.

**يعامل المتصفح كلمة المرور كنص عادي**، ولذلك تُفقد بعض وسائل الحماية التي توفرها حقول كلمات المرور المدمجة في المتصفح:

- تكون كلمة المرور مكشوفة في شجرة إمكانية الوصول. فقد تقرؤها قارئات الشاشة بصوت عالٍ، ويمكن للبرامج الأخرى التي لديها وصول إلى هذه الشجرة قراءتها.
- إذا رد الخادم على طلب POST الخاص بالنموذج بصفحة مباشرةً، يخزّن Chrome البيانات المرسلة، بما فيها كلمة المرور، دون تشفير في ملفات الجلسة ضمن الملف الشخصي للمستخدم. اجعل الرد إعادة توجيه (مثل `303 See Other`)، أو أرسل النموذج باستخدام `fetch`. وينطبق ذلك أيضًا على 4.x.
- لا تستخدم أبدًا `method="get"` لنموذج يحتوي على كلمة مرور.
- قد تتعلم لوحات المفاتيح وأساليب الإدخال على الأجهزة المحمولة ما يُكتب، كما في أي حقل نص. لم يتم التحقق من ذلك.

**بعد `form.reset()`**، تكون كلمة المرور فارغة حتى المهمة (task) التالية إذا كانت للحقل قيمة افتراضية. والإرسال باستخدام `form.requestSubmit()` بعده مباشرةً يرسل القيمة الافتراضية، إلا إذا كان الحقل `required`: فعندئذٍ يوقفه التحقق. أما `new FormData(form)` و`form.submit()` بعده مباشرةً فيحتويان على كلمة مرور فارغة.

**الإضافات**، مثل مديري كلمات المرور من جهات خارجية، قد تتعرف على الحقل رغم ذلك.

<a id="migrating-from-4x"></a>

## الترقية من 4.x

- في المتصفحات غير المبنية على Chromium، تبقى حقول كلمات المرور المدمجة في المتصفح، وكذلك مديرو كلمات المرور فيها.
- تُستبدل حقول كلمات المرور بعناصر جديدة. احصل على المراجع بعد التهيئة، واطّلع على [القيود](#limitations).
- تحتوي الحقول على كلمة المرور الحقيقية بدلًا من علامات النجمة. والكود الذي يقرأ `input.value` يحصل على كلمة المرور.
- ليس للخيار `asterisk` أي تأثير. احذفه.
- لا ينطبق `fields` إلا على الحقول التابعة للنموذج، وينطبق على جميع الحقول التي تطابق المحدِّد بدلًا من أولها فقط.
- يرسل المتصفح النموذج بنفسه، بدلًا من أن تستدعي المكتبة `form.submit()`. وإذا استدعى أحد مستمعي `submit` لديك `preventDefault()`، فلن يُرسل النموذج بعد الآن. كما أن حدث `submit` الذي يطلقه الكود لديك بنفسه لا يرسل النموذج، فاستخدم `form.requestSubmit()`.
- تعمل دالة رد النداء بشكل متزامن وقبل مستمعي `submit` الخاصين بك. وإذا أطلقت خطأً، فلن يُرسل النموذج.
- لم تعد `destroy()` تستبدل النموذج بنسخة تعود إلى ما قبل التهيئة. ويبقى النموذج وحقوله الأخرى وقيمها ومستمعو الأحداث لديك دون أي تغيير.
- أُزيلت السمة `data-orig-type` والدالة الداخلية `getState()`.
- أصبح ملف بناء CommonJS هو `dist/disableautofill.cjs` بدلًا من `dist/disableautofill.cjs.js`. ولا يؤثر ذلك عليك إلا إذا كنت تشير إلى الملف بمساره.

## أمثلة

لنفترض أن لديك نموذجًا كهذا:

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

### في المتصفح

#### UMD

أدرج ملف JavaScript الخاص بحزمة UMD في مستند HTML باستخدام وسم `<script>`.

```html
<script src="./dist/disableautofill.js"></script>
```

ثم هيّئ السكربت في قسم `<script>` التالي.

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

#### وحدة ES

أو يمكنك استخدام وحدة ES.


```html
<script type="module" src="./dist/disableautofill.es.js"></script>
```

ثم هيّئ السكربت في قسم `<script>` اللاحق. ولأن الوحدة غير متزامنة، يجب انتظار اكتمال تحميل DOM قبل تهيئة السكربت. وإن لم تفعل، فقد تواجه الخطأ *Disableautofill is undefined*.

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

الدالة `checkForm` هي نفسها المستخدمة في مثال UMD.

### مع أداة تحزيم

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

### التكامل مع React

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

يعمل هذا مع React 18 و19، بما في ذلك `StrictMode`. لا يعلم React بوجود الحقل الجديد، لذا راعِ القواعد التالية:

- **لا تتحكم في حقل كلمة المرور عبر `value` و`onChange`.** لا تُستدعى `onChange`، كما أن التصيير (render) التالي يعيد الحقل إلى الحالة القديمة. اتركه غير متحكَّم فيه (uncontrolled)، واقرأ كلمة المرور من `new FormData(form)` عند الإرسال أو من ref (`ref.current.value`). إذا احتجت إلى كلمة المرور أثناء الكتابة، فاستمع إلى الحدث على النموذج: `<form onInput={(e) => e.target.matches('.test-pass') && setPassword(e.target.value)}>`. ولا تُستدعى كذلك خصائص الأحداث الأخرى على حقل كلمة المرور، مثل `onBlur`.
- **ضع حقل كلمة المرور في عنصر حاوٍ خاص به**، مثل `.input-group` أعلاه. وإلا فسيُطلق React خطأً عند إزالة الحقل، أو عند إدراج عنصر (مثل رسالة خطأ) قبله مباشرةً. ضع الشرط على العنصر الحاوي: `{visible && <div><input type="password" /></div>}`.
- تُطبَّق الخصائص مثل `className` و`style` و`disabled` كالمعتاد.

هذا مثال بسيط على React. يمكنك تعديل الكود ليناسب احتياجاتك.

### التكامل مع Vue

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

يعمل هذا مع Vue 3، بما في ذلك `v-model` و`:class` و`:disabled` والأحداث المذكورة في [القيود](#limitations). لا تضع `v-if` على حقل كلمة المرور نفسه، لأن Vue لا يستطيع إزالة الحقل الجديد. ضعه على عنصر حاوٍ بدلًا من ذلك.

هذا مثال بسيط على Vue 3. يمكنك تعديل الكود ليناسب احتياجاتك.

---

## التطوير

#### `npm run dev`

يشغّل خادم Vite مع إعادة التحميل الفوري (hot reload).

![](https://i.imgur.com/OeZhi6a.png)

هذه الصفحة هي نقطة الدخول إلى خادم التطوير. تجدها على `http://localhost:9527/`.

#### `npm run lint`

يفحص الكود باستخدام ESLint.

#### `npm run test`

يشغّل الاختبارات باستخدام Vitest.

#### `npm run coverage`

يحلل تغطية الاختبارات باستخدام Vitest. بعد تشغيل هذا الأمر، تجد تقرير التغطية في المجلد `coverage`.
```
http://localhost:9527/coverage/
```

سيظهر لك تقرير التغطية على هذا النحو:

![](https://i.imgur.com/4vQxiB0.png)

### استخدام Docker

إذا كنت تفضّل استخدام Docker، فإليك ما تحتاج إلى معرفته.

#### Docker Compose

```bash
docker compose up -d --build
```

يتوفر خادم التطوير مع إعادة التحميل الفوري على `http://localhost:9527/`.

| الأمر | الوصف |
|---|---|
| `docker compose logs -f` | يتابع سجلات خادم التطوير. |
| `docker compose exec app npx vitest run` | يشغّل الاختبارات مرة واحدة. |
| `docker compose exec app npm run lint` | يفحص الكود بأداة lint. |
| `docker compose exec app npm run coverage` | يحلل تغطية الاختبارات. |
| `docker compose exec app npm run build` | يبني المكتبة في `dist`. |
| `docker compose down` | يوقف الحاوية ويزيلها. |

بعد تغيير الاعتماديات في `package.json`، شغّل `docker compose down -v` ثم `docker compose up -d --build` لإعادة تثبيتها.

#### سكربتات npm

| الأمر | الوصف |
|---|---|
| `npm run docker:image-build` | يبني صورة Docker. |
| `npm run docker:image-remove` | يزيل صورة Docker. |
| `npm run docker:run` | يشغّل صورة Docker. |
| `npm run docker:stop` | يوقف حاوية Docker. |
| `npm run docker:remove` | يوقف حاوية Docker ويزيلها. |
| `npm run docker:test` | يشغّل الاختبارات في حاوية Docker.  |
| `npm run docker:lint` | يفحص الكود بأداة lint في حاوية Docker.  |
| `npm run docker:coverage` | يحلل تغطية الاختبارات في حاوية Docker. |

## المساهمة

- يُرجى إنشاء فرع من الفرع master وإرسال طلبات السحب (pull requests) إلى الفرع master نفسه.
- شغّل الأمرين `npm run test` و`npm run lint` قبل إرسال طلب السحب. وتأكد من نجاح جميع الاختبارات وعدم وجود أخطاء lint.

## حول المشروع

يطوّر [Terry Lin](https://terryl.in) مكتبة disableautofill.js. شكرًا لـ CoLocal على رعاية تطوير هذا السكربت. وهو منشور بموجب **رخصة MIT**، التي تتيح استخدامه مجانًا وبحرية.

يطوّر المؤلف أيضًا PCDIY، وهي مجموعة [أدوات مجانية على الإنترنت](https://pcdiy.com) تعمل داخل المتصفح. يمكنك ضغط الفيديو، وتحويل HEIC إلى JPG، وإزالة خلفية الصور، وتنسيق JSON، وتشغيل شيفرة Python. تُعالَج الملفات على جهازك، دون رفعها ودون تسجيل.

يمكنك أيضًا قراءة [المدونة](https://terryl.in/ar/blog).
