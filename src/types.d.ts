import I18n from './services/i18n.js';

export * from './services/i18n.types.js';

declare global {
    interface Window {
        i18nInstance: I18n;
    }
}
