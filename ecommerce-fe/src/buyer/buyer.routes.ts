import { Routes } from "@angular/router";

export const BUYER_ROUTES: Routes = [
    { path: "", loadComponent: () => import("./buyer-dashboard/buyer-dashboard").then( (m) => m.BuyerDashboard,),},
    { path: "addresses",loadComponent: () =>import("./addresses/addresses").then((m) => m.AddressComponent),},
    { path: "cart",loadComponent: () =>import("./cart/cart").then((m) => m.Cart),},
    { path: "checkout",loadComponent: () =>import("./checkout/checkout").then((m) => m.Checkout),},
    { path: "orders",loadComponent: () => import("./orders/orders").then((m) => m.Orders),},
    { path: "orders/:id",loadComponent: () =>import("./order-details/order-details").then( (m) => m.OrderDetails, ),},
];
