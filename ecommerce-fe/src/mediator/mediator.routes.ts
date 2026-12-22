import { Routes } from '@angular/router';

export const MEDIATOR_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('../core/role-dashboard').then(m => m.RoleDashboard),
    data: { role: 'Mediator' },
  },
];
