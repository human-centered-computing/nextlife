import { Routes } from '@angular/router';
import { AppShellComponent } from './layout/app-shell/app-shell.component';
import { authGuard } from './core/auth/auth.guard';
import { permissionChildGuard } from './core/auth/permission.guard';

const moduleId = (window as Window & { nextLifeConfig?: { moduleId?: string } }).nextLifeConfig?.moduleId;

const modules = [
  { path: 'nextorg', title: 'NextOrg', permission: 'nextorg.view' },
  { path: 'nextvoice', title: 'NextVoice', permission: undefined },
  { path: 'nextid', title: 'NextID', permission: 'nextid.view' },
  { path: 'nextrole', title: 'NextRole', permission: 'nextrole.view' },
  { path: 'nextlog', title: 'NextLog', permission: 'nextlog.view' },
  { path: 'nextflow', title: 'NextFlow', permission: 'nextflow.view' },
  { path: 'nextapproval', title: 'NextApproval', permission: 'nextapproval.view' },
  { path: 'nextcollect', title: 'NextCollect', permission: 'nextcollect.view' },
  { path: 'nextvote', title: 'NextVote', permission: 'nextvote.view' },
  { path: 'nextdocs', title: 'NextDocs', permission: 'nextdocs.portal' },
  { path: 'nextmessage', title: 'NextMessage', permission: 'nextmessage.view' },
  { path: 'nextsupport', title: 'NextSupport', permission: 'nextsupport.view' },
  { path: 'nexttask', title: 'NextTask', permission: 'nexttask.view' },
  { path: 'nextsearch', title: 'NextSearch', permission: 'nextsearch.view' },
  { path: 'nextview', title: 'NextView', permission: 'nextview.view' },
  { path: 'nextdeveloper', title: 'NextDeveloper', permission: 'nextdeveloper.view' }
] as const;

const moduleRoutes: Routes = modules.filter((module) => !moduleId || module.path === moduleId).map((module) => ({
  path: module.path,
  loadComponent: module.path === 'nextorg'
    ? () => import('./features/nextorg/nextorg-page.component').then((m) => m.NextOrgPageComponent)
    : module.path === 'nextvoice'
    ? () => import('./features/nextvoice/nextvoice-page.component').then((m) => m.NextVoicePageComponent)
    : module.path === 'nextlog'
    ? () => import('./features/nextlog/nextlog-page.component').then((m) => m.NextLogPageComponent)
    : module.path === 'nextrole'
      ? () => import('./features/nextrole/nextrole-page.component').then((m) => m.NextRolePageComponent)
      : module.path === 'nextdocs'
        ? () => import('./features/nextdocs/nextdocs-page.component').then((m) => m.NextDocsPageComponent)
        : module.path === 'nextmessage'
          ? () => import('./features/nextmessage/nextmessage-redirect.component').then((m) => m.NextMessageRedirectComponent)
          : module.path === 'nextsupport'
            ? () => import('./features/nextsupport/nextsupport-page.component').then((m) => m.NextSupportPageComponent)
            : module.path === 'nextdeveloper'
              ? () => import('./features/nextdeveloper/nextdeveloper-page.component').then((m) => m.NextDeveloperPageComponent)
              : () => import('./features/placeholder/feature-placeholder.component').then((m) => m.FeaturePlaceholderComponent),
  data: { title: module.title, permission: module.permission }
}));

const legacyModuleRedirects: Routes = modules.map((module) => ({
  path: module.path,
  pathMatch: 'full',
  redirectTo: `/${module.path}`
}));

export const routes: Routes = [
  ...(moduleId ? [{ path: '', pathMatch: 'full' as const, redirectTo: '/' + moduleId }, { path: 'home', pathMatch: 'full' as const, redirectTo: '/' + moduleId }] : []),
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () => import('./features/landing/landing-page.component').then((m) => m.LandingPageComponent)
  },
  {
    path: 'home',
    component: AppShellComponent,
    canActivate: [authGuard],
    canActivateChild: [permissionChildGuard],
    children: [
      {
        path: '',
        pathMatch: 'full',
        loadComponent: () => import('./features/dashboard/dashboard-page.component').then((m) => m.DashboardPageComponent)
      },
      ...legacyModuleRedirects,
      {
        path: '403',
        loadComponent: () => import('./pages/forbidden/forbidden-page.component').then((m) => m.ForbiddenPageComponent)
      },
      {
        path: '500',
        loadComponent: () => import('./pages/server-error/server-error-page.component').then((m) => m.ServerErrorPageComponent)
      }
    ]
  },
  {
    path: 'auth/callback',
    loadComponent: () => import('./core/auth/login-callback.component').then((m) => m.LoginCallbackComponent)
  },
  {
    path: '',
    component: AppShellComponent,
    canActivate: [authGuard],
    canActivateChild: [permissionChildGuard],
    children: [
      ...moduleRoutes,
      {
        path: 'support',
        redirectTo: '/nextsupport',
        pathMatch: 'full'
      }
    ]
  },
  {
    path: '**',
    loadComponent: () => import('./pages/not-found/not-found-page.component').then((m) => m.NotFoundPageComponent)
  }
];
