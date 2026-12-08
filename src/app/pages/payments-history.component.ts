import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../services/api.service';
import { extractErrorMessage } from '../services/auth.service';
import { Payment } from '../models/api.models';

@Component({
  selector: 'app-payments-history',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="container page-wrap">
      <div class="page-header">
        <div>
          <h1 class="page-title">Historial de Pagos</h1>
        </div>
      </div>

      @if (error) {
        <div class="alert-error">{{ error }}</div>
      }

      <div class="card">
        <div style="padding: 18px 20px; border-bottom: 1px solid var(--border); font-weight: 700;">
           Pagos Registrados ({{ payments.length }})
        </div>

        @if (loading) {
          <div style="padding: 24px; color: var(--text-muted);">Cargando pagos...</div>
        } @else if (payments.length === 0) {
          <div style="padding: 36px; text-align: center; color: var(--text-muted);">
            No tienes pagos registrados todavía.
          </div>
        } @else {
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Película</th>
                  <th>ID Orden</th>
                  <th>Método</th>
                  <th>Monto</th>
                  <th>Estado</th>
                  <th>Fecha</th>
                  <th>Comprobante</th>
                </tr>
              </thead>
              <tbody>
                @for (p of payments; track p.id) {
                  <tr>
                    <td style="font-weight: 600;">{{ p.movieTitle ?? 'Renta' }}</td>
                    <td style="font-family: monospace; font-size: 0.82rem; color: var(--text-muted);">
                      {{ p.orderId.slice(0, 8) }}...
                    </td>
                    <td>{{ p.paymentMethod }}</td>
                    <td style="font-weight: 700; color: var(--accent);">
                      \${{ p.amount.toFixed(2) }} {{ p.currency.toUpperCase() }}
                    </td>
                    <td>
                      <span [class]="badgeClass(p.status)">{{ p.status }}</span>
                    </td>
                    <td style="color: var(--text-muted);">
                      {{ (p.paidAt ?? p.createdAt) | date:'short' }}
                    </td>
                    <td>
                      @if (p.receiptUrl) {
                        <a [href]="p.receiptUrl" target="_blank" rel="noreferrer" class="btn btn-secondary btn-sm">
                          Ver
                        </a>
                      } @else {
                        <span style="color: var(--text-muted);">—</span>
                      }
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }
      </div>
    </div>
  `,
})
export class PaymentsHistoryComponent implements OnInit {
  private api = inject(ApiService);

  payments: Payment[] = [];
  loading = true;
  error = '';

  async ngOnInit() {
    try {
      const res = await this.api.getPayments();
      this.payments = res.data;
    } catch (err) {
      this.error = extractErrorMessage(err, 'Error cargando historial de pagos');
    } finally {
      this.loading = false;
    }
  }

  badgeClass(status: Payment['status']): string {
    if (status === 'PAID') return 'badge badge-paid';
    if (status === 'CANCELLED' || status === 'FAILED') return 'badge badge-cancelled';
    return 'badge badge-pending';
  }
}
