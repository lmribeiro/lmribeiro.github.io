import { TestBed } from '@angular/core/testing';
import { MenuComponent } from './menu.component';

describe('MenuComponent', () => {
  it('exposes section links in reading order and marks only the current one', async () => {
    TestBed.configureTestingModule({ declarations: [MenuComponent] });
    const fixture = TestBed.createComponent(MenuComponent);
    await fixture.whenStable();
    const nav = fixture.nativeElement.querySelector('nav') as HTMLElement;
    expect(Array.from(nav.querySelectorAll('a'), link => link.textContent.trim()))
      .toEqual(['About', 'Education', 'Experience', 'Featured Work']);
    expect(nav.querySelector('[aria-current]').getAttribute('href')).toBe('#about');

    fixture.componentInstance.activeSection.set('experience');
    await fixture.whenStable();
    expect(nav.querySelectorAll('[aria-current]')).toHaveLength(1);
    expect(nav.querySelector('[aria-current="location"]').getAttribute('href')).toBe('#experience');
  });
});
