import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { AppComponent } from './app.component';
import { AppModule } from './app.module';
import { FbService } from './services/firebase/fb.service';

describe('AppComponent', () => {
  let fixture: ComponentFixture<AppComponent>;
  let page: HTMLElement;

  beforeEach(async () => {
    vi.stubGlobal('innerWidth', 390);
    TestBed.configureTestingModule({
      imports: [AppModule],
      providers: [{ provide: FbService, useValue: { getData: async () => [] } }]
    });
    fixture = TestBed.createComponent(AppComponent);
    page = fixture.nativeElement;
    await fixture.whenStable();
  });

  afterEach(() => vi.unstubAllGlobals());

  it('keeps the original section order in the menu and the page', () => {
    const sections = Array.from(page.querySelectorAll('main section'), section => section.id);
    expect(sections).toEqual(['about', 'education', 'experience', 'work']);
    expect(Array.from(page.querySelectorAll<HTMLAnchorElement>('#main-menu a'), link => link.hash))
      .toEqual(sections.map(id => '#' + id));
  });

  it('keeps the introduction and the separate booking and featured work links', () => {
    const about = page.querySelector('#about');
    expect(about.querySelector('h1').textContent).toBe('Hi there 👋');
    expect(about.querySelector('.hire a').textContent.trim()).toBe('Book a Call');
    expect(about.textContent).toContain('Still not convinced?');
    expect(about.querySelector('a[href="#work"]').textContent.trim()).toBe('Check out my featured work');
  });

  it('keeps focus out of the closed menu and restores it on Escape', async () => {
    const button = page.querySelector<HTMLButtonElement>('.nav-toggle');
    const menu = page.querySelector('app-menu');
    const main = page.querySelector('main');
    expect(menu.hasAttribute('inert')).toBe(true);
    expect(button.getAttribute('aria-expanded')).toBe('false');

    button.click();
    await fixture.whenStable();
    expect(menu.hasAttribute('inert')).toBe(false);
    expect(button.getAttribute('aria-expanded')).toBe('true');
    expect(main.hasAttribute('inert')).toBe(true);

    menu.querySelector('a').focus();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await fixture.whenStable();
    expect(document.activeElement).toBe(button);
    expect(menu.hasAttribute('inert')).toBe(true);
    expect(main.hasAttribute('inert')).toBe(false);
  });

  it('closes on section selection and re-enables both regions on desktop', async () => {
    const button = page.querySelector<HTMLButtonElement>('.nav-toggle');
    button.click();
    await fixture.whenStable();
    const link = page.querySelector<HTMLAnchorElement>('#main-menu a[href="#work"]');
    link.addEventListener('click', event => event.preventDefault());
    link.click();
    await fixture.whenStable();
    expect(button.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(page.querySelector('#work'));

    button.click();
    await fixture.whenStable();
    vi.stubGlobal('innerWidth', 1280);
    window.dispatchEvent(new Event('resize'));
    await fixture.whenStable();
    expect(page.querySelector('[inert]')).toBeNull();
    expect(page.querySelector('.menu-backdrop')).toBeNull();
  });

  it('switches between a collapsed tablet menu and a persistent sidebar at 992px', async () => {
    const menu = page.querySelector('app-menu');
    const button = page.querySelector<HTMLButtonElement>('.nav-toggle');
    vi.stubGlobal('innerWidth', 992);
    window.dispatchEvent(new Event('resize'));
    await fixture.whenStable();
    expect(menu.hasAttribute('inert')).toBe(true);

    button.click();
    await fixture.whenStable();
    expect(page.querySelector('main').hasAttribute('inert')).toBe(true);

    vi.stubGlobal('innerWidth', 993);
    window.dispatchEvent(new Event('resize'));
    await fixture.whenStable();
    expect(page.querySelector('[inert]')).toBeNull();
    expect(page.querySelector('.menu-backdrop')).toBeNull();

    vi.stubGlobal('innerWidth', 992);
    window.dispatchEvent(new Event('resize'));
    await fixture.whenStable();
    expect(button.getAttribute('aria-expanded')).toBe('false');
    expect(menu.hasAttribute('inert')).toBe(true);
  });

  function bookingClick(options: MouseEventInit = {}): boolean {
    const link = page.querySelector<HTMLAnchorElement>('.btn-hire');
    let handled = false;
    link.addEventListener('click', event => {
      handled = event.defaultPrevented;
      event.preventDefault();
    }, { once: true });
    link.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, ...options }));
    return handled;
  }

  it('keeps the booking URL usable when Calendly is missing or fails', () => {
    const link = page.querySelector<HTMLAnchorElement>('.btn-hire');
    expect(link.href).toMatch(/^https:\/\/calendly\.com\/.+/);
    expect(bookingClick()).toBe(false);
    vi.stubGlobal('Calendly', { initPopupWidget: () => { throw new Error('Unavailable'); } });
    expect(bookingClick()).toBe(false);
  });

  it('opens the widget with the booking URL and preserves modified clicks', () => {
    const initPopupWidget = vi.fn();
    vi.stubGlobal('Calendly', { initPopupWidget });
    expect(bookingClick()).toBe(true);
    expect(initPopupWidget).toHaveBeenCalledWith({ url: page.querySelector<HTMLAnchorElement>('.btn-hire').href });
    expect(bookingClick({ ctrlKey: true })).toBe(false);
    expect(initPopupWidget).toHaveBeenCalledTimes(1);
  });
});
