import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { FbService } from '../services/firebase/fb.service';
import { TimelineComponent } from './timeline.component';

describe('TimelineComponent', () => {
  let fixture: ComponentFixture<TimelineComponent>;
  let element: HTMLElement;
  let getData: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    getData = vi.fn();
    TestBed.configureTestingModule({
      declarations: [TimelineComponent],
      providers: [{ provide: FbService, useValue: { getData } }]
    });
    fixture = TestBed.createComponent(TimelineComponent);
    element = fixture.nativeElement;
    fixture.componentRef.setInput('resource', 'experience');
  });

  it('renders the organization as text when its URL is missing', async () => {
    getData.mockResolvedValue([{
      id: 'role',
      title: 'Example role',
      organization: 'Example company',
      description: '<strong>Example work</strong>'
    }]);
    await fixture.whenStable();

    expect(getData).toHaveBeenCalledWith('experience');
    expect(element.querySelector('.timeline-text').textContent).toContain('Example company');
    expect(element.querySelector('strong').textContent).toBe('Example work');
    expect(element.querySelector('a')).toBeNull();
  });

  it('links the logo and organization and preserves the timeline separators', async () => {
    getData.mockResolvedValue([{
      id: 'role',
      title: 'Developer',
      organization: 'Example company',
      link: 'https://example.org/',
      image: '/assets/logo.png',
      detail: 'Portugal',
      start: '2021',
      end: '2024'
    }]);
    await fixture.whenStable();

    expect(element.querySelector('.timeline-icon img').getAttribute('alt')).toBe('Example company');
    expect(element.querySelectorAll('a[href="https://example.org/"]')).toHaveLength(2);
    expect(element.querySelector('.timeline-text').textContent.replace(/\s+/g, ' ')).toContain('Example company - Portugal');
    expect(element.querySelector('small').textContent).toBe('2021 - 2024');
  });

  it('ignores a stale response if the requested collection changes', async () => {
    let finish: (value: unknown[]) => void;
    getData.mockReturnValueOnce(new Promise(resolve => finish = resolve))
      .mockResolvedValueOnce([{ id: 'degree', title: 'Example degree' }]);
    fixture.detectChanges();
    expect(element.querySelector('[role="status"]').textContent).toContain('Loading experience');

    fixture.componentRef.setInput('resource', 'education');
    await fixture.whenStable();
    finish([{ id: 'old', title: 'Old role' }]);
    await fixture.whenStable();

    expect(getData).toHaveBeenLastCalledWith('education');
    expect(element.querySelector('h3').textContent).toBe('Example degree');
  });

  it('can retry a failed request and report an empty result', async () => {
    getData.mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce([]);
    await fixture.whenStable();

    expect(element.querySelector('[role="alert"]')).toBeTruthy();
    element.querySelector('button').click();
    await fixture.whenStable();

    expect(getData).toHaveBeenCalledTimes(2);
    expect(element.querySelector('[role="alert"]')).toBeNull();
    expect(element.querySelector('[role="status"]').textContent).toContain('No experience');
    expect(element.querySelector('.timeline')).toBeNull();
  });
});
