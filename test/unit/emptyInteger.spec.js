import AutoNumeric from '../../src/AutoNumeric';

describe('Empty integer fields on blur (#790)', () => {
    let input;
    let an;

    beforeEach(() => {
        input = document.createElement('input');
        document.body.appendChild(input);
    });

    afterEach(() => {
        an.remove();
        input.remove();
    });

    it('shows the raw zero when the cleared field loses focus', () => {
        an = new AutoNumeric(input, '42', { decimalPlaces: 0, emptyInputBehavior: 'zero' });
        input.focus();
        an._setValueParts('', '');
        input.blur();
        expect(input.value).toEqual('0');
        expect(an.getNumericString()).toEqual('0');
    });

    it('leaves a field empty with the default emptyInputBehavior', () => {
        an = new AutoNumeric(input, '42', { decimalPlaces: 0 });
        input.focus();
        an._setValueParts('', '');
        input.blur();
        expect(input.value).toEqual('');
        expect(an.getNumericString()).toEqual('');
    });
});
