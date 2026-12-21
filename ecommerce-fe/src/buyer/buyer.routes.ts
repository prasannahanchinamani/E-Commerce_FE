import { Routes } from "@angular/router";

export const BUYER_ROUTES: Routes = [
    { path: "", loadComponent: () => import("./buyer-dashboard/buyer-dashboard").then( (m) => m.BuyerDashboard,),},
];
