/* global $ */
import { Key } from 'webdriverio';

describe('Selecting a currency amount with Ctrl+A', () => {
    it('only includes the currency sign when selectNumberOnly is disabled', async () => {
        await browser.url('http://localhost:2022/e2e');
        const isMac = await browser.execute(() => window.navigator.platform.startsWith('Mac'));
        const modifier = isMac?Key.Command:Key.Control;
        const input = await $('#issue_670');
        await input.click();
        await browser.keys([Key.Home, modifier, 'A', modifier]);
        expect(await input.getProperty('selectionStart')).toEqual(1);
        expect(await input.getProperty('selectionEnd')).toEqual((await input.getValue()).length);

        await browser.execute(() => {
            window.AutoNumeric.getAutoNumericElement(document.querySelector('#issue_670')).update({ selectNumberOnly: false });
        });
        await browser.keys([Key.Home, modifier, 'A', modifier]);
        expect(await input.getProperty('selectionStart')).toEqual(0);
        expect(await input.getProperty('selectionEnd')).toEqual((await input.getValue()).length);
    });
});
