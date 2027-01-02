# README - **_`@arpadroid/i18n`_**

![version](https://img.shields.io/badge/version-1.1.3-lightblue)
![node version](https://img.shields.io/badge/node-%3E%3D22.22.0-lightyellow)
![npm version](https://img.shields.io/badge/npm-%3E%3D10.9.3-pink)

> **_Links:_** 🌐 [Repository](https://github.com/arpadroid/i18n) | 📝 [Changelog](CHANGELOG.md) | 🐛 [Issues](https://github.com/arpadroid/i18n/issues)

> Browser-focused internationalization for JavaScript and web components. The package ships one ESM bundle, TypeScript declarations, and the `<i18n-text>` custom element manifest.

<details class="toc">
<summary><strong>📑 Table Of Contents</strong></summary>

- [Features](#-features)
- [Installation](#-installation)
- [Quick Start](#-quick-start)
- [Replacements](#-replacements)
- [Configuration](#-configuration)
- [JavaScript Lookups](#-javascript-lookups)
- [Events](#-events)
- [Arpadroid Build Integration](#-arpadroid-build-integration)
- [API Summary](#-api-summary)
- [Development](#-development)
- [License](#-license)

</details>

## ✨ Features

🌐 **Update every translation with one call** - Change the locale once and all subscribed `<i18n-text>` elements refresh automatically<br>
🧩 **Translate UI declaratively** - Use a native web component with no framework adapter required<br>
🔀 **Keep language files organized** - Access nested JSON values through simple dot-path keys<br>
📝 **Replace values or rich content** - Interpolate plain text or insert trusted HTML into translations<br>
📦 **Collate translations at build time** - The compiler combines feature and dependency locale files into one payload per language<br>
🎯 **Built for modern JavaScript** - ESM exports, TypeScript declarations, and a standards-based browser API

## 📦 Installation

```bash
npm install @arpadroid/i18n
```

## 🚀 Quick Start

Create one JSON file per locale. For example, `lang/en.json`:

```json
{
    "demo": {
        "welcome": "Welcome, {name}!"
    }
}
```

And `lang/es.json`:

```json
{
    "demo": {
        "welcome": "Bienvenido, {name}!"
    }
}
```

Import the package, create the singleton, and use `<i18n-text>`:

```html
<!doctype html>
<html>
    <head>
        <link
            id="i18n-link"
            rel="preload"
            href="lang/en.json"
            as="fetch"
            type="application/json"
            crossorigin
        />
        <script type="module">
            import { I18n } from '@arpadroid/i18n';
            const i18n = I18n.getInstance();
            window.changeLanguage = () => i18n.setLocale('es');
        </script>
    </head>
    <body>
        <i18n-text key="demo.welcome">
            <i18n-replace token="name">John</i18n-replace>
        </i18n-text>
        <button onclick="changeLanguage()">Español</button>
    </body>
</html>
```

Importing the package registers `<i18n-text>`. The first `I18n.getInstance()` loads the English payload automatically, and subscribed elements rerender when the locale changes.

The link with `id="i18n-link"` has two purposes. The browser preload starts fetching the default locale early, while `I18n` reads its `href` to infer the base directory for all translation files. Given `href="lang/en.json"`, locale files are loaded from `lang/en.json`, `lang/es.json`, and so on. The final filename is ignored; only the directory portion is used as the base path.

The link is optional. Without it, the default base directory is `i18n/`, so the initial request is `i18n/en.json`. Applications that do not want to use a preload link can configure the same base directory explicitly:

```javascript
const i18n = I18n.getInstance({ path: 'lang' });
```

## 🧩 Replacements

Use comma-separated attribute replacements for plain text:

```html
<i18n-text key="demo.welcome" replacements="name::Jane"></i18n-text>
```

Use `<i18n-replace>` when replacement content must contain markup. Its `token` attribute identifies the placeholder in the translated string:

```html
<i18n-text key="demo.welcome">
    <i18n-replace token="name"><strong>Jane</strong></i18n-replace>
</i18n-text>
```

The final content is rendered with `innerHTML`. Only use trusted replacement content.

## ⚙️ Configuration

Configuration is only needed when the defaults do not fit your application:

```javascript
import { I18n } from '@arpadroid/i18n';

const i18n = I18n.getInstance({
    path: '/assets/lang',
    locale: 'en',
    localeOptions: [
        { label: 'English', value: 'en' },
        { label: 'Spanish', value: 'es' }
    ],
    urlParam: 'language'
});

await i18n.initialize();
```

Pass configuration on the first `getInstance()` call. Later calls return the existing singleton without replacing its configuration. Configure the singleton before rendering `<i18n-text>` elements when you need a custom path.

To validate a locale through `localeOptions`, use `changeLocale()`:

```javascript
if (i18n.supportsLocale('es')) {
    await i18n.changeLocale('es');
}
```

`setLocale('es')` skips that validation. Locale files are requested as `${path}/${locale}.json` and locale values are case-sensitive.

A bundled payload can be supplied as a fallback:

```javascript
import english from './locales/en.json' with { type: 'json' };

const i18n = I18n.getInstance({
    path: '/assets/lang',
    payload: english
});
```

Fetch failures switch back to English and use the configured fallback payload. If no fallback exists, the payload becomes undefined; an awaited `initialize()` normalizes a failed initial request to an empty object.

## 🔎 JavaScript Lookups

Use the static methods for one-time reads:

```javascript
import { I18n } from '@arpadroid/i18n';

const title = I18n.getText('demo.welcome', { name: 'Jane' });
const section = I18n.getPayload('demo');
```

These values do not update automatically. For visible UI, prefer `<i18n-text>`.

## 🔔 Events

Subscribe when other application state must react to a locale change:

```javascript
const unsubscribe = i18n.on('locale', ({ locale }) => {
    document.documentElement.lang = locale;
});

unsubscribe();
```

## 🌍 Arpadroid Build Integration

Applications built with `@arpadroid/module` do not need one large locale file maintained by hand. Keep each translation next to the feature that owns it using the `*.i18n.<locale>.json` pattern:

```text
src/components/searchBox/
├── searchBox.i18n.en.json
└── searchBox.i18n.es.json
```

During the build, the compiler:

1. Finds locale files recursively under the application's `src/` directory.
2. Finds the same files in the application's Arpadroid dependencies.
3. Groups every file by locale and package namespace.
4. Deep-merges files belonging to the same package and writes one aggregate for each language to `src/i18n/<locale>.json`.
5. Copies the generated aggregates to `dist/i18n/` for runtime use.

For example, a `lists` package with this English source:

```json
{
    "searchBox": {
        "placeholder": "Search lists"
    }
}
```

contributes the namespace `lists` to the generated payload:

```json
{
    "lists": {
        "searchBox": {
            "placeholder": "Search lists"
        }
    }
}
```

The translation is then available through the package-prefixed key:

```html
<i18n-text key="lists.searchBox.placeholder"></i18n-text>
```

```javascript
I18n.getText('lists.searchBox.placeholder');
```

This gives each package ownership of its translations while the application still fetches only one JSON file per locale. Keep keys distinct within a package: when source files define the same leaf key, a later merge can overwrite the earlier value.

## 📖 API Summary

- `I18n.getInstance(config)` creates or returns the browser-wide singleton.
- `I18n.getText(path, replacements)` returns translated text.
- `I18n.getPayload(path)` returns a nested value from the current payload.
- `initialize()` loads the default locale.
- `changeLocale(locale)` validates and loads a configured locale.
- `setLocale(locale)` loads a locale without option validation.
- `supportsLocale(locale)` checks the configured locale options.
- `getLocale()` returns the effective locale from the URL, storage, or configuration.
- `setPath(path)` changes the locale directory and reloads English.
- `on('locale', callback)` subscribes to locale changes and returns an unsubscribe function.

`I18nTool` remains available from the package root for code that parses translation tokens or creates Arpadroid element markup.

## 🎯 Module Format

This is an ESM-only, browser-only package. The runtime uses `window`, `localStorage`, and `fetch`, so browser initialization must not run during server-side rendering or static build-time evaluation.

A separate subpath provides the package build configuration:

```javascript
import config from '@arpadroid/i18n/arpadroid.config';
```

## 🧑‍💻 Development

```bash
npm ci
npm run clean
npm run build
npm run check:types
npm run lint
npm test
```

## 📄 License

MIT License - see [LICENSE](LICENSE) for details.
