/**
 * @typedef {import('@storybook/web-components-vite').Meta} Meta
 * @typedef {import('@storybook/web-components-vite').StoryObj} StoryObj
 * @typedef {import('@storybook/web-components-vite').StoryContext} StoryContext
 */
import { attrString } from '@arpadroid/tools';
import { expect, waitFor } from 'storybook/test';

import DEFAULT_LANGUAGE from '../../i18n/en.json';
import I18n from '../../services/i18n';

export const i18n = I18n.getInstance({
    payload: DEFAULT_LANGUAGE
});

const html = String.raw;

/** @type {Meta} */
const I18nTextStory = {
    title: 'i18n/i18nText',
    tags: [],
    component: 'i18n-text',
    excludeStories: ['playSetup', 'i18n'],
    args: {
        key: 'i18n.testComponent.title'
    },
    render: args => {
        return html`<i18n-text ${attrString(args)}>${args.text || ''}</i18n-text>`;
    }
};

/** @type {StoryObj} */
export const Default = {
    name: 'Render',
    parameters: {}
};

/** @type {StoryObj} */
export const Test = {
    play: async payload => {
        const { canvas, step, canvasElement } = payload;

        await i18n.setLocale('en');
        const i18nTextNode = canvasElement.querySelector('i18n-text') || undefined;

        await step('Renders the i18n-text component with the corresponding text', async () => {
            expect(i18nTextNode).not.toBeNull();
            await waitFor(() => expect(canvas.getByText('Test Component')).toBeInTheDocument());
        });

        await step('Changes the language to Spanish and updates the text', async () => {
            await i18n.setLocale('es');
            expect(i18n.getLocale()).toEqual('es');
            await waitFor(() => expect(canvas.getByText('Componente de Prueba')).toBeInTheDocument());
        });
    }
};

/** @type {StoryObj} */
export const HTMLReplacements = {
    args: {
        key: 'i18n.testComponent.lblReplacements'
    },
    render: args =>
        html`<i18n-text ${attrString(args)}>
            <i18n-replace token="replacement1">
                <strong class="replacement1">Rep 1</strong>
            </i18n-replace>

            <i18n-replace token="replacement2">
                <strong class="replacement2">Rep 2</strong>
            </i18n-replace>

            <i18n-replace token="replacement3">
                <strong class="replacement3">Rep 3</strong>
            </i18n-replace>
        </i18n-text>`,
    play: async ({ canvasElement, step }) => {
        const element = canvasElement.querySelector('i18n-text');
        await i18n.setLocale('en');

        await step('Renders the replacements', async () => {
            expect(element).toBeInTheDocument();
            expect(canvasElement.querySelector('.replacement1')).toBeInTheDocument();
            expect(canvasElement.querySelector('.replacement2')).toBeInTheDocument();
            expect(canvasElement.querySelector('.replacement3')).toBeInTheDocument();
            expect(element).toHaveTextContent('Replacements Rep 1 - Rep 2 - Rep 3');
        });

        await step('Changes locale to spanish and verifies results', async () => {
            await i18n.setLocale('es');
            expect(element).toHaveTextContent('Reemplazos Rep 1 - Rep 2 - Rep 3');
        });
    }
};

export default I18nTextStory;
