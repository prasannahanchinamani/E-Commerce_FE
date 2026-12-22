import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';

import { OrderResponse, OrderStatus } from '../order.models';
import { OrderService } from '../order.service';

@Component({
  selector: 'app-orders',
  imports: [CurrencyPipe, DatePipe, RouterLink],
  templateUrl: './orders.html',
  styleUrl: './orders.scss',
})
export class Orders implements OnInit, OnDestroy {
  private readonly orderService = inject(OrderService);
  private request?: Subscription;

  readonly filters: { label: string; value: OrderStatus | '' }[] = [
    { label: 'All', value: '' },
    { label: 'Awaiting payment', value: 'AWAITING_PAYMENT' },
    { label: 'In production', value: 'IN_PRODUCTION' },
    { label: 'Delivered', value: 'DELIVERED' },
    { label: 'Cancelled', value: 'CANCELLED' },
  ];

  readonly orders = signal<OrderResponse[]>([]);
  readonly status = signal<OrderStatus | ''>('');
  readonly page = signal(0);
  readonly totalPages = signal(1);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);

  ngOnInit(): void {
    this.load();
  }

  ngOnDestroy(): void {
    this.request?.unsubscribe();
  }

  setStatus(status: OrderStatus | ''): void {
    this.status.set(status);
    this.page.set(0);
    this.load();
  }

  goToPage(page: number): void {
    if (page < 0 || page >= this.totalPages()) return;
    this.page.set(page);
    this.load();
  }

  load(): void {
    this.request?.unsubscribe(); // ignore a slower, older response
    this.loading.set(true);
    this.error.set(null);

    this.request = this.orderService
      .listOrders({ status: this.status(), page: this.page(), size: 10 })
      .subscribe({
        next: (res) => {
          this.orders.set(res.data);
          this.totalPages.set(res.page.totalPages);
          this.loading.set(false);
        },
        error: (err) => {
          this.error.set(err?.error?.message ?? 'Unable to load orders');
          this.loading.set(false);
        },
      });
  }
}