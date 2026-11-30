import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'nl-not-found-page',
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="error-page">
      <h1>404</h1>
      <p>Aradığınız sayfa bulunamadı.</p>
      <a routerLink="/">Ana sayfaya dön</a>
    </section>
  `
})
export class NotFoundPageComponent {}
