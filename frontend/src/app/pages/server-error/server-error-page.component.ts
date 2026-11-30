import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'nl-server-error-page',
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="error-page">
      <h1>500</h1>
      <p>Sistem hatasi olustu. Detaylar NextLog tarafindan incelenmelidir.</p>
      <a routerLink="/">Ana sayfaya don</a>
    </section>
  `
})
export class ServerErrorPageComponent {}
