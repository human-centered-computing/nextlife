import { bootstrapApplication } from '@angular/platform-browser';
import { AppComponent } from './app/app.component';

fetch('/assets/runtime-config.json', { cache: 'no-store' })
  .then((response) => { if (!response.ok) throw new Error('Runtime configuration unavailable'); return response.json(); })
  .then(async (config) => {
    (window as Window & { nextLifeConfig?: unknown }).nextLifeConfig = config;
    const { appConfig } = await import('./app/app.config');
    return bootstrapApplication(AppComponent, appConfig);
  })
  .catch((error: unknown) => {
  console.error('NextLife bootstrap failed', error);
});
