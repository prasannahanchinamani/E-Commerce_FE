import { Routes } from '@angular/router';

export const routes: Routes = [
  {path: '',loadChildren: () =>import('../public/public.route').then(m => m.PUBLIC_ROUTES)},
  { path: 'buyer',loadChildren: () =>import('..//buyer/buyer.routes').then(m => m.BUYER_ROUTES)},
  { path: 'seller',loadChildren: () =>import('../seller/seller.routes').then(m => m.SELLER_ROUTES)},
  { path: 'mediator',loadChildren: () =>import('../mediator/mediator.routes').then(m => m.MEDIATOR_ROUTES)},
  { path: 'admin',loadChildren: () =>import('../admin/admin.route').then(m => m.ADMIN_ROUTES)}
];
