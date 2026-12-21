import { Routes } from '@angular/router';

export const routes: Routes = [
  {path: '',loadChildren: () =>import('../public/public.route').then(m => m.PUBLIC_ROUTES)},
  { path: 'buyer',loadChildren: () =>import('..//buyer/buyer.routes').then(m => m.BUYER_ROUTES)}
];
