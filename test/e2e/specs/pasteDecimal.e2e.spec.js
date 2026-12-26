describe('Pasting a decimal comma into a euro amount (#762)', () => {
    it('keeps the existing comma unless moving it is explicitly allowed', async () => {
        await browser.url('http://localhost:2022/e2e');
        const amounts = await browser.execute(() => [false, true].map(alwaysAllowDecimalCharacter => {
            const input = document.createElement('input');
            document.body.appendChild(input);
            const an = new window.AutoNumeric(input, '12345678', {
                alwaysAllowDecimalCharacter,
                digitGroupSeparator    : '.',
                decimalCharacter       : ',',
                currencySymbol         : '\u00a0€',
                currencySymbolPlacement: 's',
            });
            input.focus();
            input.setSelectionRange(5, 5);
            const paste = new window.Event('paste', { cancelable: true, bubbles: true });
            paste.clipboardData = { getData: () => ',' };
            input.dispatchEvent(paste);
            const value = input.value;
            an.remove();
            input.remove();

            return value;
        }));
        expect(amounts).toEqual(['12.345.678,00\u00a0€', '1.234,57\u00a0€']);
    });
});
