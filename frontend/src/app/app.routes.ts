import { inject } from '@angular/core';
import { CanActivateFn, Router, Routes } from '@angular/router';
import { AuthService } from './core/auth.service';

const adminGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (auth.isAdmin()) return true;
  return router.parseUrl('/auth');
};

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/landing-page.component').then((m) => m.LandingPageComponent)
  },
  {
    path: 'portal',
    loadComponent: () =>
      import('./pages/time-portal-page.component').then((m) => m.TimePortalPageComponent)
  },
  {
    path: 'museum',
    loadComponent: () =>
      import('./pages/museum-hub-page.component').then((m) => m.MuseumHubPageComponent)
  },
  {
    path: 'museum/:slug',
    loadComponent: () =>
      import('./pages/exhibition-room-page.component').then((m) => m.ExhibitionRoomPageComponent)
  },
  {
    path: 'discovery/:slug',
    loadComponent: () =>
      import('./pages/discovery-detail-page.component').then((m) => m.DiscoveryDetailPageComponent)
  },
  {
    path: 'simulator',
    loadComponent: () =>
      import('./pages/future-simulator-page.component').then((m) => m.FutureSimulatorPageComponent)
  },
  {
    path: 'impact',
    loadComponent: () =>
      import('./pages/impact-hall-page.component').then((m) => m.ImpactHallPageComponent)
  },
  {
    path: 'capsule',
    loadComponent: () =>
      import('./pages/time-capsule-page.component').then((m) => m.TimeCapsulePageComponent)
  },
  {
    path: 'passport',
    loadComponent: () =>
      import('./pages/passport-page.component').then((m) => m.PassportPageComponent)
  },
  {
    path: 'auth',
    loadComponent: () =>
      import('./pages/auth-page.component').then((m) => m.AuthPageComponent)
  },
  {
    path: 'admin',
    canActivate: [adminGuard],
    loadComponent: () =>
      import('./pages/admin-dashboard-page.component').then((m) => m.AdminDashboardPageComponent)
  },
  { path: '**', redirectTo: '' }
];
