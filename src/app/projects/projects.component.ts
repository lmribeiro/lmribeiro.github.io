import { Component, inject, resource } from '@angular/core';
import { FbService } from '../services/firebase/fb.service';

@Component({
  selector: 'app-projects',
  templateUrl: './projects.component.html',
  styleUrls: ['./projects.component.sass'],
  standalone: false
})
export class ProjectsComponent {
  private readonly fbService = inject(FbService);
  readonly projects = resource({ loader: () => this.fbService.getData('project') });
}
