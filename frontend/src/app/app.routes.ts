import { Routes } from '@angular/router';
import { AppShellComponent } from './layout/app-shell/app-shell.component';
import { authGuard } from './core/auth/auth.guard';
import { permissionChildGuard } from './core/auth/permission.guard';

const moduleId = (window as Window & { nextLifeConfig?: { moduleId?: string } }).nextLifeConfig?.moduleId;

const modules = [
  { path: 'nextvoiceresponse', title: 'NextVoiceResponse', permission: undefined },
  { path: 'nextvoicecenter', title: 'NextVoiceCenter', permission: 'nextvoice.center.view' },
  { path: 'nextarchitecture', title: 'NextArchitecture', permission: 'nextarchitecture.view' },
  { path: 'nextconfig', title: 'NextConfig', permission: 'nextconfig.view' },
  { path: 'nextcouncil', title: 'NextCouncil', permission: 'nextcouncil.view' },
  { path: 'nextdesign', title: 'NextDesign', permission: 'nextdesign.view' },
  { path: 'nextdevops', title: 'NextDevOps', permission: 'nextdevops.view' },
  { path: 'nexthuman', title: 'NextHuman', permission: 'nexthuman.view' },
  { path: 'nexthumancenteredtransformationarchitect', title: 'NextHumanCenteredTransformationArchitect', permission: 'nexthumancenteredtransformationarchitect.view' },
  { path: 'nextledger', title: 'NextLedger', permission: 'nextledger.view' },
  { path: 'nextopensource', title: 'NextOpenSource', permission: 'nextopensource.view' },
  { path: 'nextroadmap', title: 'NextRoadmap', permission: 'nextroadmap.view' },
  { path: 'nextsecurity', title: 'NextSecurity', permission: 'nextsecurity.view' },

  { path: 'nextai', title: 'NextAI', permission: 'nextai.view' },
  { path: 'nextagora', title: 'NextAgora', permission: 'nextagora.view' },
  { path: 'nextarchive', title: 'NextArchive', permission: 'nextarchive.view' },
  { path: 'nextaudit', title: 'NextAudit', permission: 'nextaudit.view' },
  { path: 'nextcode', title: 'NextCode', permission: 'nextcode.view' },
  { path: 'nextcontribution', title: 'NextContribution', permission: 'nextcontribution.view' },
  { path: 'nextdata', title: 'NextData', permission: 'nextdata.view' },
  { path: 'nextform', title: 'NextForm', permission: 'nextform.view' },
  { path: 'nextintegration', title: 'NextIntegration', permission: 'nextintegration.view' },
  { path: 'nextknowledge', title: 'NextKnowledge', permission: 'nextknowledge.view' },
  { path: 'nextmonitor', title: 'NextMonitor', permission: 'nextmonitor.view' },
  { path: 'nextnotify', title: 'NextNotify', permission: 'nextnotify.view' },
  { path: 'nextperson', title: 'NextPerson', permission: 'nextperson.view' },
  { path: 'nextproject', title: 'NextProject', permission: 'nextproject.view' },
  { path: 'nextreport', title: 'NextReport', permission: 'nextreport.view' },
  { path: 'nextresult', title: 'NextResult', permission: 'nextresult.view' },
  { path: 'nextstorage', title: 'NextStorage', permission: 'nextstorage.view' },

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
  loadComponent: module.path === 'nextnotify'
    ? () => import('./features/nextnotify/nextnotify-page.component').then(m => m.NextNotifyPageComponent)
    : module.path === 'nextcontribution'
    ? () => import('./features/nextcontribution/nextcontribution-page.component').then(m => m.NextContributionPageComponent)
    : module.path === 'nextai'
    ? () => import('./features/nextai/nextai-page.component').then((m) => m.NextAIPageComponent)
    : module.path === 'nextproject'
    ? () => import('./features/nextproject/nextproject-page.component').then((m) => m.NextProjectPageComponent)
    : module.path === 'nextresult'
    ? () => import('./features/nextresult/nextresult-page.component').then((m) => m.NextResultPageComponent)
    : module.path === 'nextvoiceresponse'
    ? () => import('./features/nextvoiceresponse/nextvoiceresponse-page.component').then((m) => m.NextVoiceResponsePageComponent)
    : module.path === 'nextvoicecenter'
    ? () => import('./features/nextvoicecenter/nextvoicecenter-page.component').then((m) => m.NextVoiceCenterPageComponent)
    : module.path === 'nextid'
    ? () => import('./features/nextid/nextid-page.component').then((m) => m.NextIdPageComponent)
    : module.path === 'nextorg'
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
