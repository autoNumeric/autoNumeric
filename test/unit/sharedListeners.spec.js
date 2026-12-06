import AutoNumeric from '../../src/main';
import AutoNumericHelper from '../../src/AutoNumericHelper';

describe('Shared document and form listeners', () => {
    let container;
    let form;
    let secondForm;
    let input1;
    let input2;
    let input3;
    let anInput1;
    let anInput2;
    let anInput3;

    beforeEach(() => {
        container = document.createElement('div');
        form = document.createElement('form');
        secondForm = document.createElement('form');
        form.addEventListener('submit', event => event.preventDefault());
        secondForm.addEventListener('submit', event => event.preventDefault());
        input1 = document.createElement('input');
        input2 = document.createElement('input');
        input3 = document.createElement('input');
        document.body.appendChild(container);
        container.appendChild(form);
        container.appendChild(secondForm);
        form.appendChild(input1);
        form.appendChild(input2);
        secondForm.appendChild(input3);
        anInput1 = new AutoNumeric(input1, 1234.56, { unformatOnSubmit: true });
        anInput2 = new AutoNumeric(input2, 2345.67, { unformatOnSubmit: true });
        anInput3 = new AutoNumeric(input3, 3456.78);
    });

    afterEach(() => {
        if (AutoNumeric.isManagedByAutoNumeric(input1)) {
            anInput1.remove();
        }
        anInput2.remove();
        anInput3.remove();
        document.body.removeChild(container);
    });

    it('keeps one Alt-hover callback active after removing another instance', () => {
        spyOn(AutoNumericHelper, 'getHoveredElement').and.returnValue(input2);
        const unformat = spyOn(anInput2, 'unformat').and.callThrough();
        const reformat = spyOn(anInput2, 'reformat').and.callThrough();
        anInput1.remove();

        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Alt' }));
        expect(input2.value).toEqual('2345.67');
        expect(unformat).toHaveBeenCalledTimes(1);
        document.dispatchEvent(new KeyboardEvent('keyup', { key: 'Alt' }));
        expect(input2.value).toEqual('2,345.67');
        expect(reformat).toHaveBeenCalledTimes(1);
    });

    it('ignores disabled listeners and resumes Alt-hover when re-enabled', () => {
        spyOn(AutoNumericHelper, 'getHoveredElement').and.returnValue(input2);
        anInput2.options.noEventListeners(true);
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Alt' }));
        expect(input2.value).toEqual('2,345.67');
        document.dispatchEvent(new KeyboardEvent('keyup', { key: 'Alt' }));

        anInput2.update({ noEventListeners: false });
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Alt' }));
        expect(input2.value).toEqual('2345.67');
        document.dispatchEvent(new KeyboardEvent('keyup', { key: 'Alt' }));
        expect(input2.value).toEqual('2,345.67');
    });

    it('keeps Alt-hover available on managed noneditable elements', () => {
        const display = document.createElement('span');
        container.appendChild(display);
        const anDisplay = new AutoNumeric(display, 4567.89);
        spyOn(AutoNumericHelper, 'getHoveredElement').and.returnValue(display);

        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Alt' }));
        expect(display.textContent).toEqual('4567.89');
        document.dispatchEvent(new KeyboardEvent('keyup', { key: 'Alt' }));
        expect(display.textContent).toEqual('4,567.89');
        anDisplay.remove();
    });

    it('submits the dispatching form rather than the first instance\'s current form', () => {
        secondForm.appendChild(input1);
        expect(anInput1.form(true)).toEqual(secondForm);
        const unformat = spyOn(anInput2, '_unformatOnSubmit').and.callThrough();

        form.dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }));
        expect(input1.value).toEqual('1,234.56');
        expect(input2.value).toEqual('2345.67');
        expect(input3.value).toEqual('3,456.78');
        expect(unformat).toHaveBeenCalledTimes(1);

        secondForm.dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }));
        expect(input1.value).toEqual('1234.56');
        expect(input3.value).toEqual('3,456.78');
        expect(unformat).toHaveBeenCalledTimes(1);
    });

    it('includes external inputs and contenteditable elements in form events', () => {
        form.id = 'shared-listeners-form';
        container.appendChild(input2);
        input2.setAttribute('form', form.id);
        const editable = document.createElement('div');
        editable.setAttribute('contenteditable', 'true');
        editable.setAttribute('value', '4567.89');
        form.appendChild(editable);
        const anEditable = new AutoNumeric(editable, 4567.89, { unformatOnSubmit: true });

        form.dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }));
        expect(input2.value).toEqual('2345.67');
        expect(editable.textContent).toEqual('4567.89');
        expect(input3.value).toEqual('3,456.78');
        anEditable.remove();
    });

    it('formats HTML defaults after the native reset finishes', done => {
        input1.setAttribute('value', '5678.90');
        input2.setAttribute('value', '6789.01');
        anInput1.set(1111.11);
        anInput2.set(2222.22);
        const set = spyOn(anInput2, 'set').and.callThrough();

        form.reset();
        expect(set).not.toHaveBeenCalled();
        setTimeout(() => {
            expect(input1.value).toEqual('5,678.90');
            expect(input2.value).toEqual('6,789.01');
            expect(input3.value).toEqual('3,456.78');
            expect(set).toHaveBeenCalledTimes(1);
            done();
        }, 0);
    });
});
