import { AfterViewInit, Component, DestroyRef, inject, output, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { auditTime, fromEvent, merge } from 'rxjs';

@Component({
  selector: 'app-menu',
  templateUrl: './menu.component.html',
  styleUrls: ['./menu.component.sass'],
  standalone: false
})
export class MenuComponent implements AfterViewInit {
  private readonly destroyRef = inject(DestroyRef);
  readonly navigate = output<string>();
  readonly activeSection = signal('about');
  readonly date = new Date().getFullYear();

  readonly my = {
    name: 'Luis Ribeiro',
    position: 'Software Developer',
    avatar: 'https://avatars1.githubusercontent.com/u/4492981'
  };

  readonly menuItems = [
    { name: 'About', id: 'about' },
    { name: 'Education', id: 'education' },
    { name: 'Experience', id: 'experience' },
    { name: 'Featured Work', id: 'work' }
  ];

  ngAfterViewInit(): void {
    const sections = Array.from(document.querySelectorAll<HTMLElement>('#main > section'));
    if (!sections.length) {
      return;
    }

    const updateSection = () => {
      const bottom = document.documentElement.scrollHeight - window.innerHeight;
      const atEnd = bottom > 0 && window.scrollY >= bottom - 1;
      const offset = parseFloat(getComputedStyle(sections[0]).scrollMarginTop) || 0;
      const active = atEnd
        ? sections.find(section => section.matches(':target') && section.getBoundingClientRect().top >= -1) ?? sections.at(-1)
        : sections.find(section => section.getBoundingClientRect().bottom > offset + 1);
      this.activeSection.set(active?.id ?? 'about');
    };

    updateSection();
    merge(fromEvent(window, 'scroll'), fromEvent(window, 'resize'), fromEvent(window, 'hashchange'))
      .pipe(auditTime(50), takeUntilDestroyed(this.destroyRef))
      .subscribe(updateSection);
  }
}
