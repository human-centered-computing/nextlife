import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'nl-forbidden-page',
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="error-page">
      <h1>403</h1>
      <p>Bu alana erişim yetkiniz yok.</p>
      <a routerLink="/">Ana sayfaya dön</a>
    </section>
  `
})
export class ForbiddenPageComponent {}
