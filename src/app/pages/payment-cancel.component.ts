import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';

@Component({
  selector: 'app-payment-cancel',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="container page-wrap" style="display: grid; place-items: center; min-height: 65vh;">
      <div class="card" style="max-width: 480px; width: 100%; padding: 32px; text-align: center;">
        <div style="font-size: 3rem; margin-bottom: 10px;"></div>
        <h1 style="margin: 0 0 8px;">Pago Cancelado</h1>
        <p class="page-subtitle">
          El pago en Stripe fue cancelado. Tu orden permanece como pendiente en Mis Rentas.
        </p>
        @if (orderId) {
          <p style="font-size: 0.85rem; color: var(--text-muted); margin-top: 12px;">Orden: {{ orderId }}</p>
        }
        <div style="display: flex; gap: 10px; justify-content: center; margin-top: 22px;">
          <a routerLink="/my-rentals" class="btn btn-primary">Ir a Mis Rentas</a>
          <a routerLink="/movies" class="btn btn-secondary">Catálogo</a>
        </div>
      </div>
    </div>
  `,
})
export class PaymentCancelComponent {
  private route = inject(ActivatedRoute);
  orderId = this.route.snapshot.queryParamMap.get('orderId');
}
