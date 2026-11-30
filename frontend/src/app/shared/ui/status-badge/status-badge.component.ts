import { Component, input } from '@angular/core';

export type StatusBadgeTone = 'neutral' | 'success' | 'info' | 'warning' | 'danger';

@Component({
  selector: 'nl-status-badge',
  standalone: true,
  template: `<span class="ui-status-badge" [class]="tone()"><i></i>{{ label() }}</span>`
})
export class StatusBadgeComponent {
  readonly label = input.required<string>();
  readonly tone = input<StatusBadgeTone>('neutral');
}
