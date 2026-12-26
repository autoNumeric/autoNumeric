import AutoNumeric from '../../src/AutoNumeric';

describe('Selecting the numeric part with an uppercase A', () => {
    let input;
    let an;

    beforeEach(() => {
        input = document.createElement('input');
        an = new AutoNumeric(input, '1234', { currencySymbol: '$' });
        input.setSelectionRange(2, 2);
    });

    afterEach(() => {
        an.remove();
    });

    function pressA(modifiers) {
        const event = new window.KeyboardEvent('keydown', {
            key       : 'A',
            keyCode   : 65,
            which     : 65,
            cancelable: true,
            ...modifiers,
        });
        input.dispatchEvent(event);

        return event.defaultPrevented;
    }

    it('keeps the currency sign out of the selection with Ctrl+A', () => {
        expect(pressA({ ctrlKey: true })).toBe(true);
        expect(input.selectionStart).toEqual(1);
        expect(input.selectionEnd).toEqual(input.value.length);
    });

    it('also recognizes Meta+A', () => {
        expect(pressA({ metaKey: true })).toBe(true);
        expect(input.selectionStart).toEqual(1);
        expect(input.selectionEnd).toEqual(input.value.length);
    });

    it('leaves the selection to the browser when selectNumberOnly is disabled', () => {
        an.update({ selectNumberOnly: false });
        expect(pressA({ ctrlKey: true })).toBe(false);
    });

    it('does not select the amount without a modifier', () => {
        pressA({});
        expect(input.selectionStart).toEqual(2);
        expect(input.selectionEnd).toEqual(2);
    });

    it('leaves other shortcuts involving uppercase A alone', () => {
        expect(pressA({ altKey: true })).toBe(false);
        expect(pressA({ ctrlKey: true, shiftKey: true })).toBe(false);
        expect(pressA({ metaKey: true, shiftKey: true })).toBe(false);
        expect(pressA({ ctrlKey: true, altKey: true })).toBe(false);
        expect(pressA({ metaKey: true, altKey: true })).toBe(false);
        expect(pressA({ ctrlKey: true, metaKey: true })).toBe(false);
        expect(input.selectionStart).toEqual(2);
        expect(input.selectionEnd).toEqual(2);
    });
});
