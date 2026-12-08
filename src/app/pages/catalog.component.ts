import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiService } from '../services/api.service';
import { extractErrorMessage } from '../services/auth.service';
import { Movie } from '../models/api.models';
import { MoviePosterComponent } from '../components/movie-poster.component';
import { MovieModalComponent } from '../components/movie-modal.component';

@Component({
  selector: 'app-catalog',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, MoviePosterComponent, MovieModalComponent],
  template: `
    <div class="container page-wrap">
      <div class="page-header">
        <div>
          <h1 class="page-title">Catálogo de Películas</h1>
          <p class="page-subtitle">Explora estrenos y clásicos disponibles para renta inmediata por día</p>
        </div>
        <button type="button" class="btn btn-primary" (click)="showModal = true">
          + Agregar Película
        </button>
      </div>

      <div class="card" style="padding: 16px; margin-bottom: 24px; display: flex; flex-wrap: wrap; gap: 14px; align-items: center; justify-content: space-between;">
        <div style="flex: 1 1 280px;">
          <input
            class="input"
            [(ngModel)]="search"
            (ngModelChange)="loadMovies()"
            placeholder="Buscar"
          />
        </div>

        <div style="display: flex; gap: 6px; flex-wrap: wrap;">
          @for (g of genres; track g) {
            <button
              type="button"
              (click)="genre = g; loadMovies()"
              class="btn btn-sm"
              [class.btn-primary]="genre === g"
              [class.btn-secondary]="genre !== g"
            >
              {{ g === 'ALL' ? 'Todas' : g }}
            </button>
          }
        </div>
      </div>

      @if (error) {
        <div class="alert-error">{{ error }}</div>
      }

      @if (loading) {
        <p style="color: var(--text-muted);">Cargando películas...</p>
      } @else if (movies.length === 0) {
        <div class="card" style="padding: 48px; text-align: center;">
          <p style="color: var(--text-muted); margin: 0;">No se encontraron películas con ese filtro.</p>
        </div>
      } @else {
        <div class="grid-movies">
          @for (movie of movies; track movie.id) {
            <div class="movie-card">
              <a [routerLink]="['/movies', movie.id]" class="poster-box">
                <app-movie-poster [posterUrl]="movie.posterUrl" [title]="movie.title" [genre]="movie.genre" />
              </a>

              <div style="padding: 16px; display: flex; flex-direction: column; flex: 1;">
                <div style="font-size: 0.76rem; color: var(--accent); font-weight: 700; text-transform: uppercase;">
                  {{ movie.genre }} • {{ movie.releaseYear }}
                </div>
                <a [routerLink]="['/movies', movie.id]" style="font-weight: 700; font-size: 1.08rem; margin: 4px 0 8px;">
                  {{ movie.title }}
                </a>
                <p style="margin: 0 0 16px; font-size: 0.85rem; color: var(--text-muted); line-height: 1.45;">
                  {{ movie.synopsis || 'Dirigida por ' + movie.director }}
                </p>

                <div style="margin-top: auto; display: flex; align-items: center; justify-content: space-between; gap: 10px; padding-top: 12px; border-top: 1px solid var(--border);">
                  <div style="font-size: 1.15rem; font-weight: 800;">
                    \${{ movie.rentalPrice.toFixed(2) }}
                    <span style="font-size: 0.75rem; font-weight: 500; color: var(--text-muted);">MXN / día</span>
                  </div>
                  <a [routerLink]="['/rent', movie.id]" class="btn btn-primary btn-sm">
                    Rentar
                  </a>
                </div>
              </div>
            </div>
          }
        </div>
      }

      @if (showModal) {
        <app-movie-modal
          [onSaveFn]="createMovieFn"
          (closeModal)="showModal = false"
        />
      }
    </div>
  `,
})
export class CatalogComponent implements OnInit {
  private api = inject(ApiService);

  genres = ['ALL', 'Ciencia Ficción', 'Acción', 'Drama', 'Thriller', 'Animación', 'Historia', 'Comedia', 'Terror'];
  movies: Movie[] = [];
  search = '';
  genre = 'ALL';
  loading = true;
  error = '';
  showModal = false;

  ngOnInit() {
    void this.loadMovies();
  }

  async loadMovies() {
    this.loading = true;
    this.error = '';
    try {
      const res = await this.api.findAllMovies({
        limit: 50,
        search: this.search.trim() || undefined,
        genre: this.genre,
      });
      this.movies = res.data;
    } catch (err) {
      this.error = extractErrorMessage(err, 'Error cargando catálogo');
    } finally {
      this.loading = false;
    }
  }

  createMovieFn = async (payload: Partial<Movie> & { title: string; rentalPrice: number }) => {
    await this.api.createMovie(payload);
    await this.loadMovies();
  };
}
