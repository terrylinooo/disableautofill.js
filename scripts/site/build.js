/**
 * Build the website in the directory `docs` in all languages. The texts of the home page are in
 * `texts.json`, and the docs are made from README.md and its translations in `readmes`.
 */
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'fs';
import { dirname, join, resolve } from 'path';
import { fileURLToPath } from 'url';
import { gzipSync } from 'zlib';
import { marked } from 'marked';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '../..');
const docs = join(root, 'docs');
const site = 'https://terrylinooo.github.io/disableautofill.js/';
const languages = {
  en: 'English',
  'zh-tw': '繁體中文',
  'zh-cn': '简体中文',
  ja: '日本語',
  ko: '한국어',
  fr: 'Français',
  de: 'Deutsch',
  es: 'Español',
  pt: 'Português',
  it: 'Italiano',
  ru: 'Русский',
  tr: 'Türkçe',
  ar: 'العربية',
  vi: 'Tiếng Việt',
  id: 'Bahasa Indonesia',
};
const codes = Object.keys(languages);
// The names of the languages for browsers.
const tags = { 'zh-tw': 'zh-Hant-TW', 'zh-cn': 'zh-Hans-CN' };
const tag = (code) => tags[code] || code;
const folder = (code) => (code === 'en' ? '' : `${code}/`);

const read = (...names) => readFileSync(join(...names), 'utf8');
const write = (name, content) => {
  const file = join(docs, name);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, content);
};

/**
 * Replace each `{{name}}` in a template.
 */
const fill = (template, values) =>
  template.replace(/\{\{(\w+)\}\}/g, (_, name) => {
    if (typeof values[name] !== 'string') {
      throw new Error(`The text "${name}" is missing for ${values.tag}.`);
    }
    return values[name];
  });

/**
 * Write what a page needs to know about its translations.
 *
 * @param page The path of the page in the folder of a language.
 * @param base The path from the page to the directory `docs`.
 */
const link = (code, page, base, label) => {
  const items = codes.map((one) => {
    const current = one === code ? ' aria-current="true"' : '';
    const href = `${base}${folder(one)}${page}` || './';
    return `<a href="${href}" lang="${tag(one)}" hreflang="${tag(one)}"${current}>${
      languages[one]
    }</a>`;
  });
  const alternates = [...codes.map((one) => [tag(one), one]), ['x-default', 'en']];
  return {
    tag: tag(code),
    dir: code === 'ar' ? 'rtl' : 'ltr',
    root: base,
    url: `${site}${folder(code)}${page}`,
    alternates: alternates
      .map(
        ([name, one]) =>
          `<link rel="alternate" hreflang="${name}" href="${site}${folder(one)}${page}">`,
      )
      .join('\n  '),
    languages:
      `<details class="languages"><summary aria-label="${label}: ${languages[code]}">` +
      `${languages[code]}</summary><div>${items.join('')}</div></details>`,
  };
};

/**
 * Take the docs (everything before the development section) and the words about the author
 * from a README.
 */
const parse = (readme) => {
  const heads = [...readme.matchAll(/^## .*$/gm)].map(({ index }) => index);
  const toc = [];
  const renderer = new marked.Renderer();
  const { table } = renderer;
  renderer.heading = (title, level) => {
    // The same names as on GitHub.
    const id = title
      .replace(/<[^>]+>/g, '')
      .toLowerCase()
      .replace(/[^\p{L}\p{M}\p{N}_\s-]/gu, '')
      .replace(/\s/g, '-');
    if (level === 2) {
      toc.push(`<li><a href="#${id}">${title}</a></li>`);
    }
    // The README has its own anchor for this one.
    const attribute = id === 'migrating-from-4x' ? '' : ` id="${id}"`;
    return `<h${level}${attribute}>${title}</h${level}>\n`;
  };
  renderer.table = (...args) => `<div class="table">${table.apply(renderer, args)}</div>\n`;
  const content = marked
    .parse(readme.slice(heads[0], heads[heads.length - 3]), { renderer })
    .replace(/<pre>/g, '<pre dir="ltr">')
    .replace(
      /id="limitations"><\/a><\/p>\s*<h3 id="limitations"/,
      'id="limitations"></a></p>\n<h3',
    );
  const author = marked
    .parse(readme.slice(heads[heads.length - 1]).replace(/^.*\n/, ''))
    .split(/(?<=<\/p>)\s*/)
    .slice(0, 2)
    .join('\n    ');
  return { toc: toc.join('\n      '), content, author };
};

mkdirSync(join(docs, 'lib'), { recursive: true });
copyFileSync(join(root, 'dist/disableautofill.js'), join(docs, 'lib/disableautofill.js'));
const size = (gzipSync(read(root, 'dist/disableautofill.js')).length / 1000).toFixed(1);

const [home, reference] = ['home', 'reference'].map((name) => read(here, `${name}.html`));
const texts = JSON.parse(read(here, 'texts.json'));
codes.forEach((code) => {
  const readme = read(root, code === 'en' ? 'README.md' : `readmes/README.${code}.md`);
  const text = { ...texts[code], ...parse(readme) };
  text.lead = fill(text.lead, { size });
  const base = code === 'en' ? '' : '../';
  write(
    `${folder(code)}index.html`,
    fill(home, { ...text, ...link(code, '', base, text.language) }),
  );
  write(
    `${folder(code)}reference/index.html`,
    fill(reference, { ...text, ...link(code, 'reference/', `${base}../`, text.language) }),
  );
});

const urls = codes.flatMap((code) =>
  ['', 'reference/'].map((page) => `  <url><loc>${site}${folder(code)}${page}</loc></url>`),
);
write(
  'sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>
`,
);
