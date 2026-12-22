import { Routes } from "@angular/router";

export const ADMIN_ROUTES: Routes = [{
    path: "",
    loadComponent: () => import("../core/role-dashboard").then((m) => m.RoleDashboard),
    data: { role: "Admin" },
}]