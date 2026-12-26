import AutoNumeric from '../../src/AutoNumeric';

describe('Decimal padding warnings (#800)', () => {
    beforeEach(() => {
        spyOn(console, 'warn');
    });

    it('does not warn when all decimal places are zero', () => {
        const input = document.createElement('input');
        const an = new AutoNumeric(input, { allowDecimalPadding: false, decimalPlaces: 0 });
        expect(console.warn).not.toHaveBeenCalled();
        an.remove();
    });

    it('still warns when focus uses nonzero decimal places', () => {
        const input = document.createElement('input');
        const an = new AutoNumeric(input, { allowDecimalPadding: false, decimalPlaces: 0, decimalPlacesShownOnFocus: 2 });
        expect(console.warn).toHaveBeenCalledWith(jasmine.stringMatching(/will override the current/));
        an.remove();
    });
});
