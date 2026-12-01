import { InjectionToken } from '@angular/core';
import { environment } from '@env/environment';

export interface NextLifeAppConfig {
  moduleId?: string;
  portalHomeUrl?: string;
  links?: Record<string, string>;
  serviceLinks?: Record<string, string>;
  appName: string;
  production: boolean;
  apiBaseUrl: string;
  auth: {
    url: string;
    realm: string;
    clientId: string;
  };
  features: {
    localUser: boolean;
    globalSearch: boolean;
    nextRoleMock: boolean;
  };
}

export const APP_CONFIG = new InjectionToken<NextLifeAppConfig>('NEXTLIFE_APP_CONFIG', {
  providedIn: 'root',
  factory: () => {
    const runtime = (window as Window & { nextLifeConfig?: Partial<NextLifeAppConfig> }).nextLifeConfig ?? {};
    return { ...environment, ...runtime, auth: { ...environment.auth, ...runtime.auth }, features: { ...environment.features, ...runtime.features } };
  }
});
