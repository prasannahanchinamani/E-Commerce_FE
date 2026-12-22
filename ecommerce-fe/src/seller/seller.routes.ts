import { Routes } from '@angular/router';

export const SELLER_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('../core/role-dashboard').then(m => m.RoleDashboard),
    data: { role: 'Seller' },
  },
];
