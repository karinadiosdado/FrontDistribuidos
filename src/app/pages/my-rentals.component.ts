import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ApiService } from '../services/api.service';
import { extractErrorMessage } from '../services/auth.service';
import { Order } from '../models/api.models';

@Component({
  selector: 'app-my-rentals',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="container page-wrap">
      <div class="page-header">
        <div>
          <h1 class="page-title">Mis Rentas e Historial</h1>
        </div>
        <a routerLink="/movies" class="btn btn-primary">Rentar otra película</a>
      </div>

      @if (paidOrderId) {
        <div class="alert-success">
           Pago registrado correctamente para la orden <strong>{{ paidOrderId }}</strong>.
        </div>
      }

      @if (error) {
        <div class="alert-error">{{ error }}</div>
      }

      <div class="stats-row">
        <div class="stat-card">
          <div style="color: var(--text-muted); font-size: 0.84rem;">Total Rentas</div>
          <div class="stat-value">{{ summary.total }}</div>
        </div>
        <div class="stat-card">
          <div style="color: var(--text-muted); font-size: 0.84rem;">Pagadas / Activas</div>
          <div class="stat-value" style="color: #4ade80;">{{ summary.paid }}</div>
        </div>
        <div class="stat-card">
          <div style="color: var(--text-muted); font-size: 0.84rem;">Pendientes</div>
          <div class="stat-value" style="color: #fbbf24;">{{ summary.pending }}</div>
        </div>
        <div class="stat-card">
          <div style="color: var(--text-muted); font-size: 0.84rem;">Canceladas</div>
          <div class="stat-value" style="color: #f87171;">{{ summary.cancelled }}</div>
        </div>
      </div>

      <div style="display: flex; gap: 8px; margin-bottom: 18px; flex-wrap: wrap;">
        @for (st of ['ALL', 'PAID', 'PENDING', 'CANCELLED']; track st) {
          <button
            type="button"
            (click)="filter = st"
            class="btn btn-sm"
            [class.btn-primary]="filter === st"
            [class.btn-secondary]="filter !== st"
          >
            {{ st === 'ALL' ? 'Todas' : st }}
          </button>
        }
      </div>

      @if (loading) {
        <p style="color: var(--text-muted);">Cargando historial...</p>
      } @else if (visibleRentals().length === 0) {
        <div class="card" style="padding: 48px; text-align: center;">
          <p style="color: var(--text-muted); margin: 0 0 16px;">Aún no tienes rentas en esta categoría.</p>
          <a routerLink="/movies" class="btn btn-primary">Explorar Catálogo</a>
        </div>
      } @else {
        <div style="display: grid; gap: 14px;">
          @for (order of visibleRentals(); track order.id) {
            <div class="card" style="padding: 20px; display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 16px;">
              <div>
                <div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap;">
                  <span [class]="badgeClass(order.status)">{{ order.status }}</span>
                  <span style="font-size: 0.8rem; color: var(--text-muted);">Orden #{{ order.id.slice(0, 8) }}</span>
                </div>
                <h3 style="margin: 8px 0 6px; font-size: 1.2rem;">
                  {{ order.movieTitle || 'Renta de película' }}
                </h3>
                <div style="display: flex; flex-wrap: wrap; gap: 16px; color: var(--text-muted); font-size: 0.86rem;">
                  <span>Renta: {{ order.rentalDate | date:'shortDate' }}</span>
                  @if (order.returnDate) {
                    <span>Devolución: <strong style="color: var(--text);">{{ order.returnDate | date:'shortDate' }}</strong></span>
                  }
                  <span>Días: <strong>{{ order.rentalDays }}</strong></span>
                </div>
              </div>

              <div style="display: flex; align-items: center; gap: 14px; flex-wrap: wrap;">
                <div style="text-align: right;">
                  <div style="font-size: 0.78rem; color: var(--text-muted);">Total</div>
                  <div style="font-size: 1.3rem; font-weight: 800; color: var(--accent);">
                    \${{ order.totalAmount.toFixed(2) }} MXN
                  </div>
                </div>

                @if (order.status === 'PENDING') {
                  <button
                    type="button"
                    class="btn btn-success btn-sm"
                    [disabled]="actionId === order.id"
                    (click)="payPending(order)"
                  >
                    Pagar ahora
                  </button>
                }

                @if (order.status !== 'CANCELLED' && order.status !== 'DELIVERED') {
                  <button
                    type="button"
                    class="btn btn-danger btn-sm"
                    [disabled]="actionId === order.id"
                    (click)="cancelOrder(order.id)"
                  >
                    Cancelar
                  </button>
                }
              </div>
            </div>
          }
        </div>
      }
    </div>
  `,
})
export class MyRentalsComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private api = inject(ApiService);

  paidOrderId: string | null = null;
  rentals: Order[] = [];
  summary = { total: 0, paid: 0, pending: 0, cancelled: 0 };
  filter = 'ALL';
  loading = true;
  error = '';
  actionId: string | null = null;

  ngOnInit() {
    this.paidOrderId = this.route.snapshot.queryParamMap.get('paid');
    void this.loadHistory();
  }

  async loadHistory() {
    this.loading = true;
    this.error = '';
    try {
      const res = await this.api.getRentalHistory();
      this.rentals = res.data;
      this.summary = res.summary;
    } catch (err) {
      this.error = extractErrorMessage(err, 'Error cargando tus rentas');
    } finally {
      this.loading = false;
    }
  }

  visibleRentals(): Order[] {
    if (this.filter === 'ALL') return this.rentals;
    return this.rentals.filter((r) => r.status === this.filter);
  }

  badgeClass(status: Order['status']): string {
    if (status === 'PAID' || status === 'DELIVERED') return 'badge badge-paid';
    if (status === 'CANCELLED') return 'badge badge-cancelled';
    return 'badge badge-pending';
  }

  async payPending(order: Order) {
    this.actionId = order.id;
    this.error = '';
    try {
      await this.api.registerDirectPayment({
        orderId: order.id,
        movieTitle: order.movieTitle ?? 'Renta de película',
        amount: order.totalAmount,
        currency: 'mxn',
        paymentMethod: 'DIRECT_CARD',
      });
      await this.loadHistory();
    } catch (err) {
      this.error = extractErrorMessage(err, 'Error procesando el pago');
    } finally {
      this.actionId = null;
    }
  }

  async cancelOrder(id: string) {
    if (!window.confirm('¿Seguro que deseas cancelar esta renta?')) return;
    this.actionId = id;
    this.error = '';
    try {
      await this.api.cancelOrder(id);
      await this.loadHistory();
    } catch (err) {
      this.error = extractErrorMessage(err, 'No se pudo cancelar la renta');
    } finally {
      this.actionId = null;
    }
  }
}
