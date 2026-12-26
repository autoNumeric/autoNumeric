import AutoNumeric from '../../src/AutoNumeric';

describe('Pasting a decimal character (#762)', () => {
    let input;
    let an;

    beforeEach(() => {
        input = document.createElement('input');
        an = new AutoNumeric(input, '1234.56');
    });

    afterEach(() => {
        an.remove();
    });

    function pasteDecimal(start, end = start) {
        input.setSelectionRange(start, end);
        an._onPaste({
            target       : input,
            preventDefault() {},
            clipboardData: { getData: () => '.' },
        });
    }

    it('leaves the amount and caret alone if the decimal is outside the selection', () => {
        const onInput = jasmine.createSpy('input');
        input.addEventListener('input', onInput);
        pasteDecimal(1);
        expect(input.value).toEqual('1,234.56');
        expect(input.selectionStart).toEqual(1);
        pasteDecimal(7);
        expect(an.getNumericString()).toEqual('1234.56');
        expect(onInput).not.toHaveBeenCalled();
    });

    it('allows a selection containing the existing decimal to be replaced', () => {
        pasteDecimal(4, 6);
        expect(an.getNumericString()).toEqual('123.56');
    });

    it('still moves the decimal when alwaysAllowDecimalCharacter is enabled', () => {
        an.update({ alwaysAllowDecimalCharacter: true });
        pasteDecimal(1);
        expect(an.getNumericString()).toEqual('1.23');
    });
});
