import { Component, input } from '@angular/core';

@Component({
  selector: 'nl-empty-state',
  standalone: true,
  template: `
    <section class="ui-empty-state">
      <span class="ui-empty-icon" aria-hidden="true">{{ icon() }}</span>
      <h2>{{ title() }}</h2>
      <p>{{ description() }}</p>
      <div class="ui-empty-actions">
        <ng-content />
      </div>
    </section>
  `
})
export class EmptyStateComponent {
  readonly title = input.required<string>();
  readonly description = input('Henüz görüntülenecek kayıt bulunmuyor.');
  readonly icon = input('·');
}
