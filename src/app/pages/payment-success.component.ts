import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ApiService } from '../services/api.service';
import { extractErrorMessage } from '../services/auth.service';
import { Payment } from '../models/api.models';

@Component({
  selector: 'app-payment-success',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="container page-wrap" style="display: grid; place-items: center; min-height: 65vh;">
      <div class="card" style="max-width: 520px; width: 100%; padding: 32px; text-align: center;">
        <div style="font-size: 3rem; margin-bottom: 10px;"></div>
        <h1 style="margin: 0 0 8px;">¡Pago Completado!</h1>
        <p class="page-subtitle">
          @if (loading) {
            Confirmando tu pago con Stripe y enviando comprobante...
          } @else if (error) {
            {{ error }}
          } @else {
            Tu renta quedó activa y hemos enviado tu confirmación por correo.
          }
        </p>

        @if (payment) {
          <div style="margin: 20px 0; padding: 16px; border-radius: 12px; background: rgba(9, 11, 16, 0.55); border: 1px solid var(--border); text-align: left; font-size: 0.9rem; display: grid; gap: 6px;">
            <div><strong>Película:</strong> {{ payment.movieTitle }}</div>
            <div><strong>Orden:</strong> {{ payment.orderId }}</div>
            <div><strong>Monto:</strong> \${{ payment.amount.toFixed(2) }} {{ payment.currency.toUpperCase() }}</div>
            <div><strong>Estado:</strong> {{ payment.status }}</div>
          </div>
        }

        <div style="display: flex; gap: 10px; justify-content: center; margin-top: 22px;">
          <a routerLink="/my-rentals" class="btn btn-primary">Ir a Mis Rentas</a>
          <a routerLink="/payments" class="btn btn-secondary">Ver Pagos</a>
        </div>
      </div>
    </div>
  `,
})
export class PaymentSuccessComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private api = inject(ApiService);

  payment: Payment | null = null;
  loading = true;
  error = '';

  async ngOnInit() {
    const sessionId = this.route.snapshot.queryParamMap.get('session_id');
    if (!sessionId) {
      this.loading = false;
      return;
    }
    try {
      this.payment = await this.api.confirmStripeSession(sessionId);
    } catch (err) {
      this.error = extractErrorMessage(err, 'No se pudo confirmar el pago');
    } finally {
      this.loading = false;
    }
  }
}
