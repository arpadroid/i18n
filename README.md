# README - **_`@arpadroid/i18n`_**

![version](https://img.shields.io/badge/version-1.1.3-lightblue)
![node version](https://img.shields.io/badge/node-%3E%3D22.22.0-lightyellow)
![npm version](https://img.shields.io/badge/npm-%3E%3D10.9.3-pink)

> **_Links:_** 🌐 [Repository](https://github.com/arpadroid/i18n) | 📝 [Changelog](CHANGELOG.md) | 🐛 [Issues](https://github.com/arpadroid/i18n/issues) | 📋 [Custom Elements](custom-elements.json) | 🤝 [Contributing](#contributing)

> Browser-focused internationalization for JavaScript and web components. The package ships one ESM bundle, TypeScript declarations, and the `<i18n-text>` custom element manifest.

<details class="toc">
<summary><strong>📑 Table Of Contents</strong></summary>

- [Features](#-features)
- [Installation](#-installation)
- [Quick Start](#-quick-start)
- [Change Locale](#-change-locale)
- [Replacement Content](#-replacement-content)
- [API Reference](#-api-reference)
- [Subpath Export](#-subpath-export)
- [Module Format and Types](#-module-format-and-types)
- [Development](#-development)
- [Migration](#-migration)
- [Contributing](#contributing)
- [License](#-license)

</details>

## ✨ Features

🌐 **Reactive locale switching** - Update subscribed `<i18n-text>` elements after a language change<br>
🧩 **Web component rendering** - Translate declarative `<i18n-text>` elements and rich replacement nodes<br>
🔀 **Dot-path lookups** - Read nested values from JSON language payloads<br>
📦 **ESM package** - Root exports for `I18n`, `I18nText`, and the `I18nTool` helpers<br>
🎯 **Type declarations** - Includes the public configuration, payload, locale, and service types

## 📦 Installation

```bash
npm install @arpadroid/i18n @arpadroid/tools
```

Node.js 22.22 or newer and npm 10.9.3 or newer are supported. Runtime use requires a browser with `window`, `fetch`, `HTMLElement`, and custom elements.

`@arpadroid/tools` and `@arpadroid/tools-iso` are publishable peer dependencies used by the exported runtime. `@arpadroid/module` is development-only and is not installed for package consumers.

## 🚀 Quick Start

Serve locale files from an HTTP path. For example, `/i18n/en.json`:

```json
{
    "navigation": {
        "home": "Home"
    },
    "greeting": "Hello {name}!"
}
```

Initialize the singleton and render translated text:

```javascript
import { I18n } from '@arpadroid/i18n';

const i18n = I18n.getInstance({
    path: '/i18n',
    locale: 'en',
    localeOptions: [
        { label: 'English', value: 'en' },
        { label: 'Spanish', value: 'es' }
    ]
});

await i18n.initialize();

console.log(I18n.getText('greeting', { name: 'Jane' }));
```

```html
<i18n-text key="navigation.home"></i18n-text> <i18n-text key="greeting" replacements="name::John"></i18n-text>
```

Importing the root entry registers the `i18n-text` custom element, so the package has an intentional registration side effect.

## 🔄 Change Locale

```javascript
const i18n = I18n.getInstance();

await i18n.changeLocale('es');
console.log(i18n.getLocale());
```

Subscribe directly to locale signals when other browser UI needs to react:

```javascript
const unsubscribe = i18n.on('locale', ({ locale, payload }) => {
    console.log(locale, payload);
});

unsubscribe();
```

Locale files are fetched as `${path}/${locale}.json`. Failed fetches leave the service on its default payload and locale.

## 🧩 Replacement Content

Text replacements can be supplied through the `replacements` attribute:

```html
<i18n-text key="greeting" replacements="name::John"></i18n-text>
```

Rich replacement nodes are supported with child `<i18n-replace>` elements:

```html
<i18n-text key="greeting">
    <i18n-replace name="name"><strong>Jane</strong></i18n-replace>
</i18n-text>
```

## 📖 API Reference

### `I18n`

```javascript
I18n.getInstance(config);
I18n.getText(path, replacements, payload);
I18n.get(path, includeCommon);
I18n.getPayload(path, payload);
I18n.setText(key, element, replacements);
```

The instance exposes `initialize()`, `changeLocale(locale)`, `setLocale(locale)`, `getLocale()`, `supportsLocale(locale)`, `getLocaleOptions()`, `setPath(path)`, and `on('locale', callback)`.

### Configuration

```typescript
type I18nConfigType = {
    payload?: Record<string, unknown>;
    locale?: string;
    defaultLocale?: string;
    path?: string;
    localeOptions?: Array<{ label: string; value: string }>;
    urlParam?: string;
    context?: Record<string, unknown>;
};
```

The default path is `i18n/`, the default locale is `en`, and the URL parameter defaults to `language`. A supplied `payload` avoids the initial fetch.

### `I18nTool`

Utility functions are exposed through the `I18nTool` namespace:

```javascript
import { I18nTool } from '@arpadroid/i18n';

I18nTool.parseI18nText('Welcome i18n{greeting}', 'text');
I18nTool.isI18nKey('navigation.home');
I18nTool.renderI18n('greeting', { name: 'Jane' });
I18nTool.arpaElementI18n(element, 'title');
```

## 🔌 Subpath Export

Build tooling can load the package-specific Arpadroid build configuration from the documented subpath:

```javascript
import config from '@arpadroid/i18n/arpadroid.config';

console.log(config.buildTypes);
```

No separate CSS, CLI, or asset export is provided. Applications supply and serve their own locale JSON files.

## 🎯 Module Format and Types

The package is ESM-only (`"type": "module"`). The root import, `main`, TypeScript `types`, and `exports.types` target shipped files under `dist/`.

The public declarations include `I18nConfigType`, `LanguagePayloadType`, `LanguageResponseType`, and `LocaleOptionType`.

## 🧑‍💻 Development

```bash
npm ci
npm run clean
npm run build
npm run check:types
npm run lint
npm test
```

`prepublishOnly` runs the build, type-check, lint, and test gates without deleting the installed release environment. Run `npm ci` and `npm run clean` independently before this lifecycle gate. Browser and accessibility behavior is exercised through the Storybook test suite.

## 🔄 Migration

Version 1.0.3 does not document additional breaking migration steps. Consumers should import `I18n`, `I18nText`, and `I18nTool` from the package root and use the documented `./arpadroid.config` subpath for build configuration.

<div id="contributing"></div>

## 🤝 Contributing

1. **[Open an issue](https://github.com/arpadroid/i18n/issues/new)** describing the proposal or bug.
2. Wait for maintainer feedback before implementing a substantial change.

## 📄 License

MIT License - see [LICENSE](LICENSE) for details.
