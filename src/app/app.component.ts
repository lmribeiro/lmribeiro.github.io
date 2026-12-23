import { afterNextRender, ApplicationRef, Component, ElementRef, HostListener, inject, Injector, ViewChild } from '@angular/core';

declare global {
  interface Window {
    Calendly?: {
      initPopupWidget(options: { url: string }): void;
    };
  }
}

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.sass'],
  standalone: false
})
export class AppComponent {
  @ViewChild('menuButton') private menuButton: ElementRef<HTMLButtonElement>;
  private readonly injector = inject(Injector);

  menuOpen = false;

  constructor() {
    const app = inject(ApplicationRef);
    afterNextRender(async () => {
      await app.whenStable();
      // Earlier timelines can move the selected section while the first reads finish.
      const target = document.querySelector<HTMLElement>('#main > section:target:focus');
      if (target && target.getBoundingClientRect().top > 0) {
        target.scrollIntoView({ behavior: 'instant' });
      }
    });
  }

  get mobile(): boolean {
    return window.innerWidth <= 992;
  }

  @HostListener('window:resize')
  onResize(): void {
    if (!this.mobile) {
      this.menuOpen = false;
    }
  }

  onNavigate(id: string): void {
    if (this.menuOpen) {
      this.menuOpen = false;
      // The target cannot receive focus until Angular removes inert from main.
      afterNextRender(() => document.getElementById(id)?.focus({ preventScroll: true }), { injector: this.injector });
    }
  }

  @HostListener('document:keydown.escape')
  closeMenu(): void {
    if (this.menuOpen) {
      this.menuOpen = false;
      this.menuButton.nativeElement.focus();
    }
  }

  bookCall(event: MouseEvent): void {
    if (!window.Calendly?.initPopupWidget || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) {
      return;
    }

    try {
      window.Calendly.initPopupWidget({ url: (event.currentTarget as HTMLAnchorElement).href });
      event.preventDefault();
    } catch {
      // Keep the link's default navigation if the widget cannot open.
    }
  }
}
