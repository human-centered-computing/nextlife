import { Component, input } from '@angular/core';

@Component({
  selector: 'nl-page-header',
  standalone: true,
  template: `
    <header class="ui-page-header">
      <div>
        @if (eyebrow()) {
          <p class="ui-page-eyebrow">{{ eyebrow() }}</p>
        }
        <h1>{{ title() }}</h1>
        @if (description()) {
          <p>{{ description() }}</p>
        }
      </div>
      <div class="ui-page-actions">
        <ng-content />
      </div>
    </header>
  `
})
export class PageHeaderComponent {
  readonly title = input.required<string>();
  readonly description = input('');
  readonly eyebrow = input('');
}
