import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ApiService } from '../services/api.service';
import { extractErrorMessage } from '../services/auth.service';
import { Movie, RentalPriceResponse } from '../models/api.models';
import { MoviePosterComponent } from '../components/movie-poster.component';
import { MovieModalComponent } from '../components/movie-modal.component';

@Component({
  selector: 'app-movie-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, MoviePosterComponent, MovieModalComponent],
  template: `
    <div class="container page-wrap">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; gap: 12px; flex-wrap: wrap;">
        <a routerLink="/movies" class="btn btn-secondary btn-sm">← Volver al catálogo</a>
        @if (movie) {
          <div style="display: flex; gap: 10px;">
            <button type="button" class="btn btn-secondary btn-sm" (click)="editing = true">Editar</button>
            <button type="button" class="btn btn-danger btn-sm" (click)="deleteMovie()">Eliminar</button>
          </div>
        }
      </div>

      @if (loading) {
        <p style="color: var(--text-muted);">Cargando detalles...</p>
      } @else if (error || !movie) {
        <div class="alert-error">{{ error || 'Película no encontrada' }}</div>
      } @else {
        <div class="card detail-grid" style="padding: 28px; display: grid; grid-template-columns: 300px 1fr; gap: 32px; align-items: start;">
          <div class="poster-box" style="border-radius: 14px;">
            <app-movie-poster [posterUrl]="movie.posterUrl" [title]="movie.title" [genre]="movie.genre" />
          </div>

          <div>
            <span class="badge badge-info" style="margin-bottom: 12px;">{{ movie.genre }}</span>
            <h1 style="margin: 0 0 12px; font-size: 2.2rem;">{{ movie.title }}</h1>

            <div style="display: flex; flex-wrap: wrap; gap: 18px; color: var(--text-muted); font-size: 0.92rem; margin-bottom: 20px;">
              <span> {{ movie.releaseYear }}</span>
              <span> {{ movie.duration }} min</span>
              <span> {{ movie.director }}</span>
            </div>

            <p style="color: #cbd5e1; line-height: 1.7; font-size: 1rem; margin-bottom: 28px;">
              {{ movie.synopsis || 'Sin sinopsis registrada.' }}
            </p>

            <div style="padding: 20px; border-radius: 14px; background: rgba(9, 11, 16, 0.55); border: 1px solid var(--border);">
              <h3 style="margin: 0 0 12px; font-size: 1.05rem;">Calculadora de Precio de Renta</h3>
              <div style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 16px;">
                <div>
                  <label class="label">Días de renta</label>
                  <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
                    @for (d of [1, 3, 7, 14]; track d) {
                      <button
                        type="button"
                        class="btn btn-sm"
                        [class.btn-primary]="days === d"
                        [class.btn-secondary]="days !== d"
                        (click)="changeDays(d)"
                      >
                        {{ d }} {{ d === 1 ? 'día' : 'días' }}
                      </button>
                    }
                    <input
                      type="number"
                      min="1"
                      max="60"
                      class="input"
                      style="width: 76px;"
                      [ngModel]="days"
                      (ngModelChange)="changeDays($event)"
                    />
                  </div>
                </div>

                <div style="text-align: right;">
                  <div style="font-size: 0.82rem; color: var(--text-muted);">
                    \${{ movie.rentalPrice.toFixed(2) }} MXN / día × {{ days }} días
                  </div>
                  <div style="font-size: 1.8rem; font-weight: 800; color: var(--accent);">
                    \${{ (priceInfo?.totalRentalPrice ?? movie.rentalPrice * days).toFixed(2) }} MXN
                  </div>
                </div>
              </div>

              <div style="margin-top: 18px;">
                <a [routerLink]="['/rent', movie.id]" [queryParams]="{ days }" class="btn btn-primary" style="width: 100%;">
                  Rentar esta película ahora
                </a>
              </div>
            </div>
          </div>
        </div>
      }

      @if (editing && movie) {
        <app-movie-modal
          [movie]="movie"
          [onSaveFn]="updateMovieFn"
          (closeModal)="editing = false"
        />
      }
    </div>
  `,
})
export class MovieDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private api = inject(ApiService);

  movieId = 0;
  movie: Movie | null = null;
  days = 3;
  priceInfo: RentalPriceResponse | null = null;
  loading = true;
  error = '';
  editing = false;

  ngOnInit() {
    this.movieId = Number(this.route.snapshot.paramMap.get('id'));
    void this.loadMovie();
  }

  async loadMovie() {
    this.loading = true;
    this.error = '';
    try {
      this.movie = await this.api.findOneMovie(this.movieId);
      await this.fetchRentalPrice();
    } catch (err) {
      this.error = extractErrorMessage(err, 'Película no encontrada');
    } finally {
      this.loading = false;
    }
  }

  async changeDays(d: number) {
    this.days = Math.min(60, Math.max(1, Number(d) || 1));
    await this.fetchRentalPrice();
  }

  async fetchRentalPrice() {
    try {
      this.priceInfo = await this.api.getRentalPrice(this.movieId, this.days);
    } catch {
      this.priceInfo = null;
    }
  }

  updateMovieFn = async (payload: Partial<Movie> & { title: string; rentalPrice: number }) => {
    await this.api.updateMovie(this.movieId, payload);
    await this.loadMovie();
  };

  async deleteMovie() {
    if (!this.movie || !window.confirm(`¿Eliminar "${this.movie.title}" del catálogo?`)) return;
    await this.api.deleteMovie(this.movieId);
    await this.router.navigate(['/movies']);
  }
}
