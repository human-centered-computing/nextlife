import { Injectable, computed, inject, signal } from '@angular/core';
import Keycloak, { KeycloakTokenParsed } from 'keycloak-js';
import { APP_CONFIG } from '../config/app-config';

export interface NextLifeUser {
  id: string;
  username: string;
  displayName: string;
  email?: string;
  roles: string[];
  realmRoles?: string[];
  groups: string[];
}

type NextLifeToken = KeycloakTokenParsed & {
  preferred_username?: string;
  name?: string;
  email?: string;
  groups?: string[];
};

const RETURN_URL_KEY = 'nextlife.auth.return-url';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly config = inject(APP_CONFIG);
  private readonly keycloak = new Keycloak({
    url: this.config.auth.url,
    realm: this.config.auth.realm,
    clientId: this.config.auth.clientId
  });
  private initialization: Promise<boolean> | null = null;
  private readonly userState = signal<NextLifeUser | null>(null);

  readonly user = computed(() => this.userState());
  readonly isAuthenticated = computed(() => this.userState() !== null && Boolean(this.keycloak.authenticated));

  constructor() {
    this.keycloak.onTokenExpired = () => {
      void this.refreshToken().catch(() => this.login());
    };
    this.keycloak.onAuthLogout = () => this.userState.set(null);
  }

  initialize(): Promise<boolean> {
    if (!this.initialization) {
      this.initialization = this.keycloak
        .init({
          flow: 'standard',
          pkceMethod: 'S256',
          responseMode: 'query',
          checkLoginIframe: false,
          redirectUri: this.callbackUrl,
          enableLogging: !this.config.production
        })
        .then((authenticated) => {
          this.syncUser();
          return authenticated;
        })
        .catch((error: unknown) => {
          this.initialization = null;
          this.userState.set(null);
          throw error;
        });
    }

    return this.initialization;
  }

  async requireAuthentication(returnUrl: string): Promise<boolean> {
    const authenticated = await this.initialize();

    if (authenticated) {
      return true;
    }

    await this.login(returnUrl);
    return false;
  }

  hasPermission(permission?: string): boolean {
    if (!permission) {
      return true;
    }

    if ((permission.startsWith('nextcontribution.') || permission.startsWith('nextorg.') || permission.startsWith('nextvoice.center.') || permission.startsWith('nextproject.') || permission.startsWith('nextresult.') || permission.startsWith('nextai.'))) {
      return (this.userState()?.realmRoles ?? []).includes(permission);
    }
    const roles = this.userState()?.roles ?? [];
    return roles.includes('nextlife.admin') || roles.includes(permission) || roles.includes(permission.toUpperCase());
  }

  async getAccessToken(): Promise<string | null> {
    const authenticated = await this.initialize();
    if (!authenticated) {
      return null;
    }

    await this.refreshToken();
    return this.keycloak.token ?? null;
  }

  async login(returnUrl = '/home'): Promise<void> {
    sessionStorage.setItem(RETURN_URL_KEY, this.safeReturnUrl(returnUrl));
    await this.initialize().catch(() => false);
    await this.keycloak.login({
      redirectUri: this.callbackUrl,
      scope: 'openid profile email'
    });
  }

  async logout(): Promise<void> {
    this.userState.set(null);
    await this.keycloak.logout({ redirectUri: `${window.location.origin}/` });
  }

  consumeReturnUrl(): string {
    const returnUrl = sessionStorage.getItem(RETURN_URL_KEY) ?? '/home';
    sessionStorage.removeItem(RETURN_URL_KEY);
    return this.safeReturnUrl(returnUrl);
  }

  private async refreshToken(): Promise<void> {
    if (this.keycloak.authenticated) {
      await this.keycloak.updateToken(30);
      this.syncUser();
    }
  }

  private syncUser(): void {
    if (!this.keycloak.authenticated || !this.keycloak.tokenParsed) {
      this.userState.set(null);
      return;
    }

    this.userState.set(mapNextLifeToken(this.keycloak.tokenParsed as NextLifeToken));
  }

  private safeReturnUrl(returnUrl: string): string {
    return returnUrl.startsWith('/') && !returnUrl.startsWith('//') ? returnUrl : '/home';
  }

  private get callbackUrl(): string {
    return `${window.location.origin}/auth/callback`;
  }

}

export function mapNextLifeToken(token: NextLifeToken): NextLifeUser {
  const realmRoles = token.realm_access?.roles ?? [];
  const clientRoles = Object.entries(token.resource_access ?? {}).flatMap(([clientId, access]) => [
    `${clientId}.view`,
    ...access.roles.flatMap((role) => [role, `${clientId}.${role.toLowerCase()}`])
  ]);
  const groupApplications = (token.groups ?? [])
    .map((group) => group.match(/^\/apps\/([^/]+)/)?.[1])
    .filter((application): application is string => Boolean(application))
    .map((application) => `${application}.view`);
  const aliases: string[] = [];

  if (realmRoles.some((role) => ['NEXTID_SUPERADMIN', 'NEXTID_APP_SUPERADMIN', 'NEXTID_ADMIN'].includes(role))) {
    aliases.push('nextlife.admin');
  }

  if (realmRoles.some((role) => role.startsWith('NEXTID_'))) {
    aliases.push('nextid.view');
  }

  if (
    realmRoles.some((role) =>
      ['NEXTID_SUPERADMIN', 'NEXTID_ADMIN', 'NEXTID_ACCESS_MANAGER', 'NEXTID_APP_SUPERADMIN'].includes(role)
    )
  ) {
    aliases.push('nextrole.view');
  }

  if (realmRoles.includes('NEXTID_DEVELOPER')) {
    aliases.push('nextdeveloper.view');
  }

  if (realmRoles.includes('NEXTID_AUDITOR')) {
    aliases.push('nextlog.view');
  }

  const storageOrDocsRoles = [...realmRoles, ...clientRoles].filter((role) => role.startsWith('nextdocs.') || role.startsWith('nextstorage.'));
  if (storageOrDocsRoles.length > 0 || (token.groups ?? []).some((group) => group === '/pending-users' || group.startsWith('/apps/nextdocs') || group.startsWith('/apps/nextstorage'))) {
    aliases.push('nextdocs.portal');
  }

  if (storageOrDocsRoles.some((role) => role.startsWith('nextdocs.'))) {
    aliases.push('nextdocs.view');
  }

  if (storageOrDocsRoles.some((role) => role.startsWith('nextstorage.'))) {
    aliases.push('nextstorage.view');
  }

  const supportRoles = [...realmRoles, ...clientRoles].filter((role) =>
    role.startsWith('NEXTSUPPORT_') || role.startsWith('nextsupport.')
  );
  if (
    supportRoles.length > 0
    || (token.groups ?? []).some((group) => group.startsWith('/apps/nextsupport') || group.startsWith('/support'))
  ) {
    aliases.push('nextsupport.view');
  }

  const messageRoles = [...realmRoles, ...clientRoles].filter((role) =>
    role.startsWith('NEXTMESSAGE_') || role.startsWith('nextmessage.')
  );
  if (
    messageRoles.length > 0
    || (token.groups ?? []).some((group) => group.startsWith('/apps/nextmessage') || group.startsWith('/message'))
    || realmRoles.some((role) => ['NEXTID_SUPERADMIN', 'NEXTID_ADMIN', 'NEXTID_DEVELOPER', 'NEXTID_SUPPORT'].includes(role))
  ) {
    aliases.push('nextmessage.view');
  }

  return {
    id: token.sub ?? token.preferred_username ?? '',
    username: token.preferred_username ?? token.sub ?? '',
    displayName: token.name ?? token.preferred_username ?? 'NextLife Kullanıcısı',
    email: token.email,
    realmRoles: [...realmRoles],
    roles: [...new Set([...realmRoles, ...clientRoles, ...groupApplications, ...aliases])],
    groups: token.groups ?? []
  };
}
