import { Component, inject, input, resource } from '@angular/core';
import { FbService, TimelineResource } from '../services/firebase/fb.service';

@Component({
  selector: 'app-timeline',
  templateUrl: './timeline.component.html',
  styleUrls: ['./timeline.component.sass'],
  standalone: false
})
export class TimelineComponent {
  private readonly fbService = inject(FbService);
  readonly resource = input.required<TimelineResource>();
  readonly entries = resource({
    params: this.resource,
    loader: ({ params }) => this.fbService.getData(params)
  });
}
