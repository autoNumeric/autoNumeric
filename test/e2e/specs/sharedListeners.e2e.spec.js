import { Key } from 'webdriverio';

/* global $ */

describe('Shared listeners', () => {
    beforeEach(async () => {
        await browser.url('http://localhost:2022/e2e');
        await browser.executeAsync(done => {
            const frame = document.createElement('iframe');
            frame.id = 'shared-listeners-frame';
            frame.onload = () => done();
            frame.srcdoc = '<script src="/autonumeric"></script><input id="first"><input id="second">';
            document.body.prepend(frame);
        });
        await browser.switchToFrame(await $('#shared-listeners-frame'));
    });

    afterEach(async () => {
        await browser.action('key').up(Key.Alt)
            .perform();
        await browser.switchToParentFrame();
        await browser.execute(() => document.querySelector('#shared-listeners-frame').remove());
    });

    describe('Alt-hover', () => {
        beforeEach(async () => {
            await browser.execute(() => {
                const first = new window.AutoNumeric(document.querySelector('#first'), 1234.56);
                new window.AutoNumeric(document.querySelector('#second'), 2345.67);
                first.remove();
            });
        });

        it('unformats and reformats a hovered survivor after the first instance is removed', async () => {
            await $('#first').click();
            const second = await $('#second');
            await second.moveTo();
            await browser.action('key').down(Key.Alt)
                .perform(true);
            expect(await second.getValue()).toEqual('2345.67');
            await browser.action('key').up(Key.Alt)
                .perform();
            expect(await second.getValue()).toEqual('2,345.67');
        });

        it('does not unformat a hovered element with event listeners disabled', async () => {
            await browser.execute(() => {
                window.AutoNumeric.getAutoNumericElement(document.querySelector('#second')).update({ noEventListeners: true });
            });
            await $('#first').click();
            const second = await $('#second');
            await second.moveTo();
            await browser.action('key').down(Key.Alt)
                .perform(true);
            expect(await second.getValue()).toEqual('2,345.67');
        });
    });

    ['document-container', 'form-container', 'form-children', 'explicit-cleanup'].forEach(mode => {
        it(`allows detached inputs to be collected (${mode})`, async () => {
            if (browser.capabilities.browserName !== 'chrome') {
                pending('Forced garbage collection requires the Chrome DevTools protocol');
            }
            await browser.execute(scenario => {
                if (scenario.startsWith('form')) {
                    new window.AutoNumeric(document.querySelector('#first'));
                }
                const outer = document.createElement(scenario.startsWith('form') ? 'form' : 'div');
                const container = document.createElement('div');
                outer.appendChild(container);
                document.body.appendChild(outer);
                window.detachedInputs = [];
                for (let i = 0; i < 10; i++) {
                    const input = document.createElement('input');
                    container.appendChild(input);
                    const instance = new window.AutoNumeric(input, 1234.56);
                    window.detachedInputs.push(new window.WeakRef(input));
                    if (scenario === 'explicit-cleanup') {
                        instance.remove();
                    }
                }
                if (scenario === 'form-children') {
                    container.remove();
                } else {
                    outer.remove();
                }
            }, mode);
            const puppeteer = await browser.getPuppeteer();
            const [page] = await puppeteer.pages();
            const session = await page.target().createCDPSession();
            await session.send('HeapProfiler.collectGarbage');
            await session.send('HeapProfiler.collectGarbage');
            await session.detach();
            expect(await browser.execute(() => window.detachedInputs.filter(ref => ref.deref() !== undefined).length)).toEqual(0);
        });
    });
});
