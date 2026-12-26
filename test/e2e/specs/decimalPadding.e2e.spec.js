describe('Disabling decimal padding on integer fields (#800)', () => {
    it('only warns when decimal places are enabled', async () => {
        await browser.url('http://localhost:2022/e2e');
        const warnings = await browser.execute(() => {
            const warn = console.warn;
            const messages = [];
            console.warn = message => messages.push(message);
            try {
                const input = document.createElement('input');
                const an = new window.AutoNumeric(input, { allowDecimalPadding: false, decimalPlaces: '0' });
                an.update({ decimalPlaces: 2 });
                an.remove();
            } finally {
                console.warn = warn;
            }

            return messages;
        });
        expect(warnings.length).toEqual(1);
        expect(warnings[0]).toContain('[2, 2 and 2]');
    });
});
