import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ApiService } from '../services/api.service';
import { extractErrorMessage } from '../services/auth.service';
import { CreateOrderResponse, Movie } from '../models/api.models';
import { MoviePosterComponent } from '../components/movie-poster.component';

@Component({
  selector: 'app-rent-movie',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, MoviePosterComponent],
  template: `
    <div class="container page-wrap">
      <div style="margin-bottom: 20px;">
        <a [routerLink]="['/movies', movieId]" class="btn btn-secondary btn-sm">← Volver a detalles</a>
      </div>

      <div class="page-header">
        <div>
          <h1 class="page-title">Rentar Película</h1>
          <p class="page-subtitle">Confirma los días de renta y completa tu pago para activar tu orden</p>
        </div>
      </div>

      @if (error) {
        <div class="alert-error">{{ error }}</div>
      }

      @if (loading) {
        <p style="color: var(--text-muted);">Cargando información...</p>
      } @else if (movie) {
        <div class="detail-grid" style="display: grid; grid-template-columns: 1fr 380px; gap: 24px; align-items: start;">
          <div class="card" style="padding: 26px;">
            <div style="display: flex; gap: 18px; align-items: center; margin-bottom: 24px;">
              <div class="poster-box" style="width: 92px; border-radius: 10px; flex-shrink: 0;">
                <app-movie-poster [posterUrl]="movie.posterUrl" [title]="movie.title" [genre]="movie.genre" />
              </div>
              <div>
                <span class="badge badge-info">{{ movie.genre }}</span>
                <h2 style="margin: 8px 0 4px;">{{ movie.title }}</h2>
                <div style="color: var(--text-muted); font-size: 0.9rem;">
                  {{ movie.director }} • {{ movie.releaseYear }} • \${{ movie.rentalPrice.toFixed(2) }} MXN/día
                </div>
              </div>
            </div>

            @if (!createdRental) {
              <div class="form-group">
                <label class="label">¿Cuántos días deseas rentarla?</label>
                <div style="display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 10px;">
                  @for (d of [1, 3, 5, 7, 14]; track d) {
                    <button
                      type="button"
                      class="btn btn-sm"
                      [class.btn-primary]="rentalDays === d"
                      [class.btn-secondary]="rentalDays !== d"
                      (click)="rentalDays = d"
                    >
                      {{ d }} {{ d === 1 ? 'día' : 'días' }}
                    </button>
                  }
                </div>
                <input
                  type="number"
                  min="1"
                  max="60"
                  class="input"
                  [(ngModel)]="rentalDays"
                />
              </div>

              <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; padding: 16px; border-radius: 12px; background: rgba(9, 11, 16, 0.55); border: 1px solid var(--border); margin-top: 18px;">
                <div>
                  <div style="font-size: 0.78rem; color: var(--text-muted);">Fecha de renta</div>
                  <div style="font-weight: 700; margin-top: 4px;">{{ rentalDate | date:'mediumDate' }}</div>
                </div>
                <div>
                  <div style="font-size: 0.78rem; color: var(--text-muted);">Fecha de devolución</div>
                  <div style="font-weight: 700; margin-top: 4px; color: var(--accent);">{{ getReturnDate() | date:'mediumDate' }}</div>
                </div>
              </div>
            } @else {
              <div class="alert-success" style="margin-bottom: 0;">
                <strong>¡Orden de renta #{{ createdRental.order.id.slice(0, 8) }} creada!</strong>
              </div>
            }
          </div>

          <div class="card" style="padding: 26px;">
            <h3 style="margin: 0 0 18px;">Resumen de Renta</h3>
            <div style="display: grid; gap: 12px; font-size: 0.94rem;">
              <div style="display: flex; justify-content: space-between;">
                <span style="color: var(--text-muted);">Precio por día</span>
                <span>\${{ movie.rentalPrice.toFixed(2) }} MXN</span>
              </div>
              <div style="display: flex; justify-content: space-between;">
                <span style="color: var(--text-muted);">Duración</span>
                <span>{{ rentalDays }} días</span>
              </div>
              <div style="display: flex; justify-content: space-between; padding-top: 14px; border-top: 1px solid var(--border); font-size: 1.25rem; font-weight: 800;">
                <span>Total</span>
                <span style="color: var(--accent);">\${{ getTotal().toFixed(2) }} MXN</span>
              </div>
            </div>

            <div style="margin-top: 22px; display: grid; gap: 10px;">
              @if (!createdRental) {
                <button type="button" class="btn btn-primary" [disabled]="submitting" (click)="createRental()">
                  {{ submitting ? 'Generando orden...' : 'Confirmar Renta y Continuar al Pago' }}
                </button>
              } @else {
                <a [href]="createdRental.paymentSession.url" class="btn btn-primary">
                  Pagar con Stripe Checkout
                </a>
                <a routerLink="/my-rentals" class="btn btn-secondary">Ver en Mis Rentas</a>
              }
            </div>
          </div>
        </div>
      }
    </div>
  `,
})
export class RentMovieComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private api = inject(ApiService);

  movieId = 0;
  movie: Movie | null = null;
  rentalDays = 3;
  rentalDate = new Date();
  loading = true;
  submitting = false;
  error = '';
  createdRental: CreateOrderResponse | null = null;

  ngOnInit() {
    this.movieId = Number(this.route.snapshot.paramMap.get('id'));
    const qDays = Number(this.route.snapshot.queryParamMap.get('days'));
    if (qDays > 0) this.rentalDays = qDays;
    void this.loadMovie();
  }

  async loadMovie() {
    this.loading = true;
    try {
      this.movie = await this.api.findOneMovie(this.movieId);
    } catch (err) {
      this.error = extractErrorMessage(err, 'Película no encontrada');
    } finally {
      this.loading = false;
    }
  }

  getReturnDate(): Date {
    return new Date(this.rentalDate.getTime() + this.rentalDays * 86400000);
  }

  getTotal(): number {
    if (this.createdRental) return this.createdRental.order.totalAmount;
    return this.movie ? Number((this.movie.rentalPrice * this.rentalDays).toFixed(2)) : 0;
  }

  async createRental() {
    if (!this.movie) return;
    this.error = '';
    this.submitting = true;
    try {
      this.createdRental = await this.api.createOrder({
        movieId: this.movie.id,
        rentalDays: Number(this.rentalDays) || 1,
      });
    } catch (err) {
      this.error = extractErrorMessage(err, 'Error al registrar la renta');
    } finally {
      this.submitting = false;
    }
  }
}
