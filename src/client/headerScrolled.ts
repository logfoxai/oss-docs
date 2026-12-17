export interface ScrollWindow {
	readonly scrollY: number;
	addEventListener(type: 'scroll', listener: () => void, options: AddEventListenerOptions): void;
}

/** Sets `data-cs-scrolled` on `root` whenever the page is scrolled away from the top. */
export function bindHeaderScrolled(
    win: ScrollWindow,
    root: {toggleAttribute(name: string, force: boolean): void},
): void {

    const sync = (): void => root.toggleAttribute('data-cs-scrolled', win.scrollY > 0);

    sync();
    win.addEventListener('scroll', sync, {passive: true});

}
