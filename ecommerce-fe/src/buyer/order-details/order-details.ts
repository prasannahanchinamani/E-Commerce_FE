import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';

import { OrderResponse } from '../order.models';
import { OrderService } from '../order.service';

@Component({
  selector: 'app-order-details',
  imports: [CurrencyPipe, DatePipe, FormsModule, RouterLink],
  templateUrl: './order-details.html',
  styleUrl: './order-details.scss',
})
export class OrderDetails implements OnInit {
  private readonly orderService = inject(OrderService);
  private readonly route = inject(ActivatedRoute);

  readonly order = signal<OrderResponse | null>(null);
  readonly loading = signal(true);
  readonly busy = signal(false);
  readonly error = signal<string | null>(null);
  readonly message = signal<string | null>(null);
  readonly cancelReason = signal('');

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!id) {
      this.error.set('Invalid order ID');
      this.loading.set(false);
      return;
    }

    this.orderService.getOrder(id).subscribe({
      next: (res) => {
        this.order.set(res.data);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(err?.error?.message ?? 'Order not found');
        this.loading.set(false);
      },
    });
  }

  cancelOrder(): void {
    const current = this.order();
    const reason = this.cancelReason().trim();
    if (!current || !reason || this.busy()) return;

    this.busy.set(true);
    this.error.set(null);
    this.message.set(null);

    this.orderService.cancelOrder(current.id, { reason }).subscribe({
      next: (res) => {
        this.order.set(res.data);
        this.message.set(res.message ?? 'Order cancelled successfully');
        this.cancelReason.set('');
        this.busy.set(false);
      },
      error: (err) => {
        this.error.set(err?.error?.message ?? 'Unable to cancel order');
        this.busy.set(false);
      },
    });
  }

  confirmDelivery(): void {
    const current = this.order();
    if (!current || this.busy()) return;

    this.busy.set(true);
    this.error.set(null);
    this.message.set(null);

    this.orderService.confirmDelivery(current.id).subscribe({
      next: (res) => {
        this.order.set(res.data);
        this.message.set(res.message ?? 'Delivery confirmed. Thank you!');
        this.busy.set(false);
      },
      error: (err) => {
        this.error.set(err?.error?.message ?? 'Unable to confirm delivery');
        this.busy.set(false);
      },
    });
  }
}