/* global $ */
import { Key } from 'webdriverio';

describe('Clearing an integer input (#790)', () => {
    it('shows zero as soon as the field loses focus', async () => {
        await browser.url('http://localhost:2022/e2e');
        await browser.execute(() => {
            const input = document.createElement('input');
            input.id = 'empty-integer';
            document.body.prepend(input);
            new window.AutoNumeric(input, '42', { decimalPlaces: 0, emptyInputBehavior: 'zero' });
            input.focus();
            input.select();
        });
        const input = await $('#empty-integer');
        await browser.keys(Key.Backspace);
        expect(await input.getValue()).toEqual('');
        await browser.keys(Key.Tab);
        expect(await input.getValue()).toEqual('0');
    });
});
