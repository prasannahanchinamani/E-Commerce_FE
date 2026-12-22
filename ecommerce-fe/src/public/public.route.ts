import { Routes } from "@angular/router"

// const shops:ResourceConfig={
    
// }
export const PUBLIC_ROUTES: Routes = [{
  path: '',
  children: [
    { path: '', redirectTo: 'login', pathMatch: 'full' },
    { path: 'login', loadComponent: () => import('./login/login').then(m => m.Login) },
    { path: 'register', loadComponent: () => import('./register/register').then(m => m.Register) },
    { path: 'forgot-password', loadComponent: () => import('./forgot/forgot').then(m => m.Forgot) }
  ]
}]