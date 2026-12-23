import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { FbService } from '../services/firebase/fb.service';
import { ProjectsComponent } from './projects.component';

describe('ProjectsComponent', () => {
  const project = {
    id: 'one',
    name: 'Example project',
    link: 'https://example.org/project',
    image: '/assets/preview.png'
  };
  let fixture: ComponentFixture<ProjectsComponent>;
  let element: HTMLElement;
  let getData: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    getData = vi.fn();
    TestBed.configureTestingModule({
      declarations: [ProjectsComponent],
      providers: [{ provide: FbService, useValue: { getData } }]
    });
    fixture = TestBed.createComponent(ProjectsComponent);
    element = fixture.nativeElement;
  });

  it('renders a delayed response without a scroll or manual refresh', async () => {
    let finish: (value: typeof project[]) => void;
    getData.mockReturnValue(new Promise(resolve => finish = resolve));
    fixture.detectChanges();
    expect(element.querySelector('[role="status"]').textContent).toContain('Loading projects');

    finish([project]);
    await fixture.whenStable();

    expect(getData).toHaveBeenCalledWith('project');
    expect(element.querySelector('.project h3').textContent).toBe(project.name);
    const link = element.querySelector('.project header a');
    expect(link.textContent.trim()).toBe('VIEW PROJECT');
    expect(link.getAttribute('aria-label')).toContain(project.name);
    expect(link.getAttribute('href')).toBe(project.link);
    expect(element.querySelectorAll('a')).toHaveLength(1);
    expect(element.querySelector('img').getAttribute('loading')).toBe('lazy');
  });

  it('recovers from a rejected request and distinguishes an empty collection', async () => {
    getData.mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce([]);
    await fixture.whenStable();

    expect(element.querySelector('[role="alert"]')).toBeTruthy();
    element.querySelector('button').click();
    await fixture.whenStable();

    expect(getData).toHaveBeenCalledTimes(2);
    expect(element.querySelector('[role="alert"]')).toBeNull();
    expect(element.querySelector('[role="status"]').textContent).toContain('No projects');
  });

  it('keeps the project reachable when no preview image is available', async () => {
    getData.mockResolvedValue([{ ...project, image: '' }]);
    await fixture.whenStable();

    expect(element.querySelector('img')).toBeNull();
    expect(element.querySelector('a').getAttribute('href')).toBe(project.link);
  });

  it('only offers a project link when there is a destination', async () => {
    getData.mockResolvedValue([{ ...project, link: '', description: 'Project details', tags: 'Angular' }]);
    await fixture.whenStable();

    expect(element.querySelector('a')).toBeNull();
    expect(element.textContent).not.toContain('VIEW PROJECT');
    expect(element.querySelector('img').alt).toBe(project.name);
    expect(element.querySelector('.project p').textContent).toBe('Project details');
    expect(element.textContent).toContain('Angular');
  });
});
